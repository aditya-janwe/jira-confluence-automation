# Module 15 Completion Report

## Script Metadata
- Filename: tools/validate_instructions.py
- Language: Python
- Purpose: Processes Markdown instruction files individually, validates structural SRP and catalog concerns, and emits a Markdown audit report.

## Script Contents

````python
"""Validate instruction files individually for structural SRP and catalog issues."""

from __future__ import annotations

import argparse
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable


LINK_RE = re.compile(r"\[[^\]]+\]\(([^)]+)\)")


@dataclass(frozen=True)
class FileResult:
    path: Path
    status: str
    findings: tuple[str, ...]


def is_instruction_file(path: Path) -> bool:
    if "tests" in path.parts or "assets" in path.parts:
        return False
    return path.name.endswith(".agent.md") or path.name == "SKILL.md"


def discover_instruction_files(instructions_dir: Path) -> list[Path]:
    return sorted(
        (
            path
            for path in instructions_dir.rglob("*.md")
            if is_instruction_file(path)
        ),
        key=lambda path: path.as_posix(),
    )


def resolve_markdown_link(
    source: Path,
    target: str,
    workspace: Path,
) -> Path | None:
    target = target.strip()
    if not target or "://" in target or target.startswith("#"):
        return None
    if not (
        target.startswith("./")
        or target.startswith("../")
        or target.startswith("instructions/")
    ):
        return None
    target = target.split("#", 1)[0].split("?", 1)[0]
    if target.startswith("./instructions/"):
        return (workspace / target.removeprefix("./")).resolve()
    if target.startswith("./"):
        return (source.parent / target.removeprefix("./")).resolve()
    if target.startswith("../"):
        return (source.parent / target).resolve()
    return (source.parent / target).resolve()


def validate_file(
    path: Path,
    workspace: Path,
    catalog_text: str,
) -> FileResult:
    findings: list[str] = []

    try:
        text = path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as error:
        return FileResult(path, "Needs Refactoring", (f"Cannot read file: {error}",))

    if not text.strip():
        return FileResult(path, "Needs Refactoring", ("File is empty.",))

    outside_code_blocks = re.sub(
        r"```.*?```",
        "",
        text,
        flags=re.DOTALL,
    )

    for match in LINK_RE.finditer(outside_code_blocks):
        resolved = resolve_markdown_link(path, match.group(1), workspace)
        if resolved is not None and not resolved.exists():
            findings.append(
                f"Stale link target: {match.group(1)}"
            )

    if path.name.endswith(".agent.md") or path.name == "SKILL.md":
        relative_parts = path.relative_to(workspace / "instructions").parts
        if path.name == "SKILL.md" and len(relative_parts) > 2:
            relative_parts = ()
        relative_name = path.relative_to(workspace).as_posix()
        if (
            relative_parts
            and path.name != "main.agent.md"
            and relative_name not in catalog_text
        ):
            findings.append("Instruction is not referenced by the catalog.")

    headings = [
        line
        for line in text.splitlines()
        if line.startswith("#")
    ]
    if path.name not in {"SKILL.md", "main.agent.md"} and headings:
        findings.append("Agent instruction uses Markdown headings; prefer a bullet-point-only workflow.")

    section_headings = sum(
        1 for line in headings if line.startswith("## ")
    )
    if section_headings > 4:
        findings.append(
            f"File has {section_headings} level-two sections; consider extracting independent workflows."
        )

    line_count = len(text.splitlines())
    if line_count > 700:
        findings.append(
            f"File is {line_count} lines; exceeds the recommended 700-line SRP soft limit."
        )

    status = "Needs Refactoring" if findings else "Pass"
    return FileResult(path, status, tuple(findings))


def validate_instruction_set(
    instructions_dir: Path,
    workspace: Path,
) -> list[FileResult]:
    catalog_path = instructions_dir / "main.agent.md"
    if catalog_path.exists():
        catalog_text = catalog_path.read_text(encoding="utf-8")
    else:
        catalog_text = ""

    files = discover_instruction_files(instructions_dir)
    results = [
        validate_file(path, workspace, catalog_text)
        for path in files
    ]
    if not catalog_path.exists():
        results.insert(
            0,
            FileResult(
                catalog_path,
                "Needs Refactoring",
                ("Missing instructions/main.agent.md catalog.",),
            ),
        )
    return results


def render_report(results: Iterable[FileResult], workspace: Path) -> str:
    result_list = list(results)
    if any(result.status == "Needs Refactoring" for result in result_list):
        overall = "Needs Refactoring"
    elif any(result.status == "Needs Review" for result in result_list):
        overall = "Needs Review"
    else:
        overall = "Pass"

    lines = [
        "# Instruction SRP Validation Report",
        "",
        f"Overall status: **{overall}**",
        f"Files processed individually: **{len(result_list)}**",
        "",
    ]

    for result in result_list:
        try:
            display_path = result.path.relative_to(workspace).as_posix()
        except ValueError:
            display_path = result.path.as_posix()
        lines.append(f"## {display_path}")
        lines.append("")
        lines.append(f"- Status: **{result.status}**")
        if result.findings:
            for finding in result.findings:
                lines.append(f"- Finding: {finding}")
        else:
            lines.append("- Finding: No structural SRP or catalog issue detected.")
        lines.append("")

    return "\n".join(lines).rstrip() + "\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Process instruction files individually for SRP and catalog validation."
    )
    parser.add_argument(
        "--workspace",
        default=".",
        help="repository workspace (default: current directory)",
    )
    parser.add_argument(
        "--instructions",
        help="instructions directory (default: <workspace>/instructions)",
    )
    output_options = parser.add_mutually_exclusive_group()
    output_options.add_argument(
        "--output",
        help="write the Markdown report to this path instead of standard output",
    )
    output_options.add_argument(
        "--dry-run",
        action="store_true",
        help="validate and print the report without writing a report file",
    )
    parser.add_argument(
        "--fail-on-findings",
        action="store_true",
        help="exit 1 when an instruction is missing or needs refactoring",
    )
    args = parser.parse_args(argv)

    workspace = Path(args.workspace).resolve()
    instructions_dir = (
        Path(args.instructions).resolve()
        if args.instructions
        else (workspace / "instructions").resolve()
    )
    if not instructions_dir.is_dir():
        parser.error(f"instructions directory does not exist: {instructions_dir}")

    results = validate_instruction_set(instructions_dir, workspace)
    report = render_report(results, workspace)

    if args.output:
        output_path = Path(args.output)
        if not output_path.is_absolute():
            output_path = workspace / output_path
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(report, encoding="utf-8")
        print(f"Instruction report written to {output_path}")
    else:
        print(report, end="")

    if args.fail_on_findings and any(
        result.status != "Pass" for result in results
    ):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
````

## Parameters
| Parameter | Description | Default |
|-----------|-------------|---------|
| `--workspace` | Repository workspace containing the instructions directory. | `.` (current directory) |
| `--instructions` | Explicit instructions directory to process. | `<workspace>/instructions` |
| `--output` | Markdown report output path. | Standard output |
| `--dry-run` | Validate and print the report without writing a report file; mutually exclusive with `--output`. | Disabled |
| `--fail-on-findings` | Return exit code 1 when findings require refactoring or a catalog artifact is missing. | Disabled |

## Test Run Output
```text
# Instruction SRP Validation Report

Overall status: **Pass**
Files processed individually: **2**

## instructions/main.agent.md

- Status: **Pass**
- Finding: No structural SRP or catalog issue detected.

## instructions/one.agent.md

- Status: **Pass**
- Finding: No structural SRP or catalog issue detected.
```
