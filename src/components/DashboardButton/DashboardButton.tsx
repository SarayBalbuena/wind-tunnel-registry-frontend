import { useNavigate } from 'react-router-dom';
import { Button } from '@chakra-ui/react';
import { useTranslation } from 'react-i18next';

export const DashboardButton = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <Button
      onClick={() => navigate('/dashboard')}
      colorPalette="blue"
      size="lg"
      rounded="md"
    >
      {t('home.goToDashboard')}
    </Button>
  );
};
