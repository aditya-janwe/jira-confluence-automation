# Module 10 Completion Report

## Instruction Files
```text
    Directory: C:\Workspace\hello-genai\instructions

Mode                 LastWriteTime         Length Name                                                                 
----                 -------------         ------ ----                                                                 
-a----        12-12-2026     13:33            570 create-status-report.agent.md                                        
-a----        12-12-2026     14:16           2454 fetch-and-format-jira-issues.agent.md                                
-a----        12-12-2026     14:16           1871 generate-jql-for-reporting.agent.md                                  
-a----        12-12-2026     14:16           1809 main.agent.md                                                        
-a----        12-12-2026     14:00           2165 update-confluence-project-status.agent.md                            
-a----        12-12-2026     14:16            638 use-jira-safely.agent.md
```

## main.agent.md Contents
```markdown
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
```

## Sample Instruction
- File: use-jira-safely.agent.md
- Contents:
```markdown
- Use read-only Jira access and operations; never create, edit, or transition issues.
- Restrict searches and retrievals to explicitly configured project(s); include other projects only when the requester explicitly asks.
- Request only needed fields and use field, status, and custom-field meanings confirmed for the Jira site; identify unresolved mappings instead of guessing.
- Keep credentials in an approved secret store and never include them in JQL, output, reports, logs, or examples.
- Do not present unchecked queries as site-validated or failed/incomplete retrievals as zero results; label uncertainty and surface errors.
```
