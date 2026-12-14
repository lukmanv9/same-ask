# Winner-bar checklist — Same Ask (second Codegeist entry)

Rules gate (verified 14 Dec 2026, codegeist2026.devpost.com/rules):
- [x] Multiple submissions allowed: "An Entrant may submit more than one
      Submission, however, each Submission must be unique and substantially
      different from each of the Entrant's other Submissions."
- [x] Substantially different from Context Relay: different problem
      (duplicate intake vs handoff readiness), different algorithm
      (TF-IDF similarity vs readiness scoring), different category
      (Business Teams vs Software Teams), different bonus emphasis
      (Agents skill first; MCP also included).
- [x] One category + bonus prizes declared; max 1 grand + 1 bonus per
      submission understood.

Build gate:
- [x] Real specific problem: duplicate business requests waste duplicated work.
- [x] Not a thin wrapper: weighted TF-IDF engine, EN+ID stopwords, verdict
      bands, shared-term evidence, whole-queue pair scan.
- [x] Demoable live in <3 min: seed two near-duplicate issues, open panel,
      see ranked match + evidence; run MCP tool; show pair scan.
- [x] Locally testable: pure core, 11/11 tests pass.
- [x] Safe: read-only GET, asUser(), single scope read:jira-work.
- [ ] Deployed + judge installation link (needs Lukman/Termux) — final gate.
- [ ] Public YouTube demo video, real screen recording (needs Lukman).
- [ ] Repo public + Devpost form submitted before 23 Dec 2026 03:00 WIB.
