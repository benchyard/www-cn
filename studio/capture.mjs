// Runs the fictional Chinese task in the real benchyard-cn application (zh-Hans,
// domestic agents only: Kimi, GLM, DeepSeek) and writes src-img/ screenshots
// plus content/demo.json.
import { chromium, expect as baseExpect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { cropHeroDetails } from "./crop-hero.mjs";

const expect = baseExpect.configure({ timeout: 30000 });
const baseURL = process.env.DEMO_URL || "http://localhost:18080";
const dataDir = process.env.STUDIO_DATA_DIR || "/tmp/benchyard-studio-data";
const out = new URL("./output/", import.meta.url).pathname;
const images = new URL("../src-img/", import.meta.url).pathname;
const reference = `${out}/reference`;

await mkdir(images, { recursive: true });
await mkdir(reference, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
});
const desktop = await browser.newContext({
  baseURL,
  locale: "zh-CN",
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 4,
  colorScheme: "light",
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
});
const mobile = await browser.newContext({
  baseURL,
  locale: "zh-CN",
  viewport: { width: 390, height: 740 },
  deviceScaleFactor: 3,
  colorScheme: "light",
  isMobile: true,
  hasTouch: true,
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1",
});

// Filter ports.list responses to only the demo issue-board port (4173) so
// unrelated host processes never appear in marketing screenshots.
async function isolateDemoPorts(ctx) {
  await ctx.route("**/api/workspaces/*/commands", async (route) => {
    const req = route.request();
    if (req.method() === "POST" && req.postData()?.includes('"ports.list"')) {
      const resp = await route.fetch();
      try {
        const json = await resp.json();
        if (Array.isArray(json.data)) {
          json.data = json.data.filter((p) => p.port === 4173);
        }
        await route.fulfill({ response: resp, json });
        return;
      } catch {
        await route.fulfill({ response: resp });
        return;
      }
    }
    await route.continue();
  });
}
await isolateDemoPorts(desktop);
await isolateDemoPorts(mobile);

const page = await desktop.newPage();
const phone = await mobile.newPage();
page.setDefaultTimeout(30000);
phone.setDefaultTimeout(30000);

async function login(p, device) {
  await p.goto("/");
  await p.getByLabel("用户名").fill("linxiao");
  await p.getByLabel("密码").fill("demo-password");
  await p.locator('input[name="device-label"]').fill(device);
  await p.getByRole("button", { name: "登录", exact: true }).click();
  await expect(
    p.getByRole("button", { name: "登录", exact: true }),
  ).toBeHidden();
  await p.request.patch("/api/prefs", {
    data: { language: "zh-Hans", push_prompt: "off" },
  });
  await p.goto("/workspaces");
  await expect(p.getByTestId("new-ws")).toBeVisible();
}

async function choose(p, id, val) {
  await p.getByTestId(id).click();
  await p.getByTestId(`${id}-option-${val}`).click();
}

async function themed(p, name, folder = images) {
  await p.evaluate(() => document.fonts.ready);
  for (const theme of ["light", "dark"]) {
    await p.evaluate(
      (t) => (document.documentElement.dataset.theme = t),
      theme,
    );
    await p.waitForTimeout(250);
    await p.screenshot({ path: `${folder}/${name}-${theme}.png` });
  }
  await p.evaluate(() => (document.documentElement.dataset.theme = "light"));
}

async function look(name, action, p = page) {
  try {
    await action();
    await p.waitForTimeout(400);
    await themed(p, name, reference);
  } catch (e) {
    console.warn(`No reference picture ${name}: ${e.message.split("\n")[0]}`);
  }
}

