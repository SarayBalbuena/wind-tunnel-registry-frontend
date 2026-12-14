import { fireEvent, within } from '@testing-library/react';
import { server } from '@tests/mocks/server.ts';
import { PENDING_SLOTS_MOCK } from '@tests/mocks/sync/syncMock.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { describeSync, formatSlotDate } from './PendingSessions.helpers.ts';
import { PendingSessions } from './PendingSessions.tsx';

describe('PendingSessions', () => {
  describe('when there are shared sessions to confirm', () => {
    it('should list each one with its date, time and minutes', async () => {
      render(<PendingSessions />);

      const panel = await screen.findByTestId('pending-sessions');
      const queries = within(panel);

      expect(queries.getByText('Thu, 29 Oct 2026, 20:30')).toBeInTheDocument();
      expect(queries.getByText('Shared · 5 min')).toBeInTheDocument();
      expect(queries.getByText('Shared · 10 min')).toBeInTheDocument();
    });
  });

  describe('when confirming a session', () => {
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
        expect(screen.queryByText('Shared · 5 min')).not.toBeInTheDocument(),
      );
    });
  });

  describe('when dismissing a session', () => {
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
        await screen.findByText('No shared sessions waiting for you.'),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sync now' })).toBeVisible();
    });
  });

  describe('when the server cannot read the schedule', () => {
    it('should render nothing', async () => {
      server.use(
        http.get(`${API_URL}/sync/settings`, () =>
          HttpResponse.json({
            available: false,
            allowedNames: ['Saray'],
            names: [],
          }),
        ),
      );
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
      server.use(
        http.get(`${API_URL}/sync/settings`, () =>
          HttpResponse.json({
            available: true,
            allowedNames: ['Saray Balbuena', 'Saray'],
            names: [],
          }),
        ),
      );
      render(<PendingSessions />);

      expect(
        await screen.findByText(/Choose the name you appear under/),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sync now' })).toBeDisabled();
    });

    it('should open the names dialog from the card', async () => {
      server.use(
        http.get(`${API_URL}/sync/settings`, () =>
          HttpResponse.json({
            available: true,
            allowedNames: ['Saray Balbuena', 'Saray'],
            names: [],
          }),
        ),
      );
      render(<PendingSessions />);

      fireEvent.click(
        await screen.findByRole('button', { name: 'Choose my name' }),
      );

      expect(
        await screen.findByRole('checkbox', { name: 'Saray Balbuena' }),
      ).toBeInTheDocument();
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
