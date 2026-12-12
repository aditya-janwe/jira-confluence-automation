"""Build a project-scoped Jira JQL query from command-line filters."""

from __future__ import annotations

import argparse
import re
from datetime import date


_PROJECT_KEY_RE = re.compile(r"^[A-Z][A-Z0-9]*$")


def parse_project_key(value: str) -> str:
    if not _PROJECT_KEY_RE.fullmatch(value):
        raise argparse.ArgumentTypeError(
            "must start with an uppercase letter and contain only uppercase "
            "letters or digits"
        )
    return value


def parse_date(value: str) -> date:
    try:
        return date.fromisoformat(value)
    except ValueError as error:
        raise argparse.ArgumentTypeError("must be a date in YYYY-MM-DD format") from error


def quote_jql_string(value: str) -> str:
    if not value.strip():
        raise ValueError("JQL text values must not be empty.")
    escaped = value.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def build_jql(
    project: str,
    *,
    status: str | None = None,
    assignee: str | None = None,
    created_after: date | None = None,
    created_before: date | None = None,
    updated_after: date | None = None,
    updated_before: date | None = None,
) -> str:
    """Return a project-scoped JQL string using inclusive date bounds."""
    project = parse_project_key(project)
    clauses = [f"project = {project}"]

    for field, value in (("status", status), ("assignee", assignee)):
        if value is not None:
            clauses.append(f"{field} = {quote_jql_string(value)}")

    for field, start, end in (
        ("created", created_after, created_before),
        ("updated", updated_after, updated_before),
    ):
        if start is not None and end is not None and start > end:
            raise ValueError(f"{field} start date must not be after its end date.")
        if start is not None:
            clauses.append(f'{field} >= "{start.isoformat()}"')
        if end is not None:
            clauses.append(f'{field} <= "{end.isoformat()}"')

    return " AND ".join(clauses)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Build a project-scoped JQL query from filters."
    )
    parser.add_argument(
        "--project",
        required=True,
        type=parse_project_key,
        help="Jira project key (required to keep the query project-scoped)",
    )
    parser.add_argument("--status", help="match this status")
    parser.add_argument("--assignee", help="match this assignee")
    parser.add_argument(
        "--created-after",
        type=parse_date,
        help="include issues created on or after YYYY-MM-DD",
    )
    parser.add_argument(
        "--created-before",
        type=parse_date,
        help="include issues created on or before YYYY-MM-DD",
    )
    parser.add_argument(
        "--updated-after",
        type=parse_date,
        help="include issues updated on or after YYYY-MM-DD",
    )
    parser.add_argument(
        "--updated-before",
        type=parse_date,
        help="include issues updated on or before YYYY-MM-DD",
    )
    args = parser.parse_args()

    try:
        query = build_jql(
            args.project,
            status=args.status,
            assignee=args.assignee,
            created_after=args.created_after,
            created_before=args.created_before,
            updated_after=args.updated_after,
            updated_before=args.updated_before,
        )
    except ValueError as error:
        parser.error(str(error))
    print(query)


if __name__ == "__main__":
    main()
