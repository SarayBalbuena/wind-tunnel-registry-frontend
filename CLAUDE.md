# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

**Wind Tunnel Logbook** — a React SPA for tracking wind-tunnel flight time (individual "1-on-1" and shared "Group" sessions). Users log in with Google (cookie session handled by the backend), then see a dashboard with time reports and a flight log they can create/edit/delete.

Backend API base URL comes from `VITE_API_URL` and is injected at build time as the global `API_URL` (see `vite.config.ts` → `define`, declared in `src/env.d.ts`).

## Commands

```bash
pnpm install         # install deps (pnpm only — packageManager is pinned)
pnpm dev             # vite dev server
pnpm build           # tsc -b && vite build  (type errors fail the build)
pnpm lint            # biome check .
pnpm lint:fix        # biome check --write .  (also organizes imports)
pnpm test            # vitest (watch mode locally)
pnpm test -- --run   # single run, as CI does
pnpm test -- --run src/components/Reports   # run a subset
```

CI (`.github/workflows/ci.yml`) runs **lint → build → test** on every PR to `main`. Run all three before declaring work done.

## Stack

React 19 (+ React Compiler via babel preset) · TypeScript strict · Vite 8 (rolldown) · Chakra UI v3 · CSS Modules · SWR · react-hook-form · react-router-dom v7 · Vitest + Testing Library + MSW · Biome · OpenTelemetry (web traces → Bluebox).

## Layout

```
src/
  components/     Feature components (PascalCase folders) + ui/ (Chakra-generated primitives, kebab-case)
  pages/          Route-level components, lazy-loaded via routes/lazyRoutes.ts
  context/        React contexts: Auth, DashboardData (server data), DashboardUI (reducer for modals)
  i18n/           i18next setup + language helpers; translations live in locales/
  hooks/          One folder per hook: SWR queries/mutations, context accessors, form logic
  services/       API layer: <domain>Service/<domain>.service.ts + .types.ts; utils/apiFetch.ts
  tests/          testing.tsx (custom render), MSW server + handlers, mocks/, utils/
  instrumentation.ts  OTel setup — imported first in main.tsx
```

Deeper docs:
- `docs/architecture/` — data flow, state management, routing/auth, observability, i18n
- `docs/styleguide/` — code conventions, components, styling/theming, testing

## Key conventions (read the styleguide for details)

- **Named exports only**, arrow-function components: `export const Foo = () => {}`. No default exports (lazy routes use `lazyNamed`).
- **Component folder** = `Foo/Foo.tsx` + optional `Foo.types.ts`, `Foo.module.css`, `Foo.helpers.ts`, `Foo.styles.ts`, `Foo.test.tsx`.
- **Imports** use path aliases (`@components`, `@hooks`, `@services`, `@pages`, `@tests`, `@assets`, `@App`, `@/…`). Type imports use inline style: `import { type Foo } from '…'` (Biome-enforced). Let `pnpm lint:fix` order imports.
- **Data**: components never call `fetch`. Flow is `apiFetch` → `*.service.ts` → SWR hook in `hooks/` → (optionally) `DashboardDataContext` → component. SWR keys are exported constants (`ENTRIES_KEY`) and gated on `isAuthenticated`.
- **Mutations that change entries must also revalidate reports** (`mutateReports()`), as done in `DashboardDataContext`.
- **Styling**: CSS Modules for layout/visuals, Chakra props for Chakra components. Use `var(--chakra-colors-*)` tokens in CSS; dark mode via `:global(.dark) .cls`. Mobile breakpoint is `max-width: 480px`. Combine classes with `getClassNames`.
- **i18n**: no hardcoded UI text. Use `t('key')` (`useTranslation`, or `i18n.t` in helpers); add the key to `src/locales/en.json` and run `/i18n-ai:i18n-sync en`. Plurals use `_one`/`_other` keys. See `docs/architecture/i18n.md`.
- **Context access** always through a hook that throws outside its provider (`useDashboardData`, `useDashboardUI`, `useAuth`).
- **Tests**: colocated `*.test.tsx`, render via `@tests/testing.tsx` (wraps all providers + MemoryRouter), HTTP mocked by MSW (`src/tests/mocks/handlers.ts`); override per-test with `mockFetchResponse`. `describe('when …')` / `it('should …')`.
- `src/components/ui/*` are Chakra snippet files — edit sparingly and keep their existing style (forwardRef, `'use client'`).

## Gotchas

- **Dev server port is always 5173** (`strictPort` in `vite.config.ts`). Never start it on another port (no `--port`, no 5174). If 5173 is busy, the user's dev server is already running: reuse it for checks/screenshots and do not kill it.
- `API_URL` is a global constant, not `import.meta.env` — use it in services and MSW handlers.
- `DashboardDataProvider` is mounted twice (in `DashboardProviders` from `main.tsx` and again in `App.tsx`). Consumers get the inner one. Don't add a third; see `docs/architecture/state-management.md`.
- React Compiler is on: avoid manual `useMemo`/`useCallback` unless measured; never mutate props/state.
- OTel env vars (`VITE_OTEL_*`) are optional locally; `.env*` files are git-ignored — never commit secrets.
- Bluebox skills live in `.claude/skills/bluebox-*` and `production-query` — use them for production questions.

## Claude tooling in this repo

