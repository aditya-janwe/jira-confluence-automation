# Implementation Plan: Weekly Jira Status Report Generator

- **Status:** Proposed implementation sequence
- **Specification:** [specification.md](./specification.md)
- **Constitution:** [constitution.md](./constitution.md)

## Delivery Approach

Build the prototype in four phases: establish the backend and database
foundation, set up the frontend shell and routing, implement the user-facing
features one at a time, then integrate and verify the complete workflow.
Complete each milestone's exit criteria before starting dependent work.

The target runtime is React 18 with Vite 8, Node.js 24 LTS with Express 5.3,
and PostgreSQL 15 via Docker. Pin concrete dependency and image patch versions
in manifests and lockfiles. The existing Python `weekly_report/` CLI remains
an independent workflow: it is reference material for Jira retrieval and
report behavior, not a dependency of the new application and not part of this
implementation's changes.

## Phase 1 — Backend setup: database and API skeleton

### Work

- Create the backend package, Node/Express entry point, `/api/v1` route
  structure, health/readiness endpoints, and centralized JSON error handling.
- Add PostgreSQL 15 to Docker Compose with a persistent local volume and a
  versioned migration runner. Establish the base schema/migration conventions;
  add feature tables with their feature implementation.
- Bind app/database ports to `127.0.0.1`. Set up backend environment
  validation, request correlation IDs, safe logging, local-origin and host
  validation, and no wildcard CORS or authentication cookies.
- Add backend unit/integration test scaffolding and scripts. Keep secrets out
  of source control, API responses, logs, and reports.

### Milestone M1 — Backend foundation runs locally

- Backend and PostgreSQL start through Docker Compose and pass health checks.
- `/api/v1` returns the agreed JSON/error shapes; unknown routes and invalid
  requests return safe errors.
- Migrations apply to a clean database and are tracked by the migration
  runner.
- Port bindings, origin checks, and host checks enforce the loopback-only
  prototype boundary.

**Depends on:** None.

## Phase 2 — Frontend setup: UI skeleton and routing

### Work

- Create the React 18/Vite 8 frontend package and local development/build
  scripts.
- Add client-side routing for the Dashboard, Configuration, Refresh History,
  Generate Report, and Report Review views. Use a pinned router version
  compatible with React 18.
- Build shared page layout/navigation, feature route placeholders, and the
  frontend-to-backend API client with consistent loading and error handling.
- Add skeleton forms and page states without implementing Jira, refresh, or
  report behavior yet.

### Milestone M2 — Frontend shell is navigable

- The frontend builds and starts locally and can reach the backend health
  endpoint through the API client.
- Each required route renders the shared layout and a useful loading, empty,
  or not-yet-configured placeholder.
- Invalid routes, backend unavailability, and API errors have visible
  recovery guidance.
- Controls use labels and can be operated with a keyboard.

**Depends on:** M1.

## Phase 3 — Feature implementation, one feature at a time

Implement and verify each feature in order. Finish the feature's backend
behavior, UI, and focused unit/contract tests before moving to the next
feature. Keep each feature's code in the constitution's responsibility-based
backend modules and feature-oriented frontend folders.

### Feature 3.1 — Project configuration and connection test

- Add immutable configuration versions and persistence for Jira HTTPS site
  root, uppercase project key, IANA timezone, and `draft`/`active`/
  `superseded` readiness.
- Implement `GET`/`PUT /api/v1/configuration`,
  `POST /api/v1/configuration/test-connection`, and
  `POST /api/v1/configuration/activate`.
- Load Jira email/API-token credentials only from backend environment
  variables. Bind a successful read-only connection test to the exact draft
  version; reject activation after that version changes.
- Complete the Configuration route: validation, draft save, connection test,
  activation, and readiness/error states.

**Milestone M3.1 — Safe configuration activated**

- Invalid settings cannot be activated; secrets never appear in the browser,
  database, API responses, or logs.
- Only a valid configuration version with a successful connection test can
  become active.

**Depends on:** M2.

### Feature 3.2 — Jira refresh and issue snapshots

- Implement the read-only Jira Cloud REST API v3 adapter using project-scoped
  JQL through `POST /rest/api/3/search/jql` and only the specified issue
  fields.
- Validate Jira response shape and issue keys; follow `nextPageToken` to
  completion and fail on malformed or repeated tokens.
- Retry up to three times, honoring `Retry-After`, with 1-, 5-, and
  15-minute fallback delays. Keep permission, rate-limit, timeout, and
  payload failures actionable and credential-safe.
- Add immutable full-project snapshots, refresh states, one-active-refresh
  coordination, and eligible/partial/failed rules.
- Implement manual refresh, daily 02:00 UTC scheduling, refresh history/detail
  APIs, and dashboard/history UI. Missed runs are not backfilled.

**Milestone M3.2 — Refresh history is trustworthy**

- Complete pagination is required for an eligible snapshot; missing required
  fields produce a partial snapshot and identify affected report sections.
