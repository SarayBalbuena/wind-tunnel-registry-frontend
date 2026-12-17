import { toaster } from '@components/ui/toaster.tsx';
import { fireEvent, within } from '@testing-library/react';
import { server } from '@tests/mocks/server.ts';
import { SYNC_SETTINGS_MOCK } from '@tests/mocks/sync/syncMock.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import {
  aliasError,
  previewNames,
  toggleName,
  toggleWeekday,
} from './SyncSettings.helpers.ts';
import { SyncSettingsDialog } from './SyncSettingsDialog.tsx';

vi.mock('@components/ui/toaster.tsx', () => ({
  toaster: { create: vi.fn() },
}));

const openDialog = (onOpenChange = vi.fn()) => {
  render(<SyncSettingsDialog open onOpenChange={onOpenChange} />);
  return onOpenChange;
};

const useSettings = (over: Partial<typeof SYNC_SETTINGS_MOCK>) =>
  server.use(
    http.get(`${API_URL}/sync/settings`, () =>
      HttpResponse.json({ ...SYNC_SETTINGS_MOCK, ...over }),
    ),
  );

/** Captures what the dialog saves. */
const captureSave = () => {
  const saved: { body?: Record<string, unknown> } = {};
  server.use(
    http.put(`${API_URL}/sync/settings`, async ({ request }) => {
      saved.body = (await request.json()) as Record<string, unknown>;
      return HttpResponse.json({ ...SYNC_SETTINGS_MOCK, ...saved.body });
    }),
  );
  return saved;
};

/** The saved settings arrive asynchronously; wait for them before clicking. */
const findLoaded = async () => {
  const dialog = await screen.findByRole('dialog');
  const first = await within(dialog).findByRole('checkbox', {
    name: 'Alex',
  });
  await waitFor(() => expect(first).toBeChecked());
  return within(dialog);
};

