import { fireEvent, within } from '@testing-library/react';
import { server } from '@tests/mocks/server.ts';
import {
  PENDING_SLOTS_MOCK,
  SYNC_HISTORY_ESTIMATE_MOCK,
  SYNC_HISTORY_IDLE_MOCK,
  SYNC_SETTINGS_MOCK,
} from '@tests/mocks/sync/syncMock.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import {
  activeBlock,
  describeBlock,
  describeEstimate,
  describeHistory,
  describeScanPause,
  describeSchedule,
  describeSlot,
  describeSync,
  formatSlotDate,
  rangeError,
} from './PendingSessions.helpers.ts';
import { PendingSessions } from './PendingSessions.tsx';

/** The history scans live in the "My name" dialog. */
const openSettings = async () => {
  fireEvent.click(await screen.findByRole('button', { name: 'My name' }));
  await screen.findByTestId('sync-history');
};

const useSettings = (over: Partial<typeof SYNC_SETTINGS_MOCK>) =>
  server.use(
    http.get(`${API_URL}/sync/settings`, () =>
      HttpResponse.json({ ...SYNC_SETTINGS_MOCK, ...over }),
    ),
  );

describe('PendingSessions', () => {
  describe('when there are flights to confirm', () => {
    it('should list each one with its date, type, minutes and why it asks', async () => {
      render(<PendingSessions />);

      const panel = await screen.findByTestId('pending-sessions');
      const queries = within(panel);

      expect(queries.getByText('Thu, 29 Oct 2026, 20:30')).toBeInTheDocument();
      expect(
        queries.getByText('Group · 5 min · Shared session'),
      ).toBeInTheDocument();
      expect(
        queries.getByText('1-on-1 · 30 min · Found with your first name only'),
      ).toBeInTheDocument();
    });
  });

  describe('when telling how the sync works', () => {
    it('should say the sync is manual and reads Thursdays', async () => {
      render(<PendingSessions />);

      expect(await screen.findByTestId('sync-schedule')).toHaveTextContent(
        'Only Thursdays are read. Nothing syncs by itself: press Sync now after you fly.',
      );
    });

    it('should say so when it also runs every morning', async () => {
      useSettings({ autoSync: true, weekdays: [1, 4] });
      render(<PendingSessions />);

      expect(await screen.findByTestId('sync-schedule')).toHaveTextContent(
        'Only Mondays and Thursdays are read. It also syncs by itself every morning.',
      );
    });
  });

  describe('when the tunnel is blocking requests', () => {
    const inOneHour = () => new Date(Date.now() + 60 * 60 * 1000).toISOString();

    it('should say until when and pause the sync buttons', async () => {
      useSettings({ blockedUntil: inOneHour() });
      render(<PendingSessions />);

      expect(await screen.findByTestId('sync-blocked')).toHaveTextContent(
        /Syncing is paused until \d{2}:\d{2}\./,
      );
      expect(screen.getByRole('button', { name: 'Sync now' })).toBeDisabled();
      await openSettings();
      expect(
        screen.getByRole('button', { name: 'Scan history' }),
      ).toBeDisabled();
    });

    it('should say nothing once the block is over', async () => {
      useSettings({
        blockedUntil: new Date(Date.now() - 60 * 1000).toISOString(),
      });
      render(<PendingSessions />);

      await screen.findByTestId('pending-sessions');
      expect(screen.queryByTestId('sync-blocked')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sync now' })).toBeEnabled();
    });
  });

  describe('activeBlock and describeBlock', () => {
    it('should only report a block that has not ended', () => {
      const now = Date.parse('2026-12-15T12:00:00Z');
      expect(activeBlock(undefined, now)).toBeUndefined();
      expect(activeBlock('2026-12-15T11:00:00Z', now)).toBeUndefined();
      expect(activeBlock('2026-12-15T13:00:00Z', now)).toEqual(
        new Date('2026-12-15T13:00:00Z'),
      );
    });

    it('should name the time the sync resumes', () => {
      expect(describeBlock(new Date('2026-12-15T13:00:00Z'))).toMatch(
        /paused until \d{2}:\d{2}\.$/,
      );
    });
  });

  describe('when confirming a flight', () => {
    it('should call the confirm endpoint and reload the list', async () => {
      let confirmed: string | undefined;
      let remaining = [...PENDING_SLOTS_MOCK];
      server.use(
        http.get(`${API_URL}/sync/pending`, () => HttpResponse.json(remaining)),
        http.post(`${API_URL}/sync/pending/:id/confirm`, ({ params }) => {
          confirmed = params.id as string;
          remaining = remaining.filter((slot) => slot.id !== params.id);
          return HttpResponse.json({ ok: true });
        }),
      );
      render(<PendingSessions />);

      fireEvent.click(
        await screen.findByRole('button', { name: /I flew Thu, 29 Oct/ }),
      );

      await waitFor(() => expect(confirmed).toBe('slot-1'));
      await waitFor(() =>
        expect(
          screen.queryByText('Group · 5 min · Shared session'),
        ).not.toBeInTheDocument(),
      );
    });
  });

  describe('when dismissing a flight', () => {
    it('should call the dismiss endpoint', async () => {
      let dismissed: string | undefined;
      server.use(
        http.post(`${API_URL}/sync/pending/:id/dismiss`, ({ params }) => {
          dismissed = params.id as string;
          return HttpResponse.json({ ok: true });
        }),
      );
      render(<PendingSessions />);

      fireEvent.click(
        await screen.findByRole('button', { name: /Dismiss Thu, 22 Oct/ }),
      );

      await waitFor(() => expect(dismissed).toBe('slot-2'));
    });
  });

  describe('when syncing now', () => {
    it('should summarise what the sync did', async () => {
      render(<PendingSessions />);

      fireEvent.click(await screen.findByRole('button', { name: 'Sync now' }));

      expect(await screen.findByRole('status')).toHaveTextContent(
        '2 flights added · 1 to confirm',
      );
    });

    it('should show an error when the sync fails', async () => {
      server.use(
        http.post(`${API_URL}/sync/windoor`, () =>
          HttpResponse.json({ message: 'not configured' }, { status: 400 }),
        ),
      );
      render(<PendingSessions />);

      fireEvent.click(await screen.findByRole('button', { name: 'Sync now' }));

      expect(await screen.findByRole('alert')).toBeInTheDocument();
    });
  });

  describe('when nothing is waiting', () => {
    it('should say so and keep the sync button', async () => {
      server.use(
        http.get(`${API_URL}/sync/pending`, () => HttpResponse.json([])),
      );
      render(<PendingSessions />);

      expect(
        await screen.findByText('No flights waiting for you.'),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sync now' })).toBeVisible();
    });
  });

  describe('when scanning the history', () => {
    it('should start the scan and show its progress', async () => {
      let started = 0;
      let polls = 0;
      server.use(
        http.post(`${API_URL}/sync/windoor/history`, () => {
          started += 1;
          return HttpResponse.json(
            { ...SYNC_HISTORY_IDLE_MOCK, running: true, chunks: 38, done: 1 },
            { status: 202 },
          );
        }),
        http.get(`${API_URL}/sync/windoor/history`, () => {
          polls += 1;
          return HttpResponse.json(SYNC_HISTORY_IDLE_MOCK);
        }),
      );
      render(<PendingSessions />);
      await openSettings();

      fireEvent.click(
        await screen.findByRole('button', { name: 'Scan history' }),
      );
      fireEvent.click(
        await screen.findByRole('button', { name: 'Start scan' }),
      );

      // The dialog is open, so the progress shows there and not in the panel
      expect(
        await screen.findByText('Scanning the schedule… 1 of 38'),
      ).toBeInTheDocument();
      expect(started).toBe(1);
      expect(polls).toBeGreaterThan(0);
      expect(
        screen.getAllByRole('button', { name: 'Stop scan' })[0],
      ).toBeEnabled();
    });

    it('should stop a running scan', async () => {
      let stopped = 0;
      server.use(
        http.get(`${API_URL}/sync/windoor/history`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_IDLE_MOCK,
            running: true,
            chunks: 38,
            done: 4,
          }),
        ),
        http.delete(`${API_URL}/sync/windoor/history`, () => {
          stopped += 1;
          return HttpResponse.json({
            ...SYNC_HISTORY_IDLE_MOCK,
            chunks: 38,
            done: 4,
            stopped: 'CANCELLED',
          });
        }),
      );
      render(<PendingSessions />);

      fireEvent.click(await screen.findByRole('button', { name: 'Stop scan' }));
      await openSettings();

      expect(
        await screen.findByText('Scan stopped at 4 of 38: nothing new found'),
      ).toBeInTheDocument();
      expect(stopped).toBe(1);
      expect(
        screen.getByRole('button', { name: 'Scan history' }),
      ).toBeInTheDocument();
    });

    it('should show a scan that is already running when the page opens', async () => {
      server.use(
        http.get(`${API_URL}/sync/windoor/history`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_IDLE_MOCK,
            running: true,
            chunks: 38,
            done: 12,
          }),
        ),
      );
      render(<PendingSessions />);

      expect(
        await screen.findByText('Scanning the schedule… 12 of 38'),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Stop scan' })).toBeVisible();
    });

    it('should keep the result of a scan in the panel when the dialog is closed', async () => {
      server.use(
        http.get(`${API_URL}/sync/windoor/history`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_IDLE_MOCK,
            chunks: 38,
            done: 38,
            imported: 2,
            failedDays: 3,
          }),
        ),
      );
      render(<PendingSessions />);

      const panel = within(await screen.findByTestId('pending-sessions'));
      expect(await panel.findByRole('status')).toHaveTextContent(
        /Scan finished: 2 flights added/,
      );
      expect(
        panel.queryByRole('button', { name: 'Stop scan' }),
      ).not.toBeInTheDocument();
    });

    it('should show the progress and Stop in the panel while the dialog is closed', async () => {
      server.use(
        http.get(`${API_URL}/sync/windoor/history`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_IDLE_MOCK,
            running: true,
            chunks: 38,
            done: 5,
          }),
        ),
      );
      render(<PendingSessions />);

      const panel = within(await screen.findByTestId('pending-sessions'));
      expect(
        await panel.findByText('Scanning the schedule… 5 of 38'),
      ).toBeInTheDocument();
      expect(panel.getByRole('button', { name: 'Stop scan' })).toBeEnabled();
    });

    it('should not repeat the progress in the panel while the dialog is open', async () => {
      server.use(
        http.get(`${API_URL}/sync/windoor/history`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_IDLE_MOCK,
            running: true,
            chunks: 38,
            done: 5,
          }),
        ),
      );
      render(<PendingSessions />);

      await screen.findByText('Scanning the schedule… 5 of 38');
      fireEvent.click(screen.getByRole('button', { name: 'My name' }));
      await screen.findByTestId('sync-history');

      expect(
        screen.getAllByText('Scanning the schedule… 5 of 38'),
      ).toHaveLength(1);
    });

    it('should show what the last scan did', async () => {
      server.use(
        http.get(`${API_URL}/sync/windoor/history`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_IDLE_MOCK,
            chunks: 38,
            done: 38,
            imported: 12,
            pending: 3,
            alreadyLogged: 40,
          }),
        ),
      );
      render(<PendingSessions />);
      await openSettings();

      expect(
        await screen.findByText(
          'Scan finished: 12 flights added · 3 to confirm · 40 already in your logbook',
        ),
      ).toBeInTheDocument();
    });

    it('should show why the scan could not start', async () => {
      server.use(
        http.post(`${API_URL}/sync/windoor/history`, () =>
          HttpResponse.json(
            { message: 'A history scan is already running' },
            { status: 409 },
          ),
        ),
      );
      render(<PendingSessions />);
      await openSettings();

      fireEvent.click(
        await screen.findByRole('button', { name: 'Scan history' }),
      );
      fireEvent.click(
        await screen.findByRole('button', { name: 'Start scan' }),
      );

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'A history scan is already running',
      );
    });

    it('should say what it will read before starting', async () => {
      let started = 0;
      server.use(
        http.post(`${API_URL}/sync/windoor/history`, () => {
          started += 1;
          return HttpResponse.json(SYNC_HISTORY_IDLE_MOCK, { status: 202 });
        }),
      );
      render(<PendingSessions />);
      await openSettings();

      fireEvent.click(
        await screen.findByRole('button', { name: 'Scan history' }),
      );

      expect(
        await screen.findByText(
          /It will read 27 days of the tunnel schedule, from Sat, 23 Sept 2023 to Tue, 26 Mar 2024, in about 1 minute\./,
        ),
      ).toBeInTheDocument();
      expect(started).toBe(0);
    });

    it('should not start when the confirmation is cancelled', async () => {
      let started = 0;
      server.use(
        http.post(`${API_URL}/sync/windoor/history`, () => {
          started += 1;
          return HttpResponse.json(SYNC_HISTORY_IDLE_MOCK, { status: 202 });
        }),
      );
      render(<PendingSessions />);
      await openSettings();

      fireEvent.click(
        await screen.findByRole('button', { name: 'Scan history' }),
      );
      fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));

      // jsdom never finishes the exit animation, so look at the dialog state
      await waitFor(() =>
        expect(
          screen.getAllByRole('dialog', { hidden: true }).at(-1),
        ).toHaveAttribute('data-state', 'closed'),
      );
      expect(started).toBe(0);
    });

    it('should start at once when the server gives no estimate', async () => {
      let started = 0;
      server.use(
        http.get(`${API_URL}/sync/windoor/history/estimate`, () =>
          HttpResponse.json({ message: 'Not found' }, { status: 404 }),
        ),
        http.post(`${API_URL}/sync/windoor/history`, () => {
          started += 1;
          return HttpResponse.json(SYNC_HISTORY_IDLE_MOCK, { status: 202 });
        }),
      );
      render(<PendingSessions />);
      await openSettings();

      fireEvent.click(
        await screen.findByRole('button', { name: 'Scan history' }),
      );

      await waitFor(() => expect(started).toBe(1));
    });

    it('should disable the button during the pause between scans and say when it ends', async () => {
      server.use(
        http.get(`${API_URL}/sync/windoor/history/estimate`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_ESTIMATE_MOCK,
            nextScanAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
          }),
        ),
      );
      render(<PendingSessions />);
      await openSettings();

      expect(await screen.findByTestId('scan-pause')).toHaveTextContent(
        /The next one can start at \d{2}:\d{2}\./,
      );
      expect(
        screen.getByRole('button', { name: 'Scan history' }),
      ).toBeDisabled();
    });

    it('should offer the scan again once the pause is over', async () => {
      server.use(
        http.get(`${API_URL}/sync/windoor/history/estimate`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_ESTIMATE_MOCK,
            nextScanAt: new Date(Date.now() - 60 * 1000).toISOString(),
          }),
        ),
      );
      render(<PendingSessions />);
      await openSettings();

      expect(
        await screen.findByRole('button', { name: 'Scan history' }),
      ).toBeEnabled();
      expect(screen.queryByTestId('scan-pause')).not.toBeInTheDocument();
    });

    it('should hide the button once the whole history is scanned', async () => {
      server.use(
        http.get(`${API_URL}/sync/windoor/history/estimate`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_ESTIMATE_MOCK,
            days: 0,
            estimatedMinutes: 0,
            complete: true,
            scannedUntil: '2026-12-15',
          }),
        ),
      );
      render(<PendingSessions />);
      await openSettings();

      expect(await screen.findByTestId('history-complete')).toHaveTextContent(
        'Your schedule history is fully scanned.',
      );
      expect(
        screen.queryByRole('button', { name: 'Scan history' }),
      ).not.toBeInTheDocument();
    });

    it('should not offer it until a name is chosen', async () => {
      useSettings({ names: [] });
      render(<PendingSessions />);

      await screen.findByText(/Choose the name you appear under/);
      expect(
        screen.queryByRole('button', { name: 'Scan history' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('when scanning a chosen period', () => {
    const openRangeDialog = async () => {
      await openSettings();
      fireEvent.click(
        await screen.findByRole('button', { name: 'Scan a period' }),
      );
      // The range dialog opens on top of the name dialog
      return within(
        await waitFor(() => {
          const dialogs = screen.getAllByRole('dialog');
          expect(dialogs).toHaveLength(2);
          return dialogs[1];
        }),
      );
    };

    it('should send the chosen days and start the scan', async () => {
      let body: unknown;
      server.use(
        http.post(`${API_URL}/sync/windoor/history`, async ({ request }) => {
          body = await request.json();
          return HttpResponse.json(
            { ...SYNC_HISTORY_IDLE_MOCK, running: true, chunks: 3, done: 1 },
            { status: 202 },
          );
        }),
        http.get(`${API_URL}/sync/windoor/history`, () =>
          HttpResponse.json(SYNC_HISTORY_IDLE_MOCK),
        ),
      );
      render(<PendingSessions />);

      const dialog = await openRangeDialog();
      fireEvent.change(dialog.getByLabelText('From'), {
        target: { value: '2023-10-01' },
      });
      fireEvent.change(dialog.getByLabelText('To'), {
        target: { value: '2023-12-31' },
      });
      expect(dialog.getByTestId('scan-range-summary')).toHaveTextContent(
        'It will read 92 days of the calendar.',
      );
      fireEvent.click(dialog.getByRole('button', { name: 'Start scan' }));

      await waitFor(() =>
        expect(body).toEqual({ from: '2023-10-01', to: '2023-12-31' }),
      );
      // The progress shows like any other scan
      expect(
        await screen.findByText('Scanning the schedule… 1 of 3'),
      ).toBeInTheDocument();
      expect(
        screen.getAllByRole('button', { name: 'Stop scan' })[0],
      ).toBeEnabled();
    });

    it('should start from the first months of the logbook', async () => {
      render(<PendingSessions />);

      const dialog = await openRangeDialog();

      expect(dialog.getByLabelText('From')).toHaveValue('2023-09-23');
      expect(dialog.getByLabelText('To')).toHaveValue('2024-03-26');
      expect(dialog.getByTestId('scan-range-summary')).toHaveTextContent(
        'It will read 186 days of the calendar.',
      );
    });

    it('should not start when the first day is after the last one', async () => {
      let started = 0;
      server.use(
        http.post(`${API_URL}/sync/windoor/history`, () => {
          started += 1;
          return HttpResponse.json(SYNC_HISTORY_IDLE_MOCK, { status: 202 });
        }),
      );
      render(<PendingSessions />);

      const dialog = await openRangeDialog();
      fireEvent.change(dialog.getByLabelText('From'), {
        target: { value: '2024-02-01' },
      });
      fireEvent.change(dialog.getByLabelText('To'), {
        target: { value: '2024-01-01' },
      });
      fireEvent.click(dialog.getByRole('button', { name: 'Start scan' }));

      expect(dialog.getByRole('alert')).toHaveTextContent(
        'The first day must be before the last one.',
      );
      expect(dialog.getByRole('button', { name: 'Start scan' })).toBeDisabled();
      expect(started).toBe(0);
    });

    it('should not start with a range that is too long', async () => {
      let started = 0;
      server.use(
        http.post(`${API_URL}/sync/windoor/history`, () => {
          started += 1;
          return HttpResponse.json(SYNC_HISTORY_IDLE_MOCK, { status: 202 });
        }),
      );
      render(<PendingSessions />);

      const dialog = await openRangeDialog();
      fireEvent.change(dialog.getByLabelText('To'), {
        target: { value: '2024-06-30' },
      });

      expect(dialog.getByRole('alert')).toHaveTextContent(
        'Choose at most 186 days.',
      );
      expect(dialog.getByRole('button', { name: 'Start scan' })).toBeDisabled();
      expect(started).toBe(0);
    });

    it('should be disabled during the pause between scans', async () => {
      server.use(
        http.get(`${API_URL}/sync/windoor/history/estimate`, () =>
          HttpResponse.json({
            ...SYNC_HISTORY_ESTIMATE_MOCK,
            nextScanAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
          }),
        ),
      );
      render(<PendingSessions />);

      await openSettings();
      await screen.findByTestId('scan-pause');
      expect(
        screen.getByRole('button', { name: 'Scan a period' }),
      ).toBeDisabled();
    });
  });

  describe('when the server cannot read the schedule', () => {
    it('should render nothing', async () => {
      useSettings({ available: false });
      render(<PendingSessions />);

      await waitFor(() =>
        expect(
          screen.queryByTestId('pending-sessions'),
        ).not.toBeInTheDocument(),
      );
      // Give the pending request time to land: it must still not show up
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(screen.queryByTestId('pending-sessions')).not.toBeInTheDocument();
    });
  });

  describe('when the user has not chosen a name yet', () => {
    it('should not offer history scans while choosing the names', async () => {
      useSettings({ names: [] });
      render(<PendingSessions />);

      fireEvent.click(
        await screen.findByRole('button', { name: 'Choose my name' }),
      );

      expect(await screen.findByRole('dialog')).toBeInTheDocument();
      expect(screen.queryByTestId('sync-history')).not.toBeInTheDocument();
    });

    it('should invite them to choose one and disable the sync', async () => {
      useSettings({ names: [] });
      render(<PendingSessions />);

      expect(
        await screen.findByText(/Choose the name you appear under/),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sync now' })).toBeDisabled();
    });

    it('should open the name dialog from the card', async () => {
      useSettings({ names: [] });
      render(<PendingSessions />);

      fireEvent.click(
        await screen.findByRole('button', { name: 'Choose my name' }),
      );

      expect(
        await screen.findByRole('checkbox', { name: 'Alex Rivera' }),
      ).toBeInTheDocument();
    });
  });

  describe('when the user already chose a name', () => {
    it('should let them review it from the card', async () => {
      render(<PendingSessions />);

      fireEvent.click(await screen.findByRole('button', { name: 'My name' }));

      expect(await screen.findByRole('dialog')).toBeInTheDocument();
    });
  });

  describe('when the sync API is not available', () => {
    it('should render nothing', async () => {
      server.use(
        http.get(`${API_URL}/sync/pending`, () =>
          HttpResponse.json({}, { status: 404 }),
        ),
      );
      render(<PendingSessions />);

      await waitFor(() =>
        expect(
          screen.queryByTestId('pending-sessions'),
        ).not.toBeInTheDocument(),
      );
    });
  });
});

describe('PendingSessions helpers', () => {
  it('should format a date without shifting it across time zones', () => {
    expect(formatSlotDate('2026-01-01')).toBe('Thu, 1 Jan 2026');
  });

  it('should describe each reason to confirm', () => {
    const base = PENDING_SLOTS_MOCK[1];
    expect(describeSlot({ ...base, reason: 'OTHER_USER' })).toBe(
      '1-on-1 · 30 min · Another account has the same name',
    );
    expect(describeSlot({ ...base, reason: 'DUPLICATE_NAME' })).toBe(
      '1-on-1 · 30 min · Your name appears twice in this slot',
    );
    expect(describeSlot({ ...base, reason: 'UNVERIFIED' })).toBe(
      '1-on-1 · 30 min · Found with a surname or alias you added',
    );
    expect(describeSlot({ ...base, reason: undefined })).toBe(
      '1-on-1 · 30 min',
    );
  });

  it('should describe which days are read, in order', () => {
    expect(describeSchedule([4, 1, 4], false)).toBe(
      'Only Mondays and Thursdays are read. Nothing syncs by itself: press Sync now after you fly.',
    );
    expect(describeSchedule([0, 1, 2, 3, 4, 5, 6], true)).toBe(
      'Every day is read. It also syncs by itself every morning.',
    );
  });

  it('should describe the progress and the end of a scan', () => {
    const base = { ...SYNC_HISTORY_IDLE_MOCK, chunks: 38 };
    expect(describeHistory({ ...base, running: true, done: 5 })).toBe(
      'Scanning the schedule… 5 of 38',
    );
    expect(describeHistory({ ...base, done: 38 })).toBe(
      'Scan finished: nothing new found',
    );
    expect(describeHistory({ ...base, done: 9, stopped: 'UNREACHABLE' })).toBe(
      'The tunnel stopped answering, scan paused at 9 of 38: nothing new found',
    );
    expect(describeHistory({ ...base, done: 38, failedDays: 3 })).toBe(
      'Scan finished: 3 days could not be read, scan again to retry',
    );
  });

  it('should say the scan paused because of the hourly limit', () => {
    const base = { ...SYNC_HISTORY_IDLE_MOCK, chunks: 6 };
    expect(describeHistory({ ...base, done: 2, stopped: 'LIMIT' })).toBe(
      'Scan paused at 2 of 6 because the hourly limit of requests to the tunnel was reached. Run it again later: nothing new found',
    );
  });

  it('should name the time the next scan can start', () => {
    expect(describeScanPause(new Date('2026-12-15T13:00:00Z'))).toMatch(
      /The next one can start at \d{2}:\d{2}\.$/,
    );
  });

  it('should describe what a scan is about to read', () => {
    expect(
      describeEstimate({
        ...SYNC_HISTORY_ESTIMATE_MOCK,
        from: '2026-06-18',
        to: '2026-06-18',
        days: 1,
      }),
    ).toBe(
      'It will read 1 day of the tunnel schedule, from Thu, 18 Jun 2026 to Thu, 18 Jun 2026, in about 1 minute. Days already read before are not asked again. Run it again to continue with the next period.',
    );
  });

  it('should describe an up-to-date sync', () => {
    expect(
      describeSync({
        from: '',
        to: '',
        dryRun: false,
        daysScanned: 14,
        imported: 0,
        pending: 0,
        skipped: 4,
        alreadyLogged: 0,
        failedDays: [],
      }),
    ).toBe('Everything is up to date');
  });

  it('should mention days that could not be read', () => {
    expect(
      describeSync({
        from: '',
        to: '',
        dryRun: false,
        daysScanned: 12,
        imported: 1,
        pending: 0,
        skipped: 0,
        alreadyLogged: 0,
        failedDays: ['2026-12-01', '2026-12-02'],
      }),
    ).toBe('1 flight added · 2 days could not be read');
  });
});

describe('rangeError', () => {
  const today = '2026-12-17';

  it.each([
    ['', '2024-01-01', 'Choose both dates.'],
    ['2023-09-01', '2023-10-01', 'The schedule starts on Sat, 23 Sept 2023.'],
    ['2026-12-01', '2026-12-18', 'The last day cannot be after today.'],
    ['2024-02-01', '2024-01-01', 'The first day must be before the last one.'],
    ['2024-01-01', '2024-07-05', 'Choose at most 186 days.'],
  ])('should reject %s to %s', (from, to, message) => {
    expect(rangeError(from, to, today)).toBe(message);
  });

  it.each([
    ['', '2027-01-01', 'Choose both dates.'],
    ['2023-01-01', '2027-01-01', 'The schedule starts on Sat, 23 Sept 2023.'],
    ['2026-12-20', '2026-12-18', 'The last day cannot be after today.'],
  ])(
    'should give the first error by priority for %s to %s',
    (from, to, message) => {
      expect(rangeError(from, to, today)).toBe(message);
    },
  );

  it('should accept 186 days up to today', () => {
    expect(rangeError('2023-09-23', '2024-03-26', today)).toBeNull();
    expect(rangeError('2026-12-17', '2026-12-17', today)).toBeNull();
  });
});
