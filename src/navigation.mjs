import { acahtiMark } from "./brand.mjs";

export const destinations = {
  trial: [
    ["/trial/", "联合试用总览（赠 5 席 + 20 点）"],
    ["/trial/#entries", "两大平台入口"],
    ["/trial/#steps", "三步极速上手"],
    ["/trial/#resources", "赠送资源与到期规则"],
  ],
  workflow: [
    ["/#workflow", "四步研发闭环"],
    ["/#demo", "私有预览交互回放"],
  ],
  acahti: [
    ["/#acahti", "Acahti 云托管联动"],
    ["/#acahti-sso", "一键 SSO 与凭据托管"],
    ["/#acahti-pool", "统一团队点数池"],
  ],
  pricing: [
    ["/#pricing", "定价方案"],
    ["/#pool-estimator", "费用与点数池测算"],
    ["/#pricing-usage", "点数计费说明"],
    ["/#offers", "试用与优惠"],
  ],
  workspace: [
    ["/#workspace", "工作区概览"],
    ["/#preview", "私有预览"],
    ["/#workspace-context", "会话与上下文"],
    ["/#workspace-operations", "定时与恢复"],
    ["/#workspace-tools", "工作台与工具"],
    ["/#workspace-machines", "规格与 sudo"],
    ["/#notifications", "消息通知"],
    ["/#device-setup", "Mac 与 iPhone 配置"],
  ],
  agents: [
    ["/#agents", "支持的国内智能体"],
    ["/guides/agents/#supported-agents", "密钥接入方式"],
    ["/guides/agents/", "智能体指南"],
  ],
  teams: [
    ["/#team-tools", "共享规则与工具"],
    ["/#team-usage", "团队密钥与用量"],
    ["/#team-ownership", "工作区归属边界"],
  ],
  business: [
    ["/#business", "托管服务"],
    ["/#business-infrastructure", "私有化部署"],
    ["/#business-contact", "联系我们"],
  ],
  security: [
    ["/#security-credentials", "凭据守护机制"],
    ["/#security-storage", "加密存储与访问边界"],
    ["/#security-isolation", "工作区隔离"],
    ["/guides/security/", "安全指南"],
  ],
};
export const topHref = (id) => (id === "trial" ? "/trial/" : `/#${id}`);
export const navLabel = (id, label) =>
  id === "trial"
    ? `<span class="nav-partner">${acahtiMark}<span class="partner-wordmark">Acahti</span><span>联合试用</span></span>`
    : label;
export function navigation(items, prefix) {
  return items
    .map(
      ([id, label]) =>
        `<li class="nav-item" data-nav-item><div class="nav-label"><a href="${topHref(id)}"${id === "trial" ? ' class="nav-trial-link"' : ""}>${navLabel(id, label)}</a><button type="button" class="nav-toggle" aria-label="${label}子菜单" aria-expanded="false" aria-controls="${prefix}-${id}" hidden><svg class="nav-chevron" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><path d="m4.5 6.25 3.5 3.5 3.5-3.5"/></svg></button></div><ul class="nav-panel" id="${prefix}-${id}" hidden>${destinations[id].map(([href, name]) => `<li><a href="${href}">${name.replaceAll("&", "&amp;")}</a></li>`).join("")}</ul></li>`,
    )
    .join("");
}