- Skills (`.claude/skills/`): `new-component`, `new-api-resource`, `new-page`, `testing`, `verify-code` (run before create/refactor and before every PR), plus Bluebox skills. `create-pull-request`, `consolidate-dependabot` and `bootstrap-repo` come from the `repo-standards` plugin; this repo's own rules for them are in `.claude/repo-standards.md`. Commands (`.claude/commands/`): `verify`.
- Git hooks (`.githooks/`, enabled by `pnpm install` through the `prepare` script):
  - `pre-commit`: refuses commits on `main`, runs `check-styleguide.mjs` (blocks on new files, only warns on modified ones), then runs `biome check --write --staged` and re-stages the result.
  - `pre-push`: refuses pushes from `main` and runs lint → build → tests, the same as CI. Skip once with `--no-verify`.
- Claude hooks (`.claude/settings.json`, scripts in `.claude/hooks/`):
  - `PostToolUse` on `Edit|Write`: `format-edited-file.sh` runs `biome check --write` on the edited file and reports what it cannot fix.
  - `PostToolUse` on `Edit|Write` also runs `check-styleguide.mjs`: CSS Module classes must be camelCase and start with the component name (`DashboardTabs.module.css` → `.dashboardTabsList`), `@media` last, no default exports, no inline `style={{}}`, no `any`. Many older modules predate the rule and will warn when edited.
  - `PreToolUse` on `Bash`: `block-main-commit.sh` blocks `git commit` while on `main`.
  - `Stop`: `verify-on-stop.sh` runs `tsc -b` and `vitest related` on the changed `src/` files before Claude can finish, and sends failures back so they get fixed. Skipped when no `src/` file changed.
- Permissions: plain `pnpm test` (watch mode), pushes to `main` and force pushes are denied; use `pnpm test -- --run`.
- Feature validation: `.claude/validation/VALIDATION.md` holds the rules `/ac-suite:spec-validator` follows (user's Chrome via `claude --chrome`, widths, themes, languages, evidence, `beforeFix`).
- Command `/verify`: lint, build, tests and `pnpm audit` in one pass, with a per-step report.
- CI also runs `pnpm audit --prod --audit-level=high`. Fix a vulnerable transitive dependency with an `overrides` entry in `pnpm-workspace.yaml` (comment the advisory).
- Commands (`.claude/commands/`) also include `sync-docs` (check the docs against the code). `REVIEW.md` says what a review should and should not report.
- Agents (`.claude/agents/`): `feature-builder`, `test-writer`, `code-reviewer`, `ui-stylist`.

## Working rules

- **Check it still works after every create or refactor.** Run `/verify` (or at least `pnpm lint`, `pnpm build`, `pnpm test -- --run`) before calling work done, and report failures with their output. Never say it works without having run them.
- **Look at UI changes.** Tests and `tsc` do not see layout: use the `check-visual` skill for any change to markup, CSS or Chakra components, and say plainly if you could not view it.
- **New or refactored components ship with tests** in the same change (see the `testing` skill).
- **Keep PRs small.** One logical change per PR. Before opening one, check `git diff --stat main...HEAD`; if it mixes unrelated concerns or passes about 500 changed lines, propose a split first. Say early when a task is outgrowing that.
- **Docs move with the code.** Changing routes, state, hooks, tooling or conventions means updating `docs/` and `CLAUDE.md` in the same change (`/sync-docs` finds drift).
- **Review before the PR** with the `code-reviewer` agent or `/code-review`, guided by `REVIEW.md`.
- **Dependency and security work** follows the `update-dependencies` skill (overrides live in `pnpm-workspace.yaml`).

## Git

Never commit on `main` — use the `repo-standards:create-pull-request` skill (it reads `.claude/repo-standards.md`). Branches: `<type>/<kebab-desc>`. Commits: Conventional Commits (`feat(entries): …`). PR titles: `[FEAT] - Description` (becomes the squash commit). PR body: `.github/pull_request_template.md`.

### Stacked PRs

A stack is PRs whose base is the previous PR's branch. Merge them one at a time, bottom first:

- **Never use `gh pr merge --delete-branch` (or "delete branch" in the UI) on a PR that has another PR stacked on it.** Deleting the base branch **closes** the child PR instead of retargeting it, and a closed PR cannot change its base until its old base branch is restored (recreate the branch from `origin/<branch>`, then `gh pr reopen` and `gh pr edit --base main`).
- Squash-merge the bottom PR (`gh pr merge <n> --squash`, no `--delete-branch`), only once its CI is green on the branch's latest commit.
- Retarget the next PR: `gh pr edit <next> --base main`.
- The squash rewrites history, so the child still carries the parent's old commits. Fix it with normal merges, never a rebase or force push (force pushes are denied here), and **in this order**:
  1. `git merge origin/<parent-branch>` (the parent's updated tip), then
  2. `git merge origin/main`.

  Merging `main` first gives add/add conflicts in files both PRs created (e.g. `fr.json`).
- Expect conflicts where every PR appends to the same place (`src/locales/*.json`) or where a file was rewritten in an earlier PR (e.g. a translated `docs/features/*.md`). Resolve them by keeping the child's side, then **verify** instead of trusting the merge: every key of `origin/main` is present with the same value in the resolved JSON, all four locales have the same key tree, there are no conflict markers (`grep -n '^<<<<<<<\|^=======\|^>>>>>>>'`), and no spec ID appears twice.
- The `i18n-ai` hook rejects every Bash command while a `src/locales/*.json` file has conflict markers (it also blocks the commands that fix them). Edit those files with the Edit tool, then continue with Bash.
- After the merge, push, wait for CI (`gh pr checks <n>`), and confirm `git diff origin/main --stat` shows only that PR's own files before merging it. Then repeat with the next PR.
- When the stack is done, run lint, build and tests on `origin/main` before reporting it finished.
- Delete the merged branches only after every PR above them has been retargeted to `main`.
- Merges are human-only unless the user asks for them in chat; ask before starting a stack.
