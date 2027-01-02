import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { policies } from "../content/legal.mjs";
const routes = [
  "/",
  "/trial/",
  "/guides/",
  "/guides/getting-started/",
  "/guides/agents/",
  "/guides/workspaces/",
  "/guides/security/",
];
for (const theme of ["light", "dark"])
  test(`responsive layout and accessibility: ${theme}`, async ({
    page,
    browserName,
  }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    const report = [];
    for (const width of [320, 360, 390, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        const r = await page.goto(route);
        expect(r.status()).toBe(200);
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          `${route} overflows at ${width}`,
        ).toBe(true);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("script")).toHaveCount(route === "/" ? 3 : 1);
        if (width === 360 || width === 390 || width === 1280) {
          if (route === "/") {
            await page.evaluate(async () => {
              const imgs = [...document.querySelectorAll("img")];
              for (const img of imgs) {
                img.loading = "eager";
              }
              await Promise.all(
                imgs.map(async (img) => {
                  if (!img.complete) {
                    await new Promise((resolve) => {
                      img.addEventListener("load", resolve, { once: true });
                      img.addEventListener("error", resolve, { once: true });
                    });
                  }
                  if (img.decode) {
                    await img.decode().catch(() => {});
                  }
                }),
              );
            });
            await mkdir(
              browserName === "chromium"
                ? "docs/screenshots"
                : "studio/output/validation",
              { recursive: true },
            );
            await page.screenshot({
              path:
                browserName === "chromium"
                  ? `docs/screenshots/home-${width}-${theme}.png`
                  : `studio/output/validation/home-${width}-${theme}-${browserName}.png`,
              fullPage: true,
            });
          }
          const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze();
          expect(
            results.violations.map((x) => ({
              id: x.id,
              nodes: x.nodes.map((n) => n.target),
            })),
          ).toEqual([]);
        }
      }
      report.push({ width, routes: routes.length, overflow: false });
    }
    await mkdir("docs/validation", { recursive: true });
    await writeFile(
      `docs/validation/layout-${browserName}-${theme}.json`,
      JSON.stringify(report, null, 2),
    );
  });
test("navigation and keyboard", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  await expect(page.getByText("跳至正文")).toBeFocused();
  await page.keyboard.press("Enter");
  const menu = page.locator(".mobile-nav");
  await menu.locator(":scope > summary").click();
  await expect(
    menu.getByRole("link", { name: "工作区", exact: true }),
  ).toBeVisible();
  await menu.getByRole("link", { name: "工作区", exact: true }).click();
  await expect(page).toHaveURL(/#workspace$/);
  await page.goto("/#faq");
  await page.locator(".faq summary").first().click();
  await expect(page.locator(".faq details").first()).toHaveAttribute(
    "open",
    "",
  );
});
for (const [name, width, where] of [
  ["a desktop", 1440, "phone"],
  ["a phone", 390, "desktop"],
])
  test(`the replay waits for approval, then opens its parts: ${name}`, async ({
    page,
  }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#demo");
    const replay = page.locator("[data-replay]");
    const status = replay.getByRole("status");
    await expect(status).toContainText("播放");
    await expect(replay.locator(".rp-log > :visible")).toHaveCount(0);
    await expect(replay.getByRole("tab", { name: "文件" })).toBeDisabled();
    await replay.getByRole("button", { name: "播放任务演示" }).click();
    await expect(status).toContainText("等待您的决策", { timeout: 20000 });
    await page.waitForTimeout(1500);
    await expect(replay.locator("[data-output]")).toBeHidden();
    await expect(replay.locator("[data-phone]")).toBeVisible({
      visible: width > 760,
    });
    await replay.locator('[data-deny="desktop"]').click();
    await expect(status).toContainText("未执行");
    await expect(replay.getByText("已在 MacBook 上拒绝")).toBeVisible();
    await expect(replay.locator("[data-output]")).toBeHidden();
    await replay.getByRole("button", { name: "再次请求批准" }).click();
    await replay.locator(`[data-approve="${where}"]`).click();
    await expect(status).toContainText("任务已完成", { timeout: 20000 });
    await expect(
      replay.getByText(
        `已在 ${where === "phone" ? "iPhone" : "MacBook"} 上批准`,
      ),
    ).toBeVisible();
    await expect(replay.locator("[data-output]")).toContainText("# pass 4");
    if (width <= 760) await replay.getByRole("tab", { name: /更改/ }).click();
    await replay.getByRole("button", { name: /filter\.test\.mjs/ }).click();
    await expect(
      replay.getByRole("region", { name: "filter.test.mjs 的代码更改" }),
    ).toContainText("空看板保持为空");
    await replay.getByRole("tab", { name: "文件" }).click();
    await replay.getByRole("button", { name: "package.json" }).click();
    await expect(replay.getByLabel("package.json")).toContainText(
      "issue-board",
    );
    await replay.getByRole("tab", { name: "终端" }).click();
    await expect(replay.getByLabel("录制的终端输出")).toContainText("# fail 0");
    await replay.getByRole("tab", { name: "端口" }).click();
    await replay.getByRole("button", { name: "在浏览器中打开" }).click();
    const board = replay.frameLocator("iframe");
    for (const [filter, count] of [
      ["进行中", 3],
      ["已完成", 3],
      ["全部问题", 6],
    ]) {
      await board.getByRole("button", { name: filter, exact: true }).click();
      await expect(board.locator("article:visible")).toHaveCount(count);
    }
    await replay.getByRole("button", { name: "关闭预览" }).click();
    await expect(replay.locator("[data-browser]")).toBeHidden();
    await replay.getByRole("button", { name: "重新播放" }).click();
    await expect(status).toContainText("正在处理任务");
    expect(errors).toEqual([]);
  });
