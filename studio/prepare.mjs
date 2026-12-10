// Prepare deterministic demo binaries from benchyard-cn's test agents.
// No application source is changed; generated binaries stay in studio/output/.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const app =
  process.env.BENCHYARD_SOURCE ||
  fileURLToPath(new URL("../../benchyard-cn/", import.meta.url));
const studioDir = fileURLToPath(new URL(".", import.meta.url));
const arch =
  process.env.DEMO_ARCH || (process.arch === "arm64" ? "arm64" : "amd64");

await mkdir(`${root}/studio/output/bin`, { recursive: true });

let go = await readFile(`${app}/internal/testutil/fakecodex/main.go`, "utf8");
go = go
  .replace('"github.com/benchyard/benchyard/internal/testutil/fakeimg"', "")
  .replaceAll("fakeimg.PNG()", "[]byte{}");

const demoCases = `
\tcase strings.Contains(text, "重新运行 npm test"):
\t\trun := exec.Command("npm", "test")
\t\trun.Dir = cwd
\t\tif run.Run() == nil {
\t\t\tmessage(t, []string{"我已重新运行 npm test：4 项筛选测试依然全部通过。"})
\t\t} else {
\t\t\tmessage(t, []string{"我已重新运行 npm test，测试未通过。"})
\t\t}
\tcase text == "检查问题看板的键盘导航与焦点可见性。":
\t\tmessage(t, []string{"已检查所有筛选按钮和列表项的焦点顺序：键盘 Tab 切换与 aria-pressed 状态均保持一致。"})
\tcase text == "为问题看板添加状态筛选功能，并补充单元测试。":
\t\tmessage(t, []string{"我来为问题看板添加状态筛选功能，保持问题数量实时同步，并编写对应的筛选单元测试。"})
\t\ttime.Sleep(1500 * time.Millisecond)
\t\tif out, err := exec.Command("node", studioFixture("setup.mjs"), cwd).CombinedOutput(); err != nil { return fmt.Errorf("fixture: %s: %w", out, err) }
\t\tif out, err := exec.Command("node", studioFixture("apply.mjs"), cwd).CombinedOutput(); err != nil { return fmt.Errorf("apply: %s: %w", out, err) }
\t\tfor _, name := range []string{"filter.mjs", "filter.test.mjs", "index.html"} {
\t\t\tdiff, _ := exec.Command("git", "-C", cwd, "diff", "--", name).Output()
\t\t\titem := map[string]any{"type": "fileChange", "id": "patch-" + newID(), "status": "completed", "changes": []any{map[string]any{"path": filepath.Join(cwd, name), "kind": map[string]any{"type": "update"}, "diff": string(diff)}}}
\t\t\tnotify("item/started", map[string]any{"threadId": thread, "turnId": t.id, "item": item})
\t\t\tnotify("item/completed", map[string]any{"threadId": thread, "turnId": t.id, "item": item})
\t\t}
\t\tmessage(t, []string{"筛选逻辑与测试已就绪。请批准运行 npm test，验证 4 项筛选用例后再预览运行效果。"})
\t\ttime.Sleep(1500 * time.Millisecond)
\t\tif err := act(ctx, t, "tool: npm test"); err != nil { return err }
\t\tif b, _ := os.ReadFile(filepath.Join(cwd, ".test-passed")); string(b) == "yes" {
\t\t\tmessage(t, []string{"已完成状态筛选功能。\\n\\n- 「全部问题」「进行中」「已完成」视图均会同步更新问题数量。\\n- 4 项筛选测试全部通过，包含空看板边界场景。\\n- 共修改 3 个文件。\\n\\n可在「端口」面板打开 4173 端口，直接体验更新后的问题看板。"})
\t\t}
\tcase text == "新的报表服务应该使用哪个数据库？请询问我。":
\t\tout, err := callWorkspaceMCP(t, "ask_person", map[string]any{
\t\t\t"questions": []any{map[string]any{
\t\t\t\t"question": "新的报表服务应该使用哪种数据库？",
\t\t\t\t"header":   "数据库选型",
\t\t\t\t"options": []any{
\t\t\t\t\tmap[string]any{"label": "PostgreSQL", "description": "与问题看板现有数据库保持一致。"},
\t\t\t\t\tmap[string]any{"label": "SQLite", "description": "单文件存储，无需额外部署数据库服务。"},
\t\t\t\t},
\t\t\t}},
\t\t})
\t\tif err != nil { return err }
\t\tif strings.Contains(out, "PostgreSQL") {
\t\t\tmessage(t, []string{"收到，我将基于 PostgreSQL 来规划报表服务。"})
\t\t} else {
\t\t\tmessage(t, []string{"收到你的选择：" + out})
\t\t}
\tcase text == "请让 Kimi 会话重新运行筛选测试。":
\t\tidBytes, _ := os.ReadFile(filepath.Join(studioRoot(), "output", "kimi-session.txt"))
\t\t_, err := callWorkspaceMCP(t, "sessions_message", map[string]any{
\t\t\t"session": strings.TrimSpace(string(idBytes)),
\t\t\t"text":    "请重新运行 npm test，并告诉我 4 项筛选测试是否仍然全部通过。",
\t\t})
\t\tif err != nil { return err }
\t\tmessage(t, []string{"已通知 Kimi 会话重新运行筛选测试，它会在自己的会话中回复结果。"})
\tcase text == "将问题看板的异常日志上报到监控平台。":
\t\tout, err := callWorkspaceMCP(t, "request_secret", map[string]any{
\t\t\t"name":    "MONITOR_API_KEY",
\t\t\t"purpose": "用于将问题看板的异常日志上报至你的监控项目。",
\t\t\t"hosts":   []any{"monitor.example.cn"},
\t\t})
\t\tif err != nil { return err }
\t\tif strings.Contains(strings.ToLower(out), "didn") || strings.Contains(strings.ToLower(out), "refus") || strings.Contains(strings.ToLower(out), "declin") {
\t\t\tmessage(t, []string{"明白，暂时先不接入异常监控上报。"})
\t\t} else {
\t\t\tmessage(t, []string{"已保存监控密钥：" + out})
\t\t}
`;

