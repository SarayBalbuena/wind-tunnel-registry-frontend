# Feature: history-scan-range

**Status**: In progress | **Last updated**: 2026-12-17
**Scope**: route/screen: dashboard, "Pending sessions" panel → "My name" dialog → "History" section → "Scan a period" dialog | markets/variants: languages en, es, ca, fr; light and dark theme | devices: desktop and mobile
**Source**: user request

## User Story
- **As a** user with a second account under the same name
- **I want** to scan a period of the tunnel schedule I choose
- **So that** I can bring in my 2023 flights without waiting for the history scan to go back years, scan by scan

## Acceptance Criteria
- [ ] **AC-01: Button to scan a period** `layer: ac`
  - **Given** a user who has chosen their names and has no scan running
  - **When** they open the "My name" dialog from the pending sessions panel
  - **Then** its "History" section shows a "Scan a period" button ("Escanear un periodo" in es) next to "Scan history". The panel itself only shows "My name" and "Sync now", at every screen width. `derived`: "añade el botón para escanear un periodo concreto"
  <!-- last: 👀 seen on the PR #129 preview at 320/390/768/1440 × light/dark (es, en at 1440), 2026-12-17: the panel only has "Mi nombre" and "Sincronizar ahora", the "Historial" section has both buttons; "also when the history is fully scanned" not observable with real data -->
  _Revision 2026-12-17 (spec-validator round 1, F-04): the "fully scanned" case moved to AC-09._

- [x] **AC-02: Default range** `layer: regression`
  - **Given** the dialog is opened
  - **When** it renders
  - **Then** "From" is `2023-09-23` and "To" is `2024-03-26` (186 days, or today if that is sooner), and the text reads "It will read 186 days of the calendar." `derived`: "se que mi nombre completo para mi segunda cuenta … salía en las de 2023"
  <!-- verified: src/components/PendingSessions/PendingSessions.test.tsx:595 · 2026-12-17 · vitest (jsdom, en) · dates + "It will read 186 days of the calendar."; the "today if sooner" branch is not tested (unreachable since 2024-03-26) -->

- [x] **AC-03: Sends the chosen days** `layer: regression` `critical`
  - **Given** From `2023-10-01` and To `2023-12-31`
  - **When** the user presses "Start scan"
  - **Then** the dialog shows "It will read 92 days of the calendar." and the app sends `POST /sync/windoor/history` with the body `{"from":"2023-10-01","to":"2023-12-31"}`; the scan progress shows like any other scan. `derived`
  <!-- verified: src/components/PendingSessions/PendingSessions.test.tsx:567 · 2026-12-17 · vitest (jsdom, en) · 92 days text, POST body {"from":"2023-10-01","to":"2023-12-31"}, then "Scanning the schedule… 1 of 3" + "Stop scan" enabled (same progress text as Scan history, :236); beforeFix: not-run (merge-base 68dfb46 already contains ScanRangeDialog) -->

- [x] **AC-04: Invalid ranges** `layer: regression`
  - **Given** the dates in the dialog
  - **When** a date is empty, From is before `2023-09-23`, To is after today, From is after To, or the range is longer than 186 days
  - **Then** the dialog shows, in that order of priority, "Choose both dates.", "The schedule starts on Sat, 23 Sept 2023.", "The last day cannot be after today.", "The first day must be before the last one." or "Choose at most 186 days.", "Start scan" is disabled and nothing is sent. `derived`
  <!-- verified: src/components/PendingSessions/PendingSessions.test.tsx:851, :861, :607, :633 · 2026-12-17 · vitest (jsdom, en) · each message, priority pinned by overlapping cases, disabled + 0 requests for reversed and too-long ranges (other kinds by the shared `disabled={Boolean(error)}`) -->

- [ ] **AC-05: Progress unchanged** `layer: ac`
  - **Given** a scan of a chosen period finished
  - **When** the user opens "Scan history" again
  - **Then** the estimate shows the same next period as before the chosen scan (the backend does not move `windoorHistoryScannedFrom` or `windoorHistoryScannedUntil` for an explicit range). `derived`
  <!-- last: 👀 needs a real scan of a period; not started at the user's request -->

## Edge Cases and Validations
- [x] **AC-06: Pause and blocks** `layer: regression`
  - **Given** the 15-minute pause between scans, or a block from the tunnel
  - **When** the "History" section renders
  - **Then** "Scan a period" is disabled, like "Scan history", and the pause message is shown in the section. `derived`
  <!-- verified: src/components/PendingSessions/PendingSessions.test.tsx:655, :480, PendingSessionsHistory.test.tsx:32 · 2026-12-17 · vitest (jsdom, en) · pause: both disabled + pause message; block: both disabled (block message shows in the panel, :78) -->

- [ ] **AC-07: Errors from the server** `layer: manual`
  - **Given** the server refuses the scan (429 pause or hourly limit, 409 already running)
  - **When** the user starts it
  - **Then** the server message is shown in the "History" section (and under the panel when the dialog is closed), as for "Scan history". `derived`

- [ ] **AC-08: Second account flights** `layer: manual` `needs-clarification`
  - **Given** the second account with "This is another account of mine" on and the range 2023-09-23 → 2024-03-26
  - **When** the scan ends
  - **Then** the flights under the full name appear as entries, or under pending sessions when they are not sure. Missing: the dates of the flights expected, to compare.

- [x] **AC-09: Period scan after the history is complete** `layer: regression`
  - **Given** a user whose history is fully scanned and no scan is running
  - **When** the "History" section of the "My name" dialog renders
  - **Then** "Scan history" is not shown, "Scan a period" is shown and enabled, and the text "Your schedule history is fully scanned." is shown. Covered by `PendingSessionsHistory.test.tsx` ("should only offer the period once the history is complete"). `derived`: split from AC-01 (F-04)
  <!-- verified: src/components/PendingSessions/PendingSessionsHistory.test.tsx:43 · 2026-12-17 · vitest (jsdom, en) · "Scan history" absent, "Scan a period" enabled, history-complete text "Your schedule history is fully scanned." -->

## Manual checks
- [ ] The panel header fits a 360 px screen and every panel action shows a hover state in light and dark mode.
- [ ] While a scan runs and the dialog is closed, the panel shows the progress and "Stop scan".
- [ ] The two date fields fit on a mobile screen and are readable in dark mode.
