# Data flow

```
apiFetch  →  <domain>.service.ts  →  use<Thing> (SWR)  →  DashboardDataContext  →  component
 (HTTP)        (typed calls, mapping)   (cache, loading)     (aggregation, side effects)
```

## 1. `apiFetch` — `src/services/utils/apiFetch.ts`

- Prefixes `API_URL`, sends `credentials: 'include'` (cookie session) and JSON headers.
- Throws `Error('API error: <statusText>')` on non-2xx; returns `response.json()` otherwise.
- **Never call `fetch` directly elsewhere.** If you need new behaviour (e.g. 204 handling, typed errors), extend `apiFetch`.

> Known limitation: `DELETE` endpoints returning 204 with no body will make `response.json()` throw. Handle in `apiFetch` if the backend does that.

## 2. Services — `src/services/<domain>Service/`

```
entriesService/
  entries.service.ts        getEntries, createEntry, updateEntry, deleteEntry
  entries.service.types.ts  Entry, EntryType, CreateEntryPayload, UpdateEntryPayload, EntriesResponse
reportsService/
  reports.service.ts        getFlightDetails (fetch + map to cards)
  reports.service.types.ts
  utils/reports.utils.ts    getTimeParts, getMappedReportsData (pure, testable)
authService/
  auth.service.ts           checkSession, logout, login redirect
```

- Every function is `async` with an explicit return type.
- Response → view-model mapping happens in the service (see `getFlightDetails`), so hooks and components get ready-to-render data.
- Pure transformation helpers go in `utils/` next to the service.

## 3. SWR hooks — `src/hooks/use<Thing>/use<Thing>.ts`

**Queries**

Filters (`type`, `date`) live in the URL (`useEntriesFilters`, e.g. `?type=SHARED&date=2026-03-09`), are sent to the backend as query params and are part of the SWR key (`[ENTRIES_KEY, type, date]`):

```ts
export const ENTRIES_KEY = 'entries';
export const isEntriesKey = (key: unknown) =>
  Array.isArray(key) && key[0] === ENTRIES_KEY;

export const useEntries = (query: EntriesQuery = {}) => {
  const { isAuthenticated } = useAuth();
  const { data, isLoading, error, mutate } = useSWR(
    isAuthenticated ? ([ENTRIES_KEY, query.type ?? '', query.date ?? ''] as const) : null, // gate on auth
    ([, type, date]) => getEntries({ type: type || undefined, date: date || undefined }),
    { revalidateOnFocus: false, keepPreviousData: true },
  );
  return { entries: data, isLoading, error, mutateEntries: mutate };
};
```

The same applies to `useFlightDetails(date)` (`[FLIGHT_DETAILS_KEY, date]`).

**Mutations** use `useSWRMutation` for the loading/error state. Because the query keys include the filters, `DashboardDataContext` revalidates every cached combination after each mutation with `useSWRConfig().mutate(isEntriesKey)` and `mutate(isFlightDetailsKey)`:

```ts
const { trigger, isMutating, error } = useSWRMutation(
  isAuthenticated ? ENTRIES_KEY : null,
  async (_key, { arg }: { arg: CreateEntryPayload }) => createEntryService(arg),
);
return { createEntry: trigger, isCreatingEntry: isMutating, createEntryError: error };
```

Backend filters available today: `GET /entries?type=INDIVIDUAL|SHARED&date=YYYY-MM-DD` and `GET /reports/total-by-type?date=YYYY-MM-DD` (exact values, no ranges). Search, sorting and month grouping are done on the client in `components/Entries/Entries.helpers.ts`.

`DashboardDataContext` also exposes `allEntries`: every entry, ignoring the filters (same cache key as the list when no filter is active). The monthly chart and the "this month" trend on the report cards are computed from it on the client (`components/MonthlyChart/MonthlyChart.helpers.ts`), because the backend has no monthly aggregation endpoint.

Conventions:
- Export the cache key as a constant (`ENTRIES_KEY`, `FLIGHT_DETAILS_KEY`); never hardcode it twice.
- Rename SWR return values to domain names (`entries`, `isCreatingEntry`, `mutateReports`).
- Session key: `'user-session'` (in `useCheckSession`).

