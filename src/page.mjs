import { workspaceSections } from "./workspace-sections.mjs";
import { navigation, navLabel, topHref } from "./navigation.mjs";
import { walkthrough } from "./walkthrough.mjs";
import { deviceDocks } from "./device-docks.mjs";
import { securityDiagram } from "./security-diagram.mjs";
import { lockScreenMarkup, statusIcons } from "./lock-screen.mjs";
import { card, pictureWidths } from "./pictures.mjs";
import { acahtiMark, mark } from "./brand.mjs";
import { agentMark } from "./agents.mjs";
import { demo } from "./demo.mjs";
import { guides, reviewed, transcript } from "../content/guides.mjs";
import { policies } from "../content/legal.mjs";
export const site = "https://benchyard.cn";
export const consoleAddress = "https://console.benchyard.cn";
export const contactAddress = "ops@benchyard.cn";
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const mailto = (subject, lines) =>
  `mailto:${contactAddress}?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(lines.join("\n\n"))}`;
const access = (t) => consoleAddress + t.access.path;
const button = (t) =>
  `<a class="btn btn-primary" href="${access(t)}">${esc(t.access.label)} <span aria-hidden="true">↗</span></a>`;
export function shot(
  at,
  name,
  alt,
  w = 1440,
  h = 900,
  {
    priority = false,
    eager = false,
    dark = true,
    sizes = "(min-width: 1200px) 1120px, 92vw",
  } = {},
) {
  const set = (theme) =>
    pictureWidths(name)
      .map((width) => `${at(`img/${name}-${theme}-${width}.webp`)} ${width}w`)
      .join(", ");
  return `<picture>${dark ? `<source type="image/webp" media="(prefers-color-scheme: dark)" srcset="${set("dark")}" sizes="${sizes}">` : ""}<img src="${at(`img/${name}-light-${pictureWidths(name)[0]}.webp`)}" srcset="${set("light")}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${priority ? 'fetchpriority="high"' : ""} loading="${eager || priority ? "eager" : "lazy"}" decoding="async"></picture>`;
}
const phone = (content) =>
  `<div class="iphone"><div class="phone-status" aria-hidden="true"><span>9:41</span><span class="phone-indicators">${statusIcons}</span></div><div class="island" aria-hidden="true"></div><div class="phone-screen">${content}</div><span class="phone-home" aria-hidden="true"></span></div>`;
const cards = (items, ids = []) =>
  `<ul class="cards">${items.map(([title, body], i) => `<li ${ids[i] ? `id="${ids[i]}"` : ""} data-in><h3>${esc(title)}</h3><p>${esc(body)}</p></li>`).join("")}</ul>`;
const heading = (label, title, lead = "") =>
  `<div class="section-heading" data-in>${label ? `<p class="eyebrow">${esc(label)}</p>` : ""}<h2>${esc(title)}</h2>${lead ? `<p class="lead">${esc(lead)}</p>` : ""}</div>`;
const planHref = (path) =>
  path.startsWith("#") || path.startsWith("https://")
    ? path
    : consoleAddress + path;
const extAttrs = (href) =>
  href.startsWith("https://") && !href.startsWith(consoleAddress)
    ? ' target="_blank" rel="noopener noreferrer"'
    : "";
