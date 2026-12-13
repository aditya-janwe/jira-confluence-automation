# QA Report

**Application:** Weekly Jira Status  
**Test date:** 2026-12-13  
**Test type:** Browser-based smoke and user-flow test  
**Environment:** Local development; frontend at `http://127.0.0.1:5173`, backend at `http://127.0.0.1:3000`, PostgreSQL via Docker Compose

## Summary

The application starts and its main pages render. Backend health and database readiness checks succeeded. The primary user flow is **blocked**: project configuration is explicitly not implemented, so there is no configuration form or submit button. Report generation correctly remains unavailable until a Jira project is configured and a complete refresh exists.

**Overall result:** All executed automated tests passed (13/13), and environment and route smoke checks passed. End-to-end workflow remains blocked by the known configuration limitation.

## Environment and startup checks

- Docker Compose database container was already running and healthy; Compose confirmed it remained healthy.
- Backend was started and returned HTTP 200 from `/api/v1/health` and `/api/v1/health/ready`. Readiness reported `{"status":"ready","database":"connected"}`.
- Frontend returned HTTP 200 at `/`.
- A Vite process was already serving port 5173. A second start attempt exited because Vite detected the existing process; the existing frontend continued to serve the application successfully.

## Pages tested

The shared shell appeared on each page: Jira Status / Weekly workspace branding, primary navigation links (Dashboard, Configuration, Refresh history, Generate report, Report review), the “Local prototype” notice, “JIRA · READ ONLY”, the “Backend connected” status, and the footer.

| Page | Route | Main content and visible controls | Screenshot |
|---|---|---|---|
| Dashboard | `/` | Project setup introduction; overview cards for project, latest refresh, and report drafts; project setup information; three-step Configure / Refresh / Review workflow. Visible CTA links: **Configure project** and **Set up Jira connection**. Project and refresh show “Not configured” and “Not started”; report drafts show “None yet”. | S1 |
| Configuration | `/configuration` | “Your Jira project is not connected yet”; notice says configuration editing is not implemented and credentials are supplied to the backend; explanatory note about one Jira project and Monday–Sunday reporting weeks. No form fields or submit controls. | S2 |
| Refresh history | `/refresh-history` | Empty state: “Your refresh history will appear here”; instructs user to connect a project first. | S3 |
| Generate report | `/reports/new` | “Setup required”; report generation requires a configured Jira project and complete refresh. Visible link: **Go to configuration**. No report form or submit controls. | S4 |
| Report review | `/reports/review` | Empty state: no generated reports; reports remain local and are not published or emailed. Visible link: **View dashboard**. | S5 |

**Screenshot references:** S1–S5 are the full-page Chrome captures shown inline in the QA session conversation, in the order listed above. They were not saved as repository files.

## Interactive tests performed

1. Opened the dashboard and confirmed the backend status displayed **Backend connected**.
2. Clicked the dashboard’s **Configure project** link and verified navigation to `/configuration`.
3. Checked Configuration for forms, inputs, selects, textareas, buttons, and submit controls; none were present.
4. Opened **Generate report** from the primary navigation and verified the setup-required state. Checked the page DOM; it contained no form or button controls.
5. Visited Refresh history and Report review and verified their empty states and visible navigation/CTA links.
6. Checked the browser console after navigation; no JavaScript errors or warnings were present.

**Result: Blocked before submission.** There was no required form to fill and no submit action available. The flow cannot proceed until project configuration and a complete refresh are implemented and available.

## Automated test cases executed

| Test ID | Suite / case | Expected result | Actual result |
|---|---|---|---|
| QA-T01 | Backend: health endpoint reports process readiness | HTTP 200 with `{"status":"ok"}` | Passed |
| QA-T02 | Backend: readiness confirms isolated database connection | HTTP 200 with ready/database-connected status | Passed |
| QA-T03 | Backend: unavailable database readiness | Safe HTTP 503 response without leaking database details | Passed |
| QA-T04 | Backend: unknown route error shape | HTTP 404 with common JSON error fields | Passed |
| QA-T05 | Backend: malformed JSON | Safe HTTP 400 client error | Passed |
| QA-T06 | Backend: baseline migration | Baseline migration is applied and recorded | Passed |
| QA-T07 | Backend: migration rerun | Previously recorded migration is not reapplied | Passed |
| QA-T08 | Backend: internal API error | Safe HTTP 500 response without internal details | Passed |
| QA-T09 | Frontend: health API success | JSON health response is decoded | Passed |
| QA-T10 | Frontend: network failure | Recoverable API error is returned without raw network details | Passed |
| QA-T11 | Frontend: non-JSON response | Response is rejected as invalid, not treated as success | Passed |
| QA-T12 | Frontend: unexpected health payload | Payload is rejected as invalid, not treated as healthy | Passed |
| QA-T13 | Frontend: API error response | Safe status, code, message, and details are preserved | Passed |

**Suite totals:** Backend 8/8 passed; frontend 5/5 passed. Commands: `npm.cmd test` in `backend` and `frontend`. The backend integration suite used a temporary isolated database and completed its migration checks.

## Bugs and known issues

Severity scale: **P1** = core workflow blocked; **P2** = major functionality impaired; **P3** = minor or non-blocking.

| ID | Severity | Description | Screenshot reference |
|---|---|---|---|
| QA-1 | P1 — workflow blocker | Project configuration is explicitly not implemented. The user cannot connect a project or provide the values required for reporting. Report generation remains gated until a project is configured and a complete refresh exists. | S2 (Configuration), S4 (Generate report) |

**Unconfirmed observation:** The first browser open reported one resource 404, but the resource URL was not identified and the issue did not recur in the later console check. It is not classified as a confirmed application bug. One health-check request was also canceled during navigation; a subsequent cached response succeeded and the UI remained connected.

## Fixes applied and commit references

- **Application fixes:** None applied; no application-fix commit exists (N/A).
- **Test tooling:** The Chrome DevTools MCP workspace configuration is present in commit `773f0c6` (`mcp json and tests run`). This enables browser testing; it does not fix application behavior.
- **This report:** `docs/qa-report.md` is a working-tree change and has not been committed.

## Current application status

**Status: Partial pass; known P1 workflow blocker.**

- **Passing checks:** Automated suites 13/13; Docker Compose database healthy; backend health and readiness returned HTTP 200; frontend returned HTTP 200; all five main pages rendered; final console check had no JavaScript errors or warnings.
- **Known issue:** The configure → refresh → generate → review flow cannot be completed because project configuration is not implemented.
- **Environment note:** Tests ran under Node `v26.15.0`; both package manifests declare support for Node `>=24.0.0 <25.0.0`. Tests passed, but rerun under Node 24.x for validation within the declared runtime range.
- **Not tested:** Jira connectivity with a configured project, refresh execution, report creation, and report review actions.
