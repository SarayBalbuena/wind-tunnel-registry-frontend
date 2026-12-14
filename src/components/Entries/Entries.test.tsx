import { useLocation } from 'react-router-dom';
import { Entries } from '@components/Entries/Entries.tsx';
import { Toaster } from '@components/ui/toaster.tsx';
import { fireEvent, within } from '@testing-library/react';
import { ENTRIES_MOCK } from '@tests/mocks/entries/entriesMock.ts';
import { server } from '@tests/mocks/server.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { mockFetchResponse } from '@tests/utils/mockFetchResponse.ts';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';

const LocationProbe = () => (
  <output data-testid="location-search">{useLocation().search}</output>
);

const getEditButtons = () =>
  screen.queryAllByRole('button', { name: /edit flight/i });

describe('Entries', () => {
  describe('when entries load successfully', () => {
    it('should render one card per entry', async () => {
      render(<Entries />);

      expect(
        await screen.findAllByRole('button', { name: /edit flight/i }),
      ).toHaveLength(ENTRIES_MOCK.length);
    });

    it('should group the entries by month with a summary', async () => {
      render(<Entries />);

      const march2026 = await screen.findByRole('region', {
        name: 'March 2026',
      });
      const march2024 = screen.getByRole('region', { name: 'March 2024' });

      expect(
        within(march2026).getByText('1 h · 3 flights'),
      ).toBeInTheDocument();
      expect(
        within(march2024).getByText('50 min · 3 flights'),
      ).toBeInTheDocument();
    });
  });

  describe('when filtering by type', () => {
    it('should ask the API for that type and show only those entries', async () => {
      const requestedTypes: (string | null)[] = [];
      server.use(
        http.get(`${API_URL}/entries`, ({ request }) => {
          const type = new URL(request.url).searchParams.get('type');
          requestedTypes.push(type);
          return HttpResponse.json(
            ENTRIES_MOCK.filter((entry) => !type || entry.type === type),
          );
        }),
      );

      render(<Entries />);
      await screen.findAllByRole('button', { name: /edit flight/i });

      fireEvent.click(screen.getByRole('button', { name: 'Group' }));

      await waitFor(() => expect(getEditButtons()).toHaveLength(3));
      expect(requestedTypes).toContain('SHARED');
      expect(screen.getByRole('button', { name: 'Group' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });
  });

  describe('when filtering by date', () => {
    it('should show only the entries of that date', async () => {
      render(<Entries />);
      await screen.findAllByRole('button', { name: /edit flight/i });

      fireEvent.change(screen.getByLabelText('Filter by date'), {
        target: { value: '2026-03-09' },
      });

      await waitFor(() => expect(getEditButtons()).toHaveLength(2));
    });
  });

  describe('when searching notes', () => {
    it('should keep only the entries whose note matches', async () => {
      render(<Entries />);
      await screen.findAllByRole('button', { name: /edit flight/i });

      fireEvent.change(screen.getByLabelText('Search notes'), {
        target: { value: 'sit' },
      });

      expect(getEditButtons()).toHaveLength(1);
      expect(screen.getByText('sit')).toBeInTheDocument();
    });
  });

  describe('when sorting', () => {
    it('should show one flat list for longest first', async () => {
      render(<Entries />);
      await screen.findAllByRole('button', { name: /edit flight/i });

      fireEvent.change(screen.getByLabelText('Sort entries'), {
        target: { value: 'longest' },
      });

      expect(
        screen.getByRole('region', { name: 'Longest first' }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('region', { name: 'March 2026' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('when no entry matches the filters', () => {
    it('should show a message and let the user clear the filters', async () => {
      render(<Entries />);
      await screen.findAllByRole('button', { name: /edit flight/i });

      fireEvent.change(screen.getByLabelText('Search notes'), {
        target: { value: 'zzz' },
      });

      expect(await screen.findByText('No flights found')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Show all flights' }));

      await waitFor(() =>
        expect(getEditButtons()).toHaveLength(ENTRIES_MOCK.length),
      );
    });
  });

  describe('when there are no entries', () => {
    it('should invite the user to log the first flight', async () => {
      mockFetchResponse(`${API_URL}/entries`, []);

      render(<Entries />);

      expect(
        await screen.findByText('No flights registered yet.'),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /log your first flight/i }),
      ).toBeInTheDocument();
    });
  });

  describe('when the API fails', () => {
    it('should show an error and retry on demand', async () => {
      mockFetchResponse(`${API_URL}/entries`, { message: 'boom' }, 500);

      render(<Entries />);

      expect(
        await screen.findByText('Error loading entries'),
      ).toBeInTheDocument();

      mockFetchResponse(`${API_URL}/entries`, ENTRIES_MOCK);
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

      await waitFor(() =>
        expect(getEditButtons()).toHaveLength(ENTRIES_MOCK.length),
      );
    });
  });

  describe('when the filters are in the URL', () => {
    it('should apply them on load', async () => {
      render(<Entries />, { route: '/dashboard?type=SHARED&q=user' });

      expect(await screen.findByText('user 1')).toBeInTheDocument();
      expect(getEditButtons()).toHaveLength(1);
      expect(screen.getByLabelText('Search notes')).toHaveValue('user');
      expect(screen.getByRole('button', { name: 'Group' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });

    it('should write the filters to the URL and remove them when cleared', async () => {
      render(
        <>
          <Entries />
          <LocationProbe />
        </>,
        { route: '/dashboard' },
      );
      await screen.findAllByRole('button', { name: /edit flight/i });

      fireEvent.click(screen.getByRole('button', { name: '1-on-1' }));
      fireEvent.change(screen.getByLabelText('Search notes'), {
        target: { value: 'sit' },
      });
      fireEvent.change(screen.getByLabelText('Sort entries'), {
        target: { value: 'oldest' },
      });

      const probe = screen.getByTestId('location-search');
      expect(probe).toHaveTextContent('type=INDIVIDUAL');
      expect(probe).toHaveTextContent('q=sit');
      expect(probe).toHaveTextContent('sort=oldest');

      fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

      expect(probe).not.toHaveTextContent('type=');
      expect(probe).not.toHaveTextContent('q=');
      expect(probe).toHaveTextContent('sort=oldest');
    });
  });

  describe('when deleting an entry', () => {
    it('should delete it right away and offer an undo that creates it again', async () => {
      const deletedIds: string[] = [];
      const createdPayloads: unknown[] = [];
      server.use(
        http.delete(`${API_URL}/entries/:id`, ({ params }) => {
          deletedIds.push(String(params.id));
          return HttpResponse.json({ ok: true });
        }),
        http.post(`${API_URL}/entries`, async ({ request }) => {
          createdPayloads.push(await request.json());
          return HttpResponse.json({ id: 'again' }, { status: 201 });
        }),
      );

      render(
        <>
          <Entries />
          <Toaster />
        </>,
      );

      fireEvent.click(
        (
          await screen.findAllByRole('button', {
            name: /delete flight from 2026-03-10/i,
          })
        )[0],
      );

      expect(await screen.findByText('Entry deleted')).toBeInTheDocument();
      expect(deletedIds).toEqual(['69ae9c09cf10b8ae3ceed4ae']);

      fireEvent.click(await screen.findByRole('button', { name: 'Undo' }));

      await waitFor(() =>
        expect(createdPayloads).toEqual([
          {
            type: 'SHARED',
            date: '2026-03-10',
            minutes: 15,
            note: 'Session 2',
          },
        ]),
      );
    });
  });
  describe('when entries report their payment coverage', () => {
    const COVERED_ENTRIES = [
      { ...ENTRIES_MOCK[0], coverage: { status: 'PAID' as const } },
      { ...ENTRIES_MOCK[1], coverage: { status: 'UNPAID' as const } },
      {
        ...ENTRIES_MOCK[2],
        coverage: { status: 'PARTIAL' as const, uncoveredMinutes: 75 },
      },
      { ...ENTRIES_MOCK[3], coverage: { status: 'BONUS' as const } },
    ];

    it('should show a payment badge on each entry', async () => {
      mockFetchResponse(`${API_URL}/entries`, COVERED_ENTRIES);
      render(<Entries />);

      const badges = await screen.findAllByTestId('entry-payment');

      expect(badges.map((badge) => badge.textContent)).toEqual([
        'Paid',
        'Unpaid',
        'Partly paid · 1 h 15 min uncovered',
        'Free session',
      ]);
    });

    it('should show no badge when the backend sends no coverage', async () => {
      render(<Entries />);

      await screen.findAllByRole('button', { name: /edit flight/i });

      expect(screen.queryByTestId('entry-payment')).not.toBeInTheDocument();
    });

    it('should keep only unpaid and partly paid entries with "Unpaid only"', async () => {
      mockFetchResponse(`${API_URL}/entries`, COVERED_ENTRIES);
      render(
        <>
          <Entries />
          <LocationProbe />
        </>,
      );

      await screen.findAllByTestId('entry-payment');
      fireEvent.click(screen.getByRole('button', { name: 'Unpaid only' }));

      await waitFor(() =>
        expect(
          screen.getAllByTestId('entry-payment').map((b) => b.textContent),
        ).toEqual(['Unpaid', 'Partly paid · 1 h 15 min uncovered']),
      );
      expect(screen.getByTestId('location-search')).toHaveTextContent(
        'unpaid=1',
      );
    });
  });
});
