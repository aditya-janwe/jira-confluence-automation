# Instructions Catalog

Each entry below is an instruction file with a one-line description. Optional sub-fields after `+`:
- **Keywords** — trigger words/phrases: if user's request matches, load this instruction.
- **Target** — file glob pattern: if current file or context matches, consider this instruction relevant.
- **Exceptions** — edge cases or clarifications that don't fit in the one-liner.

---

- [`./instructions/creating-instructions/SKILL.md`](./creating-instructions/SKILL.md) — Authoring and maintaining platform-agnostic project instructions.
  + Keywords: create instruction, instruction infrastructure, Copilot setup, update instructions
- [`./instructions/create-status-report.agent.md`](./create-status-report.agent.md) — Weekly status report structure and writing rules.
  + Keywords: weekly status report, status report, Jira report
- [`./instructions/fetch-and-format-jira-issues.agent.md`](./fetch-and-format-jira-issues.agent.md) — Fetch and format Jira issue data for report generation.
  + Keywords: fetch Jira issues, Jira API, format issue data, Jira pagination
- [`./instructions/use-jira-safely.agent.md`](./use-jira-safely.agent.md) — Shared safety rules for Jira queries and retrieval.
  + Keywords: Jira safety, read-only Jira, Jira credentials, Jira project scope
- [`./instructions/update-confluence-project-status.agent.md`](./update-confluence-project-status.agent.md) — Update an approved Confluence page with project status.
  + Keywords: update Confluence, publish project status, Confluence status page
- [`./instructions/generate-jql-for-reporting.agent.md`](./generate-jql-for-reporting.agent.md) — Generate scoped JQL for common project reporting needs.
  + Keywords: generate JQL, Jira query, reporting query, JQL filters
- [`./instructions/use-jql.agent.md`](./use-jql.agent.md) — Build JQL queries from the command line using `tools/jql.py`.
  + Keywords: use tools/jql.py, JQL CLI, build JQL command line, JQL filters
- [`./instructions/use-velocity.agent.md`](./use-velocity.agent.md) — Calculate sprint velocity from supplied story point values using `tools/velocity.py`.
  + Keywords: use tools/velocity.py, calculate sprint velocity, story point total, velocity CLI
- [`./instructions/calculate-compound-interest.agent.md`](./calculate-compound-interest.agent.md) — Calculate compound interest and present the result.
  + Keywords: compound interest, compound_interest.py, compound interest calculation
- [`./instructions/use-fetch_jira_issues.agent.md`](./use-fetch_jira_issues.agent.md) — Safely run the read-only Jira issue snapshot fetcher.
  + Keywords: fetch Jira issues, Jira snapshot, Jira refresh, use fetch_jira_issues
- [`./instructions/use-sprint_metrics.agent.md`](./use-sprint_metrics.agent.md) — Calculate approved team-level sprint metrics from a refreshed snapshot.
  + Keywords: sprint metrics, team capacity, estimate field, use sprint_metrics
- [`./instructions/validate-instructions.agent.md`](./validate-instructions.agent.md) — Audit instruction files for Single Responsibility Principle compliance and catalog integrity.
  + Keywords: validate instructions, audit instructions, instruction SRP, instruction catalog
