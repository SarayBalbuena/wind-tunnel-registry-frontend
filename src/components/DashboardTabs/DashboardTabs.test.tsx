import { Route, Routes } from 'react-router-dom';
import { fireEvent, screen } from '@testing-library/react';
import { render } from '@tests/testing.tsx';
import { describe, expect, it, vi } from 'vitest';
import { DashboardTabs } from './DashboardTabs.tsx';

const renderTabs = (route = '/dashboard') =>
  render(
    <Routes>
      <Route element={<DashboardTabs />}>
        <Route path="/dashboard" element={<p>summary page</p>} />
        <Route path="/payments" element={<p>payments page</p>} />
      </Route>
    </Routes>,
    { route },
  );

describe('DashboardTabs', () => {
  describe('when rendered', () => {
    it('should mark the current section as selected', () => {
      renderTabs('/payments');

      expect(screen.getByRole('link', { name: 'Payments' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });
  });

  describe('when a tab is clicked', () => {
    it('should scroll the tab strip so the selected tab is centered', () => {
      const scrollTo = vi.fn();
      Element.prototype.scrollTo = scrollTo;
      renderTabs();

      fireEvent.click(screen.getByRole('link', { name: 'Payments' }));

      expect(screen.getByText('payments page')).toBeInTheDocument();
      expect(scrollTo).toHaveBeenLastCalledWith(
        expect.objectContaining({ behavior: 'smooth' }),
      );
    });
  });
});
