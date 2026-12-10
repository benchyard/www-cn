// 首页与工作区指南共用的设备通知配置指引（示意步骤）。
export const deviceSetup = [
  {
    id: "mac",
    name: "Mac",
    action: "添加到程序坞",
    requirement:
      "需使用 macOS Sonoma 14 及以上版本的 Safari 浏览器。通知送达取决于浏览器、系统及服务设置。",
    steps: [
      [
        "在 Safari 中打开控制台",
        "访问并登录 console.benchyard.cn。请添加控制台地址，而非官网首页。",
        "Safari · console.benchyard.cn",
      ],
      [
        "添加到程序坞",
        "点击菜单栏「文件 → 添加到程序坞」（或使用 Safari 共享菜单），点击确认添加。",
        "文件 → 添加到程序坞 → 添加",
      ],
      [
        "从程序坞启动 Benchyard",
        "点击程序坞中的 Benchyard 图标打开独立应用窗口，如提示请先登录。",
        "程序坞 → Benchyard",
      ],
      [
        "开启设备通知",
        "在 Benchyard 通知设置中点击「为此设备开启」，并在系统弹窗中允许通知权限。仅添加图标不会自动授予通知权限。",
        "开启通知 → 允许通知",
      ],
      [
        "需要时一键直达",
        "收到「需要批准」通知后点击即可直接回到对应会话，在 Benchyard 内审查请求并批准或拒绝。",
        "需要批准 → 打开会话 → 审查",
      ],
    ],
  },
  {
    id: "iphone",
    name: "iPhone",
    action: "添加到主屏幕",
    requirement:
      "主屏幕网页推送需 iOS 16.4 及以上版本。不同 iOS 版本的 Safari 菜单文案可能略有差异。",
    steps: [
      [
        "在 Safari 中打开控制台",
        "在 iPhone 上使用 Safari 访问并登录 console.benchyard.cn。",
        "Safari · console.benchyard.cn",
      ],
      [
        "添加到主屏幕",
        "轻点 Safari 底部「共享」按钮，选择「添加到主屏幕」，确认开启以网页应用打开后轻点「添加」。",
        "共享 → 添加到主屏幕 → 添加",
      ],
      [
        "从主屏幕打开",
        "轻点主屏幕上的 Benchyard 图标启动应用，如提示请完成登录。",
        "主屏幕 → Benchyard",
      ],
      [
        "开启通知权限",
        "在 Benchyard 通知设置中为此设备开启通知，并在 iOS 弹窗中允许推送。每台常用设备均需单独开启一次。",
        "开启通知 → 允许通知",
      ],
      [
        "点击通知立即处理",
        "轻点「需要批准」通知，解锁手机后即可在 Benchyard 内查看详情并决定批准或拒绝（锁屏界面不会直接执行批准）。",
        "通知 → 进入会话 → 批准或拒绝",
      ],
    ],
  },
];
