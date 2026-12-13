# Module 17 Completion Report

## Specification Contents
````markdown
# Project Specification: Weekly Jira Status Report Generator

- **Status:** Prototype scope defined; production follow-ups are listed under
  Out of Scope.
- **Project:** Jira/Confluence Automation.
- **Primary input:** `project_spec.md`.
- **Governing principles:** `spec/constitution.md`.

## 1. Summary

Build a web application that retrieves authorized Jira Cloud data for a
configured company-managed project and prepares a concise weekly status report.
The Scrum Master monitors data refreshes, generates a draft, and reviews it
before local Markdown export. Any later sharing is manual and remains subject
to organizational disclosure approval.

The prototype is a local, single-operator application. It is read-only with
respect to Jira, saves report drafts for review, and provides an in-app view
and Markdown download. It does not publish to Confluence or distribute reports.

### Goals

- Present project delivery progress for a reporting period and explicitly
  identify prototype sections that are not evaluated.
- Ground report content in Jira issues and show traceable source links.
- Refresh the configured Jira data daily and identify the refresh/data cutoff
  used for each report.
- Clearly show when source data, rules, or definitions are missing.
- Keep weekly report generation on demand; daily Jira refresh is scheduled.

### Non-goals for the initial release

- Creating, editing, transitioning, or deleting Jira issues.
- Publishing reports to Confluence, sending email, or otherwise distributing
  them automatically.
- Making unsupported delivery predictions or commitments.
- Ranking team members or exposing individual capacity comparisons.
- Treating unsupported risk, scope-change, or metric sections as verified.
- Multi-user authentication, public hosting, and stakeholder access.
- AI-generated or manually edited report prose.
- Multi-project, team-member, board, or sprint-specific filtering.

### Prototype decisions

- One active company-managed Jira project is supported. Reports include all
  project issues; team, assignee, board, and sprint filtering are out of scope.
- One local operator uses the app. Docker ports MUST be published only on
  host address `127.0.0.1`; the prototype is not exposed to a LAN, public
  network, or client users.
- Jira access uses Jira Cloud REST API v3 with read-only credentials supplied
  through server-side environment variables. The browser never receives them.
- An incomplete configuration may be saved as a draft. It becomes active only
  after Jira URL, project key, IANA timezone, and a successful read-only
  connection test are present.
- Reporting periods are Monday-Sunday inclusive calendar weeks in the
  configured IANA timezone. Jira timestamps are filtered from local midnight
  on Monday inclusive through local midnight the following Monday exclusive.
- Completed work means a current Jira `resolutiondate` inside the report
  period, regardless of issue type or resolution reason. Work in progress is
  all project issues whose current status category is not `Done` at the source
  cutoff. Reopen/cancellation history is not analyzed.
- The executive summary is deterministic/template-based. No AI service or
  manual editing of generated report content is used.
- Risk detection, scope-change analysis, capacity calculations, and sprint
  metrics are out of scope. Their sections remain present and are clearly
  labeled `out_of_scope`.
- A report uses the newest refresh whose project issue pagination completed.
  Partial snapshots are eligible with affected sections marked unavailable.
  If the latest refresh failed, an earlier eligible snapshot may be used with
  a prominent warning and its exact cutoff. A snapshot older than 36 hours is
  stale; no eligible snapshot blocks report generation.
- Daily refresh runs at 02:00 UTC and can also be started manually. Failed
  Jira requests are retried up to three times, respecting Jira `Retry-After`;
  without that header, retry delays are 1, 5, and 15 minutes. Missed runs are
  not backfilled.
- Reports are reviewed in-app and exported as Markdown. Confluence publishing
  and email are out of scope for the prototype.

## 2. Users and User Scenarios

### US-1: Configure a report source and rules — Priority: P1

As a local operator, I want to configure the Jira site, project, and timezone
so that reports use the correct authorized project data.

**Acceptance scenarios**

- Given valid Jira site, project key, and timezone values, when I save, then
  the application stores a configuration draft.
- Given a draft passes validation and its read-only connection test, when I
  activate it, then it becomes the active configuration.
