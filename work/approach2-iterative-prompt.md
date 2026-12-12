# Approach 2 Iterative Instruction Audit Prompt

Use this prompt for a one-time, high-quality review of instruction files when scripting is not needed.

```text
Perform an iterative, approach2 audit of the instruction files in this repository.

Scope:
- Inspect the instruction files under `instructions/`.
- Include `.agent.md` files and `SKILL.md` files.
- Exclude test fixtures, executable assets, generated output, and unrelated source code.
- Use `instructions/main.agent.md` as the catalog and routing authority.
- Do not modify files unless the user separately requests or approves refactoring.

Iteration loop:
1. Read the instruction catalog and identify the complete set of instruction artifacts.
2. For each file, determine exactly one primary responsibility.
3. Check the responsibility against the Single Responsibility Principle:
   - It has one distinct reason to change.
   - It does not combine unrelated workflows.
   - Shared safety, formatting, and configuration rules are referenced rather than duplicated.
   - The file remains actionable if overlapping responsibilities are extracted.
   - The file is discoverable through the catalog or a sub-catalog.
4. Verify Markdown links and catalog targets resolve to existing files.
5. Identify duplicate rules, mixed workflows, stale links, missing catalog entries, unclear boundaries, and oversized or over-broad files.
6. Produce the current concise audit report.
7. Review your own findings for false positives and unsupported conclusions.
   - Remove findings that cannot be tied to a concrete file or rule.
   - Confirm that each remaining recommendation addresses a real responsibility problem.
8. Repeat the loop once after the review.
9. Stop when:
   - the second pass produces no new findings, or
   - a second pass confirms the prior findings, or
   - two iterations have been completed.

Required report format:
- Overall status: `Pass`, `Needs Review`, or `Needs Refactoring`.
- Brief summary of the instruction set.
- File-by-file table or bullets containing:
  - File path.
  - Primary responsibility.
  - Status.
  - Concrete finding.
  - Targeted recommendation.
- Stale or missing references.
- Recommended refactoring, prioritized only by actual severity.
- Explicit statement that no files were modified.

Quality rules:
- Prefer focused, verifiable findings over speculative architectural concerns.
- Do not treat headings, line count, or filename style as SRP violations by themselves.
- Do not duplicate detailed guidance already owned by another instruction.
- Treat mixed workflows as findings only when they have independent reasons to change.
- Cite relevant file names and link targets.
- Keep the report concise.
- Clearly distinguish observed findings from recommendations.
```
