# Feature Specification: Weekly Jira Status Report Generator

**Status:** Draft; unresolved decisions are listed under Open Questions.  
**Project:** Jira/Confluence Automation.  
**Primary input:** `project_spec.md`.  
**Governing principles:** `spec/constitution.md`.

## 1. Summary

Build a web application that retrieves authorized Jira Cloud data for a
configured company-managed project and prepares a concise weekly status report.
The Scrum Master configures the reporting rules, monitors data refreshes,
generates a draft, and reviews it before it is shared with Product leadership
or the client.

The initial release is read-only with respect to Jira. It saves report drafts
for review. Confluence publishing is not enabled until its destination, access
rules, and approval policy are confirmed.

### Goals

- Present a consistent view of delivery progress, risks, scope changes, and
  sprint/team progress for a reporting period.
- Ground report content in Jira issues and show traceable source links.
- Refresh the configured Jira data daily and identify the refresh/data cutoff
  used for each report.
- Clearly show when source data, rules, or definitions are missing.
- Keep report generation independent of a final scheduler or delivery method.

### Non-goals for the initial release

- Creating, editing, transitioning, or deleting Jira issues.
- Publishing reports to Confluence, sending email, or otherwise distributing
  them automatically.
- Making unsupported delivery predictions or commitments.
- Ranking team members or exposing individual capacity comparisons.
- Treating unconfigured status, risk, scope, or metric rules as known.

## 2. Users and User Scenarios

### US-1: Configure a report source and rules — Priority: P1

As a Scrum Master, I want to configure the Jira site, project, team scope, and
reporting rules so that reports use the correct authorized data.

**Acceptance scenarios**

- Given a valid Jira site and project key, when I save the configuration, then
  the application validates and stores the non-secret settings.
- Given a missing project key or invalid configuration, when I save, then the
  application identifies the invalid fields and does not activate the
  incomplete configuration.
- Given a credential is required, then it is configured through the approved
  secret mechanism and is never returned by the configuration API or shown in
  the browser.
- Given a status, risk, scope, or metric rule is unconfirmed, then the
  configuration shows it as unresolved rather than silently applying a guess.

### US-2: Check data freshness and refresh history — Priority: P1

As a Scrum Master, I want to see when Jira data was last refreshed and whether
the refresh succeeded so that I can judge whether a report is based on current
data.

**Acceptance scenarios**

- Given refreshes have run, when I open refresh history, then I can see each
  run's start/end time, result, data cutoff, and relevant warning or failure.
- Given the latest refresh failed, when I view the dashboard or a report, then
  the failure is visible and the application does not present older data as
  current.
- Given a refresh is running, when I request another refresh, then the
  application reports the active run instead of starting an uncontrolled
  duplicate.

### US-3: Generate a weekly draft — Priority: P1

As a Scrum Master, I want to generate a report for a selected weekly period so
that I can prepare a stakeholder update from Jira data.

**Acceptance scenarios**

- Given valid configuration and a successful refresh, when I submit a valid
  start date, end date, and timezone, then a report draft is created.
- Given there is no successful refresh or required configuration is missing,
  when I request a report, then generation is blocked with an actionable
  explanation.
- Given the latest successful data is stale under the configured freshness
  rule, then the draft identifies the stale data and its cutoff.
- Given a section's rules or source fields are unavailable, then the report
  identifies that section as unavailable or unverified rather than claiming
  that no work, risk, or scope change exists.

### US-4: Review and trace report content — Priority: P1

As a Scrum Master, I want to inspect each report section and open its Jira
sources so that I can verify the draft before sharing it.

**Acceptance scenarios**

- Each listed work item or risk includes a Jira issue link.
- The report shows its configured project, exact reporting dates, timezone,
  generation time, and source data cutoff.
- I can mark a draft as reviewed or request changes, with an optional review
  note. This action does not publish the report.
- No publication action is available while destination and approval rules
  remain unresolved.

### US-5: Understand missing data and metric limitations — Priority: P1

As a report reader, I want unavailable inputs and unconfigured definitions
called out so that I do not mistake missing data for a clean result.

**Acceptance scenarios**

- A metric is included only when its definition and required Jira inputs are
  configured and available.
