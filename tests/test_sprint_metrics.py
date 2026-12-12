import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from tools.sprint_metrics import (
    SnapshotError,
    calculate_metrics,
    load_snapshot,
    main,
)


class SprintMetricsTests(unittest.TestCase):
    def test_calculates_aggregate_metrics_without_individual_breakdown(self):
        issues = [
            {"key": "DEMO-1", "fields": {"story_points": 3.5, "status": {"name": "Done"}}},
            {"key": "DEMO-2", "fields": {"story_points": 2, "status": {"name": "In Progress"}}},
            {"key": "DEMO-3", "fields": {"story_points": None, "status": {"name": "Done"}}},
            {"key": "DEMO-4", "fields": {"status": {"name": "To Do"}}},
            {"key": "DEMO-5", "fields": {"story_points": 0, "status": {"name": "Done"}}},
        ]

        metrics = calculate_metrics(issues, done_statuses=("Done",))

        self.assertEqual(metrics["total_estimated_work"], {"status": "available", "value": 5.5})
        self.assertEqual(
            metrics["completed_estimated_work"],
            {"status": "available", "value": 3.5},
        )
        self.assertEqual(
            metrics["unestimated_issue_count"],
            {"status": "available", "value": 2},
        )

    def test_missing_estimate_field_makes_dependent_metrics_unavailable(self):
        issues = [{"key": "DEMO-1", "fields": {"status": {"name": "Done"}}}]

        metrics = calculate_metrics(issues, done_statuses=("Done",))

        for metric in metrics.values():
            self.assertEqual(metric["status"], "unavailable")
            self.assertIn("story_points", metric["reason"])

    def test_completed_work_is_unavailable_without_configured_done_statuses(self):
        issues = [{"key": "DEMO-1", "fields": {"story_points": 5}}]

        metrics = calculate_metrics(issues)

        self.assertEqual(metrics["total_estimated_work"]["value"], 5)
        self.assertEqual(metrics["completed_estimated_work"]["status"], "unavailable")
        self.assertIn("--done-statuses", metrics["completed_estimated_work"]["reason"])

    def test_completed_work_is_unavailable_for_estimated_issues_without_status(self):
        issues = [{"key": "DEMO-1", "fields": {"story_points": 5}}]

        metric = calculate_metrics(issues, done_statuses=("Done",))[
            "completed_estimated_work"
        ]

        self.assertEqual(metric["status"], "unavailable")
        self.assertIn("Status is missing", metric["reason"])

    def test_rejects_duplicate_issue_keys(self):
        with tempfile.TemporaryDirectory() as directory:
            snapshot = Path(directory) / "snapshot.json"
            snapshot.write_text(
                json.dumps(
                    [
                        {"key": "DEMO-1", "fields": {}},
                        {"key": "DEMO-1", "fields": {}},
                    ]
                ),
                encoding="utf-8",
            )

            with self.assertRaisesRegex(SnapshotError, "duplicate issue keys"):
                load_snapshot(snapshot)

    def test_cli_writes_json_output(self):
        with tempfile.TemporaryDirectory() as directory:
            snapshot = Path(directory) / "snapshot.json"
            output = Path(directory) / "nested" / "metrics.json"
            snapshot.write_text(
                json.dumps(
                    [
                        {
                            "key": "DEMO-1",
                            "fields": {
                                "story_points": 3,
                                "status": {"name": "Done"},
                            },
                        }
                    ]
                ),
                encoding="utf-8",
            )
            with patch(
                "sys.argv",
                [
                    "sprint_metrics.py",
                    "--snapshot",
                    str(snapshot),
                    "--done-statuses",
                    "Done",
                    "--output",
                    str(output),
                ],
            ):
                self.assertEqual(main(), 0)

            result = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(result["completed_estimated_work"]["value"], 3)


if __name__ == "__main__":
    unittest.main()
