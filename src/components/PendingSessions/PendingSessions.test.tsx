import { fireEvent, within } from '@testing-library/react';
import { server } from '@tests/mocks/server.ts';
import {
  PENDING_SLOTS_MOCK,
  SYNC_SETTINGS_MOCK,
} from '@tests/mocks/sync/syncMock.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import {
  describeSlot,
  describeSync,
  formatSlotDate,
} from './PendingSessions.helpers.ts';
import { PendingSessions } from './PendingSessions.tsx';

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
        failedDays: ['2026-12-01', '2026-12-02'],
      }),
    ).toBe('1 flight added · 2 days could not be read');
  });
});