## 4. Cross-resource invalidation

Reports are derived from entries server-side. Any entry mutation must revalidate reports. That lives in `DashboardDataContext`:

```ts
const createEntry = async (payload) => {
  await createEntryMutation(payload);
  await mutateReports();
};
```

When adding a new mutation that affects other resources, wire the invalidation here (or in the hook), not in the component.

### Schedule sync (outside the context)

`PendingSessions` (dashboard summary) reads `usePendingSlots` (`GET /sync/pending`) and acts through `useSyncActions` (confirm, dismiss, "Sync now"), calling the hooks directly instead of `DashboardDataContext`. The backend syncs the tunnel schedule daily and only creates individual flights on its own; shared sessions (Thursday from 20:30) arrive as pending slots the user confirms. Because confirming or syncing can create entries, `useSyncActions` revalidates entries, reports, payment status and purchases itself. Any signed-in user can sync, but only for their own name. `useSyncSettings` (`GET/PUT /sync/settings`) returns the first name and surname (locked when they come from the account; only a missing part is editable), the `aliases` (up to 3 nicknames), `trustFirstName`, the `allowedNames` (each `FULL`/`FIRST`, with its `origin` `ACCOUNT`/`PROFILE`/`ALIAS` and `verified`) and the chosen `names`. `SyncSettingsDialog` also lets the user pick the weekdays they fly (Monday first, at least one; the server default applies until they save), sent as `weekdays`, and shows the names as checkboxes (no free text); names built from a typed surname or an alias are unverified. Only unambiguous full-name matches are imported; the rest arrive as pending slots with a `reason` (`SHARED`, `FIRST_NAME`, `DUPLICATE_NAME`, `OTHER_USER`, `UNVERIFIED`) that the card explains. The card and the "Schedule sync" user-menu entry show when `available` is true. **History, one period at a time.** "Scan history" on the card reads the schedule in periods of about six months, not all at once. `useSyncHistory` first loads `GET /sync/windoor/history/estimate` (from, to, days, estimated minutes, `complete`); the button opens a confirmation that says what it will read, and "Start scan" calls `POST /sync/windoor/history` (the server continues where the last scan stopped, in ranges of 31 days). Without an estimate (older server) the button starts at once. `useSyncHistory` polls `GET /sync/windoor/history` every 10 s while it runs, shows "Scanning the schedule… N of M", and when it finishes it revalidates the pending list, entries, reports and the next estimate (`useRevalidateEntries` is also used by `useSyncActions`). When the estimate says `complete` the button is replaced by "Your schedule history is fully scanned." Days where the logbook already has an entry of that flight type are left alone and reported as "already in your logbook". The button turns into "Stop scan" while it runs (`DELETE /sync/windoor/history`), and the status line says when the scan was stopped or the tunnel stopped answering; progress only counts ranges read completely, so run it again to continue. Between two scans the server asks for a pause of 15 minutes: the estimate then carries `nextScanAt`, and the card disables the button and says when the next one can start (the estimate is read again when the tab regains focus and after a scan starts or ends). If the shared hourly limit of requests to the tunnel is reached the scan ends with `stopped: 'LIMIT'` and the status line asks to run it again later. The server reads one day at a time with a pause. The scan is safe to repeat. **Blocked tunnel.** When the tunnel refuses requests (403/429) the server stops and stores the block; `GET /sync/settings` then returns `blockedUntil`, and the card disables "Sync now" and "Scan full history" and says until what time syncing is paused. After a failed sync or an `UNREACHABLE` scan the card reads the settings again to pick it up.

The card also says how the sync works (`describeSchedule`): which weekdays the server reads and whether it also runs by itself, both taken from `GET /sync/settings` (`weekdays`, `autoSync`) so the text follows the server configuration.

The component renders nothing when the endpoint is unavailable.

## 5. Components

Components read from `useDashboardData()` (dashboard data) or call a hook directly for isolated features. They handle three states explicitly, in this order:

1. loading → skeleton component (`EntriesSkeleton`, `ReportsLoading`)
2. error → error component/message
3. empty → empty state
4. data
