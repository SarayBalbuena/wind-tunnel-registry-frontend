# Fixes: history-scan-range

## Round 1 · 2026-12-17

Validated on the PR #129 preview (no scan started, at the user's request) and with the test suite (39 files, 295 tests passed).

| ID | AC | Verdict | Decision | Status |
|---|---|---|---|---|
| F-01 | AC-02 | 👀 the "186 days" text is not checked by any test | Add an expect on `scan-range-summary` to `PendingSessions.test.tsx:595` | fixed (pending re-validation) |
| F-02 | AC-04 | 👀 no test for the priority order; "disabled and nothing sent" only tested for the too-long range | Add `rangeError` cases that break two rules at once, and a component test with a reversed range (disabled, 0 requests) | fixed (pending re-validation) |
| F-03 | AC-05 | 👀 needs a real scan of a period | The user scans a short period, notes the "Scan history" estimate before and after; a fresh session re-checks | waiting |
| F-04 | AC-01 | 👀 "also when fully scanned" not observable with real data | Through spec-builder, move that case to its own `layer: regression` AC covered by `PendingSessionsHistory.test.tsx:43` | fixed (pending re-validation): AC-01 revised, AC-09 added |

## Round 2 · 2026-12-17

Re-validated by a new, independent session (tests only, 39 files, 299 tests passed).

| ID | AC | Result of the re-check | Status |
|---|---|---|---|
| F-01 | AC-02 | ✅ `PendingSessions.test.tsx:595` checks the dates and the "186 days" text | closed |
| F-02 | AC-04 | ✅ `:851`, `:861` (priority), `:607` and `:633` (disabled, 0 requests) | closed |
| F-03 | AC-05 | not re-checked: waiting for the user's real scan of a period | waiting |
| F-04 | AC-01 / AC-09 | AC-01 revised; AC-09 👀: `PendingSessionsHistory.test.tsx:43` does not check the text "Your schedule history is fully scanned." | open → F-06 |
| F-05 | AC-03 | 👀 new: no test shows the scan progress after a period scan (the mock at `:568` answers idle); AC-03 set back to `[ ]` | open |
| F-06 | AC-09 | 👀 new: the test checks that `history-complete` exists but not its text | open |
| F-07 | AC-06 | 👀 new, outside the test gap: during a tunnel block the message shows in the panel (`sync-blocked`), not in the "History" section; the AC only names the pause message | open |

## Round 3 · 2026-12-17

Decisions on round 2 findings, applied in this session (lint, build and 299 tests passed).

| ID | AC | Decision | Status |
|---|---|---|---|
| F-03 | AC-05 | The user scans a short period on the real app | waiting |
| F-05 | AC-03 | The test "should send the chosen days and start the scan" now answers `running: true, chunks: 3, done: 1` and checks "Scanning the schedule… 1 of 3" and "Stop scan" | fixed (pending re-validation) |
| F-06 | AC-09 | `PendingSessionsHistory.test.tsx` "should only offer the period once the history is complete" now checks the text "Your schedule history is fully scanned." | fixed (pending re-validation) |
| F-07 | AC-06 | No change: the block message stays in the panel, both buttons are disabled | accepted |

## Round 4 · 2026-12-17

Re-validated by a new, independent session (tests only, 39 files, 299 tests passed).

| ID | AC | Result of the re-check | Status |
|---|---|---|---|
| F-05 | AC-03 | ✅ `PendingSessions.test.tsx:567` covers the 92 days, the POST body and the progress with "Stop scan"; beforeFix: not-run | closed |
| F-06 | AC-09 | ✅ `PendingSessionsHistory.test.tsx:43` covers the buttons and the "fully scanned" text | closed |
| F-03 | AC-05 | waiting for the user's real scan of a period | waiting |
