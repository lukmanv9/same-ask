// Same Ask core — pure, deterministic duplicate-request detection.
// No LLM, no network: TF-IDF cosine over weighted issue text, with the
// shared terms behind every score quoted as evidence.

const STOP = new Set(("the a an and or of to in for on with is are be this that it as at by from we you i our your their they he she " +
  "yang dan di ke dari untuk dengan ini itu ada tidak bisa saat sudah akan atau juga saya kami kita anda mereka " +
  "please help need needs request issue task ticket user users team work working").split(/\s+/));

export function adfText(node) {
  if (!node) return "";
  if (typeof node === "string") return node;
  let out = node.text ? node.text + " " : "";
  for (const child of node.content || []) out += adfText(child);
  return out;
}

export function tokenize(text) {
  return (text || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/).filter(t => t.length > 2 && !STOP.has(t) && !/^\d+$/.test(t));
}

// Weighted term counts: title x3, labels x2, description x1.
export function issueTerms(issue) {
  const f = issue.fields || {};
  const counts = new Map();
  const add = (text, w) => { for (const t of tokenize(text)) counts.set(t, (counts.get(t) || 0) + w); };
  add(f.summary, 3);
  add((f.labels || []).join(" "), 2);
  add(adfText(f.description), 1);
  return counts;
}

function idf(corpus) {
  const df = new Map();
  for (const doc of corpus) for (const t of doc.keys()) df.set(t, (df.get(t) || 0) + 1);
  const n = corpus.length;
  return t => Math.log((n + 1) / ((df.get(t) || 0) + 1)) + 1;
}

function vector(terms, idfFn) {
  const v = new Map();
  for (const [t, c] of terms) v.set(t, (1 + Math.log(c)) * idfFn(t));
  return v;
}

export function similarity(aTerms, bTerms, idfFn) {
  const a = vector(aTerms, idfFn), b = vector(bTerms, idfFn);
  let dot = 0, na = 0, nb = 0;
  const shared = [];
  for (const [t, w] of a) { na += w * w; if (b.has(t)) { dot += w * b.get(t); shared.push([t, w * b.get(t)]); } }
  for (const w of b.values()) nb += w * w;
  const score = na && nb ? dot / Math.sqrt(na * nb) : 0;
  shared.sort((x, y) => y[1] - x[1]);
  return { score, sharedTerms: shared.slice(0, 6).map(s => s[0]) };
}

export function verdict(score) {
  if (score >= 0.45) return "LIKELY_DUPLICATE";
  if (score >= 0.25) return "POSSIBLE_MATCH";
  return "DISTINCT";
}

const brief = issue => ({
  key: issue.key,
  summary: issue.fields?.summary || "",
  status: issue.fields?.status?.name || "Unknown",
  assignee: issue.fields?.assignee?.displayName || "Unassigned",
  updated: (issue.fields?.updated || "").slice(0, 10),
});

// Rank other open issues by similarity to the target issue.
export function findDuplicates(target, others, limit = 5) {
  const pool = others.filter(o => o.key !== target.key);
  const corpus = [issueTerms(target), ...pool.map(issueTerms)];
  const idfFn = idf(corpus);
  const tTerms = corpus[0];
  const matches = pool.map((o, i) => {
    const { score, sharedTerms } = similarity(tTerms, corpus[i + 1], idfFn);
    return { ...brief(o), score: Math.round(score * 100), verdict: verdict(score), sharedTerms };
  }).filter(m => m.score >= 15)
    .sort((a, b) => b.score - a.score).slice(0, limit);
  const top = matches[0];
  return {
    issue: brief(target),
    scanned: pool.length,
    matches,
    headline: !top ? "No similar open request found — this looks like new work."
      : top.verdict === "LIKELY_DUPLICATE" ? `${top.key} is very likely the same ask (${top.score}% similar). Link them before two people do the same work.`
      : top.verdict === "POSSIBLE_MATCH" ? `${top.key} might be the same ask (${top.score}% similar). Worth a human glance.`
      : "Only weak similarities — probably distinct work.",
    recommendation: !top || top.verdict === "DISTINCT" ? "Proceed as its own request."
      : "Open the match, confirm with both requesters, then link as duplicate and keep the older ticket as the one source of truth. Same Ask never closes or merges anything itself.",
  };
}

// Scan a whole project for duplicate pairs (for leads cleaning a queue).
export function duplicatePairs(issues, minScore = 45, limit = 10) {
  const corpus = issues.map(issueTerms);
  const idfFn = idf(corpus);
  const pairs = [];
  for (let i = 0; i < issues.length; i++) for (let j = i + 1; j < issues.length; j++) {
    const { score, sharedTerms } = similarity(corpus[i], corpus[j], idfFn);
    if (score * 100 >= minScore) pairs.push({
      a: brief(issues[i]), b: brief(issues[j]),
      score: Math.round(score * 100), verdict: verdict(score), sharedTerms,
    });
  }
  return pairs.sort((x, y) => y.score - x.score).slice(0, limit);
}

export function formatMatches(result) {
  const lines = [`Same Ask check for ${result.issue.key} "${result.issue.summary}" — scanned ${result.scanned} open requests.`, result.headline];
  for (const m of result.matches)
    lines.push(`- ${m.key} "${m.summary}" — ${m.score}% ${m.verdict.replaceAll("_", " ")}, ${m.status}, owner ${m.assignee}, shared terms: ${m.sharedTerms.join(", ") || "none"}`);
  lines.push(result.recommendation);
  return lines.join("\n");
}
