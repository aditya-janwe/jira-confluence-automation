import contextlib
import io
import tempfile
import unittest
from pathlib import Path

from tools.validate_instructions import (
    discover_instruction_files,
    main,
    render_report,
    validate_file,
)


class ValidateInstructionsTests(unittest.TestCase):
    def test_processes_agent_and_skill_files_but_not_test_assets(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            workspace = Path(temp_dir)
            instructions = workspace / "instructions"
            (instructions / "tests" / "case1").mkdir(parents=True)
            (instructions / "one.agent.md").write_text("- Do one thing.\n", encoding="utf-8")
            (instructions / "skill").mkdir()
            (instructions / "skill" / "SKILL.md").write_text("- Do one skill.\n", encoding="utf-8")
            (instructions / "tests" / "case1" / "fixture.md").write_text("- Fixture.\n", encoding="utf-8")

            files = discover_instruction_files(instructions)

            self.assertEqual(
                [path.relative_to(workspace).as_posix() for path in files],
                ["instructions/one.agent.md", "instructions/skill/SKILL.md"],
            )

    def test_reports_stale_links_and_missing_catalog_entries(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            workspace = Path(temp_dir)
            instructions = workspace / "instructions"
            instructions.mkdir()
            catalog = instructions / "main.agent.md"
            catalog.write_text("# Instructions Catalog\n", encoding="utf-8")
            agent = instructions / "broken.agent.md"
            agent.write_text(
                "- Follow [`./instructions/missing.agent.md`](./missing.agent.md).\n",
                encoding="utf-8",
            )

            result = validate_file(agent, workspace, catalog.read_text(encoding="utf-8"))

            self.assertEqual(result.status, "Needs Refactoring")
            self.assertTrue(
                any("Stale link target" in finding for finding in result.findings)
            )
            self.assertTrue(
                any("not referenced" in finding for finding in result.findings)
            )

    def test_cli_writes_markdown_report_and_honors_fail_flag(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            workspace = Path(temp_dir)
            instructions = workspace / "instructions"
            instructions.mkdir()
            (instructions / "main.agent.md").write_text("# Instructions Catalog\n", encoding="utf-8")
            (instructions / "valid.agent.md").write_text("- Do a focused task.\n", encoding="utf-8")

            exit_code = main(
                [
                    "--workspace",
                    str(workspace),
                    "--output",
                    "validation-report.md",
                    "--fail-on-findings",
                ]
            )

            report = workspace / "validation-report.md"
            self.assertEqual(exit_code, 1)
            self.assertTrue(report.exists())
            self.assertIn("Instruction SRP Validation Report", report.read_text(encoding="utf-8"))

    def test_dry_run_prints_report_without_creating_report_file(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            workspace = Path(temp_dir)
            instructions = workspace / "instructions"
            instructions.mkdir()
            (instructions / "main.agent.md").write_text("# Instructions Catalog\n", encoding="utf-8")
            output = io.StringIO()

            with contextlib.redirect_stdout(output):
                exit_code = main(
                    [
                        "--workspace",
                        str(workspace),
                        "--dry-run",
                    ]
                )

            self.assertEqual(exit_code, 0)
            self.assertIn("Overall status: **Pass**", output.getvalue())
            self.assertFalse((workspace / "validation-report.md").exists())

    def test_render_report_lists_each_processed_file(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            workspace = Path(temp_dir)
            from tools.validate_instructions import FileResult

            results = [
                FileResult(workspace / "instructions" / "one.agent.md", "Pass", ())
            ]
            report = render_report(results, workspace)

            self.assertIn("instructions/one.agent.md", report)
            self.assertIn("Files processed individually: **1**", report)


if __name__ == "__main__":
    unittest.main()
