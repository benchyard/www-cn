import { readFile, writeFile } from "node:fs/promises";
const dir = process.argv[2];
const dataPrefix = process.env.STUDIO_DATA_DIR || "/data/";
if (!dir?.startsWith(dataPrefix)) throw new Error("Isolated fixture only");
await writeFile(
  `${dir}/filter.mjs`,
  `/** 返回匹配所选状态的问题列表。 */
export function filterIssues(issues, status = 'all') {
  if (status === 'all') return issues;
  return issues.filter(issue => issue.status === status);
}
`,
);
await writeFile(
  `${dir}/filter.test.mjs`,
  `import test from 'node:test';
import assert from 'node:assert/strict';
import { filterIssues } from './filter.mjs';
const issues = [{ id: 1, status: 'progress' }, { id: 2, status: 'done' }];
test('全部状态包含所有问题', () => assert.equal(filterIssues(issues).length, 2));
test('进行中排除已完成的问题', () => assert.deepEqual(filterIssues(issues, 'progress'), [issues[0]]));
test('已完成仅包含已完成的问题', () => assert.deepEqual(filterIssues(issues, 'done'), [issues[1]]));
test('空看板保持为空', () => assert.deepEqual(filterIssues([], 'done'), []));
`,
);
let html = await readFile(`${dir}/index.html`, "utf8");
html = html.replace(
  "<!-- FILTER -->",
  '<nav aria-label="问题状态"><button data-status="all" aria-pressed="true">全部问题</button><button data-status="progress" aria-pressed="false">进行中</button><button data-status="done" aria-pressed="false">已完成</button></nav>',
);
html = html.replace(
  "<!-- SCRIPT -->",
  `<script type="module">
import { filterIssues } from './filter.mjs';
const rows = [...document.querySelectorAll('article')];
const issues = rows.map((row, id) => ({ id, status: row.dataset.status }));
for (const button of document.querySelectorAll('nav button')) {
  button.onclick = () => {
    const visible = new Set(filterIssues(issues, button.dataset.status).map(issue => issue.id));
    rows.forEach((row, id) => row.hidden = !visible.has(id));
    document.querySelector('#count').textContent = visible.size + ' 个问题';
    document.querySelectorAll('nav button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  };
}
</script>`,
);
await writeFile(`${dir}/index.html`, html);
