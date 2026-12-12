# Weekly Jira Status Report Generator — Implementation Backlog

Tasks are ordered within each phase. Complete the specification decisions in Setup before implementing dependent report rules. Daily Jira refresh and stale-data handling are the first Core Features priority. Tasks marked complete reflect work already present in the repository; remaining tasks are pending.

**Approach labels**
- `approach1` — Quick answer or targeted task involving a few files or one direct lookup.
- `approach2` — One-time, high-quality implementation, decision, or validation where scripting would add little value.
- `approach3` — Repeatable operation or batch work where consistency matters; required for Jira/Confluence data collection, processing, reporting, testing, and automation.

**MCP assessment:** The available Jira MCP server supports interactive Jira project and issue operations. It can assist with Jira discovery and retrieval, but it does not replace application code for scheduled refreshes, persistence, report calculations, testing, or delivery. No Confluence MCP server is available; the workspace MCP configuration currently declares only `echo-windows`. “MCP” marks tasks with a direct capability in the available Jira server; “custom skill” marks work that needs project-specific logic, decisions, or infrastructure.

## Setup

- [x] Establish the Python project environment and ignore local environment files and virtual environments. — custom skill — approach2
- [x] Review the project specification and record the requirements that remain TBD. — custom skill — approach2
- [x] Add a read-only Jira Cloud issue client configured through environment variables, including paginated project issue retrieval. — custom skill — approach3
- [x] Add an initial Markdown draft renderer with all six requested report sections and explicit notices for unconfigured rules. — custom skill — approach3
- [ ] Confirm the Jira Cloud site URL, project key, and organization-approved authentication method and required least-privilege permissions. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/1) — MCP — approach1
- [ ] Confirm how the eight team members are represented in Jira, how membership is maintained, and whether reports may show individual names or only team-level summaries. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/2) — MCP — approach1
- [ ] Decide the report's scope boundary: whole project, team, board, sprint, release, or configured issue/epic set; document the inclusion and exclusion rules. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/3) — custom skill — approach2
- [ ] Decide the reporting period convention (calendar week or sprint dates), week boundaries, timezone, and cutoff time. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/4) — custom skill — approach2
- [ ] Define completed-work status and date rules, including eligible issue types and treatment of reopened, cancelled, and unresolved issues. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/5) — custom skill — approach2
- [ ] Define which issues count as work in progress and whether backlog, unassigned, or out-of-sprint work is included. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/6) — custom skill — approach2
- [ ] Choose Jira signals for risks and blockers, their severity/aging thresholds, and behavior when a signal or its history is unavailable. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/7) — custom skill — approach2
- [ ] Define the scope-change boundary and which additions, removals, and field changes count as material. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/8) — custom skill — approach2
- [ ] Select sprint/capacity metrics, sprint selection rules, estimate field, and handling of unestimated work and carryover. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/9) — custom skill — approach2
- [ ] Confirm output format and destination, draft/review/approval flow, and whether automatic publication is allowed; keep publication disabled until approved. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/10) — custom skill — approach2
- [ ] Confirm deployment/hosting platform, daily and weekly run times, retention, audit logging, and company data-handling constraints. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/11) — custom skill — approach2
- [ ] Record the confirmed decisions in configuration documentation and identify any decisions that remain intentionally unset. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/12) — custom skill — approach2
- [ ] Define a versioned configuration schema for project/team scope, period, status/date mappings, risk signals, metrics, and output settings; reject invalid or incomplete configurations with actionable errors. [GitHub Issue](https://github.com/aditya-janwe/jira-confluence-automation/issues/13) — custom skill — approach3

## Core Features

### Daily Jira refresh — first priority

- [ ] Extend the current Jira client to retrieve the confirmed project/team/sprint scope and only the fields required by the configured report. — MCP — approach3
- [ ] Add robust handling for Jira rate limits, transient failures, permission errors, malformed responses, and pagination; retry only retryable failures and report exhausted retries explicitly. — custom skill — approach3
- [ ] Normalize Jira responses into a stable internal snapshot containing issue identity, required fields, retrieval timestamp, project/scope identifiers, and completeness warnings. — custom skill — approach3
- [ ] Persist each refresh result with start/end time, success/failure state, data cutoff, and actionable error details; never store credentials in the snapshot or logs. — custom skill — approach3
- [ ] Write refresh snapshots atomically so an interrupted run cannot replace the last known-good snapshot with partial data. — custom skill — approach3
- [ ] Preserve the latest successful snapshot when a refresh fails, while recording the failure separately. — custom skill — approach3
- [ ] Configure and implement the approved daily refresh trigger for the selected hosting platform; make repeated runs safe and prevent overlapping refresh jobs. — custom skill — approach3
- [ ] Add a configurable staleness threshold and determine staleness from the latest successful refresh timestamp. — custom skill — approach3
- [ ] Make report generation load the latest successful snapshot rather than silently fetching an inconsistent live dataset. — custom skill — approach3
- [ ] Show the actual data cutoff, latest refresh result, and stale/failed status in the report; distinguish “no matching items” from “data unavailable.” — custom skill — approach3

### Reporting and calculations

- [ ] Implement the configured reporting-period calculation and timezone conversion; display exact inclusive dates and timezone in the report. — custom skill — approach3
- [ ] Filter normalized issues to the confirmed project/team/sprint scope and validate that no out-of-scope issue is rendered. — custom skill — approach3
- [ ] Implement completed-work selection using configured statuses and completion-date/history rules, including reopened and cancelled issue handling. — custom skill — approach3
- [ ] Implement work-in-progress selection at the snapshot cutoff using the confirmed inclusion rules and current Jira status. — custom skill — approach3
- [ ] Render each included work item with its Jira issue key, working issue URL, summary, status, and only audience-approved owner/context fields. — custom skill — approach3
- [ ] Implement configured risk and blocker detection; include issue link, signal, impact/context, and available owner/next action/needed-by information. — custom skill — approach3
- [ ] Surface missing risk fields, permissions, or history as an unverified section instead of reporting that no risks exist. — custom skill — approach3
- [ ] Implement scope-change detection from authorized Jira history within the confirmed scope boundary, including change date and delivery impact where supported. — custom skill — approach3
- [ ] Surface unavailable or incomplete change history instead of claiming there were no scope changes. — custom skill — approach3
- [ ] Calculate only the approved team-level sprint/capacity metrics from their configured estimate fields and definitions. — custom skill — approach3
- [ ] Explicitly report metrics as unavailable when their definition or required data is missing; do not impute values or compare individuals. — custom skill — approach3
- [ ] Assemble the executive summary from calculated results and supporting Jira links; label overall status Unknown when agreed status rules or sufficient evidence are unavailable. — custom skill — approach3
- [ ] Add project identifier, reporting period, generation timestamp, data cutoff, refresh status, and material limitations to every generated report. — custom skill — approach3
- [ ] Keep report generation read-only with respect to Jira; do not create, edit, or transition Jira issues. — MCP — approach3
- [ ] Generate a deterministic draft for a given project and reporting period so reruns do not create misleading duplicate outputs. — custom skill — approach3

## Integration

- [ ] Integrate with the approved credential provider or secret store and enforce least-privilege Jira access; keep tokens out of source, report content, command output, and logs. — custom skill — approach3
- [ ] Integrate the daily refresh and weekly report-generation commands with the selected scheduler/hosting environment and document their operational configuration. — custom skill — approach3
- [ ] Integrate the report with the approved output destination through a delivery adapter; keep storage/publishing details separate from report calculations. — custom skill — approach3
- [ ] Implement the confirmed human review and approval workflow before any stakeholder-facing publication. — custom skill — approach3
- [ ] If automatic publication is approved, require successful validation and an explicit publish policy; otherwise save or present the report as a draft only. — custom skill — approach3
- [ ] Ensure delivery is idempotent for a project/reporting-period pair and handles retries without duplicate pages, messages, or files. — custom skill — approach3
- [ ] Verify destination permissions and audience visibility before delivery; do not expose internal names or issue details unless explicitly approved. — custom skill — approach3
- [ ] Emit operational status for refresh and report-generation runs through the approved logging/monitoring mechanism without logging secrets or unnecessary Jira data. — custom skill — approach3

## Testing

- [ ] Add unit tests for configuration validation, required settings, project/team scope, date boundaries, timezone handling, and invalid mappings. — custom skill — approach3
- [ ] Add Jira client tests for pagination, empty results, malformed pages, authentication/permission failures, rate limits, transient errors, and retry exhaustion. — custom skill — approach3
- [ ] Add normalization tests for missing/null Jira fields, unestimated issues, unavailable custom fields, duplicate records, and partial snapshots. — custom skill — approach3
- [ ] Add report-calculation tests for completion dates, reopened/cancelled issues, in-progress inclusion, risk signals, scope changes, and each approved metric. — custom skill — approach3
- [ ] Add renderer tests confirming all six sections, traceability links, generation metadata, and accurate unavailable/stale/failed-data notices. — custom skill — approach3
- [ ] Add scope-safety tests proving that issues outside the configured project/team/sprint boundary are neither calculated nor rendered. — custom skill — approach3
- [ ] Add privacy tests proving that credentials are never included in output/logging and that unapproved individual details are omitted. — custom skill — approach3
- [ ] Add snapshot tests for atomic writes, preservation of the last successful refresh on failure, and stale-data threshold behavior. — custom skill — approach3
- [ ] Add idempotency tests for repeated refreshes and repeated report generation/delivery for the same period. — custom skill — approach3
- [ ] Run an integration test against an approved Jira test project or controlled fixture and verify requested fields, permissions, pagination, and issue links. — custom skill — approach3
- [ ] Validate the full workflow against each acceptance criterion in `project_spec.md`, including failed/incomplete data and the no-Jira-mutation requirement. — custom skill — approach3
- [ ] Run the project's targeted tests, lint/type checks, and build/package validation in the supported deployment environment. — custom skill — approach3

## Documentation

- [ ] Update the setup guide with configuration fields, approved authentication setup, least-privilege permissions, and secret-handling requirements. — custom skill — approach2
- [ ] Document how to configure project/team scope, reporting period, status/date rules, risk signals, scope boundaries, and sprint metrics. — custom skill — approach2
- [ ] Document daily refresh behavior, snapshot retention, retry policy, staleness threshold, failure recovery, and how to inspect the latest successful cutoff. — custom skill — approach2
- [ ] Document how to generate a report draft, review it, correct configuration/data issues, and approve delivery. — custom skill — approach2
- [ ] Document the output destination and publication controls; clearly state whether automatic publication is disabled or enabled. — custom skill — approach2
- [ ] Add an operator runbook for authentication failures, permission gaps, rate limits, stale snapshots, incomplete history, and unavailable metrics. — custom skill — approach2
- [ ] Document report field definitions, Jira source fields, calculation rules, and known limitations so stakeholders can interpret every section. — custom skill — approach2
- [ ] Update the project specification with decisions made during Setup and retain unresolved items as explicit TBDs. — custom skill — approach2
- [ ] Provide a sample report using clearly fictional data and verify it contains no real project or team information. — custom skill — approach2
