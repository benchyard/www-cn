import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { mark } from "../src/brand.mjs";
import { agentMark } from "../src/agents.mjs";
import content from "../content/zh.mjs";

const root = new URL("../", import.meta.url);
const data = async (path) =>
  (await readFile(new URL(path, root))).toString("base64");

// 社交分享卡片（1200×630 的 2× 源图）。
export async function renderPosters(parentPage) {
  const context = await parentPage
    .context()
    .browser()
    .newContext({
      deviceScaleFactor: 2,
      viewport: { width: 1920, height: 1080 },
    });
  const page = await context.newPage();
  try {
    const font = await data(
      "src/fonts/bricolage-grotesque-latin-wght-normal.woff2",
    );
    const sans = await data("src/fonts/ibm-plex-sans-latin-400-normal.woff2");
    for (const theme of ["light"]) {
      const dark = theme === "dark";
      const screen = await data(`src-img/session-approval-${theme}.png`);
      await page.setContent(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
      @font-face {font-family: Bricolage; src: url(data:font/woff2;base64,${font})}
      @font-face {font-family: Plex; src: url(data:font/woff2;base64,${sans})}
      * {box-sizing: border-box}
      body {margin: 0; width: 1920px; height: 1080px; background: ${dark ? "#111513" : "#f2f3ef"}; color: ${dark ? "#e6eae5" : "#1a1e1b"}; font: 24px Plex, "Noto Sans SC", "PingFang SC", sans-serif}
      header {position: absolute; inset: 48px 80px auto; display: flex; align-items: center; justify-content: space-between}
      .brand {display: flex; align-items: center; gap: 14px; font: 600 32px Bricolage, "Noto Sans SC", sans-serif}
      .mark {width: 44px; height: 44px; fill: currentColor}
      .copy {position: absolute; left: 80px; top: 240px; width: 610px}
      h1 {font: 600 60px/1.22 Bricolage, "Noto Sans SC", "PingFang SC", sans-serif; letter-spacing: -1px; margin: 40px 0 32px}
      p {font-size: 28px; line-height: 1.5; color: ${dark ? "#aab6ae" : "#5e655f"}}
      .agents {display: flex; gap: 28px; margin-top: 44px; align-items: center}
      .agent-mark {width: 44px; height: 44px}
      .screen {position: absolute; width: 1070px; left: 770px; top: 210px; border: 1px solid ${dark ? "#343e36" : "#d6dad2"}; border-radius: 16px; box-shadow: 0 24px 64px #0002}
      footer {position: absolute; bottom: 42px; left: 80px; font-size: 18px; color: ${dark ? "#aab6ae" : "#5e655f"}}
    </style></head><body>
      <header><div class="brand">${mark}<span>Benchyard</span></div></header>
      <main><div class="copy"><h1>面向智能体与团队的<br>安全云端工作区。</h1><p>及时接收提醒，在任意设备上审查并决策。</p><div class="agents">${content.agents.items.map(([id]) => agentMark(id)).join("")}</div></div>
      <img class="screen" src="data:image/png;base64,${screen}" alt="Benchyard 中文工作区界面，展示状态筛选任务、审批请求与代码变更。"></main>
      <footer>真实产品中文界面，使用示例数据 · benchyard.cn</footer>
    </body></html>`);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((image) => image.decode()));
      });
      await page.screenshot({
        path: new URL(`src-img/demo-poster-${theme}.png`, root).pathname,
      });
    }
  } finally {
    await context.close();
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  });
  try {
    await renderPosters(await browser.newPage());
    console.log("The social card's artwork is ready.");
  } finally {
    await browser.close();
  }
}
