# Implementation Tasks: Weekly Jira Status Report Generator

- **Source plan:** [plan.md](./plan.md)
- **Source specification:** [specification.md](./specification.md)
- **Task ordering:** Complete prerequisite tasks before dependent tasks. Tasks
  within a phase may proceed in parallel when their listed dependencies are
  satisfied.
- **Completion rule:** A task is complete only when all acceptance criteria
  pass and its changes follow the project constitution.

## Phase 1 — Backend setup: database and API skeleton

### BE-01 — Establish the Node backend package

**Dependencies:** None.

**Description:**

- Add the backend package manifest, pinned dependencies, lockfile, scripts,
  and Node.js 24-compatible configuration.
- Set up the backend source and test structure following the constitution.

**Acceptance criteria**

- A clean install using the committed lockfile succeeds.
- Backend start, test, and lint/type-check commands are available and documented
  in package scripts.
- No credentials or local environment files are added to source control.

### BE-02 — Create the Express API skeleton

**Dependencies:** BE-01.

**Description:**

- Add the Express application and `/api/v1` routing structure.
- Implement health/readiness endpoints, not-found handling, centralized
  validation/error handling, and the common JSON error response.

**Acceptance criteria**

- Health reports process readiness; readiness reports database connectivity
  when the database task is complete.
- Unknown routes and malformed requests return the documented JSON error
  shape with appropriate HTTP status codes.
- Internal exceptions do not expose stack traces or secret-bearing data to
  clients.

### BE-03 — Add PostgreSQL and migrations

**Dependencies:** BE-01.

**Description:**

- Add PostgreSQL 15 to Docker Compose with a persistent local volume and
  loopback-only published ports.
- Add the versioned migration runner and migration tracking table.
- Establish migration conventions; feature tables are added by their
  corresponding feature tasks.

**Acceptance criteria**

- PostgreSQL starts and passes its health check through Docker Compose.
- A fresh database can be migrated, and applied migrations are recorded.
- Published service ports bind to `127.0.0.1`; database access is not exposed
  to the LAN.

### BE-04 — Add API boundary and safe diagnostics

**Dependencies:** BE-02, BE-03.

**Description:**

- Add configuration validation at startup, request correlation IDs, safe
  structured logging, local-origin and host validation, and JSON-only
  state-changing request handling.
- Configure no wildcard CORS and no authentication cookies.

**Acceptance criteria**

- Requests from disallowed origins or hosts are rejected.
- State-changing requests without the required JSON content type are rejected.
- Automated tests confirm secrets and raw upstream response bodies are not
  logged or returned in errors.

### BE-05 — Establish backend test scaffolding

**Dependencies:** BE-02, BE-03.

**Description:**

- Add backend unit/integration test setup and database test lifecycle helpers.
- Add tests for health/readiness, error shape, and migration startup.

**Acceptance criteria**

- Backend tests run non-interactively using a documented script.
- Tests use isolated test data and do not require live Jira credentials.
- Health, readiness, and migration tests pass against the local test database.

**Phase 1 milestone:** Backend and PostgreSQL start locally, the API skeleton
is reachable, migrations are tracked, and loopback/security checks pass.

## Phase 2 — Frontend setup: UI skeleton and routing

### FE-01 — Establish the React/Vite frontend package

**Dependencies:** BE-01.

**Description:**

- Add React 18, Vite 8, pinned dependencies, lockfile, and local
  development/build scripts.
- Add the frontend source/test structure required by the constitution.

**Acceptance criteria**

- A clean install using the committed lockfile succeeds.
- The frontend development server starts and the production build completes.
- React and Vite versions match the constitution's baseline.

### FE-02 — Add route shell and shared layout

**Dependencies:** FE-01.

**Description:**

- Add client-side routing using a pinned router compatible with React 18.
- Create the shared page layout/navigation and route placeholders for
  Dashboard, Configuration, Refresh History, Generate Report, and Report
  Review.

