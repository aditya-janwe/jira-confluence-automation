# Jira/Confluence Automation Constitution

## Project Identity

- **Project name:** Jira/Confluence Automation (Weekly Jira Status Report
  Generator).
- **Purpose:** Retrieve scoped Jira Cloud data and produce a reliable,
  stakeholder-oriented weekly status report, with a reviewable path to approved
  Confluence delivery.
- **Primary user:** Scrum Master, who configures and reviews reports.
- **Report audience:** Product leadership and the client. Audience access and
  disclosure of internal details MUST be confirmed before delivery.

## Technology Baseline

- **Frontend:** React 18.x with Vite 8.x.
- **Backend:** Node.js 24.x LTS with Express 5.3.x.
- **Database:** PostgreSQL 15.x, run through Docker for local development and
  reproducible environments.
- Package lockfiles and Docker image tags MUST pin concrete patch versions for
  reproducible installs and deployments. Security updates within the approved
  major versions SHOULD be applied regularly.
- The browser MUST call external services through the backend. Secrets and
  privileged credentials MUST NOT be included in frontend code.
- A change to this baseline requires an explicit architectural decision
  recorded with the relevant specification.

## Folder Structure and File Organization

The repository MUST keep application code separated by runtime and feature:

```text
spec/
  constitution.md
  features/<feature>/
    spec.md
    plan.md
    tasks.md
frontend/
  src/
    features/<feature>/
    services/
    components/
backend/
  src/
    config/
    delivery/
    jira/
    jobs/
    persistence/
    refresh/
    renderers/
    reports/
    routes/
  tests/
    unit/
    integration/
```

- Feature-specific UI and behavior MUST live together under
  `frontend/src/features/<feature>/`; reusable UI belongs in `components/`,
  and cross-feature or external API clients belong in `services/`.
- Backend code MUST be organized by responsibility: HTTP routes, Jira
  integration, report logic, persistence, scheduled jobs, and delivery MUST
  remain in their corresponding modules. Routes MUST NOT contain database
  queries or report-generation logic.
- Feature specifications, plans, and task lists MUST be kept together under
  `spec/features/<feature>/`. The project constitution remains at
  `spec/constitution.md`.
- Tests SHOULD be colocated with frontend features and grouped under the
  backend's `tests/unit/` or `tests/integration/` directories.

## Coding Standards

- Use descriptive names that communicate domain intent; avoid unexplained
  abbreviations and generic names such as `data` or `utils` when a narrower
  name is available.
- Use PascalCase for React component files and component names
  (`ReportSummary.jsx`, `ReportSummary`); use camelCase for functions,
  variables, and hooks (`formatReportDate`, `useReportData`).
- Use kebab-case for folders and non-component module filenames
  (`weekly-report.js`, `jira-client.js`). Test filenames MUST end in
  `.test.js` or `.test.jsx` and identify the behavior or module under test.
- Organize frontend code by feature first; keep components, hooks, and
  feature-specific API calls near the feature that uses them. Put shared code
  in an existing shared layer only when it is genuinely used across features.
- Keep backend modules focused on one responsibility. Validate inputs at
  boundaries, use parameterized database queries, and propagate actionable
  errors rather than silently substituting defaults.
- Follow the repository's configured formatter and linter. New code MUST pass
  the applicable checks and include focused tests for behavior and failure
  cases it introduces.

## Core Principles

### I. Specification Before Implementation

Every feature or behavior change MUST have an approved specification describing
its purpose, users, expected behavior, constraints, and acceptance criteria
before implementation begins. Resolve ambiguities that affect security, data,
or user-visible behavior rather than inventing requirements. Keep specifications
and implementation traceable, and update them when approved requirements change.

### II. Safe, Least-Privilege Integrations

Jira and Confluence access MUST use organization-approved authentication and
the minimum permissions needed for the task. Credentials MUST be kept out of
source control, client bundles, logs, and generated reports. Requests MUST be
limited to configured projects, spaces, and data. Read operations are the
default; creating or changing Jira/Confluence content, or publishing externally,
requires explicit product authorization and an approved review flow.

### III. Reliable Data and Honest Reporting

External data MUST be validated and normalized at system boundaries. Reports
and metrics MUST be based on configured definitions and traceable source data.
Missing, stale, unauthorized, or incomplete data MUST be surfaced clearly; it
MUST NOT be represented as current, complete, or evidence that no risks exist.
Database changes MUST use versioned migrations, preserve data integrity, and
support safe deployment and recovery.

### IV. Human-Reviewable Outcomes

Generated reports and proposed external changes MUST be understandable and
reviewable before publication or execution. Outputs MUST identify their scope,
reporting period, generation time, and relevant source records where applicable.
The system MUST avoid unsupported delivery predictions, individual performance
rankings, and disclosure of personal or client-sensitive data without explicit
approval.

## Workflow and Governance

- Work proceeds from specification to technical plan, actionable tasks,
  implementation, and verification. Acceptance criteria MUST be checked before
  a feature is considered complete.
- Security, privacy, authorization, external side effects, and data retention
  MUST be considered in designs involving Jira, Confluence, or PostgreSQL.
- Unresolved requirements MUST remain explicit and block only the decisions or
  behavior that depend on them.
- This constitution applies to specifications, plans, implementation, and
  reviews. Changes to its principles require an explicit rationale and project
  owner approval. Project-specific specifications may add stricter requirements
  but MUST NOT silently weaken these principles.
