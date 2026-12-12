- Follow [`./instructions/main.agent.md`](./main.agent.md) when discovering the instructions to validate.
- Inspect every instruction file under `instructions/` and include `.agent.md` files and `SKILL.md` files, except test fixtures and executable assets.
- Define one responsibility statement for each instruction before reviewing implementation details.
- Verify that the responsibility is distinct, actionable, and does not overlap materially with another instruction.
- Identify duplicated rules, mixed workflows, implementation leaks, stale links, missing catalog entries, and responsibilities that should be split.
- Treat catalog entries, contract documents, nested skills, and entrypoint publishers as separate instruction artifacts only when they own distinct responsibilities.
- Check each file against the following Single Responsibility Principle criteria:
  + It has one primary workflow or policy reason to change.
  + It does not combine unrelated workflows merely because they use the same system or tool.
  + It references shared safety, formatting, or configuration rules instead of duplicating them.
  + It remains actionable when shared responsibilities are extracted into dedicated files.
  + It is connected to `instructions/main.agent.md` or an appropriate sub-catalog.
- Check links and catalog targets resolve to existing instruction files.
- Use `approach1` for a quick validation of a few files.
- Use `approach2` for a one-time, high-quality audit of a complete instruction set.
- Use `approach3` for repeatable validation, batch processing, or automated checking across many files.
- Run `python tools\validate_instructions.py --workspace .` from the repository root for a repeatable Approach 3 batch audit.
- Use `--dry-run` to print the audit without writing a report file; it cannot be combined with `--output`.
- Use `--output <PATH>` to save a Markdown report or `--fail-on-findings` to return a failing exit code for missing or structurally invalid instruction artifacts.
- Report results as concise Markdown:
  + Include overall status: Pass, Needs Review, or Needs Refactoring.
  + Include a file-by-file entry for each instruction artifact.
  + State the primary responsibility and whether it passes.
  + Cite concrete findings and missing or stale references.
  + Recommend targeted extraction or consolidation only for identified overlap.
- Do not modify instruction files unless the requester also asks for refactoring or the audit has been explicitly approved as an implementation task.
