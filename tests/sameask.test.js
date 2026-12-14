import test from "node:test";
import assert from "node:assert/strict";
import { tokenize, adfText, findDuplicates, duplicatePairs, verdict, formatMatches } from "../src/core/sameask.js";

const issue = (key, summary, desc = "", labels = [], status = "To Do", assignee = "Ana") => ({
  key, fields: { summary, labels, status: { name: status },
    assignee: assignee ? { displayName: assignee } : null, updated: "2026-12-10T09:00:00.000+0000",
    description: desc ? { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: desc }] }] } : null },
});

const target = issue("OPS-10", "Laptop for new marketing hire", "Order a laptop and monitor for the new marketing hire starting Monday", ["hardware", "onboarding"]);
const pool = [
  target,
  issue("OPS-4", "New hire laptop and monitor order", "Marketing new starter needs laptop plus monitor before Monday", ["hardware"]),
  issue("OPS-7", "Office coffee machine broken", "Espresso machine leaking water in the pantry", ["facilities"]),
  issue("OPS-9", "Update holiday calendar page", "Publish next year public holidays on the intranet page", ["hr"]),
];

test("tokenize drops stopwords, short tokens, numbers (EN + ID)", () => {
  assert.deepEqual(tokenize("The laptop untuk new hire 2026 di kantor"), ["laptop", "new", "hire", "kantor"]);
});
test("adfText flattens nested ADF", () => {
  assert.match(adfText(target.fields.description), /Order a laptop/);
  assert.equal(adfText(null), "");
});
test("findDuplicates ranks the true duplicate first with evidence", () => {
  const r = findDuplicates(target, pool);
  assert.equal(r.matches[0].key, "OPS-4");
  assert.ok(r.matches[0].score >= 45, `score ${r.matches[0].score}`);
  assert.equal(r.matches[0].verdict, "LIKELY_DUPLICATE");
  assert.ok(r.matches[0].sharedTerms.includes("laptop"));
  assert.match(r.headline, /OPS-4/);
});
test("unrelated requests stay below the report threshold", () => {
  const r = findDuplicates(target, pool);
  assert.ok(!r.matches.some(m => m.key === "OPS-7" && m.score >= 25));
});
test("no matches yields a clean headline", () => {
  const r = findDuplicates(issue("OPS-20", "Sponsor banner design"), [issue("OPS-21", "Payroll tax report")]);
  assert.equal(r.matches.length, 0);
  assert.match(r.headline, /new work/);
});
test("duplicatePairs finds the pair once, strongest first", () => {
  const pairs = duplicatePairs(pool);
  assert.equal(pairs.length, 1);
  assert.deepEqual([pairs[0].a.key, pairs[0].b.key].sort(), ["OPS-10", "OPS-4"]);
});
test("verdict bands", () => {
  assert.equal(verdict(0.6), "LIKELY_DUPLICATE");
  assert.equal(verdict(0.3), "POSSIBLE_MATCH");
  assert.equal(verdict(0.1), "DISTINCT");
});
test("formatMatches cites shared terms and the human-confirm rule", () => {
  const text = formatMatches(findDuplicates(target, pool));
  assert.match(text, /shared terms:/);
  assert.match(text, /never closes or merges/);
});
test("Indonesian duplicate requests match too", () => {
  const a = issue("OPS-30", "Minta laptop baru untuk karyawan marketing", "Karyawan baru marketing butuh laptop dan monitor");
  const b = issue("OPS-31", "Pengadaan laptop karyawan baru marketing", "Laptop dan monitor untuk karyawan marketing yang baru masuk");
  const r = findDuplicates(a, [b, issue("OPS-32", "Perbaiki AC ruangan rapat")]);
  assert.equal(r.matches[0].key, "OPS-31");
  assert.ok(r.matches[0].score >= 25);
});
