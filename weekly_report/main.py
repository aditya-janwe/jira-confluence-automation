"""Generate a reviewable weekly Jira status report draft."""

import argparse
import sys
from datetime import date, datetime, timezone
from pathlib import Path

from weekly_report.jira import JiraConfig, JiraError, fetch_project_issues
from weekly_report.render import render_report


def parse_date(value: str) -> date:
    try:
        return date.fromisoformat(value)
    except ValueError as error:
        raise argparse.ArgumentTypeError(
            f"Invalid date {value!r}; use YYYY-MM-DD."
        ) from error


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--start", required=True, type=parse_date, help="Period start (YYYY-MM-DD)")
    parser.add_argument("--end", required=True, type=parse_date, help="Period end (YYYY-MM-DD)")
    parser.add_argument(
        "--timezone",
        required=True,
        help="Timezone label for the reporting period, for example UTC or Asia/Kolkata.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        help="Write the report to this file instead of standard output.",
    )
    args = parser.parse_args()

    if args.start > args.end:
        parser.error("--start must be on or before --end.")
    if not args.timezone.strip():
        parser.error("--timezone must not be empty.")

    try:
        config = JiraConfig.from_env()
        issues = fetch_project_issues(config)
        report = render_report(
            project_key=config.project_key,
            jira_base_url=config.base_url,
            start_date=args.start,
            end_date=args.end,
            timezone=args.timezone,
            issue_count=len(issues),
            generated_at=datetime.now(timezone.utc),
        )
        if args.output:
            args.output.parent.mkdir(parents=True, exist_ok=True)
            args.output.write_text(report, encoding="utf-8")
        else:
            sys.stdout.write(report)
    except (JiraError, OSError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
