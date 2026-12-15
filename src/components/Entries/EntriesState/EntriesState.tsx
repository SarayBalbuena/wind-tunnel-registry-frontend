import { Button } from '@chakra-ui/react';
import { getClassNames } from '@services/utils/getClassNames.ts';
import { useTranslation } from 'react-i18next';
import { LuPlus } from 'react-icons/lu';
import styles from './EntriesState.module.css';
import { type EntriesStateProps } from './EntriesState.types.ts';

export const EntriesState = ({ variant, onAction }: EntriesStateProps) => {
  const { t } = useTranslation();

  return (
    <div
      className={getClassNames({
        [styles.entriesState]: true,
        [styles.entriesStateError]: variant === 'error',
      })}
      role={variant === 'error' ? 'alert' : undefined}
    >
      <svg
        className={styles.entriesStateArt}
        viewBox="0 0 88 64"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M2 14 C 24 4, 40 24, 60 14 S 80 10, 86 16" />
        <path d="M2 32 C 22 44, 44 20, 64 32 S 80 40, 86 30" />
        <path d="M2 50 C 26 42, 40 58, 62 48 S 80 46, 86 52" />
      </svg>
      <h3 className={styles.entriesStateTitle}>
        {t(`entries.state.${variant}.title`)}
      </h3>
      <p className={styles.entriesStateText}>
        {t(`entries.state.${variant}.text`)}
      </p>
      <Button
        size="sm"
        colorPalette={variant === 'error' ? 'red' : 'blue'}
        variant={variant === 'noMatch' ? 'outline' : 'solid'}
        onClick={onAction}
      >
        {variant === 'empty' && <LuPlus />}
        {t(`entries.state.${variant}.action`)}
      </Button>
    </div>
  );
};
