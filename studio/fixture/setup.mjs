import { cp, writeFile, mkdir } from "node:fs/promises";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const dir = process.argv[2];
const dataPrefix = process.env.STUDIO_DATA_DIR || "/data/";
if (!dir || !dir.startsWith(dataPrefix))
  throw new Error(
    "Demo fixture must be inside the isolated studio data directory",
  );
const fixtureDir = fileURLToPath(new URL(".", import.meta.url));
await mkdir(dir, { recursive: true });
await cp(`${fixtureDir}/board.html`, `${dir}/index.html`);
await cp(`${fixtureDir}/server.mjs`, `${dir}/server.mjs`);
await writeFile(
  `${dir}/filter.mjs`,
  "export function filterIssues(issues) {\n  return issues;\n}\n",
);
await writeFile(`${dir}/filter.test.mjs`, "// 问题看板筛选器测试。\n");
await writeFile(
  `${dir}/package.json`,
  JSON.stringify({
    name: "issue-board",
    private: true,
    type: "module",
    scripts: {
      test: "node --test filter.test.mjs && node -e \"require('fs').writeFileSync('.test-passed','yes')\"",
    },
  }),
);
await writeFile(`${dir}/.gitignore`, ".test-passed\n");
for (const args of [
  ["init"],
  ["add", "."],
  [
    "-c",
    "user.name=Demo",
    "-c",
    "user.email=demo@example.com",
    "commit",
    "-m",
    "初始化问题看板",
  ],
])
  execFileSync("git", args, { cwd: dir });
const server = spawn("node", ["server.mjs"], {
  cwd: dir,
  detached: true,
  stdio: "ignore",
});
server.unref();