**Acceptance criteria**

- Each required route renders within the shared layout.
- Unknown routes render a not-found view with a navigation path back to the
  dashboard.
- Route navigation works on direct load and client-side transitions.

### FE-03 — Add frontend API client and common request states

**Dependencies:** FE-02, BE-02.

**Description:**

- Add a shared API client for `/api/v1`, including JSON decoding and common
  API error handling.
- Add reusable loading, empty, and recoverable error states.

**Acceptance criteria**

- The frontend can call the backend health endpoint through the API client.
- Network failures, non-JSON responses, and API error responses are shown as
  visible recoverable errors rather than success-shaped data.
- The API client never receives or stores Jira credentials.

### FE-04 — Complete accessible route placeholders

**Dependencies:** FE-02, FE-03.

**Description:**

- Add useful not-yet-configured/empty states to each route.
- Add labeled controls, keyboard-operable navigation, and recovery guidance.

**Acceptance criteria**

- Every route has a meaningful empty/not-configured state.
- Interactive controls have accessible labels and can be reached and operated
  using the keyboard.
- Backend unavailability and invalid routes provide visible recovery guidance.

**Phase 2 milestone:** The frontend builds locally, all routes are navigable,
and shared API/loading/error behavior is in place.

## Phase 3 — Feature implementation, one feature at a time

Complete each feature's backend behavior, UI, and focused tests before
starting the next feature.

### Feature 3.1 — Project configuration and connection test

#### CFG-01 — Persist immutable configuration versions

**Dependencies:** BE-03.

**Description:**

- Add the versioned `project_configuration` migration and persistence layer.
- Store the non-secret site root, project key, timezone, readiness, and
  creation timestamp.

**Acceptance criteria**

- `(id, version)` is the configuration primary key.
- Configuration versions are immutable after save; saving creates a new
  version.
- At most one version per configuration is active.

#### CFG-02 — Implement configuration validation and APIs

**Dependencies:** CFG-01, BE-02.

**Description:**

- Implement `GET` and `PUT /api/v1/configuration`.
- Validate HTTPS site roots, uppercase project keys, and IANA timezones.
- Save valid settings as a new draft and supersede the prior active version.

**Acceptance criteria**

- Valid settings persist as a new draft version and are returned without
  secrets.
- Invalid URL, project key, timezone, or request shape returns `400` with
  field-level actionable details.
- A saved draft blocks refresh/report operations until activated.

#### CFG-03 — Implement read-only connection test and activation

**Dependencies:** CFG-02.

**Description:**

- Load `JIRA_EMAIL` and `JIRA_API_TOKEN` only on the backend.
- Implement read-only project metadata testing and
  `POST /api/v1/configuration/test-connection`.
- Implement `POST /api/v1/configuration/activate`, binding activation to the
  exact configuration version that passed the test.

**Acceptance criteria**

- Successful connection testing confirms the configured project without
  changing Jira.
- Authentication, permission, and upstream failures return sanitized
  diagnostics and do not activate the draft.
- A test result for a superseded or changed version cannot activate it.
- Credentials do not appear in client responses, database rows, logs, or
  reports.

#### CFG-04 — Implement the configuration UI

**Dependencies:** CFG-02, CFG-03, FE-04.

**Description:**

- Connect the Configuration route to save drafts, test Jira access, and
  activate a validated version.
- Show field-level validation, current readiness, loading, success, and error
  states.

**Acceptance criteria**

- The operator can save, test, and activate settings through the UI.
- Activation is unavailable until validation and the matching connection test
  pass.
- The UI neither accepts nor displays Jira credentials.

**Feature milestone M3.1:** A tested configuration can be safely activated.

### Feature 3.2 — Jira refresh and issue snapshots

#### REF-01 — Implement the project-scoped Jira adapter

**Dependencies:** CFG-03.

**Description:**

