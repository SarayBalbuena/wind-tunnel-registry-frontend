import { render, screen, waitFor } from '@tests/testing.tsx';
import { afterEach, describe, expect, it } from 'vitest';
import { i18n } from '@/i18n/i18n.ts';
import { DashboardTabs } from './DashboardTabs.tsx';

describe('DashboardTabs translations', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  describe('when the language is Spanish', () => {
    it('should show the tab labels and the nav label in Spanish', async () => {
      await i18n.changeLanguage('es');
      render(<DashboardTabs />);

      await waitFor(() =>
        expect(
          screen.getByRole('navigation', { name: 'Secciones del panel' }),
        ).toBeInTheDocument(),
      );
      expect(screen.getByRole('link', { name: 'Resumen' })).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Registro de vuelos' }),
      ).toBeInTheDocument();
    });
  });
});
