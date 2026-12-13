# Specification Review: Resolution Register

**Reviewed documents:** [constitution.md](./constitution.md) and
[specification.md](./specification.md).  
**Status:** All findings below have a prototype decision. “Out of scope” means
the capability is explicitly excluded from this prototype, not left open for
implementation.

## 1. Potential Contradictions and Scope Mismatches

### C-1 — Failed refresh versus latest successful data

**Answered.** A report may use the newest earlier snapshot with complete issue
pagination if a later refresh failed. It must show the exact source cutoff and
a prominent warning. Sources older than 36 hours are stale; no paginated
snapshot from the active configuration version blocks generation. See
[specification.md](./specification.md), Prototype decisions and FR-5.

### C-2 — Confluence direction versus initial-release exclusion

**Answered.** Confluence delivery remains a future project direction under the
constitution, but publishing, email, and external delivery are excluded from
this prototype. The prototype preserves a reviewed, structured report and
Markdown export. No delivery adapter or publish endpoint is included. See
[specification.md](./specification.md), Summary, FR-17, and Out of Scope.

### C-3 — Incomplete configuration save versus activation

**Answered.** The operator may save a draft. Activation requires a valid HTTPS
Jira site root, uppercase project key, valid IANA timezone, configured
server-side Jira credentials, and a successful read-only connection test.
The successful test is bound to the exact draft version; a separate activate
endpoint makes that version active. See
[specification.md](./specification.md), FR-1 and API configuration endpoints.

### C-4 — Project-level specification placement

**Answered.** `spec/specification.md` is the project-level source document at
the path explicitly requested for this project. Future feature-specific
specifications, plans, and tasks follow the constitution's
`spec/features/<feature>/` convention. See
[constitution.md](./constitution.md), Folder Structure, and
[specification.md](./specification.md), title and scope.

## 2. Product Scope and User Decisions

### Q-1 — Release scope and report delivery

**Answered.** The initial deliverable is an in-app report, review history, and
Markdown download. Download requires a completed report whose latest review
outcome is `reviewed`. Sharing after download is manual and outside the app;
Confluence and email delivery are out of scope. See
[specification.md](./specification.md), FR-13, FR-17, and the Markdown API.

### Q-2 — User roles and permissions

**Answered.** There is one local operator who configures, refreshes, generates,
reviews, and downloads reports. There are no application accounts, roles,
stakeholder logins, or client access in this prototype. See
[specification.md](./specification.md), FR-19 and UI 6.6.

### Q-3 — Single-project versus multiple-project configuration

**Answered.** Exactly one active company-managed project is supported per
local deployment. Configuration versions and historical reports are retained;
changing settings creates a new configuration version, and reports continue
to reference their original version and source snapshot. Multi-project
reporting is out of scope. See
[specification.md](./specification.md), Prototype decisions, FR-1, and Data
Model.

### Q-4 — User/team identity and privacy

**Out of scope.** Team membership, Jira account mappings, assignee display,
individual performance, and client-facing access are excluded. The app does
not request assignee or profile fields. Issue content is available only in the
loopback application and reviewed Markdown download. See
[specification.md](./specification.md), FR-16, FR-19, and Out of Scope.

## 3. Reporting Rules and Data Semantics

### Q-5 — Reporting week and timezone

**Answered.** A report covers Monday through Sunday inclusive in the configured
IANA timezone. Timestamp filtering begins at local Monday midnight inclusive
and ends at the following Monday midnight exclusive. The selected dates must
form exactly one Monday-Sunday week. Timezone conversion uses the IANA rules,
including daylight-saving transitions. See
[specification.md](./specification.md), Prototype decisions and FR-4.

### Q-6 — Project/team/board/sprint scope

**Answered.** Include all issues from the one configured project through
complete pagination. Do not filter by team, assignee, board, or sprint. See
[specification.md](./specification.md), FR-3 and FR-8.

### Q-7 — Completion and work-in-progress rules

**Answered.** Completed work uses the issue's current `resolutiondate` within
the reporting period, regardless of type or resolution reason. Work in
progress uses every project issue whose current status category is not `Done`
at the snapshot cutoff, excluding issues already counted as completed for that
period. Reopen/cancellation history is not analyzed. See
[specification.md](./specification.md), FR-7 and FR-8.

### Q-8 — Risks and blockers

**Out of scope.** No risk signals, severity, aging thresholds, or blocker
detection are implemented. The section is labeled `out_of_scope`; the report
must not state or imply that no risks exist. See
[specification.md](./specification.md), Report Content and FR-9.

### Q-9 — Scope-change definition and history

**Out of scope.** No scope baseline, changelog retrieval, or addition/removal
analysis is implemented. The section is labeled `out_of_scope` and says
changes are unverified. See [specification.md](./specification.md), Report
Content and FR-10.