- Implement Jira Cloud REST API v3 access through
  `POST /rest/api/3/search/jql`.
- Restrict JQL to the active project and request only the specified issue
  fields.

**Acceptance criteria**

- Every search is scoped to the active project.
- Only permitted fields are requested; assignee/profile, changelog, sprint,
  estimate, and risk fields are not requested.
- Jira write endpoints are not called.

#### REF-02 — Validate Jira responses and pagination

**Dependencies:** REF-01.

**Description:**

- Validate response and issue-record shapes and required issue keys.
- Follow `nextPageToken` until Jira returns no token; reject malformed or
  repeated tokens.

**Acceptance criteria**

- All pages are retrieved exactly once and returned as one complete result.
- Invalid response shapes, missing issue keys, malformed tokens, and repeated
  tokens fail retrieval rather than returning an incomplete successful result.
- Null `resolutiondate` is retained as a valid unresolved issue value.

#### REF-03 — Add retry policy and safe Jira errors

**Dependencies:** REF-01.

**Description:**

- Retry eligible Jira failures up to three times, honoring `Retry-After` and
  otherwise using 1-, 5-, and 15-minute delays.
- Normalize Jira permission, rate-limit, timeout, and response errors into
  sanitized diagnostics.

**Acceptance criteria**

- Retry tests verify `Retry-After` handling and fallback delays.
- Exhausted retries are surfaced to refresh history and do not become an
  empty successful result.
- Credentials and raw upstream bodies are absent from error responses/logs.

#### REF-04 — Persist refresh runs and immutable snapshots

**Dependencies:** CFG-01, REF-02, REF-03.

**Description:**

- Add `refresh_run` and `jira_issue_snapshot` migrations and persistence.
- Implement refresh states, `pagination_complete`, missing-field tracking,
  issue counts, data cutoff, and warning/error fields.
- Persist a new full-project snapshot per refresh without mutating earlier
  snapshots.

**Acceptance criteria**

- A complete pagination with missing required fields is `partial` and
  report-eligible; incomplete pagination is `failed` and ineligible.
- The data cutoff is the UTC retrieval-completion timestamp.
- A missing issue in a later snapshot does not alter prior snapshots.
- Foreign keys bind each refresh to its exact configuration version.

#### REF-05 — Implement refresh control and schedule

**Dependencies:** REF-04.

**Description:**

- Implement `POST /api/v1/refreshes`, refresh list/detail APIs, single-active
  refresh coordination, and manual refresh.
- Schedule daily refresh at 02:00 UTC; do not backfill missed runs.

**Acceptance criteria**

- Manual refresh requires an active configuration.
- A concurrent refresh request returns the current run ID and does not start
  another run.
- Scheduled and manual runs use the same refresh operation and state handling.
- Scheduler tests cover the 02:00 UTC trigger and missed-run behavior.

#### REF-06 — Implement refresh dashboard and history views

**Dependencies:** REF-05, FE-04.

**Description:**

- Connect Dashboard and Refresh History routes to refresh/list/detail APIs.
- Display run status, start/end time, data cutoff, issue count, eligibility,
  missing fields, and sanitized warnings/errors.

**Acceptance criteria**

- Failed, partial, running, and successful runs are visibly distinct.
- An active run is shown with progress/status information and prevents
  uncontrolled duplicate refresh.
- Error and empty-history states provide recovery guidance.

**Feature milestone M3.2:** Refresh history and eligible snapshots are
trustworthy and visible.

### Feature 3.3 — Weekly report generation

#### RPT-01 — Implement reporting-period rules

**Dependencies:** BE-01.

**Description:**

- Validate exactly one Monday-Sunday week and an IANA timezone.
- Convert local Monday midnight inclusive and following Monday midnight
  exclusive to instants for `resolutiondate` comparisons.

**Acceptance criteria**

- Non-Monday/Sunday ranges and invalid timezones are rejected.
- Tests cover both date boundaries and daylight-saving transitions.
- Period serialization preserves the configured timezone and exact dates.

