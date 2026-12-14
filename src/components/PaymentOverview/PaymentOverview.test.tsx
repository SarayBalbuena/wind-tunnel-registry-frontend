import { useLocation } from 'react-router-dom';
import { PaymentOverview } from '@components/PaymentOverview/PaymentOverview.tsx';
import { fireEvent, within } from '@testing-library/react';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { describe, expect, it } from 'vitest';

const LocationProbe = () => (
  <output data-testid="location-search">{`${useLocation().pathname}${useLocation().search}`}</output>
);

describe('PaymentOverview', () => {
  describe('when the payment status loads', () => {
    it('should show coverage, paid amount and an unknown price for individual', async () => {
      render(<PaymentOverview />);

      const card = await screen.findByTestId('payment-overview-INDIVIDUAL');
      const queries = within(card);

      expect(queries.getByText('80%')).toBeInTheDocument();
      expect(queries.getByText('3000')).toBeInTheDocument();
      expect(queries.getByText('Price unknown')).toBeInTheDocument();
      expect(queries.getByText('Pending')).toBeInTheDocument();
    });

    it('should show the amount still to pay for the group', async () => {
      render(<PaymentOverview />);

      const card = await screen.findByTestId('payment-overview-SHARED');

      expect(within(card).getByText('135')).toBeInTheDocument();
    });
  });

  describe('when asking to see what is unpaid', () => {
    it('should open the flight log filtered by that type and unpaid', async () => {
      render(
        <>
          <PaymentOverview />
          <LocationProbe />
        </>,
      );

      const card = await screen.findByTestId('payment-overview-SHARED');
      fireEvent.click(
        within(card).getByRole('button', { name: 'Show unpaid flights' }),
      );

      await waitFor(() =>
        expect(screen.getByTestId('location-search')).toHaveTextContent(
          '/log?type=SHARED&unpaid=1',
        ),
      );
    });
  });
});
