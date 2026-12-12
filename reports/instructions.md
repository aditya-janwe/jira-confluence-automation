# How to Fill Out the Weekly Status Report

Use [template.md](template.md) to prepare a weekly report for Product leadership and the client. Keep the report concise, factual, and understandable without requiring readers to inspect the Jira board.

## Generate a Jira-backed draft

The read-only draft generator is run from the repository root with Python 3. It reads these environment variables; configure them through an approved secret store or your local environment, and never commit API tokens:

- `JIRA_BASE_URL` — Jira Cloud site URL, such as `https://example.atlassian.net`.
- `JIRA_EMAIL` — account email used for Jira API authentication.
- `JIRA_API_TOKEN` — Jira API token.
- `JIRA_PROJECT_KEY` — uppercase Jira project key.

Run the generator with the reporting dates and timezone explicitly supplied:

```powershell
python -m weekly_report.main --start 2026-12-07 --end 2026-12-11 --timezone Asia/Kolkata --output reports\weekly-status-report.md
```

Omit `--output` to print the Markdown draft to the terminal. The generator retrieves all issues in the configured project and records the retrieval time as its data cutoff. It does not apply team/sprint filters, run a daily refresh schedule, or publish the report. Because the project-specific completion, risk, scope, and metric rules remain TBD, the generated draft identifies those sections as unverified or unavailable rather than guessing.

## Before you start

1. Set the reporting start and end dates, timezone, project key, and sprint if applicable.
2. Check the latest daily Jira data refresh. Record its timestamp and whether it succeeded.
3. Use only issues within the configured project/team scope and the agreed reporting window.
4. Confirm which Jira statuses and date fields define completed work, active work, risks, scope, and sprint metrics. Follow the project’s configured rules rather than assuming status names have universal meanings.
5. Link each Jira issue mentioned so readers can verify the source.

The report is weekly, while the Jira data refresh is daily. State the actual data cutoff used. If the latest refresh failed, is delayed, or is stale, disclose that clearly and avoid presenting the data as current.

## Section-by-section guidance

### Header

- **Reporting period:** Enter the exact inclusive dates and timezone used.
- **Project / sprint:** Use the configured Jira project and sprint names or keys.
- **Prepared by:** Enter the responsible Scrum Master or team role.
- **Generated:** Record when the report was prepared.
- **Jira data refreshed:** Record the latest refresh time and result; do not imply a successful refresh if it failed.

### Executive Summary

Start with the overall delivery picture, then give a few important outcomes and attention items. Use Green, Amber, or Red only if the team has agreed definitions for those labels. Use Unknown when the available data does not support a reliable status. Keep observations separate from forecasts or decisions that have not been confirmed.

### Completed Work

Include work that meets the project’s configured completion rule during the reporting period. Use the relevant completion or status-transition date, not just the issue’s current status. Provide the issue link, a short description, and useful outcome/context. Explain how reopened or cancelled work is treated if it affects the report.

### Work in Progress

List the in-scope work that is not complete at the stated data cutoff. Give the current Jira status and a useful next step or target when known. Include owner names only if appropriate for the audience and approved for sharing; team-level wording is fine.

### Risks and Blockers

Include the configured risk/blocker signals, their likely impact, and the next action, owner, and needed-by date when known. If no risks were found, say what sources or Jira signals were checked. If risk fields, permissions, or blocker history were unavailable, state that risks could not be fully verified instead of reporting “none.”

### Scope Changes

First state the scope boundary used—for example, the sprint commitment, release, or selected epic set. Summarize additions, removals, and material changes within that boundary, with issue links, dates, and delivery impact. Use Jira change history where available. If scope history could not be checked, say so rather than concluding there were no changes.

### Team Capacity / Sprint Progress

Use only agreed team-level measures with reliable inputs. For each measure, identify its scope and definition (for example, estimate field, sprint, and data cutoff). Clearly mark unavailable or unconfigured metrics as N/A and explain why. Do not compare individuals or infer performance from issue counts.

For snapshot-based metrics, run `python tools/sprint_metrics.py --snapshot <PATH> --done-statuses <STATUS[,STATUS...]>`; set `--estimate-field` to the configured estimate field when it differs from `story_points`. Provide a snapshot already scoped to the intended team and sprint because the tool aggregates every record without filtering or individual breakdown. It reports estimate-dependent metrics as unavailable when the field is absent and does not infer completion statuses.

### Data Notes

Record the reporting window, timezone, data cutoff, most recent daily refresh result, and material limitations. Mention missing fields, permission gaps, incomplete change history, or any other issue that could affect the report’s conclusions.

## Final review checklist

- [ ] Reporting period, timezone, sprint, and data cutoff are clear.
- [ ] The refresh timestamp and success/failure status are accurate.
- [ ] Completed work follows the agreed completion-date and status rules.
- [ ] Each listed Jira item has a working link and is in scope.
- [ ] Risks and scope changes are backed by checked data, or limitations are disclosed.
- [ ] Metrics have clear definitions and are not calculated from missing data.
- [ ] No unsupported promises, assumptions, or individual performance rankings are included.
- [ ] Names and issue details are appropriate for the Product leadership/client audience.
- [ ] The Scrum Master has reviewed the report before stakeholder-facing publication.