- If change history is unavailable, the scope-changes section says that
  changes could not be verified.
- If a configured risk field or signal cannot be retrieved, the report warns
  that risk coverage is incomplete.

## 3. Report Content

Every generated report contains these sections:

1. **Executive summary:** concise progress, notable risks/blockers, and
   significant scope changes, supported by source issues where relevant.
2. **Completed work:** work completed during the reporting period, determined
   by configured status and date rules.
3. **Work in progress:** relevant work not complete at the report's data
   cutoff, according to configured scope rules.
4. **Risks and blockers:** configured risk/blocker signals, with source links
   and available owner/status context.
5. **Scope changes:** additions, removals, or material changes to the
   configured reporting scope, when authorized change history is available.
6. **Team capacity / sprint progress:** only metrics with confirmed
   definitions and reliable inputs.

Each section can carry a warning or unavailable state. Empty results MUST be
distinguished from unavailable or unverified results.

## 4. Functional Requirements

- **FR-1 Configuration:** The system MUST support configurable Jira site,
  project, team membership, reporting period/timezone, status and issue-type
  rules, scope, risk signals, metrics, and output settings. Site, project, and
  all project-specific mappings remain unconfigured until supplied by an
  authorized operator.
- **FR-2 Daily refresh:** The backend MUST refresh configured Jira data daily
  and record the result, timestamps, data cutoff, and safe-to-display
  diagnostics for every run. Exact trigger time and timezone remain TBD.
- **FR-3 Project scope:** Jira requests MUST be restricted to the configured
  project and approved team/board/sprint scope. The system MUST request only
  fields needed by configured report rules.
- **FR-4 Report period:** A report MUST use a configurable weekly period and
  timezone and display the exact inclusive start and end dates. Calendar-week
  versus sprint-date behavior remains TBD.
- **FR-5 Data source:** A report MUST use the latest successful Jira refresh
  and record its data cutoff. Failed, partial, missing, or stale data MUST be
  surfaced in the report and UI.
- **FR-6 Executive summary:** The summary MUST be based on report sections and
  source data; it MUST NOT introduce unsupported claims.
- **FR-7 Completion:** Completed work MUST be selected using configured
  status and date rules, not only an issue's current status. Issue-type
  handling and reopened/cancelled issue rules remain TBD.
- **FR-8 Work in progress:** The system MUST list incomplete work at the data
  cutoff according to configured scope. Whether scope is all open work, sprint
  work, or assigned work remains TBD.
- **FR-9 Risks:** Risk and blocker reporting MUST use configured signals. An
  unavailable signal MUST be reported as a coverage limitation, not treated
  as proof that no risks exist.
- **FR-10 Scope changes:** Scope changes MUST use authorized Jira change
  history and a configured scope boundary. If either is unavailable, the
  report MUST say the changes could not be verified.
- **FR-11 Metrics:** Capacity and sprint metrics MUST be calculated only from
  confirmed definitions and reliable inputs. Individual comparisons MUST NOT
  be shown without explicit approval.
- **FR-12 Traceability:** Every listed issue or risk MUST link to Jira.
  Reports MUST record project, period, timezone, generation time, source
  refresh, and data cutoff.
- **FR-13 Review:** The initial release MUST let the Scrum Master inspect and
  mark a report reviewed or request changes. Review MUST NOT trigger external
  publication.
- **FR-14 Read-only Jira:** The initial release MUST NOT create, edit,
  transition, or delete Jira issues.
- **FR-15 Error handling:** Authentication, permission, rate-limit, timeout,
  validation, and incomplete-data errors MUST be actionable and MUST NOT
  produce a success-shaped report.
- **FR-16 Privacy:** Names and other personal/client-sensitive details MUST be
  displayed only according to an approved disclosure policy.

## 5. Proposed API Contract

The following is a proposed versioned JSON API for the user workflows above.
It is a contract proposal, not a claim that the endpoints are already
implemented. All routes use `/api/v1`. Authentication and authorization
mechanisms must follow the organization's approved approach; their exact
provider and roles remain TBD. Jira credentials are supplied by server-side
secret configuration and MUST NOT be accepted in request bodies.

### Common conventions

