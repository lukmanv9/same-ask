import api, { route } from "@forge/api";
import { makeResolver } from "@forge/resolver";
import { findDuplicates, duplicatePairs, formatMatches } from "./core/sameask.js";

const FIELDS = "summary,status,assignee,description,updated,labels,priority,project";

// Literal path at each call site (interpolating a whole path is blocked by Forge as a
// path-manipulation attempt — learned live on Context Relay). asUser bounds
// every read by the invoking user's own permissions. Read-only throughout.
async function jira(routePath) {
  const res = await api.asUser().requestJira(routePath);
  if (!res.ok) throw new Error(`Jira request failed (${res.status})`);
  return res.json();
}

async function checkIssue(issueKey) {
  const issue = await jira(route`/rest/api/3/issue/${issueKey}?fields=${FIELDS}`);
  const projectKey = issue.fields?.project?.key || issueKey.split("-")[0];
  const jql = `project = ${projectKey} AND statusCategory != Done ORDER BY updated DESC`;
  const data = await jira(route`/rest/api/3/search/jql?jql=${jql}&maxResults=100&fields=${FIELDS}`);
  return findDuplicates(issue, data.issues || []);
}

async function projectIssues(projectKey) {
  const jql = `project = ${projectKey} AND statusCategory != Done ORDER BY updated DESC`;
  const data = await jira(route`/rest/api/3/search/jql?jql=${jql}&maxResults=100&fields=${FIELDS}`);
  return data.issues || [];
}

export async function checkDuplicatesAction(payload) {
  try { return formatMatches(await checkIssue(payload.issueKey)); }
  catch (e) { return `Could not check ${payload.issueKey}: ${e.message}`; }
}

export async function scanProjectAction(payload) {
  try {
    const pairs = duplicatePairs(await projectIssues(payload.projectKey), payload.minScore ?? 45);
    if (!pairs.length) return `No likely duplicate pairs in ${payload.projectKey}. The queue looks clean.`;
    return pairs.map(p => `${p.a.key} "${p.a.summary}" ~ ${p.b.key} "${p.b.summary}" — ${p.score}% similar, shared terms: ${p.sharedTerms.join(", ")}`).join("\n")
      + "\nConfirm with both requesters before linking; Same Ask never merges or closes tickets.";
  } catch (e) { return `Could not scan ${payload.projectKey}: ${e.message}`; }
}

// @forge/resolver v2 named export (default import breaks under ESM).
export const handler = makeResolver({
  getDuplicates: async ({ context }) => {
    const issueKey = context?.extension?.issue?.key;
    if (!issueKey) return { error: "Open Same Ask from a Jira issue." };
    try { return await checkIssue(issueKey); }
    catch (e) { return { error: e.message }; }
  },
});
