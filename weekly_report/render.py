"""Markdown rendering for a reviewable weekly status report."""

from datetime import date, datetime


def render_report(
    *,
    project_key: str,
    jira_base_url: str,
    start_date: date,
    end_date: date,
    timezone: str,
    issue_count: int,
    generated_at: datetime,
) -> str:
    """Render a report draft without inferring unconfigured Jira rules."""
    project_url = f"{jira_base_url.rstrip('/')}/plugins/servlet/project-config/{project_key}"
    generated = generated_at.strftime("%Y-%m-%d %H:%M:%S UTC")
    start = start_date.isoformat()
    end = end_date.isoformat()

    return f"""# Weekly Project Status Report

> **Reporting period:** {start} to {end} ({timezone})  
> **Project:** [{project_key}]({project_url})  
> **Sprint:** Not configured  
> **Generated:** {generated}  
> **Jira data refreshed:** {generated} — Succeeded for this on-demand retrieval

## Executive Summary

**Overall status:** Unknown

Retrieved {issue_count} issue(s) from project {project_key}. Delivery status, risks,
scope changes, and sprint progress are not assessed because their project-specific
rules have not been configured.

## Completed Work

Not calculated: completion statuses, completion-date rules, and reopened/cancelled
issue handling are not configured.

## Work in Progress

Not classified: the rule for which project issues count as in-scope work is not
configured. {issue_count} project issue(s) were retrieved, but none are presented as
work in progress without that rule.

## Risks and Blockers

Not verified: Jira risk and blocker signals have not been configured.

## Scope Changes

Not verified: the report's scope boundary and Jira change-history rules have not
been configured.

## Team Capacity / Sprint Progress

Not calculated: sprint selection, estimate field, and metric definitions have not
been configured.

## Data Notes

- **Reporting window and timezone:** {start} to {end}; {timezone}.
- **Data cutoff:** {generated}; retrieved directly from Jira for this draft.
- **Refresh status:** This on-demand retrieval succeeded. A daily refresh schedule
  and refresh-history store are not implemented.
- **Scope:** All issues returned for project {project_key}; no team, sprint, or
  issue-type filters were applied.
- **Limitations:** Status/date mappings, team scope, risk signals, scope-change
  rules, and sprint metrics require confirmation. Treat this as a draft for
  Scrum Master review; do not publish it as a complete status report.
"""
