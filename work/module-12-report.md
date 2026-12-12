# Module 12 Completion Report

## Instruction File
- Filename: `instructions/use-jql.agent.md`

```markdown
- Use `tools/jql.py` when a user wants a command-line JQL string built from its supported project, status, assignee, and date filters; do not use it to execute Jira searches.
- Follow [`./use-jira-safely.agent.md`](./use-jira-safely.agent.md) for project scope and Jira query safety.
- Run the script from the repository root with `python tools\jql.py`; `--project` is required and must be an uppercase Jira project key.
- Add `--status` and/or `--assignee` to filter by exact values; quote values with spaces in the shell, and pass literal values rather than JQL fragments.
- Add `--created-after`, `--created-before`, `--updated-after`, and/or `--updated-before` with `YYYY-MM-DD` dates; each supplied boundary is inclusive, and start dates cannot be later than their matching end dates.
- Use `python tools\jql.py --project DEMO --status "In Progress" --assignee "Ada Lovelace" --created-after 2026-01-01 --created-before 2026-01-31` as an example; the script prints the query to standard output.
- Explain that the script only constructs a project-scoped query; it does not contact Jira or verify site-specific status or assignee mappings, and invalid input is reported by the command-line parser.
```

- Filename: `instructions/use-velocity.agent.md`

```markdown
- Use `tools/velocity.py` when a user wants sprint velocity calculated from supplied story point values; do not use it to retrieve Jira data or infer which issues count as completed.
- Pass one or more completed issue story-point values from the same sprint as positional arguments; integer and decimal values are supported.
- Run the script from the repository root with `python tools\velocity.py`; for example, `python tools\velocity.py 3 5.5 8`.
- Include only values that belong in the requested sprint's completed-work total; the script adds the supplied values and does not determine sprint membership or completion status.
- Explain that values must be finite and non-negative, and that the script prints `Sprint velocity: <total> story points` to standard output.
```

## Script File
- Filename: `tools/jql.py`
- Language: Python

```python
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
```

- Filename: `tools/velocity.py`
- Language: Python

```python
"""Calculate sprint velocity from completed story point values."""

import argparse
from decimal import Decimal, InvalidOperation
from typing import Iterable


def parse_story_points(value: str) -> Decimal:
    try:
        points = Decimal(value)
    except InvalidOperation as error:
        raise argparse.ArgumentTypeError("must be a number") from error

    if not points.is_finite():
        raise argparse.ArgumentTypeError("must be a finite number")
    if points < 0:
        raise argparse.ArgumentTypeError("must be non-negative")
    return points


def calculate_velocity(story_points: Iterable[Decimal]) -> Decimal:
    total = Decimal(0)
    for points in story_points:
        if not points.is_finite():
            raise ValueError("story point values must be finite")
        if points < 0:
            raise ValueError("story point values must be non-negative")
        total += points
    if not total.is_finite():
        raise ValueError("total story points must be finite")
    return total


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Calculate sprint velocity as the sum of completed story points."
    )
    parser.add_argument(
        "story_points",
        nargs="+",
        type=parse_story_points,
        metavar="POINTS",
        help="completed issue story points (one or more values)",
    )
    args = parser.parse_args()
    velocity = calculate_velocity(args.story_points)
    print(f"Sprint velocity: {format(velocity, 'f')} story points")


if __name__ == "__main__":
    main()
```

## Script Execution Output

Command: `python tools\jql.py --help`

```text
usage: jql.py [-h] --project PROJECT [--status STATUS] [--assignee ASSIGNEE]
              [--created-after CREATED_AFTER]
              [--created-before CREATED_BEFORE]
              [--updated-after UPDATED_AFTER]
              [--updated-before UPDATED_BEFORE]

Build a project-scoped JQL query from filters.

options:
  -h, --help            show this help message and exit
  --project PROJECT     Jira project key (required to keep the query project-
                        scoped)
  --status STATUS       match this status
  --assignee ASSIGNEE   match this assignee
  --created-after CREATED_AFTER
                        include issues created on or after YYYY-MM-DD
  --created-before CREATED_BEFORE
                        include issues created on or before YYYY-MM-DD
  --updated-after UPDATED_AFTER
                        include issues updated on or after YYYY-MM-DD
  --updated-before UPDATED_BEFORE
                        include issues updated on or before YYYY-MM-DD
```

Command: `python tools\velocity.py --help`

```text
usage: velocity.py [-h] POINTS [POINTS ...]

Calculate sprint velocity as the sum of completed story points.

positional arguments:
  POINTS      completed issue story points (one or more values)

options:
  -h, --help  show this help message and exit
```