- Given a missing project key or invalid configuration, when I save, then the
  application identifies the invalid fields and does not activate the
  incomplete configuration.
- Given a credential is required, it is configured through the server-side
  environment/secret mechanism and is never returned by the API or shown in
  the browser.
- Given a requested capability is out of scope or a required issue field is
  missing, then the affected section is labeled accordingly rather than
  silently applying a guess.

### US-2: Check data freshness and refresh history — Priority: P1

As a Scrum Master, I want to see when Jira data was last refreshed and whether
the refresh succeeded so that I can judge whether a report is based on current
data.

**Acceptance scenarios**

- Given refreshes have run, when I open refresh history, then I can see each
  run's start/end time, result, data cutoff, and relevant warning or failure.
- Given the latest refresh failed, when I view the dashboard or a report, then
  the failure is visible. An earlier eligible snapshot may be used only with
  a prominent warning and its actual data cutoff.
- Given a refresh is running, when I request another refresh, then the
  application reports the active run instead of starting an uncontrolled
  duplicate.

### US-3: Generate a weekly draft — Priority: P1

As a Scrum Master, I want to generate a report for a selected weekly period so
that I can prepare a stakeholder update from Jira data.

**Acceptance scenarios**

- Given valid configuration and a refresh with complete issue pagination,
  when I submit a Monday and following Sunday for the configured timezone,
  then a report draft is created.
- Given there is no refresh with complete issue pagination or required
  configuration is missing,
  when I request a report, then generation is blocked with an actionable
  explanation.
- Given the source data is older than 36 hours, then the draft identifies the
  stale data and its cutoff.
- Given a section's rules or source fields are unavailable, then the report
  identifies that section as unavailable or unverified rather than claiming
  that no work, risk, or scope change exists.

### US-4: Review and trace report content — Priority: P1

As a Scrum Master, I want to inspect each report section and open its Jira
sources so that I can verify the draft before sharing it.

**Acceptance scenarios**

- Each listed work item includes a Jira issue link; out-of-scope sections do
  not invent issue references.
- The report shows its configured project, exact reporting dates, timezone,
  generation time, and source data cutoff.
- I can mark a draft as reviewed or request changes, with an optional review
  note. This action does not publish the report.
- I can download a reviewed draft as Markdown. No external publication action
  is available in the prototype.

### US-5: Understand missing data and metric limitations — Priority: P1

As the local operator, I want unavailable sections called out so that I do not
mistake missing data for a clean result.

**Acceptance scenarios**

- Risk, scope-change, and metrics sections state that they are out of scope in
  this prototype; the report does not imply these conditions were checked.
- If an issue field required for completed work or work in progress is missing,
  the affected section is unavailable rather than an empty result.

## 3. Report Content

Every generated report contains these sections:

1. **Executive summary:** concise progress and source-data warnings, with an
   explicit notice that risk and scope-change analysis are not available in
   the prototype.
2. **Completed work:** project issues whose current `resolutiondate` falls
   within the selected period. All issue types and resolution reasons count.
3. **Work in progress:** all project issues whose status category is not
   `Done` at the source refresh cutoff.
4. **Risks and blockers:** state is `out_of_scope`; no risk detection is
   implemented.
5. **Scope changes:** state is `out_of_scope`; changes are unverified because
   Jira changelog analysis is not implemented.
6. **Team capacity / sprint progress:** state is `out_of_scope`; no such
   metrics are implemented.

Each section can carry a warning or an `available`, `unavailable`, or
`out_of_scope` state. Empty results MUST be distinguished from unavailable or
unverified results.

## 4. Functional Requirements

- **FR-1 Configuration:** The system MUST support one project configuration
  with Jira base URL, project key, and IANA timezone. Incomplete settings may
  be saved as a draft; activation requires all three values and a successful
  read-only connection test for that exact configuration version. Saving a new
  version supersedes the active version and blocks refresh/report generation
  until the new version is activated. The prototype does not configure team,
  board, sprint, risk, or metric mappings.
