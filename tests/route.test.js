import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
test("index.js uses literal route paths, asUser, makeResolver", () => {
  const src = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");
  assert.match(src, /route`\/rest\/api\/3\/issue\/\$\{issueKey\}/);
  assert.match(src, /api\.asUser\(\)/);
  assert.match(src, /makeResolver/);
  assert.doesNotMatch(src, /route`\$\\?\{path\}`/);
});
test("manifest is read-only with one scope and both bonus modules", () => {
  const y = readFileSync(new URL("../manifest.yml", import.meta.url), "utf8");
  assert.match(y, /read:jira-work/);
  assert.doesNotMatch(y, /write:jira/);
  assert.match(y, /rovo:mcp/);
  assert.match(y, /rovo:skill/);
  assert.match(y, /jira:issueContext/);
});
