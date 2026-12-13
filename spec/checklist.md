# Specification Implementation Checklist

- **Specification reviewed:** `spec/specification.md`
- **Review date:** 2026-12-13
- **Scope:** Current React/Vite and Express/PostgreSQL web application.
- **Overall assessment:** The local application, health API, migration foundation,
  and route placeholders work. The Jira configuration, refresh, report, review,
  export, and retention features are not implemented. The prototype does not
  yet satisfy the product specification.

## Status Legend

- **Implemented:** Yes means the specified behavior exists; Partial means only
  a subset or scaffold exists; No means it is absent.
- **Works:** Pass means verified with a test or runtime check; Partial means
  only the implemented subset was verified; Not testable means the feature is
  absent; Not verified means there is not enough test evidence.

## Verification Evidence

Checks run against the current implementation:

- Backend: 8 tests passed, including safe database-unavailable and
  unexpected-internal-error responses;
  ESLint and TypeScript checks passed.
- Frontend: 5 API-client tests passed; production build passed; `npm audit`
  reported zero vulnerabilities.
- Runtime/tests: `GET /api/v1/health` returned `200`; readiness returned `200`
  with the database connected and a safe `503` when database access failed.
  Unknown routes returned `404`, malformed JSON returned `400`, and an
  unexpected internal exception returned a generic `500` without its detail
  or stack.
- Database: PostgreSQL 15.20 was healthy and accepted connections on
  `127.0.0.1:5432`. Fresh-database migration, tracking, and idempotent rerun
  were tested; the isolated test database was removed afterward.
- UI: Required routes and the not-found page rendered in the browser. A
  simulated backend error displayed recovery guidance and the retry control
  was exercised with Enter. Tab focus/Enter navigation, retry, and not-found
  recovery were verified; all five routes and the not-found route rendered.

No live Jira request or credential was used. Latest-stable Chrome and Edge
compatibility, a full assistive-technology matrix, production deployment, and
real Jira behavior were not tested.
The Vite build emitted two non-blocking React Router `"use client"` directive
warnings.

## 1. Goals and User Scenarios

| Requirement | Implemented? | Does it work? | Evidence / gap |
|---|---|---|---|
| Show project delivery progress and identify unevaluated report sections | Partial | Partial | Dashboard renders static setup placeholders; no Jira-derived progress or report sections exist. |
| Ground report content in Jira issues and show traceable links | No | Not testable | No Jira client, snapshot data, or report renderer is present. |
| Refresh Jira daily and identify the source/data cutoff used by a report | No | Not testable | No scheduler, refresh operation, or report provenance exists. |
| Show missing data, rules, or definitions honestly | Partial | Partial | Setup and empty states are visible, but missing Jira fields and report-section states are not implemented. |
| Generate reports on demand while refreshing Jira daily | No | Not testable | Neither workflow exists. |
| US-1: Configure Jira site, project, timezone, validate, test, and activate | No | Not testable | Configuration page is informational only; no form or configuration API exists. |
| US-2: Inspect refresh history, failures, cutoff, and active-run conflicts | No | Not testable | Refresh-history page is a static empty state. |
| US-3: Generate a valid weekly draft and block invalid/missing-source requests | No | Not testable | No report API, period validation, or report persistence exists. |
| US-4: Review report sources, record review, and export reviewed Markdown | No | Not testable | No report content, review API, review persistence, or export endpoint exists. |
| US-5: Mark unavailable data/metrics rather than treating it as zero | Partial | Partial | General setup messaging exists; report sections and data-quality states do not. |

## 2. Required Report Content

No report-generation or rendering implementation was found. Consequently,
none of the six specified report sections is currently produced.

| Section | Implemented? | Does it work? | Requirement status |
|---|---|---|---|
| Executive summary with source warnings and risk/scope limitations | No | Not testable | No report source or deterministic renderer. |
| Completed work selected by current `resolutiondate` | No | Not testable | No Jira snapshot or period selection. |
| Work in progress selected by current status category | No | Not testable | No issue model or selection logic. |
| Risks and blockers marked `out_of_scope` | No | Not testable | The page says the prototype is limited, but no report section/state exists. |
| Scope changes marked `out_of_scope` and unverified | No | Not testable | No report section/state exists. |
| Team capacity/sprint progress marked `out_of_scope` | No | Not testable | No report section/state exists. |
| Distinguish empty available sections from unavailable/out-of-scope sections | No | Not testable | No report sections or section-state schema exists. |

## 3. Functional Requirements