const mcpHelper = `
func studioRoot() string {
\tif v := os.Getenv("STUDIO_ROOT"); v != "" {
\t\treturn v
\t}
\treturn ${JSON.stringify(studioDir)}
}

func studioFixture(name string) string {
\treturn filepath.Join(studioRoot(), "fixture", name)
}

type demoMCPClient struct {
\tmu  sync.Mutex
\tin  io.WriteCloser
\tout *bufio.Scanner
\tid  int
}

var workspaceMCP *demoMCPClient

func startWorkspaceMCP() (*demoMCPClient, error) {
\tmu.Lock()
\tconf := threadConf
\tmu.Unlock()
\tvar command string
\tvar args []string
\tvar envMap map[string]string
\t_ = json.Unmarshal(conf["mcp_servers.benchyard-workspace.command"], &command)
\t_ = json.Unmarshal(conf["mcp_servers.benchyard-workspace.args"], &args)
\t_ = json.Unmarshal(conf["mcp_servers.benchyard-workspace.env"], &envMap)
\tif command == "" {
\t\treturn nil, fmt.Errorf("benchyard-workspace MCP server not configured")
\t}
\tcmd := exec.Command(command, args...)
\tcmd.Env = os.Environ()
\tfor k, v := range envMap {
\t\tcmd.Env = append(cmd.Env, k+"="+v)
\t}
\tcmd.Stderr = os.Stderr
\tin, err := cmd.StdinPipe()
\tif err != nil { return nil, err }
\toutR, err := cmd.StdoutPipe()
\tif err != nil { return nil, err }
\tif err := cmd.Start(); err != nil { return nil, err }
\tsc := bufio.NewScanner(outR)
\tsc.Buffer(make([]byte, 1<<20), 16<<20)
\tc := &demoMCPClient{in: in, out: sc}
\tif _, err := c.call("initialize", map[string]any{
\t\t"protocolVersion": "2025-11-25",
\t\t"capabilities":    map[string]any{},
\t\t"clientInfo":      map[string]any{"name": "democodex", "version": "0"},
\t}); err != nil {
\t\treturn nil, err
\t}
\tb, _ := json.Marshal(map[string]any{"jsonrpc": "2.0", "method": "notifications/initialized"})
\t_, _ = c.in.Write(append(b, '\\n'))
\treturn c, nil
}

func (c *demoMCPClient) call(method string, params any) (json.RawMessage, error) {
\tc.mu.Lock()
\tdefer c.mu.Unlock()
\tc.id++
\tb, _ := json.Marshal(map[string]any{"jsonrpc": "2.0", "id": c.id, "method": method, "params": params})
\tif _, err := c.in.Write(append(b, '\\n')); err != nil { return nil, err }
\tfor c.out.Scan() {
\t\tvar r struct {
\t\t\tID     *int            \`json:"id"\`
\t\t\tResult json.RawMessage \`json:"result"\`
\t\t\tError  *struct {
\t\t\t\tMessage string \`json:"message"\`
\t\t\t} \`json:"error"\`
\t\t}
\t\tif json.Unmarshal(c.out.Bytes(), &r) != nil || r.ID == nil || *r.ID != c.id {
\t\t\tcontinue
\t\t}
\t\tif r.Error != nil {
\t\t\treturn nil, fmt.Errorf("%s", r.Error.Message)
\t\t}
\t\treturn r.Result, nil
\t}
\treturn nil, fmt.Errorf("mcp closed")
}

func callWorkspaceMCP(t *turnState, tool string, args map[string]any) (string, error) {
\tif workspaceMCP == nil {
\t\tc, err := startWorkspaceMCP()
\t\tif err != nil { return "", err }
\t\tworkspaceMCP = c
\t}
\titem := map[string]any{"type": "mcpToolCall", "id": "mcp-" + newID(), "server": "benchyard-workspace", "tool": tool, "status": "inProgress", "arguments": args}
\tnotify("item/started", map[string]any{"threadId": thread, "turnId": t.id, "item": item})
\traw, err := workspaceMCP.call("tools/call", map[string]any{"name": tool, "arguments": args})
\tif err != nil {
\t\titem["status"], item["error"] = "failed", map[string]any{"message": err.Error()}
\t\tnotify("item/completed", map[string]any{"threadId": thread, "turnId": t.id, "item": item})
\t\treturn "", err
\t}
\tvar r struct {
\t\tContent []struct {
\t\t\tText string \`json:"text"\`
\t\t} \`json:"content"\`
\t}
\t_ = json.Unmarshal(raw, &r)
\tvar texts []string
\tfor _, x := range r.Content { texts = append(texts, x.Text) }
\tout := strings.Join(texts, "\\n")
\titem["status"], item["result"] = "completed", map[string]any{"content": []any{map[string]any{"type": "text", "text": out}}}
\tnotify("item/completed", map[string]any{"threadId": thread, "turnId": t.id, "item": item})
\treturn out, nil
}
`;

