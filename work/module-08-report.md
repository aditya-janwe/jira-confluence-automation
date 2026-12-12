# Module 08 Completion Report

## Tracked Files
```
.gitignore
PROJECT_IDEAS.md
calculator/__pycache__/operations.cpython-315.pyc
calculator/main.py
calculator/operations.py
project_spec.md
work/module-03-report.md
```

## Spec Commit History
```
887ebe0 Adding Project spec
```

## project_spec.md Contents
````markdown
# Weekly Jira Status Report Generator

## 1. Purpose

Generate a concise weekly status report from Jira Cloud data for Product leadership and the client. The report supports the Scrum Master in communicating team progress, risks, scope changes, and sprint/team status for an 8-person team.

## 2. Scope and status

This specification reflects the requirements provided so far. Items marked **TBD** need confirmation before implementation. Recommendations are proposals, not approved requirements.

### Confirmed

- Source system: Jira Cloud.
- Project type: company-managed Jira project.
- Team size: 8 people.
- Primary operator: Scrum Master.
- Audience: Product leadership and the client.
- Cadence: weekly.
- Jira data refresh frequency: daily.
- Required report sections:
  - Executive summary
  - Completed work
  - Work in progress
  - Risks and blockers
  - Scope changes
  - Team capacity / sprint progress

### Not yet specified

- Jira site and project key.
- How the 8 team members are identified in Jira and whether names should appear in the report.
- Reporting week boundaries and timezone.
- Status and issue-type mappings.
- The exact capacity and sprint metrics.
- How risks and blockers are identified.
- Output format, destination, review/approval flow, run time, and hosting platform.
- Company-specific authentication, data-handling, and deployment constraints.

## 3. Goals and non-goals

### Goals

- Produce a consistent, stakeholder-oriented weekly view of project delivery.
- Ground report statements in Jira issues and sprint/project data.
- Make risks, blockers, and scope changes visible, with links to their Jira sources.
- Clearly show when data is missing or a metric cannot be calculated.

### Non-goals for the initial version

- Creating, editing, or transitioning Jira issues.
- Making delivery predictions or commitments not supported by configured Jira data.
- Ranking or evaluating individual team members.
- Publishing or emailing reports automatically until the destination and approval policy are confirmed.

## 4. Proposed user workflow

1. A daily refresh retrieves the configured Jira data and records the refresh time and result.
2. A scheduled job or Scrum Master starts a weekly report run.
3. The generator loads the configured project, reporting period, team mapping, and status/metric rules.
4. It uses the latest successful data refresh, validates completeness, and notes if that data is stale.
5. It calculates section summaries and renders the report with source issue links.
6. The report is saved or presented for review using the approved delivery method.
7. The Scrum Master reviews it and, if enabled, approves publication.

**Recommendation:** begin with an on-demand or scheduled draft for human review. Enable automatic publication only after the report is validated and the destination/access rules are approved.

## 5. Functional requirements

### FR-0: Data refresh frequency

- Jira data must be refreshed daily.
- Each refresh must record when it ran and whether retrieval succeeded.
- The weekly report must use the latest successful refresh and identify its data cutoff.
- If the latest refresh failed or is stale, surface that condition in the report rather than presenting the data as current.

### FR-1: Reporting period

- The generator must use a configurable weekly period and timezone.
- The report must display the exact start and end dates used.
- Whether the period follows calendar weeks or sprint dates is **TBD**.

### FR-2: Jira project and team scope

- The generator must read only the configured company-managed project and, where applicable, the configured team/board/sprint scope.
- Team membership must be configurable rather than hard-coded.
- The report's use of individual names or team-only aggregation is **TBD**.

### FR-3: Executive summary

- Summarize progress, notable risks/blockers, and significant scope changes for the reporting period.
- Include links to supporting Jira issues where relevant.
- Avoid unsupported claims; indicate unavailable or incomplete source data.

### FR-4: Completed work

- List work considered completed during the reporting period.
- Completion must be determined from configurable Jira status and date rules.
- Issue types and treatment of reopened or cancelled issues are **TBD**.

### FR-5: Work in progress

- List relevant work that is not complete at the report's data cutoff.
- Include enough context to identify each item and link to it in Jira.
- Whether to include all open work or only sprint/currently assigned work is **TBD**.

### FR-6: Risks and blockers

- Present configured Jira signals for blockers and risks, with issue links and available owner/status context.
- The signals (for example, blocked issue links, flags, labels, custom fields, or overdue dates) and any severity/aging thresholds are **TBD**.
- The generator must not silently treat an unavailable risk field as evidence that no risks exist.

### FR-7: Scope changes

