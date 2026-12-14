---
description: Check docs/ and CLAUDE.md against the real code and fix whatever has drifted.
argument-hint: "[optional doc name, e.g. routing-and-auth]"
allowed-tools: Read, Edit, Grep, Glob, Bash
---

The docs in `docs/architecture/`, `docs/styleguide/` and `CLAUDE.md` are hand-written, and nothing enforces that they stay true. This command finds and fixes the drift.

Scope: $ARGUMENTS (if empty, check all, starting with the areas that changed in `git log --oneline -30`).

## What to verify

Check **concrete, checkable claims**, not prose:

- **`CLAUDE.md`**: the commands exist in `package.json`; the folder layout and hooks it lists exist (`.githooks/`, `.claude/hooks/`, `.claude/skills/`, `.claude/commands/`, `.claude/agents/`); the Stack versions match `package.json`.
- **`docs/architecture/routing-and-auth.md`**: the routes listed vs `src/App.tsx` and `src/routes/lazyRoutes.ts`.
- **`docs/architecture/state-management.md` and `data-flow.md`**: the values `DashboardDataContext` and `DashboardUIContext` expose vs their `*.types.ts`; the hooks and SWR keys vs `src/hooks/`.
- **`docs/architecture/observability.md`**: the OTel setup vs `src/instrumentation.ts`.
- **`docs/styleguide/*`**: file and folder naming vs `src/`; the path aliases vs `tsconfig` and `vite.config.ts`; test conventions vs `src/tests/`.
- **Services and endpoints** mentioned anywhere vs `src/services/*`.

## Rules

- **Verify by reading the code, one claim at a time.** Do not rewrite a doc from your general impression of the repo. If you did not verify a paragraph, leave it exactly as it is.
- **Fix the doc, not the code.** If you find a real code problem, report it; do not fix it in a docs pass.
- **Do not pad.** A no-op result ("checked all, found 2 stale lines, fixed both") is a good outcome.
- If a doc has drifted so far that it misleads, say so instead of patching it line by line.