- **FR-2 Daily refresh:** The backend MUST refresh the active project daily at
  02:00 UTC and record result, timestamps, data cutoff, issue count, and safe
  diagnostics. Manual refresh is supported. Up to three retries are allowed,
  honoring Jira `Retry-After`; absent that header, retry delays are 1, 5, and
  15 minutes. `dataCutoff` is the UTC completion timestamp of retrieval and
  identifies collection completion, not a transactional Jira snapshot.
  Missed runs are not backfilled.
- **FR-3 Project scope:** Jira requests MUST be restricted to the single
  configured project and retrieve all project issues through complete
  pagination. Team, assignee, board, and sprint filtering are out of scope.
- **FR-4 Report period:** A report MUST use a Monday-Sunday calendar week in
  the configured IANA timezone. The API accepts inclusive local dates only if
  they form exactly one such week and displays both dates and timezone.
  Timestamp filtering is local Monday midnight inclusive through the next
  Monday midnight exclusive.
- **FR-5 Data source:** A report MUST use the newest refresh with complete
  issue pagination and record its data cutoff. Partial snapshots are eligible
  but affected sections are marked unavailable. If the latest refresh failed,
  an earlier eligible snapshot may be used with a prominent warning. A source
  older than 36 hours or a newer failed/partial refresh MUST produce a
  prominent warning and MUST NOT be labeled current. No eligible snapshot
  from the active configuration version blocks generation.
- **FR-6 Executive summary:** The summary MUST be based on report sections and
  source data; it MUST NOT introduce unsupported claims.
- **FR-7 Completion:** Completed work MUST use current Jira `resolutiondate`
  within the selected period. All issue types and resolution reasons count.
  Historical reopen/cancellation analysis is out of scope and MUST NOT be
  implied.
- **FR-8 Work in progress:** List all project issues whose current status
  category is not `Done` at the source refresh cutoff, excluding issues already
  counted as completed for the selected period.
- **FR-9 Risks:** Automated risk/blocker detection is out of scope. The report
  MUST label the section `out_of_scope` and MUST NOT claim there are no risks.
- **FR-10 Scope changes:** Changelog-based scope-change analysis is out of
  scope. The report MUST label the section `out_of_scope` and state that
  changes are unverified in the prototype.
- **FR-11 Metrics:** Capacity and sprint metrics are out of scope. The report
  MUST label the section `out_of_scope` and MUST NOT show inferred or
  individual capacity values.
- **FR-12 Traceability:** Every listed work item MUST link to Jira.
  Reports MUST record project, period, timezone, generation time, source
  refresh, and data cutoff.
- **FR-13 Review:** The local operator MUST be able to mark a report reviewed
  or request changes with an optional note. Export requires the latest review
  outcome to be `reviewed`. A requested change requires a new report run;
  report content is not edited in place, and the same report cannot be
  reviewed again after changes are requested. Review MUST NOT publish
  externally.
- **FR-14 Read-only Jira:** The initial release MUST NOT create, edit,
  transition, or delete Jira issues.
- **FR-15 Error handling:** Jira authentication/permission, rate-limit,
  timeout, validation, and incomplete-data errors MUST be actionable and MUST
  NOT produce a success-shaped report.
- **FR-16 Privacy:** The prototype MUST NOT fetch or display assignee names or
  individual performance data. Issue summaries are visible only in the local
  application and Markdown export. Client-facing delivery is out of scope.
- **FR-17 Output:** Reports MUST be viewable in-app and exportable as
  Markdown. Confluence and email delivery are out of scope.
- **FR-18 Jira integration:** Use Jira Cloud REST API v3 with read-only
  credentials from `JIRA_EMAIL` and `JIRA_API_TOKEN`; the configured site root
  is stored in the active configuration. Search through
  `POST /rest/api/3/search/jql` using project-scoped JQL and fetch issue key,
  summary, issue type, status/category, created, updated, and resolution date.
  Follow `nextPageToken` until Jira returns no next token; malformed or
  repeated tokens and invalid response shapes fail the refresh. Construct issue
  links from the validated site root plus `/browse/` and the encoded issue
  key. Do not request assignee, changelog, sprint, estimate, or custom risk
  fields. A missing issue key fails the refresh. A null `resolutiondate` is a
  valid unresolved issue; an absent `resolutiondate` field makes completed
  work unavailable. Missing `summary` makes issue-list sections unavailable,
  and missing status category makes work-in-progress unavailable.