test("the replay by keyboard, and with reduced motion", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName === "webkit",
    "Tab reaches buttons only by an OS setting",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/#demo");
  const replay = page.locator("[data-replay]");
  await replay.getByRole("button", { name: "播放", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(replay.locator('[data-approve="desktop"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(replay.getByRole("status")).toContainText("任务已完成");
  await replay.getByRole("tab", { name: /更改/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(replay.getByRole("tab", { name: "文件" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});
test("works without scripts and reflows at 200% text size", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 640, height: 900 },
  });
  const page = await context.newPage();
  await page.goto(baseURL + "/");
  await page.locator(".mobile-nav summary").click();
  await expect(page.locator(".mobile-nav[open]")).toBeVisible();
  const replay = page.locator("[data-replay]");
  await expect(replay.getByText("4 项筛选测试全部通过")).toBeVisible();
  await expect(replay.locator("[data-output]")).toContainText("# pass 4");
  await expect(
    replay.getByRole("region", { name: "filter.mjs 的代码更改" }),
  ).toBeVisible();
  await expect(replay.locator("[data-controls]")).toBeHidden();
  await context.close();
  const normal = await browser.newPage({
    viewport: { width: 640, height: 900 },
  });
  await normal.goto(baseURL + "/");
  await normal.addStyleTag({
    content: "html {font-size:200%} body {font-size:200%}",
  });
  expect(
    await normal.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
  await normal.close();
});
test("the script, the board and cache headers", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const script = /<script defer src="([^"]+)"/.exec(html)[1];
  const mark = /<script src="([^"]+)"/.exec(html)[1];
  const board = /data-board="([^"]+)"/.exec(html)[1];
  for (const [path, type] of [
    [script, "javascript"],
    [mark, "javascript"],
    [board, "text/html"],
  ]) {
    const got = await request.get(path);
    expect(got.status(), path).toBe(200);
    expect(got.headers()["content-type"]).toContain(type);
    expect(got.headers()["cache-control"]).toContain("immutable");
  }
  for (const path of [
    ...routes,
    ...policies.map((policy) => `/legal/${policy.slug}/`),
  ])
    expect((await request.get(path)).headers()["cache-control"]).toBe(
      "no-cache",
    );
  expect((await request.get("/does-not-exist/")).status()).toBe(404);
});
test("joint trial top entry and guide on desktop", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  const lineCount = async (selector) =>
    page.locator(selector).evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter(
        (r) => r.width > 1 && r.height > 1,
      );
      return new Set(rects.map((r) => Math.round(r.top / 4) * 4)).size;
    });
  for (const width of [1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(await lineCount("h1"), `home h1 wraps at ${width}`).toBe(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `home overflows at ${width}`,
    ).toBe(true);
    await page.goto("/trial/");
    await page.evaluate(() => document.fonts.ready);
    expect(await lineCount("h1"), `trial h1 wraps at ${width}`).toBe(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `trial overflows at ${width}`,
    ).toBe(true);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const firstNav = page.locator(".desktop-nav .nav-label > a").first();
  await expect(firstNav).toContainText("Acahti");
  await expect(firstNav).toContainText("联合试用");
  await expect(firstNav.locator("svg.acahti-mark")).toHaveCount(1);
  await expect(firstNav).toHaveAttribute("href", "/trial/");
  const heroTrialCta = page.locator(".trial-cta-btn");
  await expect(heroTrialCta).toContainText("Acahti");
  await expect(heroTrialCta).toContainText("联合试用 · 赠 5 席 + 20 点");
  await expect(heroTrialCta.locator("svg.acahti-mark")).toHaveCount(1);
  await expect(heroTrialCta).toHaveAttribute("href", "/trial/");
  await firstNav.click();
  await expect(page).toHaveURL(/\/trial\/$/);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText(
    "Acahti × Benchyard 联合试用指南",
  );
  await expect(page.locator(".trial-lockup svg.acahti-mark")).toHaveCount(1);
  await expect(page.locator(".trial-lockup svg.mark")).toHaveCount(1);
  await expect(page.locator(".trial-entry")).toHaveCount(2);
  await expect(page.locator(".trial-entry svg.acahti-mark")).toHaveCount(1);
  await expect(page.locator(".trial-entry svg.mark")).toHaveCount(1);
  await expect(page.locator(".trial-step")).toHaveCount(3);
  await expect(page.locator(".trial-resource")).toHaveCount(4);
  const step1 = page.locator(".trial-step").nth(0);
  await expect(step1).toContainText("首个团队");
  await expect(step1).toContainText("quickstart-demo");
  await expect(step1).toContainText(".acahti/pipelines/ci.yml");
  const step3 = page.locator(".trial-step").nth(2);
  await expect(step3).toContainText(
    "自动触发 Acahti 流水线，由工作区内置 Runner 执行",
  );
  await expect(step3).toContainText("合并门禁 PR（fixes I-1）");
  const firstFooterNav = page
    .locator("footer nav[aria-label='产品'] a")
    .first();
  await expect(firstFooterNav).toContainText("Acahti");
  await expect(firstFooterNav).toContainText("联合试用");
  await expect(firstFooterNav.locator("svg.acahti-mark")).toHaveCount(1);
  await expect(firstFooterNav).toHaveAttribute("href", "/trial/");
  const compare = page.locator(".trial-compare");
  await expect(compare.locator("tbody tr")).toHaveCount(3);
  await expect(compare).toContainText("建队 10 点 + 首次进入 Benchyard 10 点");
  await expect(compare).toContainText(
    "30 天有效，未使用部分到期自动失效且不结转",
  );
  await expect(compare).toContainText(
    "宽限期 14 天；期满后仍超过 3 人且未升级付费方案的团队转为只读归档",
  );
  expect(
    await compare
      .locator(".table-scroll")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    "trial comparison table overflows on desktop",
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
for (const [width, height] of [
  [390, 844],
  [360, 800],
])
  for (const theme of ["light", "dark"])
    test(`joint trial guide on a ${width}px ${theme} phone`, async ({
      page,
    }) => {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/");
      await page.locator(".mobile-nav summary").click();
      const firstMobileLink = page.locator(".mobile-nav nav a").first();
      await expect(firstMobileLink).toContainText("Acahti");
      await expect(firstMobileLink).toContainText("联合试用");
      await expect(firstMobileLink.locator("svg.acahti-mark")).toHaveCount(1);
      await expect(firstMobileLink).toHaveAttribute("href", "/trial/");
      await firstMobileLink.click();
      await expect(page).toHaveURL(/\/trial\/$/);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator(".trial-entry")).toHaveCount(2);
      await expect(page.locator(".trial-step")).toHaveCount(3);
      await expect(page.locator(".trial-resource")).toHaveCount(4);
      const step1 = page.locator(".trial-step").nth(0);
      await expect(step1).toContainText("首个团队");
      await expect(step1).toContainText("quickstart-demo");
      await expect(step1).toContainText(".acahti/pipelines/ci.yml");
      const step3 = page.locator(".trial-step").nth(2);
      await expect(step3).toContainText(
        "自动触发 Acahti 流水线，由工作区内置 Runner 执行",
      );
      await expect(step3).toContainText("合并门禁 PR（fixes I-1）");
      const compareScroll = page.locator(".trial-compare .table-scroll");
      await expect(compareScroll.locator("tbody tr")).toHaveCount(3);
      expect(
        await compareScroll.evaluate(
          (el) => el.scrollWidth <= el.clientWidth + 1,
        ),
        `/trial/ comparison table overflows at ${width} ${theme}`,
      ).toBe(true);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `/trial/ overflows at ${width} ${theme}`,
      ).toBe(true);
      expect(errors).toEqual([]);
    });
test("a business can contact Benchyard from the homepage", async ({ page }) => {
  for (const width of [1120, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `homepage overflows at ${width}`,
    ).toBe(true);
  }
  await page.goto("/#business");
  const contact = page.getByRole("link", { name: "联系我们", exact: true });
  await expect(contact).toBeVisible();
  const href = await contact.getAttribute("href");
  expect(href.startsWith("mailto:ops@benchyard.cn?")).toBe(true);
  expect(decodeURIComponent(href)).toContain("私有部署");
  await page.getByRole("link", { name: "洽谈需求" }).click();
  await expect(page).toHaveURL(/#business-contact$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".mobile-nav summary").click();
  await expect(
    page
      .locator(".mobile-nav")
      .getByRole("link", { name: "企业定制", exact: true }),
  ).toBeVisible();
});
test("legal policies fit the page and can be opened from the footer", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const policy of policies) {
      const route = `/legal/${policy.slug}/`;
      expect((await page.goto(route)).status(), route).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `${route} overflows at ${width}`,
      ).toBe(true);
      await expect(page.locator("h1")).toHaveCount(1);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: "用户服务协议" }).click();
  await expect(page).toHaveURL(/\/legal\/terms\/$/);
  await expect(page.locator("h1")).toHaveText("Benchyard 用户服务协议");
  await expect(
    page.getByRole("link", { name: "《个人信息保护政策》" }).first(),
  ).toHaveAttribute("href", "/legal/privacy/");
  for (const route of [
    "/legal/terms/",
    "/legal/cookies/",
    "/legal/ai-services/",
  ]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((x) => ({
        id: x.id,
        nodes: x.nodes.map((n) => n.target),
      })),
      route,
    ).toEqual([]);
  }
});