| ID | Requirement | Implemented? | Does it work? | Evidence / gap |
|---|---|---|---|---|
| FR-1 | Versioned project configuration, draft validation, connection test, activation, and superseding | No | Not testable | No configuration endpoint, database entity, or UI form. |
| FR-2 | Daily 02:00 UTC refresh, manual refresh, retry policy, timestamps, cutoff, safe diagnostics | No | Not testable | No scheduler or Jira refresh implementation. |
| FR-3 | Restrict Jira queries to one configured project and paginate all issues | No | Not testable | No Jira integration exists. |
| FR-4 | Validate one Monday-Sunday week in the configured IANA timezone and filter timezone-aware boundaries | No | Not testable | No date input or report API. |
| FR-5 | Select newest eligible snapshot, warn on stale/partial/fallback data, block when none exists | No | Not testable | No refresh snapshots or report source selection. |
| FR-6 | Deterministic executive summary based only on report sections/source data | No | Not testable | No report generation. |
| FR-7 | Select completed work using current resolution date; do not imply historical reopen analysis | No | Not testable | No issue normalization or completed-work rules. |
| FR-8 | Select non-Done issues at cutoff, excluding completed work for the period | No | Not testable | No issue normalization or work-in-progress rules. |
| FR-9 | Label risk detection `out_of_scope` and never claim no risks | No | Not testable | No report renderer/section states; no risk detection was found. |
| FR-10 | Label scope changes `out_of_scope` and unverified | No | Not testable | No report renderer/section states. |
| FR-11 | Label metrics `out_of_scope`; do not infer capacity values | No | Not testable | No report renderer/metric implementation. |
| FR-12 | Link each listed issue and retain project/period/timezone/generation/source/cutoff metadata | No | Not testable | No issue references or report provenance model. |
| FR-13 | Append-only review events, review eligibility, changes-requested gate, reviewed-only export | No | Not testable | No report/review entities, endpoints, or Markdown export. |
| FR-14 | No Jira issue creation, edits, transitions, or deletion | Partial | Pass for current code only | No Jira client or write route exists, so the current application makes no Jira mutations; the future integration has not been verified. |
| FR-15 | Actionable Jira/data errors; never produce success-shaped reports | Partial | Partial | Health, readiness, malformed-JSON, and unknown-route errors are covered. Jira retry, refresh, and report failure behavior is absent. |
| FR-16 | Do not fetch/display assignee or performance data; keep summaries local | Partial | Partial | No Jira data or credentials are currently handled; this avoids exposure now but does not verify a future integration. |
| FR-17 | In-app report viewing and Markdown export; no automated external delivery | No | Not testable | No report view or export endpoint. |
| FR-18 | Jira Cloud REST v3, read-only credentials, scoped JQL, specified fields, safe pagination and issue links | No | Not testable | No Jira adapter, credentials, or Jira response validation. |
| FR-19 | Loopback-only local operation; origin/host checks; no wildcard CORS or auth cookies | Partial | Partial | API and Vite bind to loopback and PostgreSQL publishes on `127.0.0.1`. Origin/Host validation is absent; the app currently has no CORS or cookie middleware. |
| FR-20 | Immutable full-project snapshots per refresh | No | Not testable | No refresh or snapshot data model. |
| FR-21 | Validate refresh/report state machines and section states | No | Not testable | Only health endpoints and the migration tracking table exist; business states are absent. |
| FR-22 | Chrome/Edge desktop support, validation/loading/empty/error recovery, labeled keyboard controls | Partial | Partial | Route placeholders, empty states, health loading/error/retry, and keyboard-native links/buttons exist. Tab/Enter checks passed for navigation, retry, and not-found recovery. Product field validation is absent; latest Chrome/Edge compatibility and the full assistive-technology matrix were not tested. |

## 4. API Contract

### Common Conventions

| Convention | Implemented? | Does it work? | Evidence / gap |
|---|---|---|---|
| Versioned JSON under `/api/v1` | Partial | Pass for implemented endpoints | Only `/api/v1/health` and `/api/v1/health/ready` exist. |
| ISO dates and timestamps | No | Not testable | No date-bearing product endpoints. |
| `application/json` responses and documented error object | Partial | Pass for implemented behavior | Health and tested 400/404/500/503 errors use JSON; the 500 response was verified not to expose internal details. Correlation IDs are a pending BE-04 item. |
| Async operations return 202 plus ID/status URL | No | Not testable | No refresh/report operation endpoints. |
| Validate user input; never expose secrets/raw upstream bodies | Partial | Partial | Malformed JSON is rejected safely and no credentials are accepted by current routes. Product input validation and upstream sanitization are absent. |
| List limits, sort order, and opaque cursors | No | Not testable | No list endpoints. |
| Local-origin and Host validation; JSON-only state-changing requests; no wildcard CORS/cookies | Partial | Partial | Loopback binding is present. Origin and Host checks are absent; there are no state-changing product routes or CORS/cookie configuration. |

