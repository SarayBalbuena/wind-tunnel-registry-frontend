---
description: Run the full gate CI runs (lint, build, tests, audit) and report each step.
argument-hint: "[optional path or test-name filter]"
allowed-tools: Bash, Read, Edit, Grep, Glob
---

Verify the working tree is in a mergeable state. Target: $ARGUMENTS (if empty, use `git status` / `git diff` to see the scope).

Run all of these, in order, and don't stop at the first failure so the user gets the full picture:

1. `pnpm lint:fix`, then `pnpm lint`: Biome (format, import order, rules). Must end with 0 errors.
2. `pnpm build`: `tsc -b && vite build`. Type errors fail it.
3. `pnpm test -- --run` (or `pnpm exec vitest run <paths>` for a filter). Never plain `pnpm test`: it is watch mode and hangs (denied in `.claude/settings.json`).
4. `pnpm audit --prod --audit-level=high`: CI fails on high or critical advisories.

## Fixing

- Lint and format → `pnpm lint:fix`, then fix what is left by hand.
- Type errors and failing tests → fix them when the fix is unambiguous. If a failing test reveals a real behaviour change instead of a stale test, stop and report it; don't edit the assertion to match.
- A vulnerable transitive dependency → add an entry to `overrides` in `pnpm-workspace.yaml` with a comment that names the advisory.

## Report

End with one line per step, with what you actually observed:

```
lint   ✓ / ✗ (n errors)
build  ✓ / ✗ (n errors)
tests  ✓ / ✗ (n failed / m passed)
audit  ✓ / ✗ (n high+)
```

Then list what you fixed and what is still broken, pasting the relevant output. Never report a green step you did not run.
