import { useNavigate } from 'react-router-dom';
import { Text } from '@chakra-ui/react';
import { LanguageSelector } from '@components/UserMenu/LanguageSelector/LanguageSelector.tsx';
import { ColorModeIcon, useColorMode } from '@components/ui/color-mode';
import { MenuItem, MenuSeparator } from '@components/ui/menu';
import { useLogout } from '@hooks/useLogout/useLogout.ts';
import { useSyncSettings } from '@hooks/useSyncSettings/useSyncSettings.ts';
import { LuArrowLeftRight, LuCalendarSync, LuLogOut } from 'react-icons/lu';

interface MenuActionsProps {
  onOpenSyncSettings: () => void;
}

export const MenuActions = ({ onOpenSyncSettings }: MenuActionsProps) => {
  const { colorMode, toggleColorMode } = useColorMode();
  const { handleLogout } = useLogout();
  const navigate = useNavigate();
  const { settings } = useSyncSettings();

  return (
    <>
      <MenuItem value="data" onClick={() => navigate('/data')}>
        <LuArrowLeftRight />
        <Text>Import / export</Text>
      </MenuItem>

      {settings?.available && (
        <MenuItem value="sync" onClick={onOpenSyncSettings}>
          <LuCalendarSync />
          <Text>Schedule sync</Text>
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
        <Text>{colorMode === 'light' ? 'Dark Theme' : 'Light Theme'}</Text>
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
        <Text>Logout</Text>
      </MenuItem>
    </>
  );
};
