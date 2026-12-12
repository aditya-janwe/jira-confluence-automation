# Jira and Confluence Automation

A Python toolkit for Jira reporting and related automation experiments. The
current reporting workflow retrieves Jira Cloud issues and generates a
reviewable weekly status report draft. It is read-only: it does not modify Jira
issues or publish reports to Confluence.

## What's included

- `weekly_report/` - Jira Cloud issue retrieval and Markdown report rendering.
- `reports/` - report template, preparation guidance, and an example report.
- `tools/jql.py` - build a project-scoped JQL query from command-line filters.
- `tools/velocity.py` - calculate sprint velocity from story-point values.
- `calculator/` and `tools/compound_interest.py` - calculator examples.
- `mcp-echo/` — a small MCP server demonstrating echo, time, and arithmetic
  tools.

The report generator deliberately marks completion rules, team/sprint scope,
risks, scope changes, and sprint metrics as unverified until those project
rules are configured. See [project_spec.md](project_spec.md) for the current
requirements and open questions.

## Requirements

- Python 3
- Jira Cloud access and an API token to generate a Jira-backed report

The report generator and test suite use the Python standard library.

## Configure Jira access

Set these environment variables in your shell. Keep credentials out of source
control and use an approved secret store where available.

```powershell
$env:JIRA_BASE_URL = "https://your-site.atlassian.net"
$env:JIRA_EMAIL = "you@example.com"
$env:JIRA_API_TOKEN = "your-api-token"
$env:JIRA_PROJECT_KEY = "PROJECT"
```

`JIRA_PROJECT_KEY` must be an uppercase Jira project key. The generator
retrieves issues for that project only.

## Generate a weekly report draft

Run from the repository root, supplying the inclusive reporting dates and
timezone:

```powershell
python -m weekly_report.main --start 2026-12-07 --end 2026-12-11 --timezone Asia/Kolkata --output reports\weekly-status-report.md
```

Omit `--output` to print the Markdown draft to the terminal. The report
reflects the on-demand Jira retrieval time; a daily refresh schedule and
automatic Confluence publishing are not implemented. Review the draft and
follow [reports/instructions.md](reports/instructions.md) before sharing it.

## Other command-line tools

Build a project-scoped JQL query:

```powershell
python tools\jql.py --project PROJECT --status "In Progress" --updated-after 2026-12-01
```

Calculate sprint velocity from completed story-point values:

```powershell
python tools\velocity.py 3 5 8
```

## Run tests

From the repository root:

```powershell
python -m unittest discover -s tests
```