- **FR-19 Local operation:** Docker MUST publish app ports only on host
  address `127.0.0.1`. Multi-user authentication, authorization roles, and
  public deployment are out of scope. The API MUST allow browser requests only
  from the configured local frontend origin, reject cross-origin state-changing
  requests, and MUST NOT use wildcard CORS or authentication cookies.
- **FR-20 Snapshot completeness:** Every refresh MUST create a new immutable
  full-project snapshot. A missing issue in a later snapshot is absent from
  that snapshot; prior snapshots remain unchanged.
- **FR-21 Section/report states:** Sections use `available`, `unavailable`,
  or `out_of_scope`. Report states are `queued`, `running`, `succeeded`,
  `completed_with_warnings`, and `failed`; transitions are
  `queued -> running -> one terminal state`. Refresh states are `queued`,
  `running`, `succeeded`, `partial`, and `failed`; transitions are
  `queued -> running -> one terminal state`. A report with complete pagination
  and prototype out-of-scope sections is `succeeded`; stale/partial/fallback
  data makes it `completed_with_warnings`; a report-generation error makes it
  `failed`. No paginated source blocks report creation with `409`. Empty
  available sections are not unavailable.
- **FR-22 UI behavior:** Support the latest stable desktop releases of Chrome
  and Edge available at acceptance time. Show field
  validation, loading, empty, and error states with recovery guidance.
  Controls MUST have labels and be keyboard-operable. Formal accessibility
  certification and responsive/mobile support are out of scope.

## 5. API Contract

The prototype API is versioned JSON under `/api/v1`. It runs on loopback for a
single local operator and has no user-account authentication or roles. Jira
credentials are supplied by server-side environment variables and MUST NOT be
accepted in request bodies.

### Common conventions

- Dates use ISO `YYYY-MM-DD`; timestamps use ISO 8601 with timezone/UTC offset.
- Responses use `application/json`.
- Errors use `{ "error": { "code": "...", "message": "...", "details": [] } }`.
- Async operations return HTTP `202` with an operation/report ID and status
  URL.
- User-provided values are validated server-side; API errors do not expose
  credentials, tokens, or raw upstream response bodies.
- List endpoints default to 20 items, accept a maximum `limit` of 100, sort
  newest first, and return an opaque `nextCursor` when more results exist.
- The server accepts browser requests only from the configured local frontend
  origin, validates `Origin` on state-changing requests, rejects non-JSON
  state-changing requests, and validates the `Host` header against its
  loopback binding. It uses no authentication cookies and no wildcard CORS.

### `GET /api/v1/configuration`

Returns the current non-secret configuration, including incomplete draft
values and readiness (`draft` or `active`).

**200 response**

```json
{
  "id": "uuid",
  "jiraBaseUrl": "https://example.atlassian.net",
  "projectKey": "PROJ",
  "timezone": "Asia/Kolkata",
  "reportingPeriodMode": "monday_sunday",
  "freshnessThresholdHours": 36,
  "configurationVersion": 1,
  "readiness": "draft"
}
```

The example values are illustrative, not project configuration.

### `PUT /api/v1/configuration`

Creates or updates a draft containing `jiraBaseUrl`, `projectKey`, and
`timezone`. Jira URLs MUST be HTTPS site roots without credentials, path,
query, or fragment; project keys MUST match `[A-Z][A-Z0-9_]*`; timezone MUST
be a valid IANA timezone. Each successful save increments `configurationVersion` and leaves that
version in `draft` readiness. Saving a new version supersedes the previous
active version. The response has the same shape as `GET`. Validation failures
return `400`; secrets MUST be set outside this endpoint.

### `POST /api/v1/configuration/test-connection`

Tests the configured Jira URL and credentials using a read-only project
metadata request. Returns `200` with `connected: true` and the confirmed
project key, or `422` with a safe error code/message. The successful test is
bound to the current configuration version and expires if that version
changes. This endpoint does not activate the configuration.

