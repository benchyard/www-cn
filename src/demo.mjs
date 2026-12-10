// 首页交互回放：基于真实运行数据（content/demo.json）绘制的会话界面。
// 静态渲染完整会话以保证无脚本可读，src/site.js 负责分步播放。
import { readFileSync } from "node:fs";
import { agentMark } from "./agents.mjs";
export const data = JSON.parse(
  readFileSync(new URL("../content/demo.json", import.meta.url), "utf8"),
);
// 剔除与任务无关的 npm 升级提示与 Node 代理警告。
data.test.output = data.test.output
  .split("\n")
  .filter(
    (line) =>
      !/^npm notice|^#? ?\(node:\d+\) \[UNDICI-EHPA\]|^#? ?\(Use `node --trace-warnings/.test(
        line,
      ),
  )
  .join("\n")
  .trim();
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** 问题看板内联版：将导入的 filter.mjs 合并进页面以供沙箱 iframe 运行。 */
export function board() {
  const page = data.files["index.html"];
  const from = "import { filterIssues } from './filter.mjs';";
  if (!page.includes(from))
    throw new Error("the captured board no longer imports its filter");
  return page
    .replace('<script type="module">', "<script>")
    .replace(
      from,
      data.files["filter.mjs"].replace("export function", "function"),
    )
    .replace("<title>", '<meta name="robots" content="noindex" /><title>');
}

const icon = (d, extra = "") =>
  `<svg class="rp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${extra}>${d}</svg>`;
