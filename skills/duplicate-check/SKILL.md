---
name: duplicate-check
description: Check whether a Jira request duplicates work already in the queue, or clean a whole project queue of duplicate pairs, before two people do the same work.
allowed-tools: check-duplicates scan-duplicate-pairs
---

# Duplicate check

1. Call `check-duplicates` with the issue key. Report the headline first,
   then each match with its similarity score and shared terms.
2. Never declare a duplicate certain — scores are evidence for a human to
   confirm with both requesters. Quote shared terms exactly as returned.
3. If the user asks to clean a queue, call `scan-duplicate-pairs` for the
   project and list pairs strongest first.
4. Recommend linking confirmed duplicates and keeping the older ticket as
   the source of truth. Never close, merge, or reassign anything yourself.