const poolEstimator = (calc) => {
  const j = 4,
    a = 2,
    b = 0,
    top = 100;
  const seatFee = j * 49 + a * 35 + b * 35;
  const returned = j * 35 + a * 20 + b * 25;
  const savings = j * 21;
  const net = seatFee - returned;
  const total = seatFee + top;
  const pool = returned + top;
  const annual = j * 499;
  const annualSave = j * (49 * 12 - 499);
  const fmt = (n) => n.toLocaleString("zh-CN");
  return `<figure class="pool-estimator" id="pool-estimator" data-pool-estimator data-free-notice="${esc(calc.freeNotice)}" data-paid-notice="${esc(calc.paidNotice)}"><figcaption class="pool-controls"><h3>${esc(calc.heading)}</h3><p>${esc(calc.intro)}</p><div class="pool-slider"><label for="joint-seats">${esc(calc.labels.joint)}</label><output for="joint-seats" data-pool-out="joint-count">${j} 人</output><input id="joint-seats" data-pool-input="joint" type="range" min="0" max="50" step="1" value="${j}"></div><div class="pool-slider"><label for="acahti-seats">${esc(calc.labels.acahti)}</label><output for="acahti-seats" data-pool-out="acahti-count">${a} 人</output><input id="acahti-seats" data-pool-input="acahti" type="range" min="0" max="50" step="1" value="${a}"></div><div class="pool-slider"><label for="benchyard-seats">${esc(calc.labels.benchyard)}</label><output for="benchyard-seats" data-pool-out="benchyard-count">${b} 人</output><input id="benchyard-seats" data-pool-input="benchyard" type="range" min="0" max="50" step="1" value="${b}"></div><div class="pool-slider"><label for="extra-topup">${esc(calc.labels.topup)}</label><output for="extra-topup" data-pool-out="topup-count">${top} 点</output><input id="extra-topup" data-pool-input="topup" type="range" min="0" max="1000" step="10" value="${top}"></div></figcaption><div class="pool-summary" aria-live="polite"><div class="pool-summary-head"><span class="pool-people" data-pool-out="people-total">${j + a + b} 位自然人</span><span class="pool-mode" data-pool-out="mode-notice">${esc(calc.paidNotice)}</span></div><div class="pool-total-row"><span>本月合计应付</span><output for="joint-seats acahti-seats benchyard-seats extra-topup" data-pool-out="total-monthly">¥${fmt(total)}</output></div><div class="pool-split" aria-hidden="true"><div class="pool-seg-returned" data-pool-bar="returned" style="flex-grow:${returned}"></div><div class="pool-seg-topup" data-pool-bar="topup" style="flex-grow:${top}"></div></div><dl class="pool-metrics"><div class="metric-returned"><dt>随席直返点数（周期共享）</dt><dd><output data-pool-out="returned-credits">${fmt(returned)} 点</output></dd></div><div class="metric-topup"><dt>另充永久点数</dt><dd><output data-pool-out="topup-credits">${fmt(top)} 点</output></dd></div><div><dt>团队共享池可用总量</dt><dd><output data-pool-out="pool-balance">${fmt(pool)} 点</output></dd></div><div><dt>本月席位月费</dt><dd><output data-pool-out="seat-fee">¥${fmt(seatFee)}</output></dd></div><div><dt>较双平台单买立省</dt><dd><output data-pool-out="savings">¥${fmt(savings)}</output></dd></div><div><dt>扣除返点净席位成本</dt><dd><output data-pool-out="net-seat-fee">¥${fmt(net)}</output></dd></div></dl><p class="pool-annual" data-pool-out="annual-note">全栈联合席位（${j} 人）年付约 ¥${fmt(annual)} / 年（¥499 / 人 / 年，较月付再省 ¥${fmt(annualSave)} / 年）</p></div><p class="pool-rule">${esc(calc.cycleRule)}</p></figure>`;
};
export function shell(
  t,
  at,
  body,
  {
    path = "/",
    title = t.meta.title,
    description = t.meta.description,
    script = false,
    pageClass = "",
    extraScript = "",
  } = {},
) {
  const nav = t.nav
    .map(
      ([id, label]) =>
        `<li><a href="${topHref(id)}"${id === "trial" ? ' class="nav-trial-link"' : ""}>${navLabel(id, label)}</a></li>`,
    )
    .join("");
  return `<!doctype html><html lang="zh-CN" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="#f2f3ef" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#111513" media="(prefers-color-scheme: dark)"><link rel="canonical" href="${site}${path}"><meta property="og:url" content="${site}${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:site_name" content="Benchyard"><meta property="og:type" content="website"><meta property="og:image" content="${site}/social-card.png"><meta property="og:image:width" content="${card.width}"><meta property="og:image:height" content="${card.height}"><meta property="og:image:alt" content="Benchyard：面向国内智能体与团队的安全云端工作区"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="preload" as="font" type="font/woff2" crossorigin href="${at("fonts/bricolage-grotesque-latin-wght-normal.woff2")}"><link rel="preload" as="font" type="font/woff2" crossorigin href="${at("fonts/ibm-plex-sans-latin-400-normal.woff2")}">${pageClass === "agent-cloud-page" ? ["fonts/ibm-plex-sans-latin-500-normal.woff2", "fonts/ibm-plex-mono-latin-400-normal.woff2"].map((name) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${at(name)}">`).join("") : ""}<link rel="stylesheet" href="${at("styles.css")}"><script defer src="${at("navigation.js")}"></script>${script ? `<script src="${at("fx.js")}"></script><script defer src="${at("site.js")}"></script>` : ""}${extraScript ? `<script defer src="${at(extraScript)}"></script>` : ""}</head><body${pageClass ? ` class="${esc(pageClass)}"` : ""}>
 <a class="skip" href="#main">跳至正文</a><header class="top"><div class="wrap top-in"><a class="brand" href="/" aria-label="Benchyard 首页">${mark}<span>Benchyard</span></a><nav class="desktop-nav" aria-label="主导航"><ul>${navigation(t.nav, "desktop")}</ul></nav><div class="top-actions"><a class="btn btn-primary account-entry" href="${consoleAddress}">${esc(t.access.accountLabel)}</a></div><details class="mobile-nav"><summary aria-label="打开导航菜单">菜单</summary><nav aria-label="移动端导航"><ul>${navigation(t.nav, "mobile")}<li><a href="/guides/">使用指南</a></li></ul></nav></details></div></header>
 <main id="main" tabindex="-1">${body}</main><footer class="bottom"><div class="wrap footer-grid"><div><a href="/" class="brand">${mark}<span>Benchyard</span></a><p>让开发持续推进，<br>关键时刻再回到您的掌控。</p></div><nav aria-label="产品"><h2>产品</h2><ul>${nav}<li><a class="footer-cloud-link" href="/cloud-computers/">${esc(t.cloudFooterLabel)}</a></li></ul></nav><nav aria-label="使用指南"><h2>使用指南</h2><ul><li><a href="/guides/">全部指南</a></li>${guides.map((g) => `<li><a href="/guides/${g.slug}/">${g.title}</a></li>`).join("")}<li><a href="/guides/workspaces/#demo-transcript">交互演示分步说明</a></li></ul></nav><nav aria-label="联系与支持"><h2>联系与支持</h2><ul><li><a href="${access(t)}">${esc(t.access.label)}</a></li><li><a href="/#business">企业定制</a></li><li><a href="mailto:${contactAddress}">${contactAddress}</a></li><li><a href="/#faq">常见问题</a></li></ul></nav></div><div class="wrap legal"><nav aria-label="法律条款"><ul>${policies.map((policy) => `<li><a href="/legal/${policy.slug}/">${esc(policy.label)}</a></li>`).join("")}</ul></nav><p>Qwen Code（通义千问）、Kimi、GLM、DeepSeek 均为其各自权利人的商标，Benchyard 与上述服务商之间不存在隶属或背书关系。产品信息审校日期：<time datetime="${reviewed}">${reviewed}</time> · 湃韵科技（北京）有限公司 · <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">京ICP备2026017263号-3</a></p></div></footer></body></html>`;
}
export function render(t, { asset } = {}) {
  const at = (name) => "/" + asset(name);
  const names = t.agents.items
    .map(
      ([id, name]) => `<span class="agent-name">${agentMark(id)}${name}</span>`,
    )
    .join("");
  let desktop = shot(
    at,
    "session-approval",
    "Benchyard 中文会话界面：Kimi 修改了三个文件，右侧展示清晰的状态筛选代码差异，底部等待批准运行 npm test。",
    1440,
    900,
    {
      priority: true,
      sizes: "(min-width: 1200px) 980px, (min-width: 701px) 85vw, 92vw",
    },
  );
  desktop = desktop.replace(
    "<picture>",
    `<picture>${["dark", "light"]
      .map(
        (theme) =>
          `<source type="image/webp" media="(max-width: 700px)${theme === "dark" ? " and (prefers-color-scheme: dark)" : ""}" width="560" height="400" srcset="${pictureWidths(
            "hero-detail",
          )
            .map(
              (width) =>
                `${at(`img/hero-detail-${theme}-${width}.webp`)} ${width}w`,
            )
            .join(", ")}" sizes="92vw">`,
      )
      .join("")}`,
  );
  const mobile = shot(
    at,
    "phone-approval",
    "同一智能体会话在手机端的同步界面，清晰显示针对 npm test 的拒绝与批准按钮。",
    390,
    740,
    { sizes: "(min-width: 701px) 248px, 278px" },
  );
  return shell(
    t,
    at,
    `
 <section class="lede" id="top"><div class="wrap"><h1>${esc(t.hero.title)}</h1><p class="lead">${t.hero.lead}</p><div class="actions"><a class="btn btn-primary" href="${access(t)}">${esc(t.access.label)} <span aria-hidden="true">↗</span></a><a class="btn btn-quiet trial-cta-btn" href="/trial/">${acahtiMark}<span class="partner-wordmark">Acahti</span><span>联合试用 · 赠 5 席 + 20 点</span></a></div><ul class="hero-proof">${t.proof.map(([title, body]) => `<li><strong>${title}</strong><span>${body}</span></li>`).join("")}</ul><a class="launch-offer" href="#offers"><span class="offer-credit"><strong>${esc(t.promotions.bannerAmount)}</strong><span>${esc(t.promotions.bannerUnit)}</span></span><span class="offer-copy"><span class="offer-label">${esc(t.promotions.bannerLabel)}</span><strong>${esc(t.promotions.bannerTitle)}</strong><small>${esc(t.promotions.bannerTerms)}</small></span><span class="offer-link">${esc(t.promotions.teaser)} <span aria-hidden="true">→</span></span></a><div class="agent-strip" aria-label="支持的国内智能体"><span class="works-with">支持国内模型</span>${names}</div></div><figure class="stage hero-scene" id="devices"><div class="frame frame-desktop">${desktop}</div><div class="hero-phone">${phone(mobile)}</div><figcaption>同一会话同步呈现在 Mac 与 iPhone 的独立窗口中。真实产品中文界面，使用示例数据。</figcaption></figure><div class="lede-stage" id="demo" data-fx><div class="lede-play"><h2>下达任务，放心离开，关键时刻再介入。</h2><p class="demo-flow">下达任务 <span aria-hidden="true">→</span> 放心离开 <span aria-hidden="true">→</span> 收到通知 <span aria-hidden="true">→</span> 审查并决策</p><p class="note">Benchyard 提供云端工作区，由您的国内智能体完成任务。立即体验这个真实编码示例。</p>${demo(at("demo-board.html"))}<p id="demo-description" class="caption">本演示为官网绘制的交互回放，并非实时在线应用。其中的代码变更、文件、测试结果与问题看板均来自真实示例运行，智能体回复为固定脚本。<a href="/guides/workspaces/#demo-transcript">查看文字版步骤说明</a>。</p></div></div></section>
 <section id="workflow"><div class="wrap">${heading(t.workflow.eyebrow, t.workflow.title, t.workflow.lead)}<ol class="workflow-steps">${t.workflow.steps.map((s) => `<li data-in><span class="workflow-stage">${esc(s.stage)}</span><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p>${s.link ? `<a class="text-link workflow-step-link" href="${s.link[0]}">${esc(s.link[1])} <span aria-hidden="true">→</span></a>` : ""}</li>`).join("")}</ol><p class="companion-links">${t.workflow.links.map(([href, label]) => `<a class="text-link" href="${href}"${extAttrs(href)}>${esc(label)} <span aria-hidden="true">↗</span></a>`).join("")}</p></div></section>
 <section id="acahti" class="band"><div class="wrap">${heading(t.acahti.eyebrow, t.acahti.title, t.acahti.lead)}<ul class="cards acahti-cards">${t.acahti.items.map((item) => `<li id="${esc(item.id)}" data-in><span class="acahti-tag">${esc(item.tag)}</span><h3>${esc(item.title)}</h3><p>${esc(item.body)}</p></li>`).join("")}</ul><div class="acahti-actions">${t.acahti.links.map(([href, label, primary]) => `<a class="${primary ? "btn btn-primary" : "btn"}" href="${href}"${extAttrs(href)}>${esc(label)} <span aria-hidden="true">↗</span></a>`).join("")}</div></div></section>
 <section id="workspace"><div class="wrap">${heading("", t.workspace.title, t.workspace.lead)}<div class="tour" id="preview">${t.tour.map(([title, body, name, alt], i) => `<div class="tour-text" data-tour="${i}"><h3>${esc(title)}</h3><p>${esc(body)}</p></div><figure class="frame tour-shot" data-shot="${i}">${shot(at, name, alt, 1440, 900, { sizes: "(min-width: 1000px) 720px, 92vw" })}</figure>`).join("")}</div>${workspaceSections(t.workspace, esc)}</div></section>
 <section id="notifications" class="band"><div class="wrap">${heading("需要您决策时", "无需时刻紧盯屏幕，重要进展绝不错过。", "当智能体需要审批、完成任务或遇到异常时，立即向您推送提醒。点击通知即可进入会话，结合上下文完成下一步操作。")}<div class="notifications-grid"><article class="notification-card" data-in><div class="notification-intro"><span class="eyebrow">设备推送</span><h3>轻点一下，直达当前任务。</h3><p>覆盖需要批准、任务完成或失败、智能体留言以及工作区就绪等关键节点。请在每台设备上单独开启；在 iPhone 上需先将 Benchyard 添加到主屏幕。</p></div><div class="notification-visual">${lockScreenMarkup()}</div><p class="caption">模拟锁屏通知效果。点击通知后需在会话内审查并批准。</p></article><article class="notification-card mail-card" data-in><div class="notification-intro"><span class="eyebrow">电子邮件</span><h3>只发真正值得您介入的邮件。</h3><p>仅在需要批准、计划待审阅、任务失败或凭据需要重新配置时发送邮件提醒；普通完成和智能体留言不会打扰您的收件箱。</p></div><div class="notification-visual"><div class="mail-surface"><div class="mail-toolbar"><span><span aria-hidden="true">←</span> &nbsp; 收件箱</span><span>1 封邮件</span></div><div class="mail-header"><h4>需要批准</h4><div class="mail-sender"><span class="mail-avatar">${mark}</span><div><strong>Benchyard</strong><p>收件人：linxiao@example.cn</p></div><time>上午 9:41</time></div></div><div class="mail-body"><div class="mail-message"><div class="mail-brand">${mark}<strong>Benchyard</strong></div><span class="mail-status">需要批准</span><p><strong>添加状态筛选</strong> 正在等待您的批准。</p><p>打开会话查看请求详情，并决定是否允许执行。</p><span class="mail-button">打开会话 <span aria-hidden="true">↗</span></span><small>issue-board · Kimi</small></div><p class="mail-delivery-note">有一项需要您确认的操作等待处理。</p></div></div></div><p class="caption">使用示例数据的邮件通知示意图。需开启邮件提醒并完成邮箱验证。</p></article></div>${deviceDocks()}<a class="text-link" href="/guides/workspaces/#device-setup">在您的设备上配置通知 <span aria-hidden="true">→</span></a><a class="text-link" href="/guides/workspaces/#notifications">了解通知机制详情 <span aria-hidden="true">→</span></a></div></section>
 <section id="agents"><div class="wrap">${heading("支持的国内智能体", t.agents.title, t.agents.lead)}<ul class="agent-cards">${[...t.agents.items.map(([id, name, body]) => [id, name, body, ""]), ...t.agents.inProgress.map(([id, name]) => [id, name, "集成开发中，暂未开放。", "开发中"]), ...t.agents.planned.map(([id, name]) => [id, name, "已纳入计划，暂未开放。", "规划中"])].map(([id, name, body, status]) => `<li data-in><div class="agent-card-heading">${agentMark(id)}<h3>${esc(name)}</h3></div>${status ? `<span class="agent-card-status">${status}</span>` : ""}<p>${esc(body)}</p></li>`).join("")}</ul><a class="text-link" href="/guides/agents/">对比国内智能体的接入方式与能力 <span aria-hidden="true">→</span></a></div></section>
 <section id="together"><div class="wrap">${heading("", t.together.title, t.together.lead)}<figure class="frame together-shot" data-in>${shot(at, "agents-together", t.together.alt)}<figcaption>${esc(t.together.caption)}</figcaption></figure>${cards(t.together.items)}<p class="note">${esc(t.together.note)}</p><a class="text-link" href="/guides/agents/#working-together">${esc(t.together.link)} <span aria-hidden="true">→</span></a></div></section>
 <section id="security" class="band"><div class="wrap">${heading("安全架构", t.security.title, t.security.lead)}${securityDiagram()}${cards(t.security.items, ["security-credentials", "security-storage", "security-exceptions", "security-isolation"])}<a class="text-link" href="/guides/security/">深入了解安全与数据边界 <span aria-hidden="true">→</span></a></div></section>
 <section id="teams"><div class="wrap">${heading("团队协作", t.teams.title, t.teams.lead)}${cards(t.teams.items, ["team-tools", "team-usage", "team-ownership"])}<details class="settings-detail"><summary>查看账号登录与安全设置界面</summary><figure class="frame">${shot(at, "security", "Benchyard 账号安全设置中文界面，包含密码、通行密钥、双重身份验证与已登录设备管理。")}</figure></details></div></section>
 <section id="business"><div class="wrap">${heading(t.business.eyebrow, t.business.title, t.business.lead)}${cards(t.business.items, ["business-tailored", "business-infrastructure"])}<p class="actions" id="business-contact"><a class="btn btn-primary" href="${mailto(t.business.subject, t.business.body)}">${esc(t.business.cta)} <span aria-hidden="true">↗</span></a></p><p class="note">${esc(t.business.note)}</p></div></section>
 <section id="faq" class="band"><div class="wrap narrow">${heading("常见疑问", "常见问题解答。")}<div class="faq">${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${esc(a)}</p></details>`).join("")}</div><p class="foot">想了解更多细节？欢迎阅读<a href="/guides/workspaces/">工作区指南</a>、<a href="/guides/agents/">智能体指南</a>与<a href="/guides/security/">安全指南</a>。</p></div></section>
 <section id="pricing" class="band pricing"><div class="wrap">${heading("", t.pricing.title, t.pricing.lead)}<div class="pricing-cards">${t.pricing.cards
   .map((plan) => {
     const href = planHref(plan.path);
     return `<article${plan.featured ? ' class="plan-featured"' : ""}>${plan.badge ? `<span class="plan-badge">${esc(plan.badge)}</span>` : ""}<h3>${esc(plan.name)}</h3><p class="pricing-value">${esc(plan.price)}</p><p class="pricing-period">${esc(plan.period)}</p><p>${esc(plan.body)}</p><ul>${plan.features.map((feature) => `<li>${esc(feature)}</li>`).join("")}</ul><a class="btn ${plan.featured ? "btn-primary" : ""}" href="${href}"${extAttrs(href)}>${esc(plan.cta)} <span aria-hidden="true">↗</span></a></article>`;
   })
   .join(
     "",
   )}</div>${poolEstimator(t.pricing.calculator)}<div class="pricing-usage" id="pricing-usage"><h3>${esc(t.pricing.billingTitle)}</h3><dl>${t.pricing.meters.map(([label, body]) => `<div><dt>${esc(label)}</dt><dd>${esc(body)}</dd></div>`).join("")}</dl><p class="note">${esc(t.pricing.note)}</p><p class="note">${esc(t.pricing.providerNote)}</p></div><div class="promotions" id="offers"><h3>${esc(t.promotions.nav)}</h3><ul class="cards promotion-offers">${t.promotions.offers.map(([title, body]) => `<li><h4>${esc(title)}</h4><p>${esc(body)}</p></li>`).join("")}</ul><p class="note">${esc(t.promotions.signupNote)}</p><details class="promotion-more"><summary>${esc(t.promotions.more)}</summary><p>${esc(t.promotions.availability)}</p>${cards(t.promotions.rewards)}<p><a class="text-link" href="${consoleAddress}/billing">${esc(t.promotions.billing)} <span aria-hidden="true">→</span></a></p></details><p class="note">${esc(t.promotions.terms)}</p></div></div></section>

`,
    { script: true },
  );
}
export function renderTrial(t, { asset } = {}) {
  const trial = t.trial;
  const partnerBadge = (host) =>
    host === "app.acahti.dev"
      ? `<span class="trial-card-brand">${acahtiMark}<span class="partner-wordmark">Acahti</span></span>`
      : `<span class="trial-card-brand">${mark}<span class="partner-wordmark">Benchyard</span></span>`;
  const mock = (item) =>
    `<div class="trial-mock" aria-hidden="true"><div class="trial-mock-bar">${esc(item.mock.bar)}</div><div class="trial-mock-body">${item.mock.rows.map(([label, value]) => `<div class="trial-mock-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("")}<span class="trial-mock-action">${esc(item.mock.action)}</span></div></div>`;
  const body = `<article class="trial-guide">
 <section class="trial-hero wrap"><p class="trial-lockup" aria-label="Acahti × Benchyard 官方联合试用"><span class="trial-lockup-brand">${acahtiMark}<span class="partner-wordmark">Acahti</span></span><span class="trial-lockup-x" aria-hidden="true">×</span><span class="trial-lockup-brand">${mark}<span class="partner-wordmark">Benchyard</span></span><span class="trial-lockup-tag">官方联合试用</span></p><h1>${esc(trial.title)}</h1><p class="lead">${esc(trial.lead)}</p><div class="actions"><a class="btn btn-primary" href="${trial.primaryHref}"${extAttrs(trial.primaryHref)}>${esc(trial.primaryCta)} <span aria-hidden="true">↗</span></a><a class="btn btn-quiet" href="${trial.secondaryHref}">${esc(trial.secondaryCta)}</a></div></section>
 <section id="entries" class="band"><div class="wrap">${heading("", trial.entries.title, trial.entries.lead)}<ul class="trial-entries">${trial.entries.cards.map((card) => `<li class="trial-entry" data-in><div class="trial-entry-head">${partnerBadge(card.host)}<p class="trial-host">${esc(card.host)}</p></div><h3>${esc(card.name)}</h3><p>${esc(card.body)}</p><a class="btn btn-primary" href="${card.href}"${extAttrs(card.href)}>${esc(card.cta)} <span aria-hidden="true">↗</span></a>${card.note ? `<p class="note">${esc(card.note)}</p>` : ""}</li>`).join("")}</ul></div></section>
 <section id="steps"><div class="wrap">${heading("", trial.steps.title, trial.steps.lead)}<ol class="trial-steps">${trial.steps.items.map((item) => `<li class="trial-step" data-in>${mock(item)}<span class="workflow-stage">${esc(item.n)}</span><h3>${esc(item.title)}</h3><p>${esc(item.body)}</p></li>`).join("")}</ol></div></section>
 <section id="resources" class="band"><div class="wrap">${heading("", trial.resources.title, trial.resources.lead)}<ul class="trial-resources">${trial.resources.cards.map(([title, copy]) => `<li class="trial-resource" data-in><h3>${esc(title)}</h3><p>${esc(copy)}</p></li>`).join("")}</ul><div class="trial-compare"><h3>${esc(trial.resources.compareTitle)}</h3><div class="table-scroll" role="region" tabindex="0" aria-label="${esc(trial.resources.compareTitle)}"><table><thead><tr>${trial.resources.compareHead.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${trial.resources.compareRows.map((row) => `<tr>${row.map((cell, i) => (i ? `<td data-label="${esc(trial.resources.compareHead[i])}">${esc(cell)}</td>` : `<th scope="row">${esc(cell)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div><p><a class="text-link" href="/#pool-estimator">${esc(trial.resources.estimator)} <span aria-hidden="true">→</span></a></p></div></div></section>
</article>`;
  return shell(t, (name) => "/" + asset(name), body, {
    path: "/trial/",
    title: trial.meta.title,
    description: trial.meta.description,
    pageClass: "trial-page",
  });
}
export function renderGuide(t, g, { asset }) {
  const agentCell = (name) => {
    const agent = t.agents.items.find(([, label]) => label === name);
    return agent
      ? `<span class="agent-name">${agentMark(agent[0])}${esc(name)}</span>`
      : esc(name);
  };
  const table = (data) =>
    `<div class="table-scroll" role="region" tabindex="0" aria-label="${esc(g.title)}对比表"><table><thead><tr>${data.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${data.rows.map((row) => `<tr>${row.map((v, i) => (i ? `<td>${esc(v)}</td>` : `<th scope="row">${agentCell(v)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  const body = `<article class="guide wrap"><header class="guide-header"><a class="text-link" href="/">← 返回 Benchyard 首页</a><p class="eyebrow">BENCHYARD 使用指南</p><h1>${g.title}</h1><p class="lead">${g.lead}</p><p class="note">最近审校日期：<time datetime="${reviewed}">${reviewed}</time>。实际可用能力取决于您的部署环境与账号配置。</p></header><nav class="toc" aria-label="本页目录"><strong>本页目录</strong><ul>${g.sections.map((s) => `<li><a href="#${s.id}">${s.title}</a></li>`).join("")}</ul></nav><div class="guide-body">${g.sections.map((s) => `<section id="${s.setup ? "notification-setup" : s.id}"><h2>${s.title}</h2>${(s.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}${(s.shots || []).map(([name, alt]) => `<figure class="frame">${shot((name) => "/" + asset(name), name, alt)}</figure>`).join("")}${s.id === "lifecycle" ? `<figure class="frame">${shot((name) => "/" + asset(name), "session-done", "已完成的中文智能体任务界面，展示测试通过输出与三个文件的代码更改。")}</figure>` : ""}${s.table ? table(s.id === "supported-agents" ? { ...s.table, rows: t.agents.items.map(([, name, auth]) => [name, auth]) } : s.table) : ""}${s.setup ? walkthrough({ expanded: true }) : ""}${s.id === "models-and-providers" && (t.agents.inProgress.length || t.agents.planned.length) ? `${t.agents.inProgress.length ? `<p class="integration-progress">${t.agents.inProgress.map(([, name]) => `${esc(name)} — 集成开发中，暂未开放。`).join(" ")}</p>` : ""}${t.agents.planned.length ? `<div class="agent-strip" aria-label="规划中的集成">${t.agents.planned.map(([id, name]) => `<span class="agent-name">${agentMark(id)}${name}<small class="agent-status">规划中</small></span>`).join("")}</div>` : ""}` : ""}${s.link ? `<p><a href="${s.link[0]}">${s.link[1]} →</a></p>` : ""}${s.transcript ? `<p><a href="/#demo">前往首页体验交互演示</a>。</p><ol class="transcript">${transcript.map(([time, title, text]) => `<li><span>${time}</span><div><h3>${title}</h3><p>${text}</p></div></li>`).join("")}</ol>` : ""}</section>`).join("")}<aside class="guide-next"><h2>继续阅读</h2><ul>${guides
    .filter((x) => x.slug !== g.slug)
    .map((x) => `<li><a href="/guides/${x.slug}/">${x.title}</a></li>`)
    .join("")}</ul>${button(t)}</aside></div></article>`;
  return shell(t, (name) => "/" + asset(name), body, {
    path: `/guides/${g.slug}/`,
    title: g.title + " | Benchyard",
    description: g.description,
  });
}
export function renderLegal(t, policy, doc, { asset }) {
  const toc = `<nav class="toc" aria-label="本页目录"><strong>本页目录</strong><ul>${doc.sections.map((section) => `<li><a href="#${section.id}">${esc(section.title)}</a></li>`).join("")}</ul></nav>`;
  const body = `<article class="guide legal-doc wrap"><header class="guide-header"><a class="text-link" href="/">← 返回 Benchyard 首页</a><p class="eyebrow">法律条款</p><h1>${esc(doc.title)}</h1></header>${toc}<div class="guide-body">${doc.html}</div></article>`;
  return shell(t, (name) => "/" + asset(name), body, {
    path: `/legal/${policy.slug}/`,
    title: `${doc.title} | Benchyard`,
    description: policy.description,
  });
}

export function renderGuideIndex(t, { asset }) {
  return shell(
    t,
    (name) => "/" + asset(name),
    `<article class="guide wrap"><header class="guide-header"><p class="eyebrow">BENCHYARD 使用指南</p><h1>查找您需要的文档。</h1><p class="lead">快速入门、接入国内编程智能体，并全面了解云端工作区与安全边界。</p></header><ul class="cards guide-directory">${guides.map((g) => `<li><h2><a href="/guides/${g.slug}/">${esc(g.title)}</a></h2><p>${esc(g.description)}</p></li>`).join("")}</ul></article>`,
    {
      path: "/guides/",
      title: "使用指南 | Benchyard",
      description:
        "快速上手 Benchyard，接入 Qwen Code（通义千问）、Kimi、GLM、DeepSeek 等国内智能体，配置设备通知并了解工作区与安全边界。",
    },
  );
}
