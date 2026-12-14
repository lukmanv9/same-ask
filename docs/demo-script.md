# Demo video script — Same Ask (<3 minutes, real screen recording)

Rules reminder: footage of the working app, public YouTube, under 5 minutes.
No slides. Record the actual Jira site with the panel installed.

Seed data first (project e.g. OPS, all open):
1. "Laptop for new marketing hire" — desc: order laptop + monitor, starts Monday; label hardware.
2. "New hire laptop and monitor order" — desc: marketing starter needs laptop plus monitor before Monday.
3. "Office coffee machine broken" (distractor).
4. "Update holiday calendar page" (distractor).

Script:
- 0:00 Open issue 1. "Two people asked for the same laptop. Nobody noticed."
- 0:15 Open the Same Ask panel. Show scanned count, headline, OPS match
  with similarity % and shared terms (laptop, monitor, marketing, monday).
- 0:45 Open the matched issue to prove it is the same ask; show the
  recommendation: confirm, link, keep the older ticket.
- 1:15 Show the coffee-machine issue: panel says no similar request — no
  false alarm.
- 1:45 Rovo/MCP: ask "check duplicates for OPS-1" and "scan OPS for
  duplicate pairs"; show tool answers with evidence.
- 2:30 Close: read-only, one scope, deterministic TF-IDF, humans decide.
