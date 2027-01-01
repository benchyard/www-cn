import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("desktop disclosures support hover, focus, Escape and cross-page anchors", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/guides/");
  const nav = page.getByRole("navigation", {
    name: "主导航",
    exact: true,
  });
  const toggle = nav.getByRole("button", { name: "工作区子菜单" });
  const setup = nav.getByRole("link", { name: "Mac 与 iPhone 配置" });
  await nav.getByRole("link", { name: "工作区", exact: true }).hover();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await setup.hover();
  await expect(setup).toBeVisible();
  await page.mouse.move(10, 850);
  await expect(setup).toBeHidden();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(setup).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await setup.click();
  await expect(page).toHaveURL(/\/#device-setup$/);
  await expect(page.locator(".device-docks-grid figure")).toHaveCount(2);
  await expect
    .poll(async () =>
      page
        .locator("#device-setup")
        .evaluate((el) => el.getBoundingClientRect().top),
    )
    .toBeGreaterThan(70);
  await nav.getByRole("link", { name: "安全", exact: true }).focus();
  await expect(nav.getByRole("button", { name: "安全子菜单" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  await page.locator(".top-actions .account-entry").focus();
  await expect(nav.getByRole("button", { name: "安全子菜单" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

test("touch-sized navigation and shared device walkthrough", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const menu = page.locator(".mobile-nav");
  await menu.locator(":scope > summary").click();
  await menu.getByRole("button", { name: "工作区子菜单" }).click();
  await menu.getByRole("link", { name: "Mac 与 iPhone 配置" }).click();
  await expect(menu).not.toHaveAttribute("open");
  await page.getByRole("link", { name: "在您的设备上配置通知" }).click();
  const root = page.locator("#device-setup");
  await expect(root).toHaveAttribute("open", "");
  await root.getByRole("button", { name: "iPhone", exact: true }).click();
  const panel = root.locator('[data-device-panel="iphone"]');
  await expect(
    panel.getByRole("heading", { name: "在 Safari 中打开控制台" }),
  ).toBeVisible();
  await panel.getByRole("button", { name: "下一步", exact: true }).click();
  await expect(
    panel.getByRole("heading", { name: "添加到主屏幕", exact: true }),
  ).toBeVisible();
  for (let n = 0; n < 3; n++)
    await panel.getByRole("button", { name: "下一步", exact: true }).click();
  await expect(panel.locator("[data-step-status]")).toHaveText(
    "第 5 步，共 5 步",
  );
  await expect(
    panel.getByRole("button", { name: "下一步", exact: true }),
  ).toHaveAttribute("aria-disabled", "true");
  await panel.getByRole("button", { name: "上一步" }).click();
  await expect(
    panel.getByRole("heading", { name: "开启通知权限" }),
  ).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  await page.goto("/guides/workspaces/#device-setup");
  await expect(page.locator("#device-setup")).toContainText(
    "仅添加图标不会自动授予通知权限",
  );
});

test("positioning, section order, domestic-only models and no-script setup", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await page.goto(baseURL);
  await expect(page.locator("h1")).toHaveText(
    "面向智能体与团队的安全云端工作区。",
  );
  const strip = page.locator(".lede .agent-strip");
  await expect(strip).toContainText("Qwen Code");
  await expect(strip).toContainText("Kimi");
  await expect(strip).toContainText("GLM");
  await expect(strip).toContainText("DeepSeek");
  await expect(strip).not.toContainText(/Cursor|Claude|Codex|Gemini/);
  expect(
    await page
      .locator("main > section")
      .evaluateAll((els) => els.map((el) => el.id)),
  ).toEqual([
    "top",
    "workflow",
    "acahti",
    "workspace",
    "notifications",
    "agents",
    "together",
    "security",
    "teams",
    "business",
    "faq",
    "pricing",
  ]);
  await page.getByRole("link", { name: "在您的设备上配置通知" }).click();
  for (const id of ["mac", "iphone"]) {
    const panel = page.locator(`[data-device-panel="${id}"]`);
    await expect(panel).toBeVisible();
    await expect(panel.locator("[data-setup-step]:visible")).toHaveCount(5);
  }
  await expect(
    page
      .getByRole("navigation", { name: "主导航", exact: true })
      .getByRole("link"),
  ).toHaveCount(8);
  await context.close();
});

test("workflow, Acahti Cloud linkage links and pool estimator math", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/#pricing");
  for (const href of [
    "https://app.acahti.dev",
    "https://acahti.dev/zh/",
    "https://argos.acahti.dev/zh/",
  ]) {
    await expect(page.locator(`a[href="${href}"]`).first()).toBeVisible();
  }
  await expect(page.locator("#agents")).toContainText("Qwen Code");
  await expect(page.locator("#agents")).toContainText("TokenFact");
  const est = page.locator("[data-pool-estimator]");
  await expect(est.locator('[data-pool-out="people-total"]')).toHaveText(
    "6 位自然人",
  );
  await expect(est.locator('[data-pool-out="seat-fee"]')).toHaveText("¥266");
  await expect(est.locator('[data-pool-out="returned-credits"]')).toHaveText(
    "180 点",
  );
  await expect(est.locator('[data-pool-out="savings"]')).toHaveText("¥84");
  await expect(est.locator('[data-pool-out="net-seat-fee"]')).toHaveText("¥86");
  await expect(est.locator('[data-pool-out="total-monthly"]')).toHaveText(
    "¥366",
  );
  await expect(est.locator('[data-pool-out="pool-balance"]')).toHaveText(
    "280 点",
  );
  await est.locator('[data-pool-input="joint"]').fill("2");
  await est.locator('[data-pool-input="acahti"]').fill("1");
  await expect(est.locator('[data-pool-out="people-total"]')).toHaveText(
    "3 位自然人",
  );
  await expect(est.locator('[data-pool-out="seat-fee"]')).toHaveText("¥0");
  await expect(est.locator('[data-pool-out="returned-credits"]')).toHaveText(
    "0 点",
  );
  await expect(est.locator('[data-pool-out="total-monthly"]')).toHaveText(
    "¥100",
  );
  await expect(est.locator('[data-pool-out="pool-balance"]')).toHaveText(
    "100 点",
  );
  await est.locator('[data-pool-input="benchyard"]').fill("1");
  await expect(est.locator('[data-pool-out="people-total"]')).toHaveText(
    "4 位自然人",
  );
  await expect(est.locator('[data-pool-out="seat-fee"]')).toHaveText("¥168");
  await expect(est.locator('[data-pool-out="returned-credits"]')).toHaveText(
    "115 点",
  );
  await expect(est.locator('[data-pool-out="savings"]')).toHaveText("¥42");
  await expect(est.locator('[data-pool-out="net-seat-fee"]')).toHaveText("¥53");
  await expect(est.locator('[data-pool-out="total-monthly"]')).toHaveText(
    "¥268",
  );
  await expect(est.locator('[data-pool-out="pool-balance"]')).toHaveText(
    "215 点",
  );
});

test("touch events open the menu and select setup without hover", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto(baseURL);
  const menu = page.locator(".mobile-nav");
  await menu.locator(":scope > summary").tap();
  await menu.getByRole("button", { name: "工作区子菜单" }).tap();
  await menu.getByRole("link", { name: "Mac 与 iPhone 配置" }).tap();
  await expect(page).toHaveURL(/#device-setup$/);
  await expect(page.locator(".device-docks-grid figure")).toHaveCount(2);
  await page.getByRole("link", { name: "在您的设备上配置通知" }).tap();
  await page
    .locator("#device-setup")
    .getByRole("button", { name: "iPhone", exact: true })
    .tap();
  await expect(page.locator('[data-device-panel="iphone"]')).toBeVisible();
  await context.close();
});