const icons = {
  check: icon('<path d="M20 6 9 17l-5-5"/>'),
  chevron: icon('<path d="m9 18 6-6-6-6"/>'),
  file: icon(
    '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h6"/>',
  ),
  changes: icon(
    '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M9 10h6M12 13V7M9 17h6"/>',
  ),
  folder: icon(
    '<path d="M6 14l1.5-2.9A2 2 0 0 1 9.2 10H20a2 2 0 0 1 1.9 2.5l-1.5 6a2 2 0 0 1-2 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.7.9l.8 1.2a2 2 0 0 0 1.7.9H18a2 2 0 0 1 2 2v2"/>',
  ),
  terminal: icon(
    '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m7 11 2-2-2-2M11 13h4"/>',
  ),
  ports: icon(
    '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 9v6a3 3 0 0 0 3 3h6M18 15V9a3 3 0 0 0-3-3h-1"/>',
  ),
  chat: icon(
    '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  ),
  laptop: icon(
    '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.3 2.6A1 1 0 0 1 20.4 20H3.6a1 1 0 0 1-.9-1.4L4 16"/>',
  ),
  play: `<svg class="rp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12.5-7.5a1 1 0 0 0 0-1.8L8.5 3.6A1 1 0 0 0 7 4.5z"/></svg>`,
  open: icon(
    '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  ),
  close: icon('<path d="M18 6 6 18M6 6l12 12"/>'),
  edit: icon(
    '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>',
  ),
  bell: icon(
    '<path d="M10.3 21a1.9 1.9 0 0 0 3.4 0M3.3 15.3A1 1 0 0 0 4 17h16a1 1 0 0 0 .7-1.7C19.4 14 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.4 6-2.7 7.3"/>',
  ),
  clock: icon(
    '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/><circle cx="15" cy="15" r="3"/>',
  ),
  book: icon(
    '<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  ),
  key: icon(
    '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m11 12 9-9M16 7l3 3"/>',
  ),
  search: icon('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
};

function diffRows(diff) {
  const rows = [];
  let a = 0,
    b = 0;
  for (const line of diff.replace(/\n$/, "").split("\n")) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (hunk) {
      a = +hunk[1];
      b = +hunk[2];
      rows.push(
        `<tr class="rp-hunk"><td></td><td></td><td>${esc(hunk[0])}</td></tr>`,
      );
    } else if (!a && !b) continue;
    else if (line.startsWith("+"))
      rows.push(
        `<tr class="rp-add"><td></td><td>${b++}</td><td>+ ${esc(line.slice(1))}</td></tr>`,
      );
    else if (line.startsWith("-"))
      rows.push(
        `<tr class="rp-del"><td>${a++}</td><td></td><td>- ${esc(line.slice(1))}</td></tr>`,
      );
    else if (!line.startsWith("\\"))
      rows.push(
        `<tr><td>${a++}</td><td>${b++}</td><td>  ${esc(line.slice(1))}</td></tr>`,
      );
  }
  return rows.join("");
}

const sessions = [
  ["kimi", "添加状态筛选", true],
  ["glm", "规划报表服务"],
  ["glm", "检查键盘导航"],
  ["deepseek", "审查接口错误处理"],
];
const paragraphs = (text) => {
  const lines = text.split("\n").filter(Boolean);
  if (lines.length < 4) return lines.map((l) => `<p>${esc(l)}</p>`).join("");
  return `<p>${esc(lines[0])}</p><ul>${lines
    .slice(1, -1)
    .map((l) => `<li>${esc(l)}</li>`)
    .join("")}</ul><p>${esc(lines.at(-1))}</p>`;
};
const approval = (where) => {
  const whereLabel = where === "phone" ? "手机端" : "桌面端";
  return `<div class="rp-approval" data-approval hidden><p class="rp-approval-title">需要批准</p><p class="rp-command"><b>Shell</b> ${esc(data.test.command)}</p><div class="rp-approval-actions"><button type="button" class="rp-deny" data-deny="${where}">拒绝<span class="visually-hidden">在${whereLabel}拒绝 ${esc(data.test.command)}</span></button><button type="button" class="rp-approve" data-approve="${where}">批准<span class="visually-hidden">在${whereLabel}批准 ${esc(data.test.command)}</span></button></div></div>`;
};
const shell = (output) =>
  `<div class="rp-card rp-shell" data-at="6" data-shell data-state="done"><div class="rp-card-head">${icons.chevron}<b>Shell</b><code>${esc(data.test.command)}</code><span class="rp-tick">${icons.check}</span></div>${output ? `<div class="rp-shell-body"><pre class="rp-cmd">$ ${esc(data.test.command)}</pre><dl><dt>cwd</dt><dd>${esc(data.project)}</dd><dt>reason</dt><dd>${esc(data.test.reason)}</dd></dl><pre class="rp-out" data-output tabindex="0" aria-label="${esc(data.test.command)} 输出">${esc(data.test.output)}</pre></div>` : ""}<p class="rp-card-foot" data-shell-note>已在 iPhone 上批准</p></div>`;

export function demo(boardHref) {
  const [intro, ready, ran, done] = data.replies;
  const total = data.changes.reduce(
    (n, c) => [n[0] + c.added, n[1] + c.removed],
    [0, 0],
  );
  const edits = data.changes
    .map(
      (c, i) =>
        `<div class="rp-card" data-at="${3 + i}" data-edit="${i}"><div class="rp-card-head">${icons.chevron}<b>Edit</b><code>update ${esc(data.project)}/${esc(c.name)}</code><span class="rp-tick">${icons.check}</span></div><p class="rp-chip">${icons.file}${esc(c.name)}</p></div>`,
    )
    .join("");
  const tabs = [
    ["chat", "聊天", icons.chat],
    [
      "changes",
      `更改 <span data-count>· ${data.changes.length}</span>`,
      icons.changes,
    ],
    ["files", "文件", icons.folder],
    ["terminal", "终端", icons.terminal],
    ["ports", "端口", icons.ports],
  ]
    .map(
      ([id, label, glyph]) =>
        `<button type="button" role="tab" id="rp-tab-${id}" aria-controls="rp-panel-${id}" aria-selected="${id === "changes"}" data-tab="${id}">${glyph}<span>${label}</span></button>`,
    )
    .join("");
  const names = Object.keys(data.files);
  return `<div class="rp" data-replay data-dock="changes" data-view="chat" data-board="${boardHref}">
 <div class="rp-window" role="group" aria-label="Benchyard 会话交互演示（示例数据）">
  <div class="rp-side" aria-hidden="true"><p class="rp-who"><span class="rp-avatar">L</span><span><b>linxiao</b><small>Benchyard</small></span>${icons.bell}</p><p class="rp-search">${icons.search}搜索会话</p><p class="rp-new">${icons.edit}新建会话</p><p class="rp-page">${icons.clock}定时任务</p><p class="rp-page">${icons.book}规则、技能与工具</p><p class="rp-page">${icons.key}Secret</p><p class="rp-label">工作区</p><p class="rp-ws">issue-board<i></i></p><ul>${sessions.map(([agent, title, current]) => `<li${current ? ' class="rp-current"' : ""}>${agentMark(agent)}<span>${title}</span></li>`).join("")}</ul></div>
  <div class="rp-head"><span class="rp-agent">${agentMark(data.agent.id)}</span><div><p class="rp-title">添加状态筛选</p></div><span class="rp-pill" data-pill data-kind="idle">空闲</span></div>
  <div class="rp-tabs" role="tablist" aria-label="会话面板">${tabs}</div>
  <div class="rp-chat" id="rp-panel-chat" role="tabpanel" aria-labelledby="rp-tab-chat">
   <div class="rp-scroll" data-scroll>
    <div class="rp-log" data-log>
     <p class="rp-user" data-at="1">${esc(data.prompt)}</p>
     <div class="rp-say" data-at="2" data-stream>${paragraphs(intro)}</div>
     ${edits}
     <div class="rp-say" data-at="6" data-stream>${paragraphs(ready)}</div>
     ${shell(true)}
     <div class="rp-say" data-at="8">${paragraphs(ran)}</div>
     <div class="rp-say" data-at="8">${paragraphs(done)}</div>
    </div>
   </div>
   ${approval("desktop")}
   <div class="rp-composer"><div class="rp-composer-box"><p data-composer data-idle="告诉智能体要做什么" data-busy="排队发送后续消息，或引导">告诉智能体要做什么</p><div class="rp-composer-meta"><span>${agentMark(data.agent.id)}${esc(data.agent.name)}</span><span>${esc(data.agent.mode)}<span aria-hidden="true">⌄</span></span><span>${esc(data.agent.model)}<span aria-hidden="true">⌄</span></span></div></div></div>
   <button type="button" class="rp-start" data-start hidden>${icons.play}<span>播放任务演示</span></button>
  </div>
  <div class="rp-dock">
   <div class="rp-panel" id="rp-panel-changes" role="tabpanel" aria-labelledby="rp-tab-changes" data-panel="changes">
    <p class="rp-panel-note" data-empty hidden>暂无文件更改。</p>
    <ul class="rp-rows">${data.changes.map((c, i) => `<li data-at="${3 + i}"><button type="button" data-change="${i}" aria-pressed="${i === 0}"><b>M</b><span>${esc(c.name)}</span><span class="rp-plus">+${c.added}</span><span class="rp-minus">−${c.removed}</span></button></li>`).join("")}</ul>
    ${data.changes.map((c, i) => `<div class="rp-diff" data-diff="${i}"${i ? " hidden" : ""} data-at="${3 + i}"><p class="rp-path">${esc(c.name)}</p><div class="rp-code" tabindex="0" role="region" aria-label="${esc(c.name)} 的代码更改"><table><tbody>${diffRows(c.diff)}</tbody></table></div></div>`).join("")}
   </div>
   <div class="rp-panel" id="rp-panel-files" role="tabpanel" aria-labelledby="rp-tab-files" data-panel="files">
    <ul class="rp-tree">${names.map((name, i) => `<li><button type="button" data-file="${i}" aria-pressed="${i === 1}">${icons.file}<span>${esc(name)}</span></button></li>`).join("")}</ul>
    ${names.map((name, i) => `<div class="rp-file" data-fileview="${i}"${i === 1 ? "" : " hidden"}><p class="rp-path">${esc(name)}</p><pre class="rp-code" tabindex="0" aria-label="${esc(name)}">${esc(data.files[name])}</pre></div>`).join("")}
   </div>
   <div class="rp-panel" id="rp-panel-terminal" role="tabpanel" aria-labelledby="rp-tab-terminal" data-panel="terminal">
    <p class="rp-panel-note">已批准命令的真实执行记录。此处演示终端不接收交互输入。</p>
    <pre class="rp-term" tabindex="0" aria-label="录制的终端输出">$ ${esc(data.test.command)}\n${esc(data.test.output)}</pre>
   </div>
   <div class="rp-panel" id="rp-panel-ports" role="tabpanel" aria-labelledby="rp-tab-ports" data-panel="ports">
    <p class="rp-panel-note">此工作区中正在监听的服务。</p>
    <div class="rp-port"><b>${data.port}</b><code>node server.mjs</code><button type="button" data-open>${icons.open}在浏览器中打开</button></div>
    <p class="rp-panel-note">打开智能体修改后的问题看板。本页在沙箱框架内运行；真实控制台中将在仅您本人可访问的独立地址打开。</p>
   </div>
  </div>
  <div class="rp-phone" data-phone aria-label="手机端同步会话视图" hidden>
   <div class="rp-phone-screen">
    <p class="rp-phone-head"><b>添加状态筛选</b><span class="rp-pill" data-kind="approval">需要批准</span></p>
    <p class="rp-driving">${icons.laptop}<span>当前由 <b>MacBook</b> 主导，在此发消息即可接管。</span></p>
    <div class="rp-say">${paragraphs(ready)}</div>
    <div class="rp-card rp-shell" data-state="waiting"><div class="rp-card-head">${icons.chevron}<b>Shell</b><code>${esc(data.test.command)}</code></div><p class="rp-card-foot">等待批准</p></div>
    ${approval("phone")}
    <p class="rp-phone-files"><b>${data.changes.length} 个文件已更改</b><span class="rp-plus">+${total[0]}</span><span class="rp-minus">−${total[1]}</span></p>
   </div>
  </div>
  <div class="rp-browser" data-browser hidden><p class="rp-browser-bar"><span>issue-board，端口 ${data.port}</span><button type="button" data-close>${icons.close}<span>关闭预览</span></button></p></div>
 </div>
 <div class="rp-controls" data-controls><button type="button" data-play>播放</button><button type="button" data-skip>跳到结尾</button><button type="button" data-again hidden>再次请求批准</button><p class="rp-status" role="status" data-status></p></div>
</div>`;
}