### Specified API Endpoints

| Endpoint | Implemented? | Does it work? | Evidence / gap |
|---|---|---|---|
| `GET /api/v1/configuration` | No | Not testable | No configuration route. |
| `PUT /api/v1/configuration` | No | Not testable | No configuration route or validation. |
| `POST /api/v1/configuration/test-connection` | No | Not testable | No Jira connection test. |
| `POST /api/v1/configuration/activate` | No | Not testable | No activation/readiness state. |
| `POST /api/v1/refreshes` | No | Not testable | No refresh operation or duplicate-run coordination. |
| `GET /api/v1/refreshes` | No | Not testable | No refresh history. |
| `GET /api/v1/refreshes/{refreshId}` | No | Not testable | No refresh records. |
| `POST /api/v1/reports` | No | Not testable | No report generation. |
| `GET /api/v1/reports` | No | Not testable | No report history. |
| `GET /api/v1/reports/{reportId}` | No | Not testable | No report persistence. |
| `GET /api/v1/reports/{reportId}/markdown` | No | Not testable | No Markdown renderer or review gate. |
| `POST /api/v1/reports/{reportId}/review` | No | Not testable | No review endpoint or append-only review events. |
| `GET /api/v1/health` | Additional endpoint | Pass | Returns `200` with `{ "status": "ok" }`. |
| `GET /api/v1/health/ready` | Additional endpoint | Pass | Returns `200` when `SELECT 1` succeeds; returns safe `503` when database access fails. |

## 5. UI Screens

| Screen / requirement | Implemented? | Does it work? | Evidence / gap |
|---|---|---|---|
| Dashboard: project/configuration, refresh/cutoff, warnings, recent reports, gated actions | Partial | Partial | Dashboard route and setup CTA render. Values are static placeholders; no data or action is connected. |
| Configuration: site, project, timezone, draft save, test, activation | No | Not testable | Informational not-configured state only; no fields or API calls. |
| Refresh history/data health: run details, pagination completeness, warnings | No | Not testable | Static empty state only. |
| Generate report: Monday/Sunday selection, timezone, source/freshness warnings | No | Not testable | Static setup-required state only. |
| Report review: metadata, six sections, review actions, Markdown download | No | Not testable | Static no-reports state only. |
| Local operation: no users/roles/client access | Partial | Partial | No auth or user model exists; no stakeholder delivery feature exists. |
| Loading, empty, error states with recovery guidance | Partial | Partial | Reusable loading/empty/error components exist. Health failure/retry was browser-tested; product data states do not exist. |
| Labeled, keyboard-operable controls | Partial | Pass for implemented controls | Keyboard Tab focus and Enter activation passed for navigation, retry, and not-found recovery. The broader assistive-technology/browser matrix remains unverified. |
| Latest stable desktop Chrome and Edge | No | Not verified | Browser compatibility matrix was not run. |

## 6. Data Model and Integrity

### Entities

| Entity | Implemented? | Does it work? | Evidence / gap |
|---|---|---|---|
| `project_configuration` | No | Not testable | No configuration table or model. |
| `refresh_run` | No | Not testable | No refresh table or model. |
| `jira_issue_snapshot` | No | Not testable | No issue snapshot table or Jira client. |
| `report_run` | No | Not testable | No report table or renderer. |
| `report_issue_reference` | No | Not testable | No traceability entity. |
| `report_review` | No | Not testable | No review table or endpoint. |
| Versioned migration tracking | Yes | Pass | `public.schema_migrations` is created and tested on a fresh isolated database; reruns are idempotent. |

### Data Integrity and Retention

| Requirement | Implemented? | Does it work? | Evidence / gap |
|---|---|---|---|
| Foreign keys prevent dangling reports/reviews/sources | No | Not testable | No product tables or relationships. |
| Report date range is a valid Monday-Sunday week in stored timezone | No | Not testable | No report schema or period validator. |
| Report references exact source refresh and configuration version | No | Not testable | No report/refresh/configuration entities. |
| Report issue references use composite foreign keys | No | Not testable | No issue-reference entity. |
| Refresh/report state transitions are enforced | No | Not testable | No business state model. |
| 90-day report/review cleanup and dependency-aware source retention | No | Not testable | No retention job or product data. |
| Versioned database migrations | Partial | Pass for baseline only | Migration runner and tracking exist; no product schema migrations have been added. |

