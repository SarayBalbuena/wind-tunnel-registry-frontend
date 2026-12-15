import { useSearchParams } from 'react-router-dom';
import { Text } from '@chakra-ui/react';
import { LoginButton } from '@components/LoginButton/LoginButton';
import { MagicLinkForm } from '@components/MagicLinkForm/MagicLinkForm';
import { useTranslation } from 'react-i18next';
import styles from './LoginOptions.module.css';

export const MAGIC_LINK_ERROR = 'magic_link_invalid';

export const LoginOptions = () => {
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const hasMagicLinkError = searchParams.get('error') === MAGIC_LINK_ERROR;

  return (
    <div className={styles.loginOptions}>
      {hasMagicLinkError && (
        <Text role="alert" color="fg.error" fontSize="sm">
          {t('auth.invalidLinkRequestNew')}
        </Text>
      )}
      <LoginButton />
      <div className={styles.loginOptionsDivider} aria-hidden="true">
        <span>{t('auth.or')}</span>
      </div>
      <MagicLinkForm />
    </div>
  );
};
