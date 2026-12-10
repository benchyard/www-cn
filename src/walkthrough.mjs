import { deviceSetup } from "../content/device-setup.mjs";
import { mark } from "./brand.mjs";
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
function scene(device, step) {
  const app = `<span class="setup-app-icon">${mark}</span><span>Benchyard</span>`;
  const views = [
    `<div class="setup-browser"><span class="setup-address">console.benchyard.cn</span><div class="setup-project"><span class="setup-brand">${mark} Benchyard</span><strong>issue-board</strong><span>智能体会话 · 需要批准</span></div></div>`,
    `<div class="setup-menu"><span>${device.id === "mac" ? "Safari · 文件" : "Safari · 共享"}</span><strong>${device.action} <span>＋</span></strong><span class="setup-confirm">添加</span></div>`,
    `<div class="setup-launch ${device.id === "mac" ? "setup-dock" : "setup-home"}"><span class="setup-placeholder"></span><span class="setup-app">${app}</span><span class="setup-placeholder"></span></div>`,
    `<div class="setup-permission"><span class="setup-app-icon">${mark}</span><strong>Benchyard 通知</strong><span>先在 Benchyard 内开启，再于此设备上允许权限。</span><span class="setup-confirm">允许通知</span></div>`,
    `<div class="setup-alert"><span class="setup-brand">${mark} Benchyard</span><strong>需要批准</strong><span>添加状态筛选</span><span class="setup-confirm">打开会话 → 审查请求</span></div>`,
  ];
  return `<div class="setup-illustration">${views[step]}</div>`;
}
export function walkthrough({ expanded = false } = {}) {
  return `<details class="device-setup" id="device-setup" ${expanded ? "open" : ""}>
    <summary><strong>常驻程序坞，直达主屏幕。</strong><span>无需额外下载安装包。</span><span class="text-link">查看配置步骤 <span aria-hidden="true">↓</span></span></summary>
    <div class="setup-body" data-walkthrough><p class="caption">流程示意引导，非系统原生截图或真实推送录屏。</p>
    <div class="setup-select" role="group" aria-label="选择设备" hidden>${deviceSetup.map((d, i) => `<button type="button" data-device="${d.id}" aria-pressed="${i === 0}">${d.name}</button>`).join("")}</div>
    ${deviceSetup.map((d) => `<article class="setup-device" data-device-panel="${d.id}"><h3>${d.name}：${d.action}</h3><p class="note">${esc(d.requirement)}</p><ol class="setup-steps">${d.steps.map(([title, body, visual], i) => `<li data-setup-step><div class="setup-scene" aria-hidden="true">${scene(d, i)}<span class="setup-path">${esc(visual)}</span><span class="setup-counter">${d.name} · ${i + 1} / ${d.steps.length}</span></div><h4>${esc(title)}</h4><p>${esc(body)}</p></li>`).join("")}</ol><div class="setup-controls" hidden><button type="button" data-previous>上一步</button><span data-step-status aria-live="polite"></span><button type="button" data-next>下一步</button></div></article>`).join("")}
    <p class="note">通知依赖设备权限与您的个人设置。同时支持任务完成与失败提醒，送达受系统与网络条件影响。本官网不会向您申请通知权限。</p><p><a href="https://console.benchyard.cn">打开 Benchyard 控制台 →</a></p></div></details>`;
}