describe('SyncSettingsDialog', () => {
  describe('when the account provides the whole name', () => {
    it('should show first name and surname locked', async () => {
      openDialog();
      const dialog = await findLoaded();

      expect(
        dialog.getByRole('textbox', { name: 'First name' }),
      ).toBeDisabled();
      expect(
        dialog.getByRole('textbox', { name: 'Surname(s)' }),
      ).toBeDisabled();
      expect(dialog.getByRole('textbox', { name: 'First name' })).toHaveValue(
        'Alex',
      );
      expect(dialog.getAllByText('From your account')).toHaveLength(2);
    });

    it('should offer only the names of the account, explaining each one', async () => {
      openDialog();
      const dialog = await findLoaded();

      const full = dialog.getByRole('checkbox', { name: 'Alex Rivera' });
      const first = dialog.getByRole('checkbox', { name: 'Alex' });
      expect(full).not.toBeChecked();
      expect(full).toHaveAccessibleDescription('Full name');
      expect(first).toBeChecked();
      expect(first).toHaveAccessibleDescription('First name only');
    });

    it('should not send the locked fields when saving', async () => {
      const saved = captureSave();
      openDialog();
      await findLoaded();

      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(saved.body).toEqual({
          weekdays: [4],
          aliases: [],
          names: ['Alex'],
          trustFirstName: false,
          ownOtherAccounts: false,
        }),
      );
    });
  });

  describe('when the account has no surname', () => {
    it('should let the user add it and look for it, always asking first', async () => {
      useSettings({
        lastName: '',
        lastNameEditable: true,
        allowedNames: [
          { name: 'Alex', kind: 'FIRST', origin: 'ACCOUNT', verified: true },
        ],
      });
      const saved = captureSave();
      openDialog();
      const dialog = await findLoaded();

      const surname = dialog.getByRole('textbox', { name: 'Surname(s)' });
      expect(surname).toBeEnabled();
      fireEvent.change(surname, { target: { value: 'Rivera' } });

      const withSurname = await dialog.findByRole('checkbox', {
        name: 'Alex Rivera',
      });
      expect(withSurname).toHaveAccessibleDescription(
        'From the surname you added · always asks first',
      );
      fireEvent.click(withSurname);
      await waitFor(() => expect(withSurname).toBeChecked());
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(saved.body).toEqual({
          lastName: 'Rivera',
          weekdays: [4],
          aliases: [],
          names: ['Alex', 'Alex Rivera'],
          trustFirstName: false,
          ownOtherAccounts: false,
        }),
      );
    });

    it('should refuse a surname with numbers or symbols', async () => {
      useSettings({ lastName: '', lastNameEditable: true });
      openDialog();
      const dialog = await findLoaded();

      fireEvent.change(dialog.getByRole('textbox', { name: 'Surname(s)' }), {
        target: { value: 'R1vera' },
      });

      expect(await dialog.findByText('Use letters only')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });
  });

  describe('when choosing the days', () => {
    it('should show the days read for the user, Thursday by default', async () => {
      openDialog();
      const dialog = await findLoaded();

      expect(dialog.getByRole('checkbox', { name: 'Thursday' })).toBeChecked();
      expect(
        dialog.getByRole('checkbox', { name: 'Tuesday' }),
      ).not.toBeChecked();
      // Monday first, Sunday last, as the week reads
      const boxes = [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ].map((name) => dialog.getByRole('checkbox', { name }));
      boxes.slice(1).forEach((box, index) => {
        expect(
          boxes[index].compareDocumentPosition(box) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
      });
    });

    it('should save the days picked, sorted', async () => {
      const saved = captureSave();
      openDialog();
      const dialog = await findLoaded();

      const sunday = dialog.getByRole('checkbox', { name: 'Sunday' });
      const tuesday = dialog.getByRole('checkbox', { name: 'Tuesday' });
      fireEvent.click(sunday);
      fireEvent.click(tuesday);
      await waitFor(() => expect(sunday).toBeChecked());
      await waitFor(() => expect(tuesday).toBeChecked());
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(saved.body).toMatchObject({ weekdays: [0, 2, 4] }),
      );
    });

    it('should not let the user save without any day', async () => {
      openDialog();
      const dialog = await findLoaded();

      const thursday = dialog.getByRole('checkbox', { name: 'Thursday' });
      fireEvent.click(thursday);
      await waitFor(() => expect(thursday).not.toBeChecked());

      expect(
        await dialog.findByText('Pick at least one day'),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });

    it('should use the days the server reports for the user', async () => {
      useSettings({ weekdays: [2, 6] });
      openDialog();
      const dialog = await findLoaded();

      expect(dialog.getByRole('checkbox', { name: 'Tuesday' })).toBeChecked();
      expect(dialog.getByRole('checkbox', { name: 'Saturday' })).toBeChecked();
      expect(
        dialog.getByRole('checkbox', { name: 'Thursday' }),
      ).not.toBeChecked();
    });
  });

  describe('when adding an alias', () => {
    it('should offer it as a name that always asks first, and save both', async () => {
      const saved = captureSave();
      openDialog();
      const dialog = await findLoaded();

      fireEvent.change(
        dialog.getByPlaceholderText('A nickname on the schedule'),
        { target: { value: ' Lexi ' } },
      );
      fireEvent.click(dialog.getByRole('button', { name: 'Add' }));

      const alias = await dialog.findByRole('checkbox', { name: 'Lexi' });
      expect(alias).toHaveAccessibleDescription('Alias · always asks first');
      fireEvent.click(alias);
      await waitFor(() => expect(alias).toBeChecked());
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(saved.body).toEqual({
          weekdays: [4],
          aliases: ['Lexi'],
          names: ['Alex', 'Lexi'],
          trustFirstName: false,
          ownOtherAccounts: false,
        }),
      );
    });

    it('should refuse an alias already added', async () => {
      useSettings({ aliases: ['Lexi'] });
      openDialog();
      const dialog = await findLoaded();

      fireEvent.change(
        dialog.getByPlaceholderText('A nickname on the schedule'),
        { target: { value: 'lexi' } },
      );
      fireEvent.click(dialog.getByRole('button', { name: 'Add' }));

      expect(await dialog.findByText('Already added')).toBeInTheDocument();
    });

    it('should remove an alias and stop looking for it', async () => {
      useSettings({
        aliases: ['Lexi'],
        allowedNames: [
          ...SYNC_SETTINGS_MOCK.allowedNames,
          { name: 'Lexi', kind: 'FIRST', origin: 'ALIAS', verified: false },
        ],
        names: ['Alex', 'Lexi'],
      });
      const saved = captureSave();
      openDialog();
      const dialog = await findLoaded();

      fireEvent.click(
        dialog.getByRole('button', { name: 'Remove alias Lexi' }),
      );
      await waitFor(() =>
        expect(
          dialog.queryByRole('checkbox', { name: 'Lexi' }),
        ).not.toBeInTheDocument(),
      );
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(saved.body).toMatchObject({ aliases: [], names: ['Alex'] }),
      );
    });

    it('should stop offering a new alias after three', async () => {
      useSettings({ aliases: ['Lexi', 'Al', 'Alex R.'] });
      openDialog();
      const dialog = await findLoaded();

      expect(
        dialog.queryByPlaceholderText('A nickname on the schedule'),
      ).not.toBeInTheDocument();
    });
  });

  describe('when choosing to trust the first name', () => {
    it('should save the choice', async () => {
      const saved = captureSave();
      openDialog();
      const dialog = await findLoaded();

      const trust = dialog.getByRole('checkbox', {
        name: 'Import flights that only show my first name',
      });
      expect(trust).not.toBeChecked();
      fireEvent.click(trust);
      await waitFor(() => expect(trust).toBeChecked());
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(saved.body).toMatchObject({ trustFirstName: true }),
      );
    });
  });

  describe('when the other accounts with the same name are also the user', () => {
    it('should save the choice', async () => {
      const saved = captureSave();
      openDialog();
      const dialog = await findLoaded();

      const own = dialog.getByRole('checkbox', {
        name: 'My other accounts with this name are also mine',
      });
      expect(own).not.toBeChecked();
      fireEvent.click(own);
      await waitFor(() => expect(own).toBeChecked());
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(saved.body).toMatchObject({ ownOtherAccounts: true }),
      );
    });
  });

  describe('when saving', () => {
    it('should close once saved', async () => {
      captureSave();
      const onOpenChange = openDialog();
      await findLoaded();

      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(onOpenChange).toHaveBeenCalledWith({ open: false }),
      );
    });

    it('should send an empty list to pause the sync', async () => {
      const saved = captureSave();
      openDialog();
      const dialog = await findLoaded();

      const first = dialog.getByRole('checkbox', {
        name: 'Alex',
      });
      fireEvent.click(first);
      await waitFor(() => expect(first).not.toBeChecked());
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() => expect(saved.body).toMatchObject({ names: [] }));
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
      await findLoaded();

      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() => expect(attempts).toBe(1));
      // Let the rejected save settle: the dialog must stay open for a retry
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled(),
      );
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('should show the reason the server gave when it refuses', async () => {
      server.use(
        http.put(`${API_URL}/sync/settings`, () =>
          HttpResponse.json(
            {
              message: 'The alias "Sam Torres" is the name of another account',
            },
            { status: 400 },
          ),
        ),
      );
      openDialog();
      await findLoaded();

      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(toaster.create).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'error',
            title: 'Could not save',
            description:
              'The alias "Sam Torres" is the name of another account',
          }),
        ),
      );
    });
  });
});