go = go.replace(
  "func act(ctx context.Context, t *turnState, text string) error {\n\tswitch {",
  "func act(ctx context.Context, t *turnState, text string) error {\n\tswitch {" +
    demoCases,
);
go = go.replace("fakecodex wants to run a command", "运行问题看板筛选器测试");
go = go.replaceAll("Done. I ran ", "已完成命令 ");
go = go + mcpHelper;

await mkdir(`${root}/studio/output/democodex`, { recursive: true });
await writeFile(`${root}/studio/output/democodex/main.go`, go);
await writeFile(
  `${root}/studio/output/democodex/state.go`,
  await readFile(`${app}/internal/testutil/fakecodex/state.go`, "utf8"),
);
execFileSync(
  "go",
  [
    "build",
    "-o",
    `${root}/studio/output/bin/democodex`,
    `${root}/studio/output/democodex/main.go`,
    `${root}/studio/output/democodex/state.go`,
  ],
  {
    env: {
      ...process.env,
      GOOS: "linux",
      GOARCH: arch,
      CGO_ENABLED: "0",
    },
    stdio: "inherit",
  },
);

await writeFile(
  `${root}/studio/output/source.json`,
  JSON.stringify(
    {
      commit: execFileSync("git", ["-C", app, "rev-parse", "HEAD"], {
        encoding: "utf8",
      }).trim(),
      recorded: new Date().toISOString().slice(0, 10),
      scripted: true,
    },
    null,
    2,
  ),
);
console.log("Prepared democodex and source.json.");
