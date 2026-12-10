export default {
  eyebrow: "市场观察 · 审校于 2026 年 10 月 28 日",
  title: "一个全新的品类，\n清晰的需求信号。",
  lead: "智能体云电脑正在吸引开发者与资本持续涌入。公开数据展现积极势头，行业仍处于早期阶段。",
  companyLabel: "同类直接竞争产品",
  companies: [
    {
      name: "Orgo",
      tag: "YC 2026 秋季批次",
      body: "成立于 2025 年的智能体云电脑厂商。该公司及其 YC 主页披露已被超过 1,000 个团队采用。",
      facts: [
        ["采用规模", "1,000+ 团队", "由公司自行披露，未公开付费客户数量。"],
        [
          "投资方",
          "YC 及早期投资机构",
          "Orgo 公开列出 Forum Ventures、Z Fellows、Pareto Holdings 与 Y Combinator。",
        ],
        [
          "累计融资",
          "暂无权威公开数据",
          "本次调研未查到可靠的公开累计融资金额。",
        ],
        ["股权估值", "暂无权威公开数据", "本次调研未查到可靠的公开估值信息。"],
      ],
      sources: [
        ["Orgo 公司介绍", "https://www.orgo.ai/about"],
        ["YC 公司档案", "https://www.ycombinator.com/companies/orgo"],
      ],
    },
    {
      name: "Shardflux",
      tag: "持久化智能体算力",
      body: "面向持久化智能体工作区的开发者平台。其隐私政策披露账号与计费运营主体为芬兰公司 Helios One Oy。",
      facts: [
        ["采用规模", "暂无权威公开数据", "未见经核实的客户数或营收披露。"],
        ["投资方", "暂无权威公开数据", "未见可靠的公开投资方披露。"],
        ["累计融资", "暂无权威公开数据", "未公开披露不代表没有融资。"],
        ["股权估值", "暂无权威公开数据", "产品能力本身不等同于商业化规模。"],
      ],
      sources: [
        ["Shardflux 平台", "https://shardflux.dev/"],
        ["Shardflux 法律主体说明", "https://shardflux.dev/privacy"],
      ],
    },
  ],
  fundingTitle: "资本正在加速流向执行层基础设施。",
  fundingLead:
    "邻近赛道的公开融资事件可作为行业热度参考，但不构成估值对比或盈利证明。",
  rounds: [
    {
      name: "Daytona",
      amount: "2,400 万美元",
      label: "A 轮融资",
      date: "2026 年 2 月 5 日",
      body: "宣布完成由 FirstMark Capital 领投的 2,400 万美元 A 轮融资，致力于为每个智能体提供独立计算环境。",
      source:
        "https://www.daytona.io/dotfiles/daytona-raises-24m-series-a-to-give-every-agent-a-computer",
      sourceLabel: "阅读官方公告",
    },
    {
      name: "exe.dev",
      amount: "3,500 万美元",
      label: "A 轮后累计融资总额",
      date: "2026 年 4 月 22 日",
      body: "宣布完成 A 轮融资且累计融资总额达到 3,500 万美元（该数字为累计总额，而非单轮融资规模）。",
      source: "https://blog.exe.dev/series-a",
      sourceLabel: "阅读官方公告",
    },
  ],
  size: {
    title: "更广阔的智能体市场正在快速扩容。",
    body: "Grand View Research 估算 2026 年全球 AI 智能体市场规模约 109 亿美元，并预测到 2033 年达到 1,829 亿美元。该口径涵盖各类智能体应用与软件，并非智能体云电脑细分市场的单独测算。",
    stats: [
      ["$10.9B", "2026 年估算"],
      ["$182.9B", "2033 年预测"],
    ],
    source:
      "https://www.grandviewresearch.com/industry-analysis/ai-agents-market-report",
    sourceLabel: "Grand View Research · AI 智能体市场报告",
  },
  scenarios: {
    title: "从单台云电脑出发测算空间。",
    body: "示意性年化支出情景：付费工作区数量 × 月均单工作区支出 × 12。下表仅为模型假设，不代表实测市场规模、营收预测或 Benchyard 业绩指引。",
    columns: ["付费工作区数量", "月均单工作区支出", "年化支出规模"],
    rows: [
      ["100,000", "$20", "$24M"],
      ["1,000,000", "$30", "$360M"],
      ["10,000,000", "$30", "$3.6B"],
    ],
    note: "支出包含基础设施交付成本。真实有效需求、利用率、采购习惯与市场份额仍有待持续验证。",
  },
  note: "调研快照时间：2026 年 10 月 28 日。融资金额、公司估值与市场支出属于不同口径；采用数据均为厂商自报且未经独立审计，未见 Orgo 或 Shardflux 的可靠公开 ARR 或利润数据。",
};
