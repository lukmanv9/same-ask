# Devpost submission draft — Same Ask (second entry)

- Project name: Same Ask — Duplicate-Request Detection for Jira
- Category: Apps for Business Teams
- Bonus prizes: Best Agents (rovo:skill + rovo:action); also Best app with
  Atlassian MCP (rovo:mcp). One bonus max can be won — declared both as the
  form allows selecting applicable bonuses.
- Tagline: Two people asked for the same thing. Same Ask spots it before
  two people do the same work.

## Inspiration
Business queues collect duplicates: the same laptop, report, or access
request filed twice by two people who never see each other's tickets. The
cost is duplicated work and two conflicting "sources of truth".

## What it does
Same Ask checks an open Jira request against its project queue and ranks
likely duplicates with a similarity score plus the shared terms behind it.
An issue panel shows the verdict where triage happens; MCP tools
(check-duplicates, scan-duplicate-pairs) let Rovo and third-party agents
run the same check; a Rovo skill teaches agents to present scores as
evidence and recommend linking confirmed duplicates.

## How we built it
Forge app: jira:issueContext panel (UI Kit), rovo:mcp + rovo:skill +
GET actions, one read-only scope, asUser() everywhere. The engine is
deterministic weighted TF-IDF cosine similarity (title x3, labels x2,
description x1; English + Indonesian stopwords) — no LLM, no external
service, every score auditable via its shared terms. Pure core with
11 unit tests.

## Challenges
Making similarity explainable: a bare percentage does not earn trust, so
every match quotes its evidence. Also Forge runtime rules (literal route
paths, resolver v2 API) — solved and regression-tested.

## Accomplishments
A complete triage loop — panel, agent tools, queue-wide pair scan — that
never writes to Jira and never overclaims: humans confirm, the app cites.

## What's next
Cross-project scans, attachment/filename signals, and a Confluence
duplicate-page check.

## Technology requirement
Built on Atlassian Forge (manifest + jira:issueContext, rovo:mcp,
rovo:skill, action modules), integrating Jira and Rovo.

## Judge testing instructions
Install via the installation link on any Jira site. Create a project with
two near-duplicate open issues (e.g. "Laptop for new marketing hire" and
"New hire laptop and monitor order", similar descriptions) plus one
unrelated issue. Open the first issue: the Same Ask panel ranks the
duplicate with similarity and shared terms. The unrelated issue shows no
match. MCP tools: check-duplicates {issueKey}, scan-duplicate-pairs
{projectKey}.
