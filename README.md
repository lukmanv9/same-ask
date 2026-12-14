# Same Ask — duplicate-request detection for Jira

**Codegeist 2026 · Apps for Business Teams · Bonus: Best Agents + Best app with Atlassian MCP**

Business queues (HR, marketing, finance, internal support) collect the same
request twice: two people ask for the same laptop, the same report, the same
access — and two people do the same work. Same Ask checks an open request
against the rest of its project queue and ranks likely duplicates with a
similarity score **and the shared terms behind that score**, so a human can
confirm in seconds instead of reading the whole queue.

## What it does

- **Issue panel (`jira:issueContext`)** — open any issue and see how many
  open requests were scanned, the headline verdict, ranked matches with
  similarity %, status, owner, and shared-term evidence, plus a concrete
  recommendation.
- **MCP tools (`rovo:mcp`)** — `check-duplicates` (one issue vs its queue)
  and `scan-duplicate-pairs` (whole-project pair scan for queue cleanup),
  callable from Rovo and third-party MCP clients.
- **Rovo skill (`rovo:skill`)** — `duplicate-check` teaches an agent to
  report scores as evidence, never as certainty, and to recommend linking
  confirmed duplicates while keeping the older ticket as source of truth.

## How it works

Deterministic TF-IDF cosine similarity — no LLM, no external service.
Title terms weigh ×3, labels ×2, description ×1; English and Indonesian
stopwords are removed; IDF is computed over the scanned queue so rare,
meaningful words (a product name, a person's team) count more than generic
ones. Verdict bands: ≥45% likely duplicate, 25–44% possible match, below
that distinct. Every score quotes its top shared terms.

## Safety

Read-only by design: one scope (`read:jira-work`), GET actions only,
`asUser()` so the invoking user's permissions bound everything read. Same
Ask never links, merges, closes, or reassigns a ticket — it presents
evidence and a recommendation; humans decide.

## Run the tests

```sh
npm test   # 11 tests, pure core + manifest/route guards, no Atlassian account needed
```

## Deploy (maintainer)

```sh
npm install
forge register   # creates the real app.id in manifest.yml — keep it
forge deploy
forge install    # Jira, your site, approve read:jira-work
forge deploy -e production   # then enable sharing for the judge installation link
```

## Honest limits

- Text similarity only: two requests about the same thing in completely
  different words can score low; scores are triage evidence, not proof.
- Scans the 100 most recently updated open issues in the project.
- English + Indonesian stopwords; other languages still match on shared
  nouns but with more noise.