### `POST /api/v1/configuration/activate`

Activates the current draft version after its fields validate and its
connection test has succeeded. Returns the active configuration. Missing or
stale connection test returns `409`; invalid configuration returns `400`.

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
`paginationComplete`, `startedAt`, `completedAt`, `dataCutoff`, issue count,
and sanitized warnings/errors. `partial` means pagination completed but one
or more required fields are missing; incomplete pagination is `failed` and
cannot be used as a report source.

### `GET /api/v1/refreshes/{refreshId}`

Returns the same fields for one refresh run. Unknown IDs return `404`.

### `POST /api/v1/reports`

Creates a report draft from the newest snapshot with complete issue
pagination. A newer failed refresh or a stale/partial source is recorded as
a report warning.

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

Dates and timezone are illustrative. The server requires exactly one
Monday-Sunday week and requires the timezone to match active configuration.

**202 response**

```json
{
  "reportId": "uuid",
  "status": "queued",
  "statusUrl": "/api/v1/reports/uuid"
}
```

Invalid periods return `400`. Missing active configuration or the absence of
a paginated snapshot for the active configuration version returns `409`. If a
report for the same configuration version and period is already queued or
running, return `409` with its ID. Completed reports are retained; a later
request may create another run. No idempotency key is required.

### `GET /api/v1/reports?from={date}&to={date}&status={status}&limit={n}`

Returns report history with ID, project key, period, status, generated time,
data cutoff, warning count, and pagination cursor. Optional date filters apply
to inclusive `period_start` dates; status must be one of the defined report
states.

### `GET /api/v1/reports/{reportId}`

Returns the full report: metadata, six sections and their states, structured
issue references, warnings, generation status, source refresh ID, and review
history.

### `GET /api/v1/reports/{reportId}/markdown`

Returns UTF-8 `text/markdown` for a report whose latest review outcome is
`reviewed` and whose status is `succeeded` or `completed_with_warnings`.
Otherwise returns `409`. This downloads the report only; it does not publish
or distribute it.

### `POST /api/v1/reports/{reportId}/review`

Adds a review event without publishing or changing Jira.

**Request**

```json
{
  "outcome": "reviewed",
  "comment": "Reviewed source links and reporting period."
}
```

`outcome` is `reviewed` or `changes_requested`; `comment` is optional and
limited to 2,000 characters. Successful requests return `201` with the
append-only review event and `reviewer: "local-operator"`. Only completed
reports can be reviewed. A report whose latest outcome is
`changes_requested` cannot be reviewed again; a new report run is required.
Unknown reports return `404`; invalid outcomes or comments return `400`;
ineligible review state returns `409`.

### API error behavior

- `400`: invalid dates, fields, or request shape.
- `404`: unknown refresh or report ID.
- `409`: inactive configuration, missing paginated snapshot, conflicting
  active operation, report not yet reviewed for export, or report already
  marked `changes_requested`.
- Jira rate limits, permission failures, and timeouts are persisted in refresh
  status/warnings after the configured retries; they do not return a
  success-shaped report.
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

Provides fields for the HTTPS Jira site root, project key, and IANA timezone.
Displays the fixed Monday-Sunday period and 36-hour freshness rule. Allows a
draft to be saved and provides a read-only connection test before activation.
Credentials are not entered or displayed here. Team/board scope, mappings,
risk signals, metrics, and disclosure settings are not configurable.

### 6.3 Refresh History and Data Health

Lists refresh runs with status, start/end time, data cutoff, records retrieved,
pagination completeness, and sanitized warnings/errors. A refresh detail view
shows missing required fields and whether the snapshot is report-eligible. It
MUST distinguish failed pagination from a complete but partial snapshot.

### 6.4 Generate Report

Lets the local operator select a Monday and following Sunday. Timezone is
read-only from active configuration. Shows the source refresh, data cutoff,
freshness, and known warnings before submission. The form does not allow
scope expansion.

### 6.5 Report Review

