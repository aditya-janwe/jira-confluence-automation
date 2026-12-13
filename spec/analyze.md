# Task Analysis: Weekly Jira Status Report Generator

- **Inputs reviewed:** [specification.md](./specification.md),
  [plan.md](./plan.md), and [tasks.md](./tasks.md).
- **Scope:** Complexity, principal delivery risks, dependencies, and
  cross-document consistency/gaps.
- **Complexity scale:** Low = bounded setup or UI work; Medium = multiple
  components or moderate domain logic; High = correctness depends on external
  systems, concurrency, data integrity, security, or several interacting
  lifecycle rules. Complexity is not an effort estimate.

## 1. Task-by-Task Assessment

### Phase 1 — Backend setup

| Task | Complexity | Dependencies | Principal risks |
|---|---|---|---|
| **BE-01 — Establish the Node backend package** | Low | None | Package/version choice and lockfile consistency; constitution does not prescribe a package manager. |
| **BE-02 — Create the Express API skeleton** | Medium | BE-01 | Error middleware ordering; readiness needs a real database check once BE-03 exists. |
| **BE-03 — Add PostgreSQL and migrations** | Medium | BE-01 | Docker port/volume mistakes can expose or lose local data; migration runner must not rerun applied migrations. |
| **BE-04 — Add API boundary and safe diagnostics** | High | BE-02, BE-03 | Incorrect Origin/Host handling can break local development or fail to protect state-changing routes; logging can leak Jira data. |
| **BE-05 — Establish backend test scaffolding** | Medium | BE-02, BE-03 | Database test cleanup and service readiness can create flaky tests or contaminate local data. |

### Phase 2 — Frontend setup

| Task | Complexity | Dependencies | Principal risks |
|---|---|---|---|
| **FE-01 — Establish the React/Vite frontend package** | Low | BE-01 | Dependency versions must remain compatible with React 18/Vite 8 and the locked Node toolchain. |
| **FE-02 — Add route shell and shared layout** | Medium | FE-01 | Direct-route loading and refresh fallback may fail when served outside the Vite development server. |
| **FE-03 — Add frontend API client and common request states** | Medium | FE-02, BE-02 | Error parsing can turn HTTP/network failures into success-shaped UI state; frontend must never receive Jira credentials. |
| **FE-04 — Complete accessible route placeholders** | Low | FE-02, FE-03 | Placeholder behavior may be mistaken for implemented workflows unless readiness and empty states are explicit. |

### Phase 3 — Feature implementation

#### Configuration

| Task | Complexity | Dependencies | Principal risks |
|---|---|---|---|
| **CFG-01 — Persist immutable configuration versions** | Medium | BE-03 | Enforcing immutability and one active version needs database constraints and transaction-safe updates. |
| **CFG-02 — Implement configuration validation and APIs** | Medium | CFG-01, BE-02 | URL normalization, uppercase project-key validation, and IANA timezone validation may diverge between client and server. |
| **CFG-03 — Implement read-only connection test and activation** | High | CFG-02 | External Jira auth/permissions, secret handling, and races between testing and configuration edits can activate the wrong version. |
| **CFG-04 — Implement the configuration UI** | Medium | CFG-02, CFG-03, FE-04 | UI state can become stale if a draft changes while a connection test is in progress. |

#### Jira refresh and snapshots

| Task | Complexity | Dependencies | Principal risks |
|---|---|---|---|
| **REF-01 — Implement the project-scoped Jira adapter** | High | CFG-03 | Jira REST API request/field semantics and least-privilege permissions; existing Python code differs from the specified web adapter and must not be copied blindly. |
| **REF-02 — Validate Jira responses and pagination** | High | REF-01 | Invalid, repeated, or missing pagination tokens and malformed records can silently truncate a snapshot if any validation path is permissive. |
| **REF-03 — Add retry policy and safe Jira errors** | High | REF-01 | Retryable error classes, `Retry-After` parsing, and total wait duration are not fully defined; retries must not duplicate stored issues. |
| **REF-04 — Persist refresh runs and immutable snapshots** | High | CFG-01, REF-02, REF-03 | Partial-run semantics, transaction boundaries, configuration-version references, and a non-transactional Jira cutoff are data-integrity risks. |
| **REF-05 — Implement refresh control and schedule** | High | REF-04 | Duplicate scheduling across process restarts/instances, missed execution, and lock release after failure need an explicit coordination design. |
| **REF-06 — Implement refresh dashboard and history views** | Medium | REF-05, FE-04 | Polling/progress behavior and distinctions among failed, partial, stale, and eligible snapshots must remain clear. |

#### Weekly report generation

| Task | Complexity | Dependencies | Principal risks |
|---|---|---|---|
| **RPT-01 — Implement reporting-period rules** | High | BE-01 | DST transitions, timezone database behavior, and inclusive/exclusive boundaries can shift issue classification. |
| **RPT-02 — Select eligible source snapshots and warnings** | High | REF-04, REF-05, RPT-01 | Choosing between a newer partial snapshot and an older complete one, and displaying the correct fallback/staleness warnings, is subtle. |
| **RPT-03 — Implement report rules, states, and persistence** | High | RPT-02 | Missing-field handling, duplicate completed/WIP prevention, immutable provenance, and report state transitions interact. |
| **RPT-04 — Implement report APIs** | Medium | RPT-03, BE-02 | Cursor/filter semantics and same-period concurrent requests can return inconsistent results without database-backed constraints. |
| **RPT-05 — Implement report generation and review views** | Medium | RPT-04, FE-04 | Report and section states must not imply that out-of-scope signals were checked; report links and warnings must remain traceable. |