try {
  await login(page, "MacBook");
  await login(phone, "iPhone");

  // Create workspace
  await page.getByTestId("new-ws").click();
  await page.getByTestId("ws-name").fill("issue-board");
  await page.getByTestId("create-ws").click();
  const card = page.getByTestId("ws-card").filter({ hasText: "issue-board" });
  await expect(card.getByText(/运行中|Running/)).toBeVisible({
    timeout: 90000,
  });
  const wsURL = await card
    .getByRole("link", { name: "issue-board", exact: true })
    .getAttribute("href");

  // Connect domestic agents only: Kimi, GLM, DeepSeek
  await page.goto("/settings/agents");
  const accounts = page.getByTestId("own-accounts");
  await expect(accounts).toHaveAttribute("aria-busy", "false");
  for (const agent of ["kimi", "glm", "deepseek"]) {
    const row = accounts.getByTestId(`account-${agent}`);
    await row.getByTestId(`connect-${agent}`).click();
    await page.getByTestId("connect-key").click();
    await page.getByTestId("api-key").fill(`sk-test-${agent}-0123456789abcdef`);
    await page.getByTestId("save-key").click();
    await expect(page.getByTestId("connected")).toBeVisible();
    await expect(page.getByTestId("connect-dialog")).toBeHidden();
    await expect(row.getByText(/已连接|Connected/)).toBeVisible();
  }

  // Seed domestic agent sessions in sidebar
  for (const [agent, prompt, title] of [
    ["deepseek", "审查服务端接口的错误处理逻辑。", "审查接口错误处理"],
    ["glm", "检查问题看板的键盘导航与焦点可见性。", "检查键盘导航"],
  ]) {
    await page.goto(wsURL);
    await choose(page, "agent-select", agent);
    await page.getByTestId("new-prompt").fill(prompt);
    await page.getByTestId("create-session").click();
    await expect(page.getByTestId("msg-assistant").last()).toBeVisible();
    await page.getByTestId("session-title-rename").click();
    await page.getByTestId("session-title-input").fill(title);
    await page.getByTestId("session-title-input").press("Enter");
  }

  // Main task with Kimi (K3-256k) in Ask first mode
  const prompt = "为问题看板添加状态筛选功能，并补充单元测试。";
  await page.goto(wsURL);
  await choose(page, "agent-select", "kimi");
  await choose(page, "mode-select", "ask");
  await page.getByTestId("new-prompt").fill(prompt);
  await themed(page, "new-session", reference);
  await page.getByTestId("create-session").click();
  await expect(page.getByTestId("approve")).toBeVisible();
  await page.getByTestId("open-diff").first().click();
  const session = page.url();
  await page.getByTestId("session-title-rename").click();
  await page.getByTestId("session-title-input").fill("添加状态筛选");
  await page.getByTestId("session-title-input").press("Enter");
  await expect(page.getByTestId("diff-view")).toBeVisible();

  const resize = page.getByTestId("dock-resize");
  await resize.focus();
  for (let i = 0; i < 5; i++) await resize.press("ArrowRight");
  await resize.evaluate((el) => el.blur());
  await expect(
    page.getByTestId("session-meta").getByText("Kimi", { exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("model-picker")).toContainText("K3-256k");
  await themed(page, "session-approval");

  // Phone approval view
  await phone.goto(session);
  await expect(phone.getByTestId("approve")).toBeVisible();
  await themed(phone, "phone-approval");

  // Approve from phone
  await phone.getByTestId("approve").click();
  await expect(
    phone.getByText("4 项筛选测试全部通过", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText("4 项筛选测试全部通过", { exact: false }),
  ).toBeVisible();
  await themed(phone, "phone-done", reference);
  await mobile.close();

  // Expand turn fold & shell output
  const fold = page.getByTestId("turn-fold").first();
  if (await fold.isVisible()) await fold.click();

  const replies = (
    await page
      .getByTestId("msg-assistant")
      .evaluateAll((els) => els.map((el) => el.innerText || el.textContent))
  ).map((text) => text.trim());
  if (replies.some((text) => !text))
    throw new Error("an agent reply was read as empty");

  const shell = page.getByTestId("tool-card").filter({ hasText: "npm test" });
  if (!(await shell.locator("pre").last().isVisible()))
    await shell.getByRole("button").first().click();
  await expect(shell.locator("pre").last()).toContainText("pass 4");
  const testOutput = await shell.locator("pre").last().innerText();
  await shell
    .locator("pre")
    .last()
    .evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page
    .getByTestId("change-row")
    .filter({ hasText: "filter.test.mjs" })
    .click();
  await themed(page, "session-done");

  await look("files", () => page.getByTestId("dock-tab-files").click());
  await look("terminal", () => page.getByTestId("dock-tab-terminal").click());

  // Ports & Preview
  await page.getByTestId("dock-tab-ports").click();
  const open = page
    .locator('[data-testid="port-row"][data-port="4173"]')
    .getByTestId("port-preview");
  await expect(open).toBeVisible();
  await themed(page, "ports");

  const popup = desktop.waitForEvent("page");
  await open.click();
  const preview = await popup;
  await expect(
    preview.getByRole("heading", { name: "稳步推进每一次交付。" }),
  ).toBeVisible();
  await preview.setViewportSize({ width: 1440, height: 900 });
  await themed(preview, "preview");
  for (const [name, count] of [
    ["进行中", 3],
    ["已完成", 3],
    ["全部问题", 6],
  ]) {
    await preview.getByRole("button", { name, exact: true }).click();
    await expect(preview.locator("article:visible")).toHaveCount(count);
  }
  await preview.close();

  // Workspaces & Security
  await page.goto("/workspaces");
  await expect(page.getByTestId("ws-card")).toBeVisible();
  await themed(page, "workspaces");

  await page.goto("/settings/security");
  await page.getByRole("heading", { name: "密码", exact: true }).waitFor();
  await themed(page, "security");

  // Benchyard tools with GLM: ask_person, sessions_message -> Kimi, request_secret
  await writeFile(
    `${out}/kimi-session.txt`,
    new URL(session).pathname.split("/").filter(Boolean).at(-1),
  );
  await page.goto(wsURL);
  await choose(page, "agent-select", "glm");
  await page
    .getByTestId("new-prompt")
    .fill("新的报表服务应该使用哪个数据库？请询问我。");
  await page.getByTestId("create-session").click();
  const bar = page.getByTestId("question-bar");
  await expect(bar).toContainText("有问题需要你回答", { timeout: 60000 });
  const planning = page.url();
  await page.getByTestId("session-title-rename").click();
  await page.getByTestId("session-title-input").fill("规划报表服务");
  await page.getByTestId("session-title-input").press("Enter");
  await page.getByTestId("layout-chat").check({ force: true });
  await themed(page, "agent-question");

  await bar
    .getByTestId("question-option")
    .filter({ hasText: "PostgreSQL" })
    .click();
  await bar.getByTestId("question-send").click();
  await expect(
    page.getByText("我将基于 PostgreSQL 来规划报表服务"),
  ).toBeVisible({ timeout: 60000 });

  const say = async (text) => {
    await page.getByTestId("composer").fill(text);
    await page.getByTestId("send").click();
  };
  await say("请让 Kimi 会话重新运行筛选测试。");
  await expect(
    page.getByText("它会在自己的会话中回复结果", { exact: false }),
  ).toBeVisible({ timeout: 60000 });
  await themed(page, "agent-message-sent", reference);

  await page.goto(session);
  await expect(
    page
      .getByTestId("msg-assistant")
      .filter({ hasText: "4 项筛选测试依然全部通过" }),
  ).toBeVisible({ timeout: 90000 });
  await page.getByTestId("layout-chat").check({ force: true });
  await themed(page, "agents-together");

  await page.goto(planning);
  await say("将问题看板的异常日志上报到监控平台。");
  const form = page.getByTestId("secret-request");
  await expect(form).toBeVisible({ timeout: 60000 });
  await page.getByTestId("layout-chat").check({ force: true });
  await themed(page, "agent-secret");
  await form.getByTestId("secret-request-refuse").click();
  await expect(form).toHaveCount(0);

  // Crop small-screen hero detail from session-approval
  await cropHeroDetails({ dockWidth: 480 });

  // Build content/demo.json from the real run
  const wsDirs = await readdir(`${dataDir}/workspaces`);
  const project = `${dataDir}/workspaces/${wsDirs[0]}/project`;
  const names = ["filter.mjs", "filter.test.mjs", "index.html"];
  const source = JSON.parse(await readFile(`${out}/source.json`, "utf8"));
  const git = (...args) =>
    execFileSync("git", ["-C", project, ...args], { encoding: "utf8" });

  const demo = {
    source: { commit: source.commit, recorded: source.recorded },
    prompt,
    agent: {
      id: "kimi",
      name: "Kimi",
      model: "K3-256k",
      mode: "先询问",
    },
    replies,
    project: "/workspace/issue-board",
    changes: names.map((name) => {
      const [added, removed] = git("diff", "--numstat", "--", name).split(
        /\s+/,
      );
      return {
        name,
        added: +added,
        removed: +removed,
        diff: git("diff", "--", name),
      };
    }),
    files: Object.fromEntries(
      await Promise.all(
        git("ls-files")
          .trim()
          .split("\n")
          .map(async (name) => [
            name,
            await readFile(`${project}/${name}`, "utf8"),
          ]),
      ),
    ),
    test: {
      command: "npm test",
      reason: "运行问题看板筛选器测试",
      output: testOutput,
    },
    port: 4173,
  };
  await writeFile(
    new URL("../content/demo.json", import.meta.url),
    JSON.stringify(demo, null, 2) + "\n",
  );
  await writeFile(`${out}/session.json`, JSON.stringify({ session, wsURL }));
  console.log(
    "Captured the real Chinese benchyard-cn UI (Kimi/GLM/DeepSeek), tried the filters, and wrote content/demo.json.",
  );
} catch (e) {
  await page.screenshot({ path: `${out}/capture-error.png` }).catch(() => {});
  await writeFile(
    `${out}/capture-error.txt`,
    await page
      .locator("body")
      .innerText()
      .catch(() => String(e)),
  );
  throw e;
} finally {
  await browser.close();
}
