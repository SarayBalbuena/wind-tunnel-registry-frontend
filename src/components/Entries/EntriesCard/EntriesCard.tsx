import React from 'react';
import { Badge, Flex, Icon, IconButton } from '@chakra-ui/react';
import { formatEntryDate } from '@components/Entries/Entries.helpers.ts';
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

const EntryDate = ({ date }: EntriesCardDateProps) => (
  <time className={styles.entriesCardDate} dateTime={date}>
    {formatEntryDate(date)}
  </time>
);

const TYPE_CONFIG: Record<
  string,
  {
    icon: typeof HiOutlineUser;
    label: string;
    className: string;
  }
> = {
  INDIVIDUAL: {
    icon: HiOutlineUser,
    label: '1-on-1',
    className: styles.entriesCardIndividualBadge,
  },
  DEFAULT: {
    icon: HiOutlineUsers,
    label: 'group',
    className: styles.entriesCardSharedBadge,
  },
};

const Type = ({ type }: EntriesCardTypeProps) => {
  const config = TYPE_CONFIG[type] ?? TYPE_CONFIG.DEFAULT;

  return (
    <Badge
      className={config.className}
      aria-label={`Session type: ${config.label}`}
      display="flex"
      alignItems="center"
      gap="1"
      px="2"
      py="0.5"
      borderRadius="full"
    >
      <Icon as={config.icon} />
      {config.label}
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

const PAYMENT_LABELS: Record<EntryCoverageStatus, string> = {
  PAID: 'Paid',
  BONUS: 'Free session',
  PARTIAL: 'Partly paid',
  UNPAID: 'Unpaid',
};

const Payment = ({ coverage }: EntriesCardPaymentProps) => {
  if (!coverage) return null;

  const uncovered = coverage.uncoveredMinutes
    ? ` · ${getTimeParts(coverage.uncoveredMinutes)
        .map((part) => `${part.value} ${part.unit}`)
        .join(' ')} uncovered`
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
      {PAYMENT_LABELS[coverage.status]}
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
const Actions = ({ onEdit, onDelete, date }: EntriesCardActionsProps) => (
  <Flex gap="1" justify="flex-end" className={styles.entriesCardActions}>
    <IconButton
      variant="subtle"
      colorPalette="blue"
      onClick={onEdit}
      aria-label={`Edit flight from ${date}`}
      size="sm"
      {...actionButtonStyles}
    >
      <HiOutlinePencil />
    </IconButton>
    <IconButton
      variant="subtle"
      colorPalette="red"
      onClick={onDelete}
      aria-label={`Delete flight from ${date}`}
      size="sm"
      {...actionButtonStyles}
    >
      <HiOutlineTrash />
    </IconButton>
  </Flex>
);

EntriesCard.Header = Header;
EntriesCard.Date = EntryDate;
EntriesCard.Type = Type;
EntriesCard.Content = Content;
EntriesCard.Minutes = Minutes;
EntriesCard.Payment = Payment;
EntriesCard.Note = Note;
EntriesCard.Actions = Actions;
