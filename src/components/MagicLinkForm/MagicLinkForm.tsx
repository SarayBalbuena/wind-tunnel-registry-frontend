import { useState } from 'react';
import { Button, Field, Input, Text } from '@chakra-ui/react';
import { useMagicLink } from '@hooks/useMagicLink/useMagicLink';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { LuMail } from 'react-icons/lu';
import styles from './MagicLinkForm.module.css';

interface MagicLinkFormValues {
  email: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MagicLinkForm = () => {
  const { t } = useTranslation();
  const { sendMagicLink, loading, error, reset } = useMagicLink();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MagicLinkFormValues>({ defaultValues: { email: '' } });

  const onSubmit = async ({ email }: MagicLinkFormValues) => {
    if (await sendMagicLink(email)) setSentTo(email);
  };

  const handleUseAnotherEmail = () => {
    setSentTo(null);
    reset();
  };

  if (sentTo) {
    return (
      <div className={styles.magicLinkFormSent} role="status">
        <Text fontWeight="medium">{t('magicLink.checkInbox')}</Text>
        <Text fontSize="sm" color="fg.muted">
          {t('magicLink.sentTo', { email: sentTo })}
        </Text>
        <Button variant="plain" size="sm" onClick={handleUseAnotherEmail}>
          {t('magicLink.useAnotherEmail')}
        </Button>
      </div>
    );
  }

  return (
    <form
      className={styles.magicLinkForm}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <Field.Root invalid={!!errors.email || !!error}>
        <Field.Label srOnly>{t('magicLink.email')}</Field.Label>
        <div className={styles.magicLinkFormRow}>
          <Input
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            size="lg"
            {...register('email', {
              required: t('magicLink.emailRequired'),
              pattern: {
                value: EMAIL_PATTERN,
                message: t('magicLink.emailInvalid'),
              },
            })}
          />
          <Button type="submit" size="lg" rounded="md" loading={loading}>
            <LuMail /> {t('magicLink.emailMeLink')}
          </Button>
        </div>
        {errors.email && (
          <Field.ErrorText>{errors.email.message}</Field.ErrorText>
        )}
        {error && !errors.email && (
          <Field.ErrorText>{t('magicLink.sendFailed')}</Field.ErrorText>
        )}
      </Field.Root>
    </form>
  );
};
