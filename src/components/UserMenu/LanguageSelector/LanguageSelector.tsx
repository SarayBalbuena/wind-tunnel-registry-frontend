import {
  MenuItemGroup,
  MenuRadioItem,
  MenuRadioItemGroup,
} from '@components/ui/menu';
import { useTranslation } from 'react-i18next';
import {
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
} from '@/i18n/i18n.helpers.ts';
import { changeLanguage } from '@/i18n/i18n.ts';

export const LanguageSelector = () => {
  const { t, i18n } = useTranslation();

  return (
    <MenuItemGroup title={t('language.label')}>
      <MenuRadioItemGroup
        value={i18n.resolvedLanguage ?? ''}
        onValueChange={({ value }) => {
          if (isSupportedLanguage(value)) void changeLanguage(value);
        }}
      >
        {SUPPORTED_LANGUAGES.map((language) => (
          <MenuRadioItem key={language} value={language}>
            {t(`language.names.${language}`)}
          </MenuRadioItem>
        ))}
      </MenuRadioItemGroup>
    </MenuItemGroup>
  );
};