Displays project and period metadata, data cutoff, generation time, warnings,
and the six report sections with explicit `available`, `unavailable`, or
`out_of_scope` labels. Listed work items link to Jira. Empty available
sections are visually distinct from unavailable or out-of-scope sections.
Provides “Mark reviewed” and “Request changes” actions with an optional note.
A reviewed report can be downloaded as Markdown. It does not publish or email
the report.

### 6.6 Local Operation and Compatibility

The prototype has one local operator, no user accounts, no roles, and no
stakeholder/client access. Support the latest stable desktop releases of Chrome
and Edge available at acceptance time. Show field
validation, loading, empty, and error states with recovery guidance. Controls
MUST have labels and be keyboard-operable. Formal accessibility certification
and responsive/mobile support are out of scope.

## 7. Data Model

PostgreSQL 15 stores configuration, refresh metadata, normalized Jira snapshots,
report drafts, and review history. Jira credentials are provided through
`JIRA_EMAIL` and `JIRA_API_TOKEN` environment variables, are never persisted
in PostgreSQL, and are never returned to the browser. The Jira site root,
project key, and timezone are non-secret database configuration.

| Entity | Key fields | Purpose and relationships |
|---|---|---|
| `project_configuration` | `(id, version)` composite PK, `jira_base_url`, `project_key`, `timezone`, `readiness` (`draft`, `active`, `superseded`), `created_at` | Immutable versioned non-secret configuration. At most one version is active. Each refresh and report records the exact version. |
| `refresh_run` | `id` UUID PK, `configuration_id`, `configuration_version`, `status`, `pagination_complete`, `started_at`, `completed_at` nullable, `data_cutoff` nullable, `issue_count`, `warning_count`, `error_code` nullable, `safe_error_message` nullable | Records scheduled/manual refresh outcome. Composite FK references a configuration version. Credentials and raw upstream response bodies are never stored. |
| `jira_issue_snapshot` | `refresh_id` UUID FK, `issue_key`, `summary` nullable, `issue_type` nullable, `status_name` nullable, `status_category` nullable, `created_at` nullable, `updated_at` nullable, `resolutiondate` nullable, `missing_fields` text[] | Immutable per-refresh Jira issue data. Composite PK `(refresh_id, issue_key)`. Do not store assignee, labels, sprint, estimate, or changelog data in this prototype. |
| `report_run` | `id` UUID PK, `configuration_id`, `configuration_version`, `source_refresh_id`, `period_start`, `period_end`, `timezone`, `status`, `generated_at`, `completed_at` nullable, `sections` JSONB, `warnings` JSONB | Stores immutable report content and provenance. Composite FKs tie its configuration version and source refresh together; `(id, source_refresh_id)` is unique for reference integrity. Regeneration creates a new report. |
| `report_issue_reference` | `report_id` UUID, `source_refresh_id` UUID, `issue_key`, `section` | Traceability from report section to its issue snapshot. Composite FK `(report_id, source_refresh_id)` references `report_run`; `(source_refresh_id, issue_key)` references the snapshot. Unique `(report_id, section, issue_key)`. |
| `report_review` | `id` UUID PK, `report_id` UUID FK, `reviewer` fixed value `local-operator`, `outcome`, `comment` nullable, `created_at` | Append-only review history. No user/account table is needed for the single-operator prototype. |

Sections and warnings use JSONB with a validated schema; configuration,
refresh, report, and review states use typed columns and constrained enums.
The report stores the exact configuration version and refresh ID to keep its
source rules reproducible.

### Data integrity and retention

- Foreign keys MUST prevent reports or reviews from referencing missing source
  records.
- Report dates MUST satisfy `period_start <= period_end` and represent exactly
  one Monday-Sunday week in the stored timezone.
- Each report MUST reference the exact refresh used to generate it.
- A report/source FK MUST ensure that its configuration version matches the
  source refresh configuration version.
- A report issue reference MUST use composite foreign keys to the report's
  source refresh and to the `(refresh_id, issue_key)` snapshot key.
