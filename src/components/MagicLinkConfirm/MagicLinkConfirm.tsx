import {
  Link as RouterLink,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { Button, Text } from '@chakra-ui/react';
import { useVerifyMagicLink } from '@hooks/useVerifyMagicLink/useVerifyMagicLink';
import { useTranslation } from 'react-i18next';
import styles from './MagicLinkConfirm.module.css';

/**
 * The emailed link only opens this page; the login happens on button click
 * (POST), so mail scanners that prefetch links can't use up the token.
 */
export const MagicLinkConfirm = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { verify, loading, error } = useVerifyMagicLink();

  const handleContinue = async () => {
    if (token && (await verify(token)))
      navigate('/dashboard', { replace: true });
  };

  if (!token || error) {
    return (
      <div className={styles.magicLinkConfirmCard}>
        <Text role="alert" color="fg.error">
          {t('auth.invalidLink')}
        </Text>
        <Button asChild variant="outline">
          <RouterLink to="/">{t('auth.requestNewLink')}</RouterLink>
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.magicLinkConfirmCard}>
      <Text fontWeight="medium">{t('auth.readyToLogIn')}</Text>
      <Text fontSize="sm" color="fg.muted">
        {t('auth.confirmLogIn')}
      </Text>
      <Button onClick={handleContinue} loading={loading}>
        {t('auth.continueToLogIn')}
      </Button>
    </div>
  );
};
