# Repository instructions

## Git workflow

This repository uses a simplified Git Flow.

- `master` is the production and default branch.
- `develop` is the integration branch.
- Always create development branches from `develop`.
- Always target `develop` when opening pull requests.
- Never target `master` directly.
- Never merge pull requests autonomously.
- Never trigger a production release or deployment.
- Do not update application versions, release tags or changelogs
  unless explicitly requested.

## Commit conventions

Follow Conventional Commits:

- Use English commit messages.
- Include a relevant scope.
- Capitalize the first word of the description.
- Always include a commit body with at least one bullet point describing the changes, even for small or single-purpose commits.
- Reference related GitHub issues in the commit footer.

Use the following issue references:

- `Refs: #N` for partial implementations.
- `Fixes #N` for completed bug fixes.
- `Closes #N` for completed features.

Issues must remain open until their implementation reaches
the production branch.

Example:

```markdown
fix(clocking): Refresh statistics after clock-out

- Ensure immutable state updates to trigger statistics recalculation
- Add regression tests for quick clocking

Fixes #1
```
