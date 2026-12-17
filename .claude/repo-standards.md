# Repo standards: extensions for this repo

<!--
Read by the repo-standards skills (create-pull-request, consolidate-dependabot,
bootstrap-repo) before they act. These rules ADD to the shared standards or make
them stricter for this repo. They never relax the hard rules: no commits or
pushes on main, no force-push, no merge unless the user asks for it, the PR
title/branch/body/commit format checked in CI.
-->

## Commands

In CI order (see `CLAUDE.md`, section *Commands*):

```bash
pnpm lint:fix        # biome check --write . (also organizes imports)
pnpm lint            # biome check .
pnpm build           # tsc -b && vite build, type errors fail it
pnpm test -- --run   # one run, never watch mode
```

## Before committing

- Invoke the `verify-code` skill first (Biome, import rules, build, tests). It is mandatory before every commit and PR; the commands above are what it runs.

## Review before the PR

- Before opening a PR, review the change with the `code-reviewer` agent or `/code-review`, guided by `REVIEW.md`. Fix what it finds in the same branch, then open the PR. Say in the PR body that the review ran and what it found.

## Commit scopes

`entries`, `reports`, `auth`, `layout`, `user-menu`, `ui`, `sync`, `tests`, `deps`, `ci`, `otel`, `claude`.

## Pull requests

- Good titles from history: `[FEAT] - Delete entry + confirm dialog`, `[FEAT] - Card improvements + modal improvements`, `[CHORE] - Setup tests + biome format`.
- `## List of changes`: group by area (services, hooks, components, styles, tests, docs).
- Fill `## Testing` (commands run, manual steps) and `## Risk and how to revert`.
- `# UI/UX`: for visual changes describe light, dark and mobile behaviour and remind the user to attach screenshots; otherwise "No UI changes."
- End with a `## Verification` list: `pnpm lint`, `pnpm build`, `pnpm test -- --run` (<N> tests), each ✅ or ❌ as it really ran.

## Dependency updates

- Coupled packages, bumped together (see `.github/dependabot.yml` groups and the `update-dependencies` skill): `@opentelemetry/*` (CI may fail until `src/instrumentation.ts` is migrated; keep that PR open as a reminder) and `vitest` + `@vitest/*`.
- Fixes usually live in `vite.config.ts`, `tsconfig*.json`, `biome.json` (schema bumps) and the Babel preset options of the React Compiler.
- If `pnpm-workspace.yaml` is deleted in the working tree, leave it as the user has it; don't restage it.
- For a single security advisory or a pnpm override, use the `update-dependencies` skill instead.

## Code conventions

Named exports, path aliases (`@components/…`, `@hooks/…`, `@services/…`), inline `type` imports. See `CLAUDE.md` and `docs/styleguide/`; new `.tsx` and `.module.css` files must pass `.claude/hooks/check-styleguide.mjs`.