- Identify additions, removals, or material changes to the report's defined scope during the reporting period.
- Use Jira change history where available and authorized.
- The scope boundary (for example, sprint commitment, release, or selected epic set) and change rules are **TBD**.
- If change history is unavailable, state that scope changes could not be verified rather than reporting none.

### FR-8: Team capacity / sprint progress

- Include only metrics with confirmed definitions and reliable Jira inputs.
- Candidate metrics include completed versus committed story points, carryover, and sprint completion; these are proposals pending confirmation.
- Metric definitions, estimation field, sprint selection, and treatment of unestimated work are **TBD**.
- Do not infer individual capacity from issue counts or display individual comparisons unless explicitly approved.

### FR-9: Traceability and generation metadata

- Include the project identifier, reporting period, generation timestamp, and data cutoff.
- Each listed work item or risk should link to its Jira issue.
- Record a clear error or warning when source data is incomplete or a section cannot be calculated.

## 6. Data requirements

The final field set depends on confirmed report rules. The likely minimum Jira data is:

| Data | Intended use | Notes |
|---|---|---|
| Project key and issue key | Scope and source links | Project key is TBD. |
| Summary, issue type, status | Completed and in-progress sections | Status mapping is TBD. |
| Assignee/team membership | Team scope and optional owner context | Team mapping and name-display policy are TBD. |
| Created, updated, resolution/transition dates | Period filtering and completion | Exact date rules are TBD. |
| Sprint/board membership and sprint dates | Sprint progress | Board and sprint rules are TBD. |
| Estimate field and value | Capacity/progress metrics | Field and metric definitions are TBD. |
| Issue links, flags, labels, custom risk fields | Risks and blockers | Which signals to trust is TBD. |
| Change history | Scope changes | Requires permission and suitable project configuration. |

Use the Jira Cloud REST API or an organization-approved integration. Follow pagination and rate-limit guidance, and request only fields needed for the configured report.

## 7. Proposed technical design

Keep the implementation independent of the eventual scheduler and report destination:

1. **Configuration:** project, team, reporting period, mappings, metrics, and output settings.
2. **Jira data adapter:** authenticates and retrieves issues, sprint data, and change history as authorized.
3. **Normalization and validation:** converts Jira responses into a consistent internal snapshot and records missing or incomplete data.
4. **Report builder:** calculates configured metrics and assembles the six report sections.
5. **Renderer:** formats the report for the approved output format.
6. **Delivery adapter:** saves or publishes the report only through the selected destination and approval flow.

Specific language, hosting, scheduler, and destination are intentionally undecided.

## 8. Security, privacy, and operations

- Use an organization-approved authentication method and least-privilege Jira access.
- Store credentials in an approved secret store; never commit them or include them in report output or logs.
- Do not fetch or expose data outside the configured project/team scope.
- Confirm whether client-facing reports may include assignee names, issue summaries, or other internal details before publication.
- Make report generation idempotent for a given project and reporting period; avoid duplicate published pages/messages if automatic delivery is later enabled.
- Provide actionable errors for authentication failures, permission gaps, rate limits, and incomplete Jira data.
- Retention, audit logging, and company deployment requirements are **TBD**.

## 9. Acceptance criteria for the initial version

1. Given valid configuration and Jira access, the generator produces all six requested sections for the configured weekly period.
2. The report clearly states its project, date range, timezone, generation time, and data cutoff.
3. Work items and risks include working Jira links.
4. Completed work is selected using the configured completion rules, not merely the issue's current status.
5. Scope changes and sprint/capacity metrics are calculated only when their required data and definitions are configured; otherwise the report identifies the missing definition/data.
6. Jira retrieval failures or incomplete data are surfaced and do not produce a misleading success-shaped report.
7. The initial workflow supports Scrum Master review before any stakeholder-facing publication.
8. No Jira issues are modified by the initial version.

## 10. Open questions before implementation

1. What are the Jira site and project key?
2. How are the 8 team members represented in Jira, and should the report name individuals or aggregate to the team?
3. What reporting week, timezone, and cutoff time should be used? Should it align to calendar weeks or sprint dates?
4. Which issue types and statuses count as completed and in progress? How should reopened and cancelled issues be handled?
5. What defines the project/sprint scope for work and scope-change reporting?
6. Which capacity or sprint metrics are expected, and which Jira estimate field should they use?
7. How should risks and blockers be detected, and are severity/aging thresholds needed?
8. Should the output be a Confluence page, email, Markdown document, or another format? Where should it go?
9. Should the report always be a draft for approval, or may it be automatically published after validation?
10. What schedule, on-demand trigger, hosting platform, authentication approach, and company data-handling constraints apply?
````