- Dates use ISO `YYYY-MM-DD`; timestamps use ISO 8601 with timezone/UTC offset.
- Responses use `application/json`.
- Errors use `{ "error": { "code": "...", "message": "...", "details": [] } }`.
- Async operations return HTTP `202` with an operation/report ID and status
  URL.
- User-provided values are validated server-side; API errors do not expose
  credentials, tokens, or raw upstream response bodies.

### `GET /api/v1/configuration`

Returns the active, non-secret project configuration and its readiness.

**200 response**

```json
{
  "id": "uuid",
  "jiraBaseUrl": "https://example.atlassian.net",
  "projectKey": "PROJ",
  "timezone": "Asia/Kolkata",
  "reportingPeriodMode": null,
  "freshnessThresholdHours": null,
  "teamMappingConfigured": false,
  "rules": {
    "completion": "unconfigured",
    "scope": "unconfigured",
    "riskSignals": "unconfigured",
    "metrics": "unconfigured"
  },
  "readiness": "incomplete"
}
```

The example values are illustrative, not project configuration.

### `PUT /api/v1/configuration`

Creates or updates the active configuration. Accepts the non-secret settings
listed above plus team mappings, status/issue-type mappings, risk signals,
scope, metric definitions, and approved output settings. The response is the
same shape as `GET`. Validation failures return `400`; unauthorized changes
return `403`. Secrets MUST be set outside this endpoint.

### `POST /api/v1/refreshes`

Requests an operator-triggered refresh using the active configuration. The
daily scheduler invokes the same backend refresh operation.

**202 response**

```json
{
  "refreshId": "uuid",
  "status": "queued",
  "statusUrl": "/api/v1/refreshes/uuid"
}
```

An active refresh returns `409` with its ID instead of starting a duplicate.
Missing configuration returns `409`; Jira authentication/permission and
upstream errors are recorded on the run and exposed without secrets.

### `GET /api/v1/refreshes?limit={n}`

Returns recent refresh history, newest first. Each item includes `id`,
`status` (`queued`, `running`, `succeeded`, `partial`, or `failed`),
`startedAt`, `completedAt`, `dataCutoff`, counts where available, and
sanitized warnings/errors. `limit` is bounded by the server.

### `GET /api/v1/refreshes/{refreshId}`

Returns the same fields for one refresh run. Unknown IDs return `404`.

### `POST /api/v1/reports`

Creates a report draft from the latest successful refresh.

**Request**

```json
{
  "period": {
    "startDate": "2026-12-07",
    "endDate": "2026-12-13",
    "timezone": "Asia/Kolkata"
  }
}
```

Dates and timezone are illustrative. The server validates ordering and
configuration; reporting-week conventions remain TBD.

**202 response**

```json
{
  "reportId": "uuid",
  "status": "queued",
  "statusUrl": "/api/v1/reports/uuid"
}
```

Invalid periods return `400`. Missing configuration or the absence of a
successful source refresh returns `409`. Generation MUST NOT substitute an
older refresh without clearly labeling its age and warnings.

### `GET /api/v1/reports?from={date}&to={date}&status={status}&limit={n}`

Returns report history with ID, project key, period, status, generated time,
data cutoff, and warning count. Filters are optional and bounded.

### `GET /api/v1/reports/{reportId}`

Returns the full report: metadata, six sections, structured issue references,
warnings, generation status, source refresh ID, and review history. A rendered
Markdown representation MAY be included; final output format remains TBD.

### `POST /api/v1/reports/{reportId}/review`

Adds a review event without publishing or changing Jira.

**Request**

```json
{
  "outcome": "reviewed",
  "comment": "Reviewed source links and reporting period."
}
```

`outcome` is `reviewed` or `changes_requested`; `comment` is optional.
Successful requests return `201` with the review event. Unknown reports return
`404`; invalid outcomes return `400`. Review identity is derived from the
authenticated user, not trusted from the request body.

### API error behavior

- `400`: invalid dates, fields, or request shape.
- `401` / `403`: authentication or authorization failure.
- `404`: unknown refresh or report ID.
- `409`: incomplete configuration, unavailable successful refresh, or
  conflicting active operation.
