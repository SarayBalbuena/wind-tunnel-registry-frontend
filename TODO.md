# TODO

Work that is agreed but not done. Each item says enough to start without the conversation it came from.
Backend repo: `wind-tunnel-registry-backend` (NestJS + Mongoose). Frontend: this repo.

## 1. Mark a flight as "paid separately" (outside a pack)

### Why

Payment coverage is derived only from **purchases**, never from a single flight. `computeCoverage`
(`wind-tunnel-registry-backend/src/payments/coverage.ts`) hands each type's purchases (oldest first) to its
flights (oldest first); a purchase cannot be tied to a specific flight.

Real case: a Group flight paid on its own (a "huckjam", 72 with food included, roughly 10 minutes flown) is not part of
the South Direction pack (4 sessions, 3 paid, 60 each). Registered as a purchase of 1 session it consumes a pool
and the "Paid" label can land on another flight: totals are right, per-flight labels are not.

Also: the price of the latest purchase that has a known price is used to estimate what is owed on uncovered Group
sessions, so a one-off purchase at 72 would value every pending session at 72.

### Proposal

A per-flight flag, for example `paidSeparately: boolean` (default `false`), with an optional amount.

- **Backend**
  - `src/entries/schemas/entry.schema.ts`: new field. Create/update/response DTOs and the mapper
    (`create-entry.dto.ts`, `update-entry.dto.ts`, `entry-response.dto.ts`, `mappers/entry.mapper.ts`).
  - `src/payments/payments.service.ts` builds the inputs for `computeCoverage`; `coverage.ts` must:
    - give such an entry status `PAID` **without consuming any purchase pool**,
    - leave it out of "uncovered" and out of the owed estimate,
    - decide whether its amount counts in `amountPaid` (see open questions).
  - A flight already covered by the pool allocation that becomes `paidSeparately` frees its units for the next one.
  - Tests: `coverage.spec.ts` (flag on a Group flight, on an individual one with minutes, pool order unchanged for the
    rest), entries service/controller specs, DTO validation. Mind the CSV import (`importEntries`): the flag is optional.
- **Frontend**
  - `src/services/entriesService/entries.service.types.ts`: field on `Entry`, create and update payloads.
  - Switch in the flight form (`src/components/Entries/EntryFormDialog`) with the optional amount; react-hook-form field.
  - `EntriesCard` (`PAYMENT_LABELS`): label for this case, for example "Paid separately", styled like the other pills
    (CSS module, dark mode, 480px). Check it visually with the `check-visual` skill.
  - Tests in the same change, MSW mock with the flag, `docs/architecture/` (data flow) updated.
- Two PRs, backend first.

### Open questions (ask the user)

- Does the amount of a separately paid flight count in the "paid" total of the Payments overview? (Suggested: yes, if
  the user entered one.)
- Only Group, or also 1-on-1 flights?
- Should "Unpaid only" and the Payments overview filters treat it as paid? (Suggested: yes.)
- Do old imports (CSV) need a way to set it, or is the form enough?

## 2. Small UI follow-ups seen while checking mobile (360 px)

- The "Payments" tab is cut off in the tab bar.
- The search field shows "Search no": the placeholder is truncated, and the `/` hint is hidden.
- "Flights to confirm": the scan progress line ("Scanning the schedule… 12 of 38") sits **below all the rows**; with many
  pending flights it is out of sight after pressing "Scan full history". Move it under the notice line.
- The Flight log toolbar wraps into three rows on a phone (date, search, sort).

## 3. Schedule sync, not done on purpose

- No shared cache between users: two users reading the same Thursday ask the tunnel for it twice. Fine for a few users;
  revisit if more join.
- The history scan state lives in the server's memory: a restart ends a running scan and forgets its last result (what
  was imported is kept, a new scan skips it).
- Aliases are rejected only when they equal another **account's** name; a client without an account that shares an
  alias or name cannot be detected from the schedule.
