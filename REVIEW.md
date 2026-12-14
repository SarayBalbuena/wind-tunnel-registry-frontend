# REVIEW.md

Guidance for reviewers (human or AI) of the Wind Tunnel Logbook frontend. `CLAUDE.md` and `docs/` hold the conventions; this file says **what is worth a comment** and what is not. Read `CLAUDE.md` first.

## What failure looks like here

The app tells a person how much flight time they have and whether it is paid. The costly bugs are:

1. **A wrong number shown as fact**: minutes, hours, sessions, amounts paid or owed, "All paid" when something is unpaid, or a price shown for something whose price is unknown.
2. **Stale data after a change**: an entry or purchase mutation that does not refresh the lists, the reports and the payment status that depend on it.
3. **Lost or leaked user data**: a failed save that looks saved, a delete without confirmation, PII in OpenTelemetry attributes or logs.
4. **A broken auth flow**: a protected route or request that works without a session.

Prioritise these over everything else.

## Report (Important)

- **Money and time math**: hours ↔ minutes conversion, rounding, prorated amounts, "unknown price" (`null`) treated as 0, without a test with concrete expected values.
- **Mutations that skip revalidation**: anything that changes entries must also revalidate reports and payment status (`mutateReports`); anything that changes purchases must revalidate entries too.
- **A `fetch` outside `apiFetch` / `*.service.ts`**, an SWR key that is not an exported constant or not gated on `isAuthenticated`.
- **Context accessed without its hook** (`useDashboardData`, `useDashboardUI`, `useAuth`), or a third `DashboardDataProvider`.
- **Payload shape that does not match the backend**: PATCH for updates, `null` to clear a price, either `totalPrice` or `unitPrice` (never both), `paidQuantity` only for group purchases.
- **Errors swallowed silently**: a `catch` with no user feedback, or a loading/error/empty state missing on a new view.
- **Secrets or `.env` values** committed, or PII in telemetry.
- **Tests**: new behaviour with no test; a test weakened to go green (assertion removed, `skip`, loosened matcher) instead of fixing the cause; `vi.mock` of a service instead of MSW.

## Report as Nit (max 3 per review)

- Convention slips that are new in the diff: default exports, inline `style`, missing inline `type` imports, hard-coded colors instead of `var(--chakra-colors-*)`, dark mode without `:global(.dark)`, no `max-width: 480px` handling for new layouts.
- Missing accessible names on icon buttons, inputs without labels, errors not linked to their field.
- Manual `useMemo` / `useCallback` without a measured reason (React Compiler is on).

Do not repeat what Biome or `tsc` already enforce (import order, formatting, unused imports).

## Do not report

- Anything in `dist/`, `coverage/`, `pnpm-lock.yaml`.
- Generic "best practice" suggestions that contradict `CLAUDE.md` or `docs/`.
- Style preferences, naming taste, or comment wording.
- Pre-existing problems in lines the diff did not touch: label them **Pre-existing** at most, never block on them.

## Evidence and format

- Every finding cites `file:line` and says the concrete input or state that goes wrong. No evidence, no finding.
- Start the summary with a count: `2 Important, 1 Nit, 0 Pre-existing`.
- If the diff is visual, expect the PR to say how it was checked (light, dark, mobile). Do not claim a visual check that was not done.