### Q-10 — Metrics and capacity

**Out of scope.** Capacity, story points, sprint progress, carryover, and
individual comparisons are not calculated. The section is labeled
`out_of_scope`; no values are inferred. See
[specification.md](./specification.md), Report Content and FR-11.

### Q-11 — Executive summary generation and editing

**Answered.** Summary text is deterministic and template-based, derived only
from available report sections and data warnings. It does not use AI, accept
manual edits, make predictions, or add unsupported claims. See
[specification.md](./specification.md), Prototype decisions and Non-goals.

### Q-12 — Empty, unavailable, partial, and not-applicable sections

**Answered.** Sections use `available`, `unavailable`, or `out_of_scope`.
Empty available sections are distinct from unavailable sections. Reports with
complete pagination can succeed; stale, fallback, or field-partial sources
produce `completed_with_warnings`; failed refresh pagination produces a
`failed` refresh, no eligible snapshot blocks report creation, and a report
generation error produces a `failed` report. See
[specification.md](./specification.md), FR-5 and FR-21.

## 4. Refresh, Report, and Review Lifecycle

### Q-13 — Freshness threshold and partial refresh eligibility

**Answered.** A 36-hour age is the fixed stale threshold. A refresh is
`partial` when pagination completed but required fields are missing; it may
source a report, with affected sections marked unavailable and the report
marked `completed_with_warnings`. Incomplete pagination is `failed` and is
never eligible. See [specification.md](./specification.md), FR-5 and API
refresh status definitions.

### Q-14 — Daily refresh operation

**Answered.** Refresh runs daily at 02:00 UTC and can also be started manually.
A run must finish pagination to be eligible. A concurrent request returns the
active run rather than starting another. Retry up to three times, honoring
Jira `Retry-After`, otherwise waiting 1, 5, and 15 minutes. Missed runs are
not backfilled. Failures are visible in refresh history and the dashboard.
See [specification.md](./specification.md), FR-2 and refresh API.

### Q-15 — Refresh data coverage and snapshot policy

**Answered.** Each refresh is a new immutable full-project snapshot. A
complete pagination with missing required fields is partial; incomplete
pagination is failed and ineligible. Issues absent from a later snapshot are
absent from that snapshot; prior snapshots are unchanged. A snapshot is an
immutable local copy of issue fields collected over the refresh interval, not
a transactional Jira snapshot; its cutoff is the UTC retrieval-completion
time. Snapshots and refreshes are retained for at least 90 days and not
deleted while a retained report references them. See
[specification.md](./specification.md), FR-2/FR-20 and Data Model retention.

### Q-16 — Report generation lifecycle and idempotency

**Answered.** Report states are `queued`, `running`, `succeeded`,
`completed_with_warnings`, and `failed`. A request for the same configuration
version and period while a run is queued/running returns `409` with that run's
ID. Completed reports are retained; a later request creates a new report.
The allowed transition is `queued -> running -> terminal`; there is no cancel
endpoint, retry endpoint, or idempotency key. Failed reports are retained for
diagnosis. See [specification.md](./specification.md), FR-21 and report
creation API.

### Q-17 — Review workflow

**Answered.** The local operator may append `reviewed` or `changes_requested`
with an optional note. A requested change is addressed by creating a new
report; report content is not edited in place, and the same report cannot be
reviewed again after changes are requested. The latest review outcome controls
Markdown export, which is enabled only for `reviewed` reports. Previous review
events remain visible. Review never publishes externally.
See [specification.md](./specification.md), FR-13 and review API.

## 5. API Contract Gaps

### Q-18 — Configuration contract

**Answered.** Configuration contains Jira HTTPS site root, uppercase project
key, and IANA timezone. Draft saves increment a version. A read-only
connection-test endpoint validates credentials and project access; a separate
activation endpoint activates only the exact draft version that passed the
test. Secrets are never sent through the configuration API. See
[specification.md](./specification.md), FR-1 and API configuration endpoints.

### Q-19 — Authentication and authorization contract

**Out of scope.** User authentication, roles, and identity-provider
integration are excluded because this is a single-operator loopback-only
prototype. Browser requests are restricted to the configured local origin,
state-changing requests validate origin/content type, host headers are
validated, and no auth cookies or wildcard CORS are used. Jira access remains
read-only with server-side credentials. See
[specification.md](./specification.md), FR-18/FR-19 and API common
conventions.

### Q-20 — Async operation and error contract

