# Module 09 Completion Report

## Tracked Files
```text
.gitignore
PROJECT_IDEAS.md
TODO.md
backlog.md
calculator/__pycache__/operations.cpython-315.pyc
calculator/main.py
calculator/operations.py
project_spec.md
reports/example.md
reports/instructions.md
reports/template.md
tests/test_weekly_report.py
weekly_report/__init__.py
weekly_report/jira.py
weekly_report/main.py
weekly_report/render.py
work/module-03-report.md
work/module-08-report.md
```

## Backlog Commit History
```text
704411b backlog creation
```

## backlog.md Contents
```markdown
# Weekly Jira Status Report Generator — Implementation Backlog

Tasks are ordered within each phase. Complete the specification decisions in Setup before implementing dependent report rules. Daily Jira refresh and stale-data handling are the first Core Features priority. Tasks marked complete reflect work already present in the repository; remaining tasks are pending.

## Setup

- [x] Establish the Python project environment and ignore local environment files and virtual environments.
- [x] Review the project specification and record the requirements that remain TBD.
- [x] Add a read-only Jira Cloud issue client configured through environment variables, including paginated project issue retrieval.
- [x] Add an initial Markdown draft renderer with all six requested report sections and explicit notices for unconfigured rules.
- [ ] Confirm the Jira Cloud site URL, project key, and organization-approved authentication method and required least-privilege permissions.
- [ ] Confirm how the eight team members are represented in Jira, how membership is maintained, and whether reports may show individual names or only team-level summaries.
- [ ] Decide the report's scope boundary: whole project, team, board, sprint, release, or configured issue/epic set; document the inclusion and exclusion rules.
- [ ] Decide the reporting period convention (calendar week or sprint dates), week boundaries, timezone, and cutoff time.
- [ ] Define completed-work status and date rules, including eligible issue types and treatment of reopened, cancelled, and unresolved issues.
- [ ] Define which issues count as work in progress and whether backlog, unassigned, or out-of-sprint work is included.
- [ ] Choose Jira signals for risks and blockers, their severity/aging thresholds, and behavior when a signal or its history is unavailable.
- [ ] Define the scope-change boundary and which additions, removals, and field changes count as material.
- [ ] Select sprint/capacity metrics, sprint selection rules, estimate field, and handling of unestimated work and carryover.
- [ ] Confirm output format and destination, draft/review/approval flow, and whether automatic publication is allowed; keep publication disabled until approved.
- [ ] Confirm deployment/hosting platform, daily and weekly run times, retention, audit logging, and company data-handling constraints.
- [ ] Record the confirmed decisions in configuration documentation and identify any decisions that remain intentionally unset.
- [ ] Define a versioned configuration schema for project/team scope, period, status/date mappings, risk signals, metrics, and output settings; reject invalid or incomplete configurations with actionable errors.

## Core Features

### Daily Jira refresh — first priority

- [ ] Extend the current Jira client to retrieve the confirmed project/team/sprint scope and only the fields required by the configured report.
- [ ] Add robust handling for Jira rate limits, transient failures, permission errors, malformed responses, and pagination; retry only retryable failures and report exhausted retries explicitly.
- [ ] Normalize Jira responses into a stable internal snapshot containing issue identity, required fields, retrieval timestamp, project/scope identifiers, and completeness warnings.
- [ ] Persist each refresh result with start/end time, success/failure state, data cutoff, and actionable error details; never store credentials in the snapshot or logs.
- [ ] Write refresh snapshots atomically so an interrupted run cannot replace the last known-good snapshot with partial data.
- [ ] Preserve the latest successful snapshot when a refresh fails, while recording the failure separately.
- [ ] Configure and implement the approved daily refresh trigger for the selected hosting platform; make repeated runs safe and prevent overlapping refresh jobs.
- [ ] Add a configurable staleness threshold and determine staleness from the latest successful refresh timestamp.
- [ ] Make report generation load the latest successful snapshot rather than silently fetching an inconsistent live dataset.
- [ ] Show the actual data cutoff, latest refresh result, and stale/failed status in the report; distinguish “no matching items” from “data unavailable.”

### Reporting and calculations

- [ ] Implement the configured reporting-period calculation and timezone conversion; display exact inclusive dates and timezone in the report.
- [ ] Filter normalized issues to the confirmed project/team/sprint scope and validate that no out-of-scope issue is rendered.
- [ ] Implement completed-work selection using configured statuses and completion-date/history rules, including reopened and cancelled issue handling.
- [ ] Implement work-in-progress selection at the snapshot cutoff using the confirmed inclusion rules and current Jira status.
- [ ] Render each included work item with its Jira issue key, working issue URL, summary, status, and only audience-approved owner/context fields.
- [ ] Implement configured risk and blocker detection; include issue link, signal, impact/context, and available owner/next action/needed-by information.
- [ ] Surface missing risk fields, permissions, or history as an unverified section instead of reporting that no risks exist.
- [ ] Implement scope-change detection from authorized Jira history within the confirmed scope boundary, including change date and delivery impact where supported.
- [ ] Surface unavailable or incomplete change history instead of claiming there were no scope changes.
- [ ] Calculate only the approved team-level sprint/capacity metrics from their configured estimate fields and definitions.
- [ ] Explicitly report metrics as unavailable when their definition or required data is missing; do not impute values or compare individuals.
- [ ] Assemble the executive summary from calculated results and supporting Jira links; label overall status Unknown when agreed status rules or sufficient evidence are unavailable.
- [ ] Add project identifier, reporting period, generation timestamp, data cutoff, refresh status, and material limitations to every generated report.
- [ ] Keep report generation read-only with respect to Jira; do not create, edit, or transition Jira issues.
- [ ] Generate a deterministic draft for a given project and reporting period so reruns do not create misleading duplicate outputs.

## Integration

- [ ] Integrate with the approved credential provider or secret store and enforce least-privilege Jira access; keep tokens out of source, report content, command output, and logs.
- [ ] Integrate the daily refresh and weekly report-generation commands with the selected scheduler/hosting environment and document their operational configuration.
- [ ] Integrate the report with the approved output destination through a delivery adapter; keep storage/publishing details separate from report calculations.
- [ ] Implement the confirmed human review and approval workflow before any stakeholder-facing publication.
- [ ] If automatic publication is approved, require successful validation and an explicit publish policy; otherwise save or present the report as a draft only.
- [ ] Ensure delivery is idempotent for a project/reporting-period pair and handles retries without duplicate pages, messages, or files.
- [ ] Verify destination permissions and audience visibility before delivery; do not expose internal names or issue details unless explicitly approved.
- [ ] Emit operational status for refresh and report-generation runs through the approved logging/monitoring mechanism without logging secrets or unnecessary Jira data.

## Testing

- [ ] Add unit tests for configuration validation, required settings, project/team scope, date boundaries, timezone handling, and invalid mappings.
- [ ] Add Jira client tests for pagination, empty results, malformed pages, authentication/permission failures, rate limits, transient errors, and retry exhaustion.
- [ ] Add normalization tests for missing/null Jira fields, unestimated issues, unavailable custom fields, duplicate records, and partial snapshots.
- [ ] Add report-calculation tests for completion dates, reopened/cancelled issues, in-progress inclusion, risk signals, scope changes, and each approved metric.
- [ ] Add renderer tests confirming all six sections, traceability links, generation metadata, and accurate unavailable/stale/failed-data notices.
- [ ] Add scope-safety tests proving that issues outside the configured project/team/sprint boundary are neither calculated nor rendered.
- [ ] Add privacy tests proving that credentials are never included in output/logging and that unapproved individual details are omitted.
- [ ] Add snapshot tests for atomic writes, preservation of the last successful refresh on failure, and stale-data threshold behavior.
- [ ] Add idempotency tests for repeated refreshes and repeated report generation/delivery for the same period.
- [ ] Run an integration test against an approved Jira test project or controlled fixture and verify requested fields, permissions, pagination, and issue links.
- [ ] Validate the full workflow against each acceptance criterion in `project_spec.md`, including failed/incomplete data and the no-Jira-mutation requirement.
- [ ] Run the project's targeted tests, lint/type checks, and build/package validation in the supported deployment environment.

## Documentation

- [ ] Update the setup guide with configuration fields, approved authentication setup, least-privilege permissions, and secret-handling requirements.
- [ ] Document how to configure project/team scope, reporting period, status/date rules, risk signals, scope boundaries, and sprint metrics.
- [ ] Document daily refresh behavior, snapshot retention, retry policy, staleness threshold, failure recovery, and how to inspect the latest successful cutoff.
- [ ] Document how to generate a report draft, review it, correct configuration/data issues, and approve delivery.
- [ ] Document the output destination and publication controls; clearly state whether automatic publication is disabled or enabled.
- [ ] Add an operator runbook for authentication failures, permission gaps, rate limits, stale snapshots, incomplete history, and unavailable metrics.
- [ ] Document report field definitions, Jira source fields, calculation rules, and known limitations so stakeholders can interpret every section.
- [ ] Update the project specification with decisions made during Setup and retain unresolved items as explicit TBDs.
- [ ] Provide a sample report using clearly fictional data and verify it contains no real project or team information.
```
