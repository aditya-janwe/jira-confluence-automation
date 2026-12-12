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