- `429` or upstream rate-limit warning: Jira throttling; preserve run status
  and retry guidance without exposing credentials.
- `500` / `502` / `503`: internal or Jira-service failure with a correlation
  ID and safe diagnostic message.

There is deliberately no publish-to-Confluence endpoint in the initial
contract.

## 6. UI Screens

### 6.1 Dashboard

Shows the configured project, configuration readiness, latest refresh status
and data cutoff, stale/incomplete-data warnings, and recent report drafts.
Provides actions to configure the source, start an allowed refresh, and create
a weekly report. Report creation is disabled with an explanation when required
configuration or source data is missing.

### 6.2 Project and Reporting Configuration

Provides forms for the Jira site and project key, team/board scope, reporting
timezone and period rules, completion/status mappings, issue-type rules, risk
signals, scope definition, estimate field and metric definitions, and
disclosure/output preferences. Unconfirmed fields are visibly marked as
unconfigured. Credentials are not entered or displayed here.

### 6.3 Refresh History and Data Health

Lists refresh runs with status, start/end time, data cutoff, records retrieved,
and sanitized warnings/errors. A refresh detail view shows which configured
data categories were available. It MUST distinguish a failed or partial refresh
from a successful complete refresh.

### 6.4 Generate Report

Lets the Scrum Master select the start date, end date, and timezone for the
weekly report. Shows the source refresh that will be used and any known
freshness or configuration warnings before submission. The form does not allow
unapproved scope expansion.

### 6.5 Report Review

Displays project and period metadata, data cutoff, generation time, warnings,
and the six report sections. Work items and risks link to Jira. Missing or
unverified sections are visibly distinguished from sections with no matching
items. Provides “Mark reviewed” and “Request changes” actions with an optional
note. It does not publish or email the report.

### 6.6 Authentication and Access

The application MUST use the organization's approved authentication and
authorization experience. Identity provider, roles, session behavior, and
administrative access rules remain TBD; the screens and API MUST not assume
anonymous access.

## 7. Data Model

PostgreSQL 15 stores configuration, refresh metadata, normalized Jira snapshots,
report drafts, and review history. The model stores only fields needed by
configured report rules. Jira credentials and other secrets are stored outside
the database in an approved secret mechanism.

| Entity | Key fields | Purpose and relationships |
|---|---|---|
| `project_configuration` | `id` UUID PK, `jira_base_url`, `project_key`, `timezone`, `period_mode`, `freshness_threshold_hours` nullable, `rules` JSONB, `active`, `created_at`, `updated_at` | Holds non-secret Jira scope and report rules. One configuration has many refresh runs and reports. `period_mode`, freshness threshold, and rule contents remain unconfigured until confirmed. |
| `team_member_mapping` | `id` UUID PK, `configuration_id` FK, `jira_account_id`, `report_display_name` nullable, `in_scope` | Maps configured team members to Jira identities. Account IDs and names are personal data; store/use only what is approved. Enforce uniqueness per configuration and Jira account. |
| `refresh_run` | `id` UUID PK, `configuration_id` FK, `status`, `started_at`, `completed_at` nullable, `data_cutoff` nullable, `issue_count`, `warning_count`, `error_code` nullable, `safe_error_message` nullable | Records every daily or operator-triggered refresh and its outcome. Never store tokens or raw secret-bearing upstream responses. |
| `jira_issue_snapshot` | `refresh_id` FK, `issue_key`, `summary`, `issue_type`, `status`, `assignee_account_id` nullable, `created_at`, `updated_at`, `resolved_at` nullable, `sprint_data` JSONB nullable, `estimate` numeric nullable, `risk_data` JSONB nullable | Stores normalized, scoped Jira issue fields for one refresh. Composite PK `(refresh_id, issue_key)`; values are tied to the source refresh and its cutoff. |
| `jira_issue_change` | `refresh_id` FK, `issue_key`, `changed_at`, `field`, `from_value` nullable, `to_value` nullable | Stores authorized change-history fields needed to identify configured scope changes. Composite key includes refresh, issue, timestamp, and field; absence of this data means scope changes cannot be verified. |
| `report_run` | `id` UUID PK, `configuration_id` FK, `source_refresh_id` FK, `period_start`, `period_end`, `timezone`, `status`, `generated_at`, `completed_at` nullable, `sections` JSONB nullable, `warnings` JSONB | Stores report metadata and structured section content. The report is immutable with respect to its source refresh; regeneration creates a new report run. |
| `report_issue_reference` | `report_id` FK, `issue_key`, `section`, `refresh_id` FK | Provides traceability from each report section to Jira issues in the source snapshot. Composite uniqueness prevents duplicate links within a section. |
| `report_review` | `id` UUID PK, `report_id` FK, `reviewer_id`, `outcome`, `comment` nullable, `created_at` | Append-only review history. Reviewer identity comes from the authenticated application user. A review event does not publish the report. |

