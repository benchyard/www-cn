const icon = (paths) =>
  `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const terminal = icon(
  '<rect x="3" y="5" width="26" height="23" rx="3"/><path d="M3 11h26M8 17l4 3-4 3M17 23h6M7 8h.1M11 8h.1"/>',
);
const shield = icon(
  '<path d="M16 3 27 7v8c0 7-6 11-11 14C11 26 5 22 5 15V7Z"/><rect x="11" y="13" width="10" height="8" rx="2"/><path d="M13 13v-2a3 3 0 0 1 6 0v2"/>',
);
const service = icon(
  '<rect x="4" y="5" width="24" height="10" rx="2"/><rect x="4" y="19" width="24" height="9" rx="2"/><path d="M9 10h.1M9 23.5h.1M15 10h8M15 23.5h8"/>',
);
const eyeOff = icon(
  '<path d="m4 4 24 24M12 8a16 16 0 0 1 4 0c8 0 13 8 13 8a25 25 0 0 1-5 5M19 24a16 16 0 0 1-3 0C8 24 3 16 3 16a25 25 0 0 1 5-5"/>',
);
const check = icon('<path d="m8 16 5 5 11-12"/>');
const connection = (label) =>
  `<div data-in class="trust-connection"><span>${label}</span>${icon('<path pathLength="1" d="M2 16h27l-6-6M29 16l-6 6"/>')}</div>`;
export const securityDiagram = () =>
  `<figure class="trust-map" aria-label="凭据守护服务如何将受保护密钥隔离在智能体工作区之外"><div class="trust-map-header"><span class="eyebrow">受保护凭据的工作原理</span><span class="trust-map-label">国内模型密钥 · 绑定目标服务的 Secret</span></div><div class="trust-map-grid"><article data-in class="trust-node trust-workspace"><div class="trust-icon">${terminal}</div><p class="trust-node-label">工作区内部</p><h3>智能体仅持有占位符。</h3><p>智能体可正常发起接口请求，却永远无法接触真实密钥明文。</p><div class="credential-sample"><span>智能体可见</span><code>[占位符]</code></div><div class="trust-detail trust-visibility">${eyeOff}<span>智能体始终看不到真实密钥。</span></div></article>${connection("发起请求")}<article data-in class="trust-node trust-server"><div class="trust-icon">${shield}</div><p class="trust-node-label">凭据守护服务 · 工作区外</p><h3>出站时动态注入真实值。</h3><p>仅当请求发往该凭据绑定的目标服务域名时，才会注入真实凭据。</p><div class="credential-sample credential-protected"><span>真实凭据留存于此</span><span class="secret-dots" aria-label="受保护密钥值">•••• •••• ••••</span></div><div class="trust-detail trust-visibility">${check}<span>真实凭据从不进入工作区。</span></div></article>${connection("请求 + 密钥")}<article data-in class="trust-node"><div class="trust-icon">${service}</div><p class="trust-node-label">目标服务</p><h3>目标服务接收并校验请求。</h3><p>服务验证凭据并返回正常响应。</p><div class="credential-sample"><span>目标地址</span><strong>该凭据所属的模型或 API 服务</strong></div><div class="trust-detail">工作区运行期间，智能体可在该服务上顺畅使用凭据。</div></article></div><div data-in class="trust-response" role="img" aria-label="服务响应返回给智能体">${icon('<path pathLength="1" d="M27 6v9a7 7 0 0 1-7 7H5m6-6-6 6 6 6"/>')}<span aria-hidden="true">返回响应</span></div><figcaption><span class="trust-disclosure-label">保护范围说明</span><div><p>以上机制适用于受保护的凭据。未绑定目标服务域名的普通 Secret、私钥以及直接保存在工作区文件中的内容，仍可被智能体读取。</p><p>所有凭据均在服务端加密存储。Benchyard 并非端到端加密架构，服务运营方在履行运维职责时具备存储访问能力。</p></div></figcaption></figure>`;