#### Review, export, and retention

| Task | Complexity | Dependencies | Principal risks |
|---|---|---|---|
| **REV-01 — Implement append-only report reviews** | Medium | RPT-03, RPT-04 | Concurrent review events and the “no further review after changes requested” rule can affect export eligibility. |
| **REV-02 — Implement deterministic Markdown rendering** | Medium | RPT-03 | Jira summaries are untrusted text; unsafe Markdown/HTML rendering or link construction could create misleading or unsafe exports. |
| **REV-03 — Gate Markdown download in the UI** | Medium | REV-01, REV-02, RPT-05 | Client-side state is not authoritative; the server must re-check the latest review and report status at download time. |
| **REV-04 — Implement retention cleanup** | High | REF-04, RPT-03, REV-01 | FK-safe deletion, report-linked source retention, and scheduler reuse need careful ordering and idempotent cleanup. |

### Phase 4 — Integration and testing

| Task | Complexity | Dependencies | Principal risks |
|---|---|---|---|
| **INT-01 — Compose the full local workflow** | High | BE-01–BE-05, FE-01–FE-04, CFG-01–CFG-04, REF-01–REF-06, RPT-01–RPT-05, REV-01–REV-04 | Environment/configuration mismatches across Docker services and timing-sensitive scheduler behavior can block the full workflow. |
| **INT-02 — Run integration, contract, and end-to-end tests** | High | INT-01 | Broad scenario coverage and realistic mocks are required; test-only behavior must not hide production error paths. |
| **INT-03 — Verify privacy, security, and browser behavior** | High | INT-01 | Live Jira checks depend on operator credentials; browser/security checks can be incomplete if test tooling and environments are not selected early. |
| **INT-04 — Complete acceptance and local setup documentation** | Medium | INT-02, INT-03 | Documentation can drift from commands, env names, or the final acceptance behavior. |

## 2. Priority: Low-Risk, High-Gain Work First

Prioritize work that is reversible, unlocks multiple downstream tasks, and
reduces rework. Do not interpret “low complexity” as automatically high value:
foundational tests and security controls may be medium/high complexity but
still need to precede risky feature work.

### Priority A — Resolve high-leverage decisions before implementation

These are small decisions with broad impact and should be recorded before
their dependent tasks start:

1. Select the package manager and whether the Node app uses JavaScript or
   TypeScript. This resolves the type-check-script question in BE-01.
2. Select the database migration/ORM approach and define how migrations are
   tested.
3. Select the scheduler and single-active-operation lock strategy, including
   restart behavior and how refresh and retention jobs share it.
4. Define retryable Jira failure classes, `Retry-After` parsing, and a
   reasonable upper bound for total retry duration.
5. Select the router, API-contract artifact/validation approach, and browser
   end-to-end test tool.
6. Define safe Jira-summary rendering for both the UI and Markdown export:
   escape untrusted text and do not render raw HTML.

These choices can be recorded in a lightweight architecture/decision artifact
or in the corresponding setup task acceptance criteria. They do not add
product scope.

### Priority B — Complete low-risk, high-gain foundations

1. **BE-01** establishes the pinned backend toolchain and enables backend
   work.
2. **BE-02** and **BE-03** establish the API and database foundations; after
   BE-01 they may proceed in parallel if the phase gate permits.
3. **BE-05** creates test scaffolding before domain logic accumulates.
   **BE-04** establishes security/error boundaries before external Jira data
   is introduced.
4. After the Phase 1 milestone, complete **FE-01** through **FE-04**. FE-01
   is a low-risk package/setup task; the route shell and API client provide
   early feedback without implementing business behavior.

### Priority C — Implement features along the dependency chain

1. **Configuration:** CFG-01 → CFG-02 → CFG-03 → CFG-04.
2. **Refresh:** REF-01 → (REF-02 and REF-03, independently) → REF-04 →
   REF-05 → REF-06.
3. **Report generation:** RPT-01 → RPT-02 → RPT-03 → RPT-04 → RPT-05.
4. **Review/export/retention:** REV-01 and REV-02 after their prerequisites;
   then REV-03. Run REV-04 only after the retention tables and the shared
   daily scheduler/locking mechanism are ready.
5. **Integration:** INT-01 → (INT-02 and INT-03, independently) → INT-04.

Keep the plan's one-feature-at-a-time gate unless the plan is deliberately
revised. Within a feature, parallelize only tasks whose prerequisites are
complete and whose work does not depend on unresolved shared decisions.

## 3. Dependency and Sequencing Review