`rules`, `sprint_data`, `risk_data`, `sections`, and `warnings` use structured
JSONB only for configuration-dependent attributes whose exact schemas depend on
the unresolved Jira mappings. Stable identifiers, relationships, statuses,
dates, and traceability fields remain typed columns.

### Data integrity and retention

- Foreign keys MUST prevent reports or reviews from referencing missing source
  records.
- Report dates MUST satisfy `period_start <= period_end`.
- Each report MUST reference the exact refresh used to generate it.
- Refresh and report state transitions MUST be validated by the backend.
- Retention duration, deletion/anonymization rules, audit requirements, and
  whether raw Jira fields may be retained are TBD and require approval before
  production deployment.

## 8. Success Criteria

- **SC-1:** With valid configuration and Jira access, the system produces a
  draft containing all six required sections for the selected weekly period.
- **SC-2:** Every report identifies project, exact date range, timezone,
  generation timestamp, source refresh, and data cutoff.
- **SC-3:** Every listed work item and risk has a working Jira source link.
- **SC-4:** Completion and scope are determined by configured rules, not
  assumptions based only on current Jira status.
- **SC-5:** Unavailable definitions or inputs are clearly reported; the
  application does not present missing information as a zero or a clean result.
- **SC-6:** Failed or incomplete Jira retrieval is surfaced and cannot produce
  a misleading success-shaped report.
- **SC-7:** The Scrum Master can review a draft before any stakeholder-facing
  delivery; the initial release does not publish automatically.
- **SC-8:** The application performs no Jira issue mutations in the initial
  release.
- **SC-9:** Jira requests remain within the configured project/team scope, and
  credentials do not appear in client responses, logs, or reports.

## 9. Assumptions and Dependencies

- Jira is Jira Cloud and the configured project is company-managed.
- The initial configuration targets one project; multi-project reporting is
  not included unless separately specified.
- The team has eight people, but team membership and whether individual names
  may appear are not yet confirmed.
- Jira access, APIs, change history, board/sprint data, and estimate fields
  depend on permissions and project configuration.
- The application uses the technology baseline in `spec/constitution.md`.
- The chosen output format and final delivery destination are not yet approved.

## 10. Open Questions

The following decisions must be resolved before implementing dependent
behavior:

1. What are the Jira site URL and project key?
2. How are the eight team members identified, and may their names or issue
   summaries appear in client-facing reports?
3. What are the reporting week boundaries, timezone, and cutoff time? Do weeks
   follow calendar dates or sprint dates?
4. Which issue types and statuses count as complete or in progress? How are
   reopened and cancelled issues treated?
5. What defines the report scope: all project work, a sprint, a release, an
   epic set, or another boundary? How are scope additions/removals detected?
6. Which metrics are required, which Jira estimate field is authoritative, and
   how are unestimated work and carryover handled?
7. Which Jira fields/links/labels define risks and blockers? Are severity or
   aging thresholds required?
8. What report output format and destination are approved? Is Confluence
   publishing in scope, and what approval and duplicate-prevention rules apply?
9. Should reports be generated only on demand or on a schedule? What is the
   schedule and hosting platform?
10. Which authentication, authorization, secret storage, data retention,
    audit, and deployment requirements apply?

## 11. Out of Scope Pending Decisions

- Confluence write/publish endpoints and UI.
- Email or other automated report delivery.
- A fixed schedule for weekly report generation.
- Any guessed Jira status mappings, risk signals, metric formulas, team
  membership, or client disclosure policy.
