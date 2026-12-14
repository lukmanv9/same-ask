# Privacy Policy — Same Ask

Same Ask runs entirely on Atlassian Forge. It reads Jira issue summaries,
descriptions, labels, status, assignee, and update times from the project
of the issue being checked, using the invoking user's own permissions
(`asUser()`), solely to compute duplicate-similarity scores in memory.

- No data is stored by the app; there is no database and no external server.
- No data is sent to any third party. No LLM or analytics service is called.
- The only permission requested is `read:jira-work` (read-only).
- Scores and shared terms are shown only inside Jira / to the agent the user
  invoked them from.

Questions: open an issue in the project repository.