## 7. Success Criteria

| ID | Criterion | Implemented? | Does it work? | Evidence / gap |
|---|---|---|---|---|
| SC-1 | Generate all six sections for a selected week | No | Not testable | No report generation. |
| SC-2 | Report contains project, period, timezone, generation time, source, cutoff | No | Not testable | No report model/output. |
| SC-3 | Listed work has configured-site Jira links; no invented risks | No | Not testable | No issue lists or report. |
| SC-4 | Completion and work-in-progress selection follow specified Jira fields | No | Not testable | No Jira adapter or selectors. |
| SC-5 | Missing definitions/inputs are not presented as zero/clean | Partial | Partial | UI says setup is required, but no report data-quality rules exist. |
| SC-6 | Failed/incomplete Jira retrieval cannot create misleading success | No | Not testable | No Jira retrieval or report creation. |
| SC-7 | Markdown export requires terminal report and latest `reviewed` outcome | No | Not testable | No export or review gate. |
| SC-8 | No Jira issue mutations | Partial | Pass for current implementation | No Jira integration or Jira write routes exist. |
| SC-9 | Jira stays project-scoped; credentials absent from responses/logs/reports | Partial | Partial | No Jira requests or credentials are currently handled; scoped integration and full redaction have not been implemented/tested. |
| SC-10 | Report/review retention and source retention rules | No | Not testable | No product records or cleanup job. |

## 8. Scope and Readiness Summary

The current implementation provides a local web shell, health/readiness API,
loopback PostgreSQL service, migration tracking, API error handling, and
automated test foundations. It does not yet implement the core Jira-to-report
workflow.

The following out-of-scope behavior was not found in the current web
application: Confluence publishing, email delivery, multi-user authentication,
public/LAN deployment, AI-generated report prose, risk/scope-change/metrics
analysis, team/assignee/sprint filtering, and Jira issue mutations. This is
scope alignment by absence, not evidence that the specified report safeguards
are fully implemented.

**Primary blockers to specification acceptance:** configuration and Jira
connection testing; scheduled/manual refresh and snapshots; period/source
selection; report generation and provenance; report review and Markdown export;
product database schema, constraints, and retention cleanup.

## 9. Review of Completed Tasks

This review covers only tasks already implemented: BE-01, BE-02, BE-03,
BE-05, and FE-01 through FE-04.

| Task | Review result | Disposition |
|---|---|---|
| BE-01: backend package | No gap found | Node 24 engine range, pinned dependencies/lockfile, package scripts, and ignored local environment files are present. |
| BE-02: Express API skeleton | Regression evidence gap closed | Added tests proving database failures return a safe JSON 503 and unexpected errors return a generic JSON 500 without internal details or stack traces. |
| BE-03: PostgreSQL and migrations | No gap found | PostgreSQL 15.20, health check, persistent volume, loopback-only port, migration tracking, and idempotent startup were verified. |
| BE-05: backend test scaffolding | No gap found | Backend tests use an isolated database and clean it up; all 8 backend tests pass without Jira credentials. |
| FE-01: React/Vite package | No gap found | React 18, Vite 8, pinned lockfile, and production build are present and verified. |
| FE-02: route shell | No gap found | All five required routes and not-found route render; keyboard and direct-route checks passed. |
| FE-03: API client and common states | No gap found | Five API-client tests cover JSON success, network failure, non-JSON, invalid payload, and API error responses. |
| FE-04: accessible route placeholders | No gap found in task acceptance | Empty states and recovery guidance exist. Keyboard Tab/Enter checks passed for navigation, retry, and not-found recovery. |

Unchecked requirements assigned to BE-04 or later feature/integration tasks
remain pending; they are not reclassified as out of scope or polish by this
review. Explicit product exclusions remain out of scope: Confluence/email
delivery, Jira mutations, multi-user authentication, public/LAN deployment,
AI-generated prose, risk/scope-change analysis, and team/capacity metrics.

### Nice to Have

- Investigate the two non-blocking React Router `"use client"` directive
  warnings emitted by the Vite production build. The build succeeds, so this
  does not block the completed tasks.
