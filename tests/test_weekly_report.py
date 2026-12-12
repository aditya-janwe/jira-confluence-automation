import base64
import json
import unittest
from datetime import date, datetime, timezone
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

from weekly_report.jira import JiraConfig, JiraError, fetch_project_issues
from weekly_report.render import render_report


class JiraFetchTests(unittest.TestCase):
    def setUp(self):
        self.config = JiraConfig(
            base_url="https://example.atlassian.net",
            email="user@example.com",
            api_token="test-token",
            project_key="DEMO",
        )

    @patch("weekly_report.jira.urlopen")
    def test_fetches_all_pages_with_auth_and_project_scope(self, urlopen):
        pages = [
            {"issues": [{"key": "DEMO-1"}], "nextPageToken": "next"},
            {"issues": [{"key": "DEMO-2"}]},
        ]
        responses = []
        for page in pages:
            response = unittest.mock.Mock()
            response.__enter__ = unittest.mock.Mock(
                return_value=unittest.mock.Mock(
                    read=lambda content=json.dumps(page).encode(): content
                )
            )
            response.__exit__ = unittest.mock.Mock(return_value=False)
            responses.append(response)
        urlopen.side_effect = responses

        issues = fetch_project_issues(self.config)

        self.assertEqual([issue["key"] for issue in issues], ["DEMO-1", "DEMO-2"])
        first_request = urlopen.call_args_list[0].args[0]
        second_request = urlopen.call_args_list[1].args[0]
        first_query = parse_qs(urlsplit(first_request.full_url).query)
        second_query = parse_qs(urlsplit(second_request.full_url).query)
        self.assertEqual(first_query["jql"], ["project = DEMO ORDER BY updated DESC"])
        self.assertEqual(second_query["nextPageToken"], ["next"])
        expected_auth = base64.b64encode(b"user@example.com:test-token").decode()
        self.assertEqual(first_request.get_header("Authorization"), f"Basic {expected_auth}")

    def test_rejects_invalid_project_key(self):
        config = JiraConfig(
            base_url="https://example.atlassian.net",
            email="user@example.com",
            api_token="test-token",
            project_key='DEMO" OR project IS NOT EMPTY',
        )
        with self.assertRaisesRegex(JiraError, "JIRA_PROJECT_KEY"):
            config.validate()

    @patch("weekly_report.jira.urlopen")
    def test_rejects_repeated_pagination_token(self, urlopen):
        response = unittest.mock.Mock()
        response.__enter__ = unittest.mock.Mock(
            return_value=unittest.mock.Mock(
                read=lambda: b'{"issues": [], "nextPageToken": "same"}'
            )
        )
        response.__exit__ = unittest.mock.Mock(return_value=False)
        urlopen.return_value = response

        with self.assertRaisesRegex(JiraError, "repeated pagination token"):
            fetch_project_issues(self.config)


class ReportRenderTests(unittest.TestCase):
    def test_report_contains_all_sections_and_discloses_unconfigured_rules(self):
        report = render_report(
            project_key="DEMO",
            jira_base_url="https://example.atlassian.net",
            start_date=date(2026, 12, 7),
            end_date=date(2026, 12, 11),
            timezone="UTC",
            issue_count=4,
            generated_at=datetime(2026, 12, 12, tzinfo=timezone.utc),
        )

        for section in (
            "Executive Summary",
            "Completed Work",
            "Work in Progress",
            "Risks and Blockers",
            "Scope Changes",
            "Team Capacity / Sprint Progress",
            "Data Notes",
        ):
            self.assertIn(f"## {section}", report)
        self.assertIn("Retrieved 4 issue(s)", report)
        self.assertIn("daily refresh schedule", report)
        self.assertIn("Not calculated", report)


if __name__ == "__main__":
    unittest.main()
