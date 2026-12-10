import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

test("Agent Cloud navigation, concept controls, comparison and responsive access", async ({
  page,
}) => {
  const issues = [];
  page.on("pageerror", (error) => issues.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.locator(".footer-cloud-link").click();
  await expect(page).toHaveURL(/\/cloud-computers\/$/);
  await expect(page.locator("h1")).toContainText("由智能体直接驱动");
  await page.evaluate(() => document.fonts.ready);
  expect(
    (await page.locator("[data-terminal-output]").boundingBox()).height,
  ).toBeGreaterThan(20);
  expect(
    await page.evaluate(
      () =>
        [...document.fonts].filter(
          (f) =>
            ["IBM Plex Mono", "IBM Plex Sans"].includes(f.family) &&
            f.status === "error",
        ).length,
    ),
  ).toBe(0);
  await expect(page.locator(".gd-desktop")).toBeVisible();
  await page.getByRole("button", { name: "观看智能体操作" }).click();
  await expect(page.locator("[data-agent-progress]")).toContainText("演示完成");
  await expect(page.locator("[data-terminal-output]")).toContainText(
    "cat progress.md",
  );
  await expect(page.locator('[data-app-window="browser"]')).toHaveClass(
    /gd-window-front/,
  );
  await page.getByRole("button", { name: "重播智能体演示" }).click();
  await page.getByRole("button", { name: "暂停云电脑", exact: true }).click();
  await expect(page.locator("[data-agent-demo]")).toBeDisabled();
  await expect(page.locator("[data-agent-progress]")).toContainText(
    "演示已停止",
  );
  await page.getByRole("button", { name: "恢复云电脑", exact: true }).click();
  await expect(page.locator("[data-agent-demo]")).toBeEnabled();

  await page
    .locator(".gd-dock")
    .getByRole("button", { name: "打开 文件", exact: true })
    .click();
  await expect(page.locator('[data-app-window="files"]')).toBeVisible();
  await page
    .getByRole("button", { name: "release-notes.md Markdown", exact: true })
    .click();
  await expect(page.locator("[data-file-preview]")).toContainText("发布说明");
  await page
    .locator(".gd-dock")
    .getByRole("button", { name: "打开 终端", exact: true })
    .click();
  await page.getByRole("textbox", { name: "终端命令", exact: true }).fill("ls");
  await page
    .getByRole("textbox", { name: "终端命令", exact: true })
    .press("Enter");
  await expect(page.locator("[data-terminal-output]")).toContainText(
    "progress.md",
  );
  const handle = page.locator(
    '[data-app-window="terminal"] [data-drag-window]',
  );
  const before = await handle.boundingBox();
  await page.mouse.move(before.x + 50, before.y + 12);
  await page.mouse.down();
  await page.mouse.move(before.x + 90, before.y - 8);
  await page.mouse.up();
  const after = await handle.boundingBox();
  expect(after.x).toBeGreaterThan(before.x + 20);
  await page
    .getByRole("button", {
      name: "关闭 终端 — launch-studio",
      exact: true,
    })
    .click();
  await expect(page.locator('[data-app-window="terminal"]')).toBeHidden();
  await page.getByRole("button", { name: "暂停云电脑", exact: true }).click();
  await expect(page.locator("[data-computer-state]")).toHaveText("已暂停");
  await expect(page.locator(".gd-sleep-overlay")).toBeVisible();
  await page.getByRole("button", { name: "恢复云电脑", exact: true }).click();
  await expect(page.locator("[data-computer-state]")).toHaveText("运行中");
  await expect(page.locator(".gd-sleep-overlay")).toBeHidden();
  await page
    .getByRole("navigation", { name: "智能体云电脑", exact: true })
    .getByRole("link", { name: "能力对比", exact: true })
    .click();
  await expect(page).toHaveURL(/#comparison$/);
  await expect(page.locator("#comparison table")).toContainText("Shardflux");
  await expect(page.locator("#comparison table")).toContainText("规划中");
  await page
    .getByRole("navigation", { name: "智能体云电脑", exact: true })
    .getByRole("link", { name: "市场格局", exact: true })
    .click();
  await expect(page).toHaveURL(/#market$/);
  await expect(page.locator(".cc-market-companies")).toContainText(
    "1,000+ 团队",
  );
  await expect(page.locator(".cc-market-companies")).toContainText(
    "暂无权威公开数据",
  );
  await expect(page.locator(".cc-rounds")).toContainText("A 轮后累计融资总额");
  await expect(page.locator(".cc-market-size")).toContainText(
    "并非智能体云电脑细分市场的单独测算",
  );
  await expect(page.locator(".cc-scenarios")).toContainText(
    "不代表实测市场规模",
  );
  await page.locator(".cc-faq summary").last().click();
  await expect(page.locator(".cc-faq details").last()).toHaveAttribute(
    "open",
    "",
  );
  await expect(page.locator(".cc-faq details").last()).toContainText(
    "拟议价格",
  );
  await expect(page.locator(".cc-plan-featured a")).toHaveAttribute(
    "href",
    /^mailto:ops@benchyard\.cn/,
  );
  await mkdir("studio/output/cloud-computers", { recursive: true });
  for (const theme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto("/cloud-computers/");
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `${theme} ${width}`,
      ).toBe(true);
      if ([390, 1440].includes(width)) {
        await page.screenshot({
          path: `studio/output/cloud-computers/${theme}-${width}.png`,
          fullPage: true,
        });
        const audit = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        expect(
          audit.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
        ).toEqual([]);
      }
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cloud-computers/");
  await page.getByRole("button", { name: "观看智能体操作" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-agent-progress]")).toContainText("演示完成");
  await page
    .locator(".gd-dock")
    .getByRole("button", { name: "打开 终端", exact: true })
    .click();
  await expect(page.locator("[data-app-window=terminal]")).toBeVisible();
  await page
    .getByRole("textbox", { name: "终端命令", exact: true })
    .fill("pwd");
  await page
    .getByRole("textbox", { name: "终端命令", exact: true })
    .press("Enter");
  await expect(page.locator("[data-terminal-output]")).toContainText(
    "/workspace/project",
  );
  await page
    .locator(".gd-dock")
    .getByRole("button", { name: "打开 浏览器", exact: true })
    .click();
  await expect(page.locator("[data-app-window=browser]")).toBeVisible();
  await page.goto("/guides/");
  await page.locator(".footer-cloud-link").click();
  await expect(page).toHaveURL(/\/cloud-computers\/$/);
  expect(issues).toEqual([]);
});

test("Cloud Computers replaces the offers link in the Product footer across all public routes", async ({
  page,
}) => {
  const response = await page.request.get("/sitemap.xml");
  const routes = [
    ...(await response.text()).matchAll(
      /<loc>https:\/\/benchyard\.cn([^<]+)<\/loc>/g,
    ),
  ].map((m) => m[1]);
  expect(routes.length).toBeGreaterThan(5);
  for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      const entry = page.locator('.top a[href="/cloud-computers/"]');
      await expect(entry).toHaveCount(0);
      await expect(page.locator("footer .footer-cloud-link")).toHaveCount(1);
      await expect(
        page
          .getByRole("navigation", { name: "产品", exact: true })
          .locator("li")
          .last()
          .getByRole("link"),
      ).toHaveAttribute("href", "/cloud-computers/");
      await expect(page.locator('footer a[href="/#offers"]')).toHaveCount(0);
      expect(
        await page
          .locator(".top")
          .evaluate((el) => el.scrollWidth <= innerWidth + 1),
        `${route} header at ${width}`,
      ).toBe(true);
    }
  }
});
