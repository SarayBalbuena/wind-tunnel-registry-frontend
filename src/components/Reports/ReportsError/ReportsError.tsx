import { Box, Text } from '@chakra-ui/react';
import { useTranslation } from 'react-i18next';

export const ReportsError = () => {
  const { t } = useTranslation();

  return (
    <Box
      p={4}
      border="1px solid"
      borderColor="red.200"
      borderRadius="md"
      w="full"
      bg="bg.error"
    >
      <Text color="red.700">{t('reports.error')}</Text>
    </Box>
  );
};
