import React from 'react';
import { Badge, Flex, Icon, IconButton } from '@chakra-ui/react';
import {
  formatEntryDate,
  formatMinutes,
} from '@components/Entries/Entries.helpers.ts';
import {
  type EntriesCardActionsProps,
  type EntriesCardContentProps,
  type EntriesCardDateProps,
  type EntriesCardHeaderProps,
  type EntriesCardMinutesProps,
  type EntriesCardNoteProps,
  type EntriesCardPaymentProps,
  type EntriesCardProps,
  type EntriesCardTypeProps,
} from '@components/Entries/EntriesCard/EntriesCard.types.ts';
import { type EntryCoverageStatus } from '@services/entriesService/entries.service.types.ts';
import { getTimeParts } from '@services/reportsService/utils/reports.utils.ts';
import { getClassNames } from '@services/utils/getClassNames.ts';
import { getVariantClass } from '@services/utils/getVariantClass.ts';
import { useTranslation } from 'react-i18next';
import {
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineUser,
  HiOutlineUsers,
} from 'react-icons/hi2';
import styles from './EntriesCard.module.css';

export const EntriesCard = ({ children, className }: EntriesCardProps) => {
  const entriesContainerClasses = getClassNames({
    [styles.entriesCard]: true,
    [className ?? '']: !!className,
  });
  return <div className={entriesContainerClasses}>{children}</div>;
};

const Header = ({ children }: EntriesCardHeaderProps) => (
  <div className={styles.entriesCardHeader}>{children}</div>
);

const EntryDate = ({ date }: EntriesCardDateProps) => {
  useTranslation(); // re-render when the language changes

  return (
    <time className={styles.entriesCardDate} dateTime={date}>
      {formatEntryDate(date)}
    </time>
  );
};

const TYPE_CONFIG: Record<
  string,
  {
    icon: typeof HiOutlineUser;
    labelKey: string;
    className: string;
  }
> = {
  INDIVIDUAL: {
    icon: HiOutlineUser,
    labelKey: 'entries.type.individual',
    className: styles.entriesCardIndividualBadge,
  },
  DEFAULT: {
    icon: HiOutlineUsers,
    labelKey: 'entries.type.sharedShort',
    className: styles.entriesCardSharedBadge,
  },
};

const Type = ({ type }: EntriesCardTypeProps) => {
  const { t } = useTranslation();
  const config = TYPE_CONFIG[type] ?? TYPE_CONFIG.DEFAULT;
  const label = t(config.labelKey);

  return (
    <Badge
      className={config.className}
      aria-label={t('entries.type.sessionType', { type: label })}
      display="flex"
      alignItems="center"
      gap="1"
      px="2"
      py="0.5"
      borderRadius="full"
    >
      <Icon as={config.icon} />
      {label}
    </Badge>
  );
};

const Content = ({ children }: EntriesCardContentProps) => (
  <div className={styles.entriesCardContent}>{children}</div>
);

const Minutes = ({ minutes }: EntriesCardMinutesProps) => {
  const timeParts = getTimeParts(minutes);
  return (
    <div className={styles.entriesCardTimeValues}>
      {timeParts.map((part) => (
        <React.Fragment key={`${part.value}-${part.unit}`}>
          <span className={styles.entriesCardMinutesValue}>{part.value}</span>
          <span className={styles.entriesCardMinutesUnit}>{part.unit}</span>
        </React.Fragment>
      ))}
    </div>
  );
};

const PAYMENT_LABEL_KEYS: Record<EntryCoverageStatus, string> = {
  PAID: 'entries.payment.paid',
  BONUS: 'entries.payment.bonus',
  PARTIAL: 'entries.payment.partial',
  UNPAID: 'entries.payment.unpaid',
};

const Payment = ({ coverage }: EntriesCardPaymentProps) => {
  const { t } = useTranslation();

  if (!coverage) return null;

  const uncovered = coverage.uncoveredMinutes
    ? ` · ${t('entries.payment.uncovered', { time: formatMinutes(coverage.uncoveredMinutes) })}`
    : '';

  return (
    <span
      className={getClassNames({
        [styles.entriesCardPayment]: true,
        [getVariantClass(styles, 'entriesCard', `payment${coverage.status}`)]:
          true,
      })}
      data-testid="entry-payment"
    >
      {t(PAYMENT_LABEL_KEYS[coverage.status])}
      {uncovered}
    </span>
  );
};

const Note = ({ note }: EntriesCardNoteProps) => {
  if (!note) return null;
  return <p className={styles.entriesCardNote}>{note}</p>;
};

// Rounded tinted icon buttons that lift slightly on hover
const actionButtonStyles = {
  borderRadius: 'lg',
  transition: 'transform 150ms ease, background 150ms ease',
  _hover: { transform: 'translateY(-1px)' },
  _active: { transform: 'translateY(0)' },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    _hover: { transform: 'none' },
  },
};

// Hidden until hover or keyboard focus on pointer devices (see the CSS module)
const Actions = ({ onEdit, onDelete, date }: EntriesCardActionsProps) => {
  const { t } = useTranslation();

  return (
    <Flex gap="1" justify="flex-end" className={styles.entriesCardActions}>
      <IconButton
        variant="subtle"
        colorPalette="blue"
        onClick={onEdit}
        aria-label={t('entries.card.edit', { date })}
        size="sm"
        {...actionButtonStyles}
      >
        <HiOutlinePencil />
      </IconButton>
      <IconButton
        variant="subtle"
        colorPalette="red"
        onClick={onDelete}
        aria-label={t('entries.card.delete', { date })}
        size="sm"
        {...actionButtonStyles}
      >
        <HiOutlineTrash />
      </IconButton>
    </Flex>
  );
};

EntriesCard.Header = Header;
EntriesCard.Date = EntryDate;
EntriesCard.Type = Type;
EntriesCard.Content = Content;
EntriesCard.Minutes = Minutes;
EntriesCard.Payment = Payment;
EntriesCard.Note = Note;
EntriesCard.Actions = Actions;