**Answered.** Asynchronous endpoints return `202`, operation ID, status, and
status URL. Refresh and report status enums are explicit. Validation errors
return `400`, missing configuration/source or conflicting active work returns
`409`, unknown IDs return `404`, and internal/upstream failures return safe
diagnostics with a correlation ID. Jira retries/rate limits/errors are
recorded on refresh runs and never represented as success. See
[specification.md](./specification.md), API common conventions, status
endpoints, and API error behavior.

### Q-21 — List APIs and operational limits

**Answered.** List APIs default to 20 results, cap `limit` at 100, sort newest
first, and use an opaque cursor. Report date filters apply to inclusive
`period_start`; status filters use the defined report states. The Markdown
download route is `GET /api/v1/reports/{reportId}/markdown`; editing reports
is not supported. See [specification.md](./specification.md), API common
conventions and report endpoints.

### Q-22 — Jira integration details

**Answered.** Use Jira Cloud REST API v3 with read-only project metadata and
`POST /rest/api/3/search/jql`, project-scoped JQL, requested issue fields
`summary`, `issuetype`, `status`, `created`, `updated`, and `resolutiondate`,
and `nextPageToken` pagination until no next token remains. Reject malformed
or repeated tokens and invalid response shapes. Retry up to three times using
`Retry-After` or the defined backoff. Construct links as the validated
configured site root plus `/browse/` and the encoded issue key. See
[specification.md](./specification.md), FR-18 and FR-15.

## 6. Data Model and Privacy Gaps

### Q-23 — Configuration and report reproducibility

**Answered.** Configuration is versioned and immutable. Refreshes and reports
record the exact configuration ID/version; reports also reference their exact
source refresh. Updating configuration creates a new draft version and does
not mutate existing snapshots or reports. See
[specification.md](./specification.md), Data Model and FR-20.

### Q-24 — Entity constraints and relationships

**Answered.** Entities use UUID primary keys and explicit foreign keys.
Configuration versions are unique; report dates are constrained to one
Monday-Sunday week; report/source configuration versions must match; report
issue references use composite foreign keys to both report/source and source
snapshot. State and review values use constrained enums. Refresh changes do
not exist because changelog analysis is out of scope. See
[specification.md](./specification.md), Data Model and Data integrity.

### Q-25 — Stored issue fields and custom Jira fields

**Answered.** Store issue key, summary, issue type, status name/category,
created, updated, resolution date, and missing-field indicators. Do not store
custom fields, assignees, labels, sprint data, estimates, risk data, or
changelog data. One configured project per deployment scopes every snapshot.
See [specification.md](./specification.md), FR-18 and Data Model.

### Q-26 — User/reviewer records and personal data

**Out of scope.** There is no user/account table or authenticated reviewer
identity. Review events use the fixed local identity `local-operator`.
Assignee/profile data is not fetched. Issue summaries and optional review notes
remain local; report content and review notes are deleted with the report no
later than 90 days after its generation. The prototype has no
stakeholder access or production privacy/audit controls. See
[specification.md](./specification.md), FR-16/FR-19 and Data Model retention.

### Q-27 — Storage lifecycle and backup

**Answered.** Reports and their review events are deleted 90 days after
generation. Configuration,
refresh metadata, and snapshots are retained for at least 90 days and longer
while a retained report references them. Daily cleanup respects foreign-key
references. The local prototype provides no backup/restore guarantee;
production backup, recovery objectives, legal holds, and audit policy are out
of scope. See [specification.md](./specification.md), Data integrity and
retention.

## 7. UI, Quality, and Acceptance-Test Gaps

### Q-28 — Screen behavior and accessibility

**Answered.** Support the latest stable desktop releases of Chrome and Edge
available at acceptance time, field validation,
loading/empty/error states with recovery guidance, labeled controls, and
keyboard operation. Formal accessibility certification and responsive/mobile
support are out of scope. See [specification.md](./specification.md), FR-22
and UI 6.6.

### Q-29 — Non-functional targets

**Out of scope.** The prototype is local-only and has no availability,
concurrency, latency, scale, monitoring, production deployment, or SLA target.
Its operational boundary is a single operator and a single Jira project.
Production observability, backups, and service objectives require a later
deployment specification. See [specification.md](./specification.md), FR-19
and Out of Scope.

### Q-30 — Testable acceptance criteria

**Answered.** Measurable acceptance behavior is captured by SC-1 through
SC-10, including required report sections and metadata, section-state
behavior, stale/partial/failure handling, review-gated export, project
scoping, secret exclusion, Jira read-only operation, and retention. See
[specification.md](./specification.md), Success Criteria and FR-21.

## Completion

All findings from the original review (C-1 through C-4 and Q-1 through Q-30)
are either answered or explicitly out of scope. The specification has no
remaining clarification questions for this prototype. Runtime values such as
Jira site, project key, credentials, and timezone are configuration inputs,
not unresolved product decisions.
