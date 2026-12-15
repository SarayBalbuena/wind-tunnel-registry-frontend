import { MenuContent, MenuRoot } from '@components/ui/menu';
import { fireEvent, render, screen, waitFor } from '@tests/testing.tsx';
import { afterEach, describe, expect, it } from 'vitest';
import { LANGUAGE_STORAGE_KEY } from '@/i18n/i18n.helpers.ts';
import { i18n } from '@/i18n/i18n.ts';
import { LanguageSelector } from './LanguageSelector.tsx';

const renderSelector = () =>
  render(
    <MenuRoot open>
      <MenuContent>
        <LanguageSelector />
      </MenuContent>
    </MenuRoot>,
  );

describe('LanguageSelector', () => {
  afterEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  describe('when rendered', () => {
    it('should list the four languages with the current one checked', () => {
      renderSelector();

      expect(screen.getByText('Language')).toBeInTheDocument();
      for (const name of ['English', 'Español', 'Català', 'Français']) {
        expect(screen.getByText(name)).toBeInTheDocument();
      }
      expect(
        screen.getByRole('menuitemradio', { name: 'English' }),
      ).toBeChecked();
    });

    it('should leave the other three languages unchecked', () => {
      renderSelector();

      for (const name of ['Español', 'Català', 'Français']) {
        expect(screen.getByRole('menuitemradio', { name })).not.toBeChecked();
      }
    });
  });

  describe('when choosing another language', () => {
    it('should translate the label and remember the choice', async () => {
      renderSelector();

      fireEvent.click(screen.getByRole('menuitemradio', { name: 'Français' }));

      await waitFor(() =>
        expect(screen.getByText('Langue')).toBeInTheDocument(),
      );
      expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('fr');
      expect(document.documentElement.lang).toBe('fr');
    });
  });
});
