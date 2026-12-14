import { Purchases } from '@components/Purchases/Purchases.tsx';
import { Toaster } from '@components/ui/toaster.tsx';
import { fireEvent, within } from '@testing-library/react';
import { server } from '@tests/mocks/server.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { mockFetchResponse } from '@tests/utils/mockFetchResponse.ts';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';

describe('Purchases', () => {
  describe('when purchases load', () => {
    it('should list each purchase with its price and usage', async () => {
      render(<Purchases />);

      const cards = await screen.findAllByTestId('purchase-card');
      expect(cards).toHaveLength(2);

      const bundle = within(cards[0]);
      expect(
        bundle.getByText(/Group bundle · 4 sessions, pay 3/),
      ).toBeInTheDocument();
      expect(bundle.getByText('180 · 60 per session')).toBeInTheDocument();
      expect(
        bundle.getByText('4 sessions of 4 sessions used'),
      ).toBeInTheDocument();

      const pack = within(cards[1]);
      expect(pack.getByText('3000 · 600 per hour')).toBeInTheDocument();
      expect(pack.getByText('4 h 15 min of 5 h used')).toBeInTheDocument();
      expect(pack.getByText('5 h pack')).toBeInTheDocument();
    });
  });

  describe('when there are none', () => {
    it('should invite the user to add one', async () => {
      mockFetchResponse(`${API_URL}/purchases`, []);
      render(<Purchases />);

      expect(await screen.findByText(/No purchases yet/)).toBeInTheDocument();
    });
  });

  describe('when the request fails', () => {
    it('should offer to try again', async () => {
      mockFetchResponse(`${API_URL}/purchases`, {}, 500);
      render(<Purchases />);

      expect(
        await screen.findByText('Purchases are unavailable right now.'),
      ).toBeInTheDocument();

      mockFetchResponse(`${API_URL}/purchases`, []);
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

      expect(await screen.findByText(/No purchases yet/)).toBeInTheDocument();
    });
  });

  describe('when creating a purchase', () => {
    it('should send the pack in minutes with the price and show its price per hour', async () => {
      let sent: unknown;
      server.use(
        http.post(`${API_URL}/purchases`, async ({ request }) => {
          sent = await request.json();
          return HttpResponse.json({ id: 'new' }, { status: 201 });
        }),
      );

      render(
        <>
          <Purchases />
          <Toaster />
        </>,
      );
      await screen.findAllByTestId('purchase-card');

      fireEvent.click(screen.getByRole('button', { name: 'New purchase' }));
      const amount = await screen.findByLabelText('Hours in the pack');
      fireEvent.change(amount, { target: { value: '5' } });
      fireEvent.change(screen.getByLabelText('Total price'), {
        target: { value: '3000' },
      });

      expect(await screen.findByTestId('price-preview')).toHaveTextContent(
        '600 per hour. Total 3000.',
      );

      fireEvent.click(screen.getByRole('button', { name: 'Create' }));

      expect(await screen.findByText('Purchase saved')).toBeInTheDocument();
      expect(sent).toMatchObject({
        type: 'INDIVIDUAL',
        quantity: 300,
        totalPrice: 3000,
      });
    });

    it('should ask for the sessions paid in a group bundle', async () => {
      render(<Purchases />);
      await screen.findAllByTestId('purchase-card');

      fireEvent.click(screen.getByRole('button', { name: 'New purchase' }));
      await screen.findByLabelText('Hours in the pack');
      expect(
        screen.queryByLabelText('Sessions you pay'),
      ).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Group' }));

      expect(
        await screen.findByLabelText('Sessions you pay'),
      ).toBeInTheDocument();
      expect(
        screen.getByLabelText('Sessions in the bundle'),
      ).toBeInTheDocument();
    });
  });

  describe('when deleting a purchase', () => {
    it('should ask first and then delete it', async () => {
      let deletedId: string | undefined;
      server.use(
        http.delete(`${API_URL}/purchases/:id`, ({ params }) => {
          deletedId = params.id as string;
          return HttpResponse.json({ ok: true });
        }),
      );

      render(<Purchases />);
      const [first] = await screen.findAllByTestId('purchase-card');
      fireEvent.click(within(first).getByRole('button', { name: 'Delete' }));

      // Scope to the dialog: the cards also have a "Delete" button
      const dialog = await screen.findByRole('dialog');
      expect(within(dialog).getByText('Delete purchase?')).toBeInTheDocument();
      fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

      await waitFor(() => expect(deletedId).toBe('purchase-bundle'));
    });
  });
});