- Refresh and report state transitions MUST be validated by the backend.
- Reports and their review events are deleted 90 days after report generation.
  Configuration versions, refresh metadata, and Jira snapshots are retained
  for at least 90 days and longer while a retained report references them. A
  daily cleanup job deletes expired records in FK-safe order. The local
  prototype has no backup/restore guarantee; production backup, audit, and
  retention requirements are out of scope.

## 8. Success Criteria

- **SC-1:** With valid configuration and Jira access, the system produces a
  draft containing all six required sections for the selected weekly period.
- **SC-2:** Every report identifies project, exact date range, timezone,
  generation timestamp, source refresh, and data cutoff.
- **SC-3:** Every listed work item has a Jira URL built from the configured
  site root and issue key. No risk items are listed because risk analysis is
  out of scope.
- **SC-4:** Completed work is selected by current `resolutiondate` within the
  reporting period; work in progress is selected by current status category.
- **SC-5:** Unavailable definitions or inputs are clearly reported; the
  application does not present missing information as a zero or a clean result.
- **SC-6:** Failed or incomplete Jira retrieval is surfaced and cannot produce
  a misleading success-shaped report.
- **SC-7:** Markdown download is rejected unless the report is complete or
  warning-complete and its latest review outcome is `reviewed`.
- **SC-8:** The application performs no Jira issue mutations in the initial
  release.
- **SC-9:** Jira requests remain within the configured project scope, and
  credentials do not appear in client responses, logs, or reports.
- **SC-10:** Reports and reviews are deleted 90 days after report generation;
  configuration, refreshes, and snapshots are retained at least 90 days and
  longer while referenced by retained reports.

## 9. Assumptions and Dependencies

- Jira is Jira Cloud and the configured project is company-managed.
- One local operator manages one project; team-member identity, assignees,
  client access, and individual names are not used by the prototype.
- Jira access requires read-only REST API v3 permissions for project metadata
  and issue search. Optional Jira fields may be absent and are reported as
  unavailable where relevant.
- The application uses the technology baseline in `spec/constitution.md`.
- The local operator is responsible for any manual sharing after download;
  the application does not authorize or perform stakeholder/client delivery.

## 10. Resolved Decisions

Product and prototype behavior is fixed by the decisions in this document.
Project-specific Jira URL, project key, credentials, and timezone are runtime
configuration values supplied by the operator; their absence prevents
activation, rather than leaving the specification unresolved.

## 11. Out of Scope

- Confluence write/publish endpoints and UI.
- Email or other automated report delivery.
- Multi-user authentication, roles, and stakeholder/client access.
- Team-member/assignee filtering or display, sprint/board filtering, risk
  detection, scope-change analysis, capacity calculations, and sprint metrics.
- Jira changelog, sprint, estimate, custom risk-field, and user-profile
  retrieval.
- AI-generated prose, manual editing of generated report content, and
  next-week planning or prediction.
- Public/LAN deployment, mobile support, formal accessibility certification,
  production backup/restore, production observability/SLA, and production
  retention/legal-hold policies.
````

## Commit History
````text
cf7bef0 feat: complete prototype per specification
e9247c2 implemented task4,5, and 6
6630828 Task1 commit
a11ffcc speckit task commit
1714145 commiting speckit files
f9cedbc chore: project skeleton for prototype
02fd4ca dev env. setup
52b47f2 bulk file commit
4fb80d4 updated bulk backlog.md
f201ffa updated backlog.md
5952952 commiting mcp.json
906e620 updated backlog and mcp
0475d54 skills
dfb2143 added instruction files
bfab93e Single Instructions
6b261de Worflow Instructions
2f9b6b0 instructions toolkit
704411b backlog creation
887ebe0 Adding Project spec
389fc4d Add project ideas
````

## Commit Count
20