- The task dependency graph has no obvious cycle. Its main end-to-end path is
  `BE-01 → BE-02/BE-03 → BE-04/BE-05 → FE-01–FE-04 → CFG-01 → CFG-02 →
  CFG-03 → CFG-04 → REF-01 → REF-02/REF-03 → REF-04 → REF-05 → REF-06 →
  RPT-01 → RPT-02 → RPT-03 → RPT-04 → RPT-05 → REV-01/REV-02 → REV-03 →
  REV-04 → INT-01 → INT-02/INT-03 → INT-04`.
- The plan says to finish one Phase 3 feature before starting the next, but the
  task overview permits parallel tasks whenever dependencies are met.
  `RPT-01` depends only on `BE-01`, so it could start before refresh is
  complete. To preserve the stated feature order, add an explicit dependency
  on the M3.2/REF-06 gate; otherwise revise the plan to allow this preparatory
  work in parallel.
- The plan's Phase 2 depends on M1, but FE-01 depends only on BE-01. Add the
  Phase 1 milestone/BE-02–BE-05 gate to FE-01 if phase order is strict, or
  explicitly authorize frontend package setup to start after BE-01.
- `REV-04` adds a daily cleanup job but does not depend on `REF-05`, where the
  daily scheduler is introduced. Add `REF-05` as a dependency if cleanup
  reuses that scheduler; otherwise specify the separate cleanup execution
  mechanism.
- `BE-02` readiness includes database connectivity, but `BE-02` does not
  depend on `BE-03`. Either make the first readiness endpoint a documented
  stub and add database readiness in a follow-up, or add `BE-03` as a
  dependency for the completed readiness behavior.
- `REF-02` says pages are retrieved “exactly once,” while `REF-03` explicitly
  retries transient requests. Clarify that each page's issues are incorporated
  once in the snapshot; network requests may repeat during retries.

## 4. Cross-Document Consistency

### Consistent

- The four plan phases are reflected in the task groups: backend foundation,
  frontend shell, feature-by-feature implementation, and integration/testing.
- Stack versions, local-only deployment, read-only Jira access, single-project
  scope, six report sections, Monday-Sunday periods, 36-hour staleness,
  02:00 UTC refresh, review-gated Markdown export, and retention rules align
  across the specification, plan, and tasks.
- The Python CLI is consistently treated as a separate existing workflow,
  not as a dependency of the new React/Express application.
- Tasks define titles, descriptions, acceptance criteria, and dependencies.

### Gaps, Risks, or Missing Artifacts

1. **Retry contract — Medium.** The spec and tasks specify retry count and
   delays but do not identify which HTTP/network failures are retryable, how
   `Retry-After` date values are parsed, or a maximum operation duration.
   Record those rules before implementing `REF-03`.
2. **Architecture/tooling decisions — Medium.** The constitution and plan pin
   platform versions, but the documents do not choose a package manager,
   migration library/ORM, scheduler/locking mechanism, router package, or
   browser E2E tool. Add an implementation decision record or make these
   explicit in the initial setup tasks.
3. **API schema artifact — Medium.** The spec describes routes and several
   payloads, and tasks call for API-contract tests, but there is no complete
   machine-readable API contract. Configuration activation/test payloads,
   list cursors, report polling responses, and error codes are not fully
   shaped. Consider adding an OpenAPI document or equivalent checked-in
   schema as an artifact and validating it in CI.
4. **Unsafe report-content rendering — High.** The spec requires Jira
   summaries in UI/Markdown but does not define escaping or HTML policy.
   Add safe text rendering, raw-HTML prohibition, and tests for Markdown
   metacharacters/hostile issue summaries to `RPT-05`, `REV-02`, and
   `INT-03`.
5. **Configuration test identity — Medium.** The activation API binds a test
   to an exact configuration version, but the spec does not define the
   persistence/expiry duration or behavior after credential rotation. Ensure
   test results are invalidated when the config version or relevant
   credentials change.
6. **Cross-task test tooling — Low/Medium.** Tasks require frontend unit,
   API-contract, migration, and browser end-to-end tests, but no task selects
   or provisions the test tools and CI workflow. Add a test-tooling decision
   in Phase 1/2 or make it a deliverable of BE-05/FE-01.
7. **Type-check command — Low.** `BE-01` requires a lint/type-check command,
   but the constitution's naming examples and file extensions are JavaScript
   and the stack does not require TypeScript. Specify TypeScript adoption or
   make type checking conditional rather than creating a meaningless script.
8. **Existing Jira adapter divergence — Medium.** The Python reference uses
   GET query parameters and requests assignee/labels, while the new
   specification requires the Jira `search/jql` POST contract and excludes
   assignee/profile data. The plan correctly keeps the CLI separate, but
   `REF-01` should treat it only as behavioral reference and test the new
   request shape independently.

## 5. Recommended Follow-up

Start with the low-risk, high-gain toolchain and test foundations, then follow
the feature dependency chain. Before Jira/report code begins, resolve the
retryable-error contract, scheduler/locking and migration/test-tool choices,
and safe Markdown rendering. Make the phase gates explicit in task
dependencies, especially for FE-01, RPT-01, and REV-04. These are
implementation-readiness gaps; the prototype's product scope itself is
consistently represented across the three source documents.