describe('SyncSettings helpers', () => {
  const verified = SYNC_SETTINGS_MOCK.allowedNames;

  it('should add the names a typed surname allows, unverified', () => {
    expect(
      previewNames(
        [{ name: 'Alex', kind: 'FIRST', origin: 'ACCOUNT', verified: true }],
        'Alex',
        'Rivera Gómez',
      ),
    ).toEqual([
      { name: 'Alex', kind: 'FIRST', origin: 'ACCOUNT', verified: true },
      {
        name: 'Alex Rivera Gómez',
        kind: 'FULL',
        origin: 'PROFILE',
        verified: false,
      },
      { name: 'Alex Rivera', kind: 'FULL', origin: 'PROFILE', verified: false },
    ]);
  });

  it('should keep only the verified names without a surname', () => {
    expect(previewNames(verified, 'Alex', '')).toEqual(verified);
  });

  it('should not duplicate names the account already verifies', () => {
    expect(previewNames(verified, 'Alex', 'Rivera')).toEqual(verified);
  });

  it('should add aliases after the other names, skipping repeated ones', () => {
    expect(previewNames(verified, 'Alex', '', ['Lexi', 'alex'])).toEqual([
      ...verified,
      { name: 'Lexi', kind: 'FIRST', origin: 'ALIAS', verified: false },
    ]);
  });

  it('should explain why an alias cannot be added', () => {
    expect(aliasError('Alex R.', [])).toBeNull();
    expect(aliasError('A', [])).toBe('Use 2 to 40 characters');
    expect(aliasError('<b>', [])).toBe(
      'Use letters, numbers, spaces, dots or hyphens',
    );
    expect(aliasError('LEXI', ['Lexi'])).toBe('Already added');
  });

  it('should toggle a weekday keeping the list sorted', () => {
    expect(toggleWeekday([4], 1)).toEqual([1, 4]);
    expect(toggleWeekday([1, 4], 4)).toEqual([1]);
    expect(toggleWeekday([], 0)).toEqual([0]);
  });

  it('should toggle a name keeping the account order', () => {
    const allowed = ['Alex Rivera', 'Alex'];
    expect(toggleName(allowed, ['Alex'], 'Alex Rivera')).toEqual([
      'Alex Rivera',
      'Alex',
    ]);
    expect(toggleName(allowed, ['Alex Rivera', 'Alex'], 'Alex')).toEqual([
      'Alex Rivera',
    ]);
    expect(toggleName(allowed, ['Alex'], 'Sam Torres')).toEqual(['Alex']);
  });
});