#### RPT-02 — Select eligible source snapshots and warnings

**Dependencies:** REF-04, REF-05, RPT-01.

**Description:**

- Select the newest complete-pagination snapshot for the active configuration
  version.
- Apply 36-hour staleness and warning rules for failed/partial newer refreshes
  and fallback snapshots.

**Acceptance criteria**

- No eligible snapshot returns `409` and does not create a report.
- Stale, partial, or fallback sources carry the source cutoff and prominent
  warning.
- Reports cannot use a snapshot from a different configuration version.

#### RPT-03 — Implement report rules, states, and persistence

**Dependencies:** RPT-02.

**Description:**

- Add `report_run` and `report_issue_reference` migrations and persistence,
  including configuration/source provenance and constrained state transitions.
- Implement completed-work selection by current `resolutiondate` and
  work-in-progress selection by current non-`Done` status category, excluding
  items already counted as completed for the period.
- Generate the deterministic summary and six report sections with explicit
  section states.

**Acceptance criteria**

- A report has six sections and stores configuration version, source refresh,
  period, timezone, generation time, and cutoff.
- Missing summary/status-category/resolutiondate fields make only affected
  sections unavailable; a null resolution date means unresolved.
- Risk, scope-change, and metrics sections are `out_of_scope` and never imply
  that these conditions were checked.
- Report states follow the specified queued/running/terminal transitions.

#### RPT-04 — Implement report APIs

**Dependencies:** RPT-03, BE-02.

**Description:**

- Implement report create, list, and detail APIs with pagination, period
  validation, duplicate-active-run behavior, warnings, and structured source
  references.

**Acceptance criteria**

- Invalid periods return `400`; missing active configuration/source returns
  `409`.
- A same-version/same-period queued or running report returns its existing ID.
- Reports with successful completion remain immutable; a later generation
  request creates a new report.
- Report list limits/cursors and status/date filters follow the specification.

#### RPT-05 — Implement report generation and review views

**Dependencies:** RPT-04, FE-04.

**Description:**

- Connect Generate Report and Report Review routes to report APIs.
- Display metadata, warnings, empty/unavailable/out-of-scope states, and Jira
  links for listed work items.

**Acceptance criteria**

- The operator can select a valid week and see the source/cutoff/warnings
  before generation.
- The report view distinguishes empty available sections from unavailable or
  out-of-scope sections.
- No risk or other out-of-scope items are fabricated.

**Feature milestone M3.3:** Traceable, reproducible weekly report drafts can
be generated and inspected.

### Feature 3.4 — Review, Markdown export, and retention

#### REV-01 — Implement append-only report reviews

**Dependencies:** RPT-03, RPT-04.

**Description:**

- Add `report_review` persistence and review endpoint with fixed
  `local-operator` identity and optional note limited to 2,000 characters.
- Enforce review eligibility and latest-outcome rules.

**Acceptance criteria**

- Only terminal reports accept reviews.
- `reviewed` and `changes_requested` events are append-only and appear in
  report detail.
- A report whose latest outcome is `changes_requested` cannot be reviewed
  again; a new report is required.
- Invalid outcomes/notes return `400`; ineligible states return `409`.

#### REV-02 — Implement deterministic Markdown rendering

**Dependencies:** RPT-03.

**Description:**

- Render the six report sections, source links, warnings, and report
  provenance as UTF-8 Markdown.
- Implement `GET /api/v1/reports/{reportId}/markdown`.

**Acceptance criteria**

- Export includes project, period, timezone, generation time, source refresh,
  data cutoff, and section states.
- Issue links are constructed from the validated Jira site root and encoded
  issue key.
- Renderer output is deterministic for unchanged report data.

#### REV-03 — Gate Markdown download in the UI

**Dependencies:** REV-01, REV-02, RPT-05.

**Description:**

