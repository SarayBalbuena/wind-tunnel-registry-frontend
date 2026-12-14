import { useLocation } from 'react-router-dom';
import { PaymentStatus } from '@components/PaymentStatus/PaymentStatus.tsx';
import { fireEvent, within } from '@testing-library/react';
import { PAYMENT_STATUS_MOCK } from '@tests/mocks/payments/paymentStatusMock.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { mockFetchResponse } from '@tests/utils/mockFetchResponse.ts';
import { describe, expect, it } from 'vitest';
import {
  formatUnits,
  getCoveredPercent,
  getPaymentSummary,
} from './PaymentStatus.helpers.ts';

const LocationProbe = () => (
  <output data-testid="location-search">{`${useLocation().pathname}${useLocation().search}`}</output>
);

describe('PaymentStatus', () => {
  describe('when the payment status loads', () => {
    it('should show the individual card with its unknown price', async () => {
      render(<PaymentStatus />);

      const card = await screen.findByTestId('payment-card-INDIVIDUAL');
      const queries = within(card);

      expect(queries.getByText('80%')).toBeInTheDocument();
      expect(
        queries.getByText('5 h of 6 h 15 min covered'),
      ).toBeInTheDocument();
      expect(
        queries.getByText('1 h 15 min unpaid · price unknown'),
      ).toBeInTheDocument();
    });

    it('should show the group card with the amount owed', async () => {
      render(<PaymentStatus />);

      const card = await screen.findByTestId('payment-card-SHARED');
      const queries = within(card);

      expect(queries.getByText('67%')).toBeInTheDocument();
      expect(queries.getByText('You owe 135')).toBeInTheDocument();
    });
  });

  describe('when asking to see what is unpaid', () => {
    it('should open the flight log filtered by that type and unpaid', async () => {
      render(
        <>
          <PaymentStatus />
          <LocationProbe />
        </>,
      );

      const card = await screen.findByTestId('payment-card-SHARED');
      fireEvent.click(
        within(card).getByRole('button', { name: 'Show unpaid' }),
      );

      const search = screen.getByTestId('location-search');
      expect(search).toHaveTextContent('/log');
      expect(search).toHaveTextContent('type=SHARED');
      expect(search).toHaveTextContent('unpaid=1');
    });
  });

  describe('when everything is covered', () => {
    it('should show "All paid"', async () => {
      mockFetchResponse(`${API_URL}/reports/payments`, {
        byType: [
          {
            ...PAYMENT_STATUS_MOCK.byType[0],
            covered: 375,
            uncovered: 0,
          },
        ],
      });
      render(<PaymentStatus />);

      expect(await screen.findByText('All paid')).toBeInTheDocument();
    });
  });

  describe('when the request fails', () => {
    it('should show an unavailable message', async () => {
      mockFetchResponse(`${API_URL}/reports/payments`, {}, 500);
      render(<PaymentStatus />);

      expect(
        await screen.findByText(/payment status is unavailable right now/i),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Try again' }),
      ).toBeInTheDocument();
    });

    it('should render nothing when asked to hide it', async () => {
      mockFetchResponse(`${API_URL}/reports/payments`, {}, 500);
      render(<PaymentStatus hideWhenUnavailable />);

      await waitFor(() =>
        expect(screen.queryByTestId('payment-status-loading')).toBeNull(),
      );
      expect(screen.queryByTestId('payment-status-error')).toBeNull();
    });

    it('should load the status when trying again', async () => {
      mockFetchResponse(`${API_URL}/reports/payments`, {}, 500);
      render(<PaymentStatus />);
      await screen.findByRole('button', { name: 'Try again' });

      mockFetchResponse(`${API_URL}/reports/payments`, PAYMENT_STATUS_MOCK);
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

      expect(
        await screen.findByTestId('payment-card-INDIVIDUAL'),
      ).toBeInTheDocument();
    });
  });
});

describe('PaymentStatus helpers', () => {
  it('should format minutes and sessions', () => {
    expect(formatUnits(75, 'MINUTES')).toBe('1 h 15 min');
    expect(formatUnits(120, 'MINUTES')).toBe('2 h');
    expect(formatUnits(45, 'MINUTES')).toBe('45 min');
    expect(formatUnits(1, 'SESSIONS')).toBe('1 session');
  });

  it('should treat zero flown as fully covered', () => {
    expect(
      getCoveredPercent({ ...PAYMENT_STATUS_MOCK.byType[0], flown: 0 }),
    ).toBe(100);
  });

  it('should pick the badge from uncovered and amountOwed', () => {
    expect(getPaymentSummary(PAYMENT_STATUS_MOCK.byType[0]).tone).toBe(
      'unknown',
    );
    expect(getPaymentSummary(PAYMENT_STATUS_MOCK.byType[1]).tone).toBe('owed');
  });
});
