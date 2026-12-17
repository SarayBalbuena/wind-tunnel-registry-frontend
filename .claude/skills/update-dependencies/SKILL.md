---
name: update-dependencies
description: Use when fixing a security advisory (Dependabot alert, a failing Dependabot security run, `pnpm audit` finding), adding a pnpm override, or bumping a dependency group by hand. Covers triage, where overrides take effect in pnpm, and the traps of this repo (coupled OpenTelemetry and vitest packages, Biome schema bumps). For combining all open Dependabot PRs into one, use repo-standards:consolidate-dependabot instead.
---

# Update dependencies and fix advisories

## 1. Triage: what is actually affected?

Write the findings as a table (severity | package | installed | advisory | fixed in): it goes into the PR body.

```sh
gh api repos/SarayBalbuena/wind-tunnel-registry-frontend/dependabot/alerts \
  --jq '.[] | select(.state=="open") | "\(.security_advisory.severity) | \(.dependency.package.name) | \(.security_advisory.summary) | \(.security_vulnerability.first_patched_version.identifier? // "no patch")"'
pnpm audit --prod        # shipped dependencies only (CI fails on high or critical)
pnpm why <package>       # who pulls a transitive dependency in
```

Then classify each finding:

| Situation | Fix |
|---|---|
| Direct dependency | Bump its range in `package.json`, `pnpm install`. |
| Transitive, and a newer parent pulls the fixed version | Bump the parent. Preferred. |
| Transitive, parent already latest but its range allows the fix | `pnpm update <package> --depth Infinity`. |
| Transitive, no parent release allows the fix | Override (step 3). Last resort. |

Say how exposed we were: shipped (`dependencies`) or dev-only, and whether the vulnerable API is used. Do not skip a fix because exposure is low.

A Dependabot security run that ends in `security_update_not_possible` is the signal for the last row: Dependabot cannot bump a transitive dependency by itself.

## 2. Traps in this repo

- **OpenTelemetry packages are version-coupled** (SDK 1.x/2.x/3.x plus 0.x experimental packages whose minors are breaking). Bump them together, and expect `src/instrumentation.ts` to need a migration on a major.
- **`vitest`, `@vitest/ui` and the coverage package must share the same major.** Bump them together.
- **A Biome bump can change defaults.** Run `pnpm exec biome migrate --write` for the `$schema`, and do not adopt new rules inside a bump: that is a team decision.
- **Chakra UI v3 and `@emotion/react`** move together; check the UI after a bump (`check-visual`).

## 3. Overrides go in `pnpm-workspace.yaml`

pnpm ignores an npm-style `"overrides"` field in `package.json`. Put them here:

```yaml
overrides:
  # GHSA-xxxx: reason. Remove once <parent> stops depending on <package> 1.x.
  "yaml@1": "^1.10.3"
```

Use a caret at or above the fixed version, and comment the advisory so whoever finds it later knows when it is safe to remove. After `pnpm install`, **check it took effect**: `pnpm-lock.yaml` gains a top-level `overrides:` section and `pnpm why <package>` shows the patched version everywhere.

## 4. Verify and report

Run `/verify` (lint, build, tests, audit). In the PR, include the findings table, the exposure assessment, and which files changed.
