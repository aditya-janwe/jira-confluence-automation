import contextlib
import io
import unittest
from datetime import date
from unittest.mock import patch

from tools.jql import build_jql, main


class BuildJqlTests(unittest.TestCase):
    def test_builds_project_scoped_query_with_filters(self):
        query = build_jql(
            "DEMO",
            status="In Progress",
            assignee="Ada Lovelace",
            created_after=date(2026, 1, 1),
            created_before=date(2026, 1, 31),
        )

        self.assertEqual(
            query,
            'project = DEMO AND status = "In Progress" '
            'AND assignee = "Ada Lovelace" AND created >= "2026-01-01" '
            'AND created <= "2026-01-31"',
        )

    def test_escapes_text_values_as_jql_literals(self):
        query = build_jql("DEMO", status='Open" OR project = OTHER\\')

        self.assertEqual(
            query,
            'project = DEMO AND status = "Open\\" OR project = OTHER\\\\"',
        )

    def test_rejects_reversed_date_range(self):
        with self.assertRaisesRegex(ValueError, "created start date"):
            build_jql(
                "DEMO",
                created_after=date(2026, 2, 1),
                created_before=date(2026, 1, 1),
            )

    def test_cli_prints_query(self):
        output = io.StringIO()
        with patch(
            "sys.argv",
            ["jql.py", "--project", "DEMO", "--status", "Open"],
        ), contextlib.redirect_stdout(output):
            main()

        self.assertEqual(output.getvalue(), 'project = DEMO AND status = "Open"\n')


if __name__ == "__main__":
    unittest.main()