- Failed or incomplete retrieval never appears as a successful empty result.
- Concurrent refresh requests report the active refresh rather than starting
  another one.
- Refresh status, issue count, completion cutoff, warnings, and eligibility
  appear in the UI.

**Depends on:** M3.1.

### Feature 3.3 — Weekly report generation

- Implement Monday-Sunday period validation and timezone-aware timestamp
  boundaries, including daylight-saving transitions.
- Select the newest complete-pagination snapshot for the active configuration
  version; apply the 36-hour stale threshold and explicit fallback warnings.
- Implement report persistence, provenance, report states, section states,
  and creation/list/detail APIs.
- Implement completed-work selection by current `resolutiondate`, and
  work-in-progress selection by current non-`Done` status category, excluding
  issues already counted as completed for the selected period.
- Generate the deterministic summary and six report sections. Mark risk,
  scope-change, and metrics sections `out_of_scope`; mark sections affected by
  missing required fields `unavailable`.
- Complete the Generate Report and Report Review routes with report metadata,
  warnings, empty states, section states, and source links.

**Milestone M3.3 — Traceable report drafts generated**

- Invalid date ranges, non-Monday/Sunday weeks, and timezone mismatches are
  rejected.
- Reports retain their exact configuration version, source refresh, project,
  reporting period, generation timestamp, and data cutoff.
- Empty results remain distinct from unavailable or out-of-scope results.
- Stale, partial, fallback, and no-eligible-source cases follow the
  specification's warning/blocking behavior.

**Depends on:** M3.2.

### Feature 3.4 — Review, Markdown export, and retention

- Add append-only review events with the fixed `local-operator` identity and
  optional bounded notes.
- Enforce review rules: only terminal reports can be reviewed; after
  `changes_requested`, a new report is required.
- Implement deterministic six-section Markdown rendering and
  `GET /api/v1/reports/{reportId}/markdown`.
- Allow downloads only for `succeeded` or `completed_with_warnings` reports
  whose latest review outcome is `reviewed`.
- Add review actions and download control to the UI.
- Add daily FK-safe cleanup: delete reports and their review events 90 days
  after report generation; retain configuration versions, refresh metadata,
  and snapshots for at least 90 days and longer while referenced by retained
  reports.

**Milestone M3.4 — Reviewed Markdown deliverable**

- Export is denied for in-progress, failed, unreviewed, and
  changes-requested reports.
- Report/review history is immutable and source links use the validated Jira
  site root and encoded issue key.
- Cleanup respects foreign keys and the specified retention dependencies.
- No review or export action modifies Jira or publishes/distributes the report.

**Depends on:** M3.3.

## Phase 4 — Integration and testing

### Work

- Integrate frontend, backend, scheduler, Jira adapter, and PostgreSQL through
  the local Docker Compose workflow.
- Run backend unit/integration and API-contract tests, frontend unit tests,
  migration/constraint tests, and an end-to-end configure-to-download flow
  using mocked Jira responses.
- Test boundary and failure cases: DST/week boundaries, missing fields,
  pagination tokens, Jira permission failures, rate limits, retries, timeouts,
  active-operation conflicts, stale/fallback snapshots, review outcomes,
  export gates, retention, and secret redaction.
- Verify latest stable desktop Chrome and Edge behavior, loading/empty/error
  recovery, keyboard operation, loopback-only ports, and read-only Jira
  behavior.
- Run the existing Python test suite if shared repository configuration
  changes; do not make the Python CLI part of the application runtime.
- Perform a live read-only Jira connection check only when the operator
  supplies credentials and project access. Automated tests use mocked Jira
  responses and non-production test values.
- Document local setup, environment variables, migration/test commands, and
  prototype exclusions.

### Milestone M4 — Integrated prototype accepted

- The complete configure → test → activate → refresh → generate → review →
  Markdown-download workflow passes locally.
- Success criteria SC-1 through SC-10 in the specification are verified.
- No Jira mutations occur; credentials do not appear in client responses,
  logs, reports, or source control.
- Docker exposes the application only on loopback, all relevant tests pass,
  and the UI presents incomplete/stale data honestly.
- Public deployment, production SLA/observability, backup/restore,
  multi-user access, and external report delivery remain out of scope.

**Depends on:** M3.1 through M3.4.

## Cross-Phase Quality Gates

- **Data integrity:** Apply database changes through versioned migrations;
  enforce configuration-version, report-source, and report-issue-reference
  foreign keys.
- **Jira safety:** Use only the configured project and read-only endpoints.
  Never request assignee/profile data or Jira write operations.
- **Failure handling:** Surface Jira permission failures, rate limits,
  timeouts, incomplete pagination, malformed payloads, and missing fields.
  Never turn a failure into an empty successful result.
- **Privacy:** Keep Jira tokens server-side; sanitize logs and diagnostics;
  limit application access to loopback and generated issue content to the
  local app/download.
- **Scope control:** Do not implement Confluence/email delivery,
  authentication/roles, multiple projects, team/sprint filters, risk or
  scope-change detection, capacity metrics, or AI-generated prose.
