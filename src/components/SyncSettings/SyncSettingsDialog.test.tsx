import { fireEvent, within } from '@testing-library/react';
import { server } from '@tests/mocks/server.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import {
  formatNames,
  parseNames,
  validateNames,
} from './SyncSettings.helpers.ts';
import { SyncSettingsDialog } from './SyncSettingsDialog.tsx';

const openDialog = (onOpenChange = vi.fn()) => {
  render(<SyncSettingsDialog open onOpenChange={onOpenChange} />);
  return onOpenChange;
};

/** The saved names arrive asynchronously; wait for them before typing. */
const findLoadedInput = async () => {
  const input = await screen.findByRole('textbox');
  await waitFor(() => expect(input).toHaveValue('Saray, Saray Balbuena'));
  return input;
};

describe('SyncSettingsDialog', () => {
  describe('when it opens', () => {
    it('should show the saved names', async () => {
      openDialog();

      const dialog = await screen.findByRole('dialog');
      await waitFor(() =>
        expect(within(dialog).getByRole('textbox')).toHaveValue(
          'Saray, Saray Balbuena',
        ),
      );
    });
  });

  describe('when saving the names', () => {
    it('should send them tidied up and close', async () => {
      let saved: string[] | undefined;
      server.use(
        http.put(`${API_URL}/sync/settings`, async ({ request }) => {
          saved = ((await request.json()) as { names: string[] }).names;
          return HttpResponse.json({ enabled: true, names: saved });
        }),
      );
      const onOpenChange = openDialog();

      const input = await findLoadedInput();
      fireEvent.change(input, {
        target: { value: ' Saray ,  saray, Pol  Ruiz' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() => expect(saved).toEqual(['Saray', 'Pol Ruiz']));
      await waitFor(() =>
        expect(onOpenChange).toHaveBeenCalledWith({ open: false }),
      );
    });

    it('should not save a name that is too short', async () => {
      let called = false;
      server.use(
        http.put(`${API_URL}/sync/settings`, () => {
          called = true;
          return HttpResponse.json({ enabled: true, names: [] });
        }),
      );
      openDialog();

      const input = await findLoadedInput();
      fireEvent.change(input, { target: { value: 'S' } });
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      expect(
        await screen.findByText('Each name needs at least 2 characters'),
      ).toBeInTheDocument();
      expect(called).toBe(false);
    });

    it('should keep the dialog open when saving fails', async () => {
      let attempts = 0;
      server.use(
        http.put(`${API_URL}/sync/settings`, () => {
          attempts += 1;
          return HttpResponse.json({ message: 'Forbidden' }, { status: 403 });
        }),
      );
      const onOpenChange = openDialog();

      const input = await findLoadedInput();
      fireEvent.change(input, { target: { value: 'Saray' } });
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() => expect(attempts).toBe(1));
      // Let the rejected save settle: the dialog must stay open for a retry
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled(),
      );
      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });
});

describe('SyncSettings helpers', () => {
  it('should split, tidy and de-duplicate names', () => {
    expect(parseNames(' Ana  Lopez, ana lopez ,, Pol ')).toEqual([
      'Ana Lopez',
      'Pol',
    ]);
  });

  it('should round-trip names through the text field', () => {
    expect(parseNames(formatNames(['Saray', 'Saray Balbuena']))).toEqual([
      'Saray',
      'Saray Balbuena',
    ]);
  });

  it('should accept an empty list to pause the sync', () => {
    expect(validateNames('')).toBe(true);
  });

  it('should reject more than five names', () => {
    expect(validateNames('aa,bb,cc,dd,ee,ff')).toBe('Use at most 5 names');
  });
});
