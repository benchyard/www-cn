import { mark } from "./brand.mjs";

const placeholder = '<span class="dock-icon dock-placeholder"></span>';
const app = `<span class="dock-icon dock-benchyard">${mark}<span class="dock-badge">3</span></span>`;

export function deviceDocks() {
  return `<section class="device-docks" id="device-setup" aria-labelledby="device-docks-title">
    <h3 id="device-docks-title">常驻程序坞，直达主屏幕。</h3>
    <p>无需额外下载客户端安装包。</p>
    <div class="device-docks-grid">
      <figure><div class="dock-desktop" role="img" aria-label="Mac 桌面程序坞示意图：Benchyard 图标显示 3 条待处理提醒。"><div class="dock-menubar" aria-hidden="true"><span>◆ &nbsp; 访达</span><span>文件 &nbsp; 编辑 &nbsp; 显示 &nbsp; 前往 &nbsp; 窗口 &nbsp; 帮助</span></div><div class="dock-desktop-label" aria-hidden="true">您的云端工作区，一点即达。</div><div class="device-dock mac-device-dock" aria-hidden="true">${placeholder}${placeholder}<span class="dock-active">${app}</span>${placeholder}${placeholder}<span class="dock-divider"></span>${placeholder}</div></div><figcaption>Mac · 添加到程序坞</figcaption></figure>
      <figure><div class="dock-iphone" role="img" aria-label="iPhone 主屏幕示意图：Benchyard 图标位于底部程序坞并显示 3 条待处理提醒。"><span class="dock-island" aria-hidden="true"></span><div class="home-icon-grid" aria-hidden="true">${placeholder.repeat(12)}</div><div class="home-page-dots" aria-hidden="true">● · ·</div><div class="device-dock iphone-device-dock" aria-hidden="true">${placeholder}${app}${placeholder}${placeholder}</div><span class="dock-home-indicator" aria-hidden="true"></span></div><figcaption>iPhone · 添加到主屏幕</figcaption></figure>
    </div><p class="caption">界面效果示意图。角标提醒取决于设备支持、系统权限及通知设置。</p>
  </section>`;
}
