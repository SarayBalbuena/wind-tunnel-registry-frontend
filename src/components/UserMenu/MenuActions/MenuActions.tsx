import { useNavigate } from 'react-router-dom';
import { Text } from '@chakra-ui/react';
import { LanguageSelector } from '@components/UserMenu/LanguageSelector/LanguageSelector.tsx';
import { ColorModeIcon, useColorMode } from '@components/ui/color-mode';
import { MenuItem, MenuSeparator } from '@components/ui/menu';
import { useLogout } from '@hooks/useLogout/useLogout.ts';
import { useSyncSettings } from '@hooks/useSyncSettings/useSyncSettings.ts';
import { useTranslation } from 'react-i18next';
import { LuArrowLeftRight, LuCalendarSync, LuLogOut } from 'react-icons/lu';

interface MenuActionsProps {
  onOpenSyncSettings: () => void;
}

export const MenuActions = ({ onOpenSyncSettings }: MenuActionsProps) => {
  const { t } = useTranslation();
  const { colorMode, toggleColorMode } = useColorMode();
  const { handleLogout } = useLogout();
  const navigate = useNavigate();
  const { settings } = useSyncSettings();

  return (
    <>
      <MenuItem value="data" onClick={() => navigate('/data')}>
        <LuArrowLeftRight />
        <Text>{t('userMenu.importExport')}</Text>
      </MenuItem>

      {settings?.available && (
        <MenuItem value="sync" onClick={onOpenSyncSettings}>
          <LuCalendarSync />
          <Text>{t('userMenu.scheduleSync')}</Text>
        </MenuItem>
      )}

      <MenuItem
        value="theme"
        onClick={(e) => {
          e.preventDefault();
          toggleColorMode();
        }}
      >
        <ColorModeIcon />
        <Text>
          {colorMode === 'light'
            ? t('userMenu.darkTheme')
            : t('userMenu.lightTheme')}
        </Text>
      </MenuItem>

      <MenuSeparator />

      <LanguageSelector />

      <MenuSeparator />

      <MenuItem
        value="logout"
        onClick={handleLogout}
        color="red.600"
        _dark={{ color: 'red.400' }}
      >
        <LuLogOut />
        <Text>{t('userMenu.logout')}</Text>
      </MenuItem>
    </>
  );
};