- Add review actions and a download control to the Report Review route.
- Enforce server-side export eligibility regardless of UI state.

**Acceptance criteria**

- Export succeeds only for `succeeded` or `completed_with_warnings` reports
  whose latest review outcome is `reviewed`.
- Export is denied for in-progress, failed, unreviewed, and
  changes-requested reports.
- Review/export operations do not modify Jira or publish/distribute reports.

#### REV-04 — Implement retention cleanup

**Dependencies:** REF-04, RPT-03, REV-01.

**Description:**

- Add daily FK-safe cleanup for reports/reviews and source/configuration data.

**Acceptance criteria**

- Reports and review events are deleted 90 days after report generation.
- Configuration versions, refresh metadata, and snapshots are retained at
  least 90 days and longer while referenced by retained reports.
- Cleanup tests verify dependency order and preserve data referenced by
  retained reports.

**Feature milestone M3.4:** A reviewed report can be downloaded, and retention
preserves referential integrity.

## Phase 4 — Integration and testing

### INT-01 — Compose the full local workflow

**Dependencies:** BE-01–BE-05, FE-01–FE-04, CFG-01–CFG-04, REF-01–REF-06,
RPT-01–RPT-05, and REV-01–REV-04.

**Description:**

- Run frontend, backend, scheduler, and PostgreSQL through Docker Compose.
- Verify the configure → test → activate → refresh → generate → review →
  Markdown-download path.

**Acceptance criteria**

- The complete workflow passes locally with mocked Jira responses.
- Migrations and service health checks succeed from a clean environment.
- Published ports remain loopback-only.

### INT-02 — Run integration, contract, and end-to-end tests

**Dependencies:** INT-01.

**Description:**

- Run backend unit/integration and API-contract tests, frontend unit tests,
  migration/constraint tests, and end-to-end browser tests.
- Cover week/DST boundaries, Jira pagination/retries/errors, missing fields,
  stale/fallback sources, concurrent operations, report states, review/export
  gates, and retention.

**Acceptance criteria**

- All automated suites pass without live Jira credentials.
- Failure cases cannot produce empty success-shaped reports.
- Database constraints reject invalid configuration/report/source references.

### INT-03 — Verify privacy, security, and browser behavior

**Dependencies:** INT-01.

**Description:**

- Verify secret redaction, allowed origins/hosts, loopback bindings, read-only
  Jira access, keyboard operation, and latest stable desktop Chrome/Edge.
- Run a live read-only Jira connection check only with operator-supplied
  credentials and project access.
- Run the existing Python test suite if shared repository configuration
  changes; keep the Python CLI outside the new app runtime.

**Acceptance criteria**

- No Jira mutations occur; credentials do not appear in client responses,
  logs, reports, or source control.
- Browser interaction and errors meet the specified local usability behavior.
- Existing Python tests remain unchanged and pass when run.

### INT-04 — Complete acceptance and local setup documentation

**Dependencies:** INT-02, INT-03.

**Description:**

- Document local setup, environment variables, migration/test commands, and
  prototype exclusions.
- Verify specification success criteria SC-1 through SC-10.

**Acceptance criteria**

- A new local operator can follow the documentation to start and test the app.
- All SC-1 through SC-10 checks pass or have an explicitly recorded blocker.
- Public deployment, production SLA/observability, backup/restore, multi-user
  access, and external report delivery remain out of scope.

**Phase 4 milestone:** The integrated prototype passes the specified
functional, data-integrity, privacy, and local-operation checks.

## Completion Notes

- Tasks are ordered by dependency, not by estimated duration; no effort
  estimates or assignments are implied.
- Use mocked Jira responses in CI. Live Jira validation requires
  operator-provided credentials and project permissions.
- Do not add Confluence/email delivery, Jira mutations, multi-user
  authentication, team/sprint filters, risk/scope-change detection, capacity
  metrics, or AI-generated prose to this prototype.
