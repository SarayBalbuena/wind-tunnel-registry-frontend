import { fireEvent, within } from '@testing-library/react';
import { server } from '@tests/mocks/server.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { toggleName } from './SyncSettings.helpers.ts';
import { SyncSettingsDialog } from './SyncSettingsDialog.tsx';

const openDialog = (onOpenChange = vi.fn()) => {
  render(<SyncSettingsDialog open onOpenChange={onOpenChange} />);
  return onOpenChange;
};

/** The saved names arrive asynchronously; wait for them before clicking. */
const findLoadedChecks = async () => {
  const dialog = await screen.findByRole('dialog');
  const full = await within(dialog).findByRole('checkbox', {
    name: 'Saray Balbuena',
  });
  const first = within(dialog).getByRole('checkbox', { name: 'Saray' });
  await waitFor(() => expect(first).toBeChecked());
  return { full, first };
};

describe('SyncSettingsDialog', () => {
  describe('when it opens', () => {
    it('should offer only the names of the account, with the saved ones ticked', async () => {
      openDialog();

      const { full, first } = await findLoadedChecks();

      expect(first).toBeChecked();
      expect(full).not.toBeChecked();
      expect(screen.getAllByRole('checkbox')).toHaveLength(2);
      // No free text: nobody can type someone else's name
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });
  });

  describe('when saving the names', () => {
    it('should send the ticked names and close', async () => {
      let saved: string[] | undefined;
      server.use(
        http.put(`${API_URL}/sync/settings`, async ({ request }) => {
          saved = ((await request.json()) as { names: string[] }).names;
          return HttpResponse.json({
            available: true,
            allowedNames: ['Saray Balbuena', 'Saray'],
            names: saved,
          });
        }),
      );
      const onOpenChange = openDialog();

      const { full } = await findLoadedChecks();
      fireEvent.click(full);
      await waitFor(() => expect(full).toBeChecked());
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() => expect(saved).toEqual(['Saray Balbuena', 'Saray']));
      await waitFor(() =>
        expect(onOpenChange).toHaveBeenCalledWith({ open: false }),
      );
    });

    it('should send an empty list to pause the sync', async () => {
      let saved: string[] | undefined;
      server.use(
        http.put(`${API_URL}/sync/settings`, async ({ request }) => {
          saved = ((await request.json()) as { names: string[] }).names;
          return HttpResponse.json({
            available: true,
            allowedNames: ['Saray Balbuena', 'Saray'],
            names: [],
          });
        }),
      );
      openDialog();

      const { first } = await findLoadedChecks();
      fireEvent.click(first);
      await waitFor(() => expect(first).not.toBeChecked());
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() => expect(saved).toEqual([]));
    });

    it('should keep the dialog open when saving fails', async () => {
      let attempts = 0;
      server.use(
        http.put(`${API_URL}/sync/settings`, () => {
          attempts += 1;
          return HttpResponse.json({ message: 'Nope' }, { status: 400 });
        }),
      );
      const onOpenChange = openDialog();

      await findLoadedChecks();
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() => expect(attempts).toBe(1));
      // Let the rejected save settle: the dialog must stay open for a retry
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled(),
      );
      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  describe('when the account name has no usable letters', () => {
    it('should say there is nothing to look for', async () => {
      server.use(
        http.get(`${API_URL}/sync/settings`, () =>
          HttpResponse.json({ available: true, allowedNames: [], names: [] }),
        ),
      );
      openDialog();

      expect(
        await screen.findByText(/has no usable letters/),
      ).toBeInTheDocument();
      expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    });
  });
});

describe('toggleName', () => {
  const allowed = ['Saray Balbuena', 'Saray'];

  it('should add a name keeping the account order', () => {
    expect(toggleName(allowed, ['Saray'], 'Saray Balbuena')).toEqual([
      'Saray Balbuena',
      'Saray',
    ]);
  });

  it('should remove a ticked name', () => {
    expect(toggleName(allowed, ['Saray Balbuena', 'Saray'], 'Saray')).toEqual([
      'Saray Balbuena',
    ]);
  });

  it('should ignore names the account does not offer', () => {
    expect(toggleName(allowed, ['Saray'], 'Pol Albert')).toEqual(['Saray']);
  });
});