## Project Files
````text
.env.example
.github/copilot-instructions.md
.github/prompts/to-create-instruction.prompt.md
.github/prompts/to-create-status-report.prompt.md
.gitignore
.mcp.json
.vscode/settings.json
PROJECT_IDEAS.md
README.md
TODO.md
backend/README.md
backend/eslint.config.js
backend/package-lock.json
backend/package.json
backend/src/app.js
backend/src/config/.gitkeep
backend/src/delivery/.gitkeep
backend/src/jira/.gitkeep
backend/src/jobs/.gitkeep
backend/src/persistence/.gitkeep
backend/src/persistence/database.js
backend/src/persistence/migrate.js
backend/src/persistence/migration-runner.js
backend/src/persistence/migrations/0001-create-schema-migrations.sql
backend/src/refresh/.gitkeep
backend/src/renderers/.gitkeep
backend/src/reports/.gitkeep
backend/src/routes/.gitkeep
backend/src/routes/health.js
backend/src/server.js
backend/tests/.gitkeep
backend/tests/integration/.gitkeep
backend/tests/integration/health.test.js
backend/tests/integration/helpers/database-fixture.js
backend/tests/unit/.gitkeep
backend/tests/unit/error-handler.test.js
backend/tsconfig.json
backlog.md
calculator/__pycache__/operations.cpython-315.pyc
calculator/compound_interest.py
calculator/main.py
calculator/operations.py
docker-compose.yml
frontend/index.html
frontend/package-lock.json
frontend/package.json
frontend/src/App.jsx
frontend/src/components/AppLayout.jsx
frontend/src/components/BackendStatus.jsx
frontend/src/components/EmptyState.jsx
frontend/src/components/ErrorState.jsx
frontend/src/components/LoadingState.jsx
frontend/src/components/NotFoundPage.jsx
frontend/src/features/configuration/.gitkeep
frontend/src/features/configuration/ConfigurationPage.jsx
frontend/src/features/dashboard/DashboardPage.jsx
frontend/src/features/refresh-history/RefreshHistoryPage.jsx
frontend/src/features/reports/.gitkeep
frontend/src/features/reports/GenerateReportPage.jsx
frontend/src/features/reports/ReportReviewPage.jsx
frontend/src/main.jsx
frontend/src/services/.gitkeep
frontend/src/services/backend-api.js
frontend/src/services/backend-api.test.js
frontend/src/styles.css
frontend/vite.config.js
github/copilot-instructions.md
instructions/calculate-compound-interest.agent.md
instructions/create-status-report.agent.md
instructions/creating-instructions/SKILL.md
instructions/creating-instructions/contract/main-rules.md
instructions/creating-instructions/contract/sub-skill.md
instructions/creating-instructions/contract/unix-philosophy.md
instructions/creating-instructions/scripts/write-entrypoints/SKILL.md
instructions/creating-instructions/scripts/write-entrypoints/scripts/tool.py
instructions/creating-instructions/scripts/write-entrypoints/tests/case1/scenarios/api.md
instructions/creating-instructions/scripts/write-entrypoints/tests/case1/scenarios/errors.md
instructions/creating-instructions/scripts/write-entrypoints/tests/case1/scenarios/publication.md
instructions/creating-instructions/scripts/write-entrypoints/tests/case1/test.ps1
instructions/fetch-and-format-jira-issues.agent.md
instructions/generate-jql-for-reporting.agent.md
instructions/main.agent.md
instructions/update-confluence-project-status.agent.md
instructions/use-jira-safely.agent.md
instructions/use-jql.agent.md
instructions/use-velocity.agent.md
instructions/validate-instructions.agent.md
mcp-echo/mcp-echo.py
project_spec.md
reports/example.md
reports/instructions.md
reports/template.md
reports/weekly-status-report.md
shared/.gitkeep
spec/analyze.md
spec/checklist.md
spec/clarify.md
spec/constitution.md
spec/plan.md
spec/specification.md
spec/tasks.md
tests/test_jql.py
tests/test_sprint_metrics.py
tests/test_validate_instructions.py
tests/test_velocity.py
tests/test_weekly_report.py
tools/compound_interest.py
tools/jql.py
tools/validate_instructions.py
tools/velocity.py
weekly_report/__init__.py
weekly_report/jira.py
weekly_report/main.py
weekly_report/render.py
work/approach2-iterative-prompt.md
work/module-03-report.md
work/module-08-report.md
work/module-09-report.md
work/module-10-report.md
work/module-12-report.md
work/module-13-report.md
work/module-14-report.md
work/module-15-report.md
work/module-16-report.md
````
