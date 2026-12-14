import { type EntryType } from '@services/entriesService/entries.service.types.ts';

export interface FlightDetailsResponse {
  totalMinutes: number;
  flightDetails: FlightDetailsByType[];
}

export interface MappedFlightDetailsResponse extends FlightDetailsResponse {
  minutesByType: Record<string, number>;
  cards: ReportsCard[];
}

export interface ReportsCard {
  label: string;
  description?: string;
  value: number;
  type: 'individual' | 'shared' | 'total';
  timeParts: { value: number; unit: string }[];
}

export type FlightDetailsByType = {
  type: string;
  minutes: number;
};

export type PaymentUnit = 'MINUTES' | 'SESSIONS';

/** Coverage of one entry type, computed by the backend from entries and purchases. */
export interface PaymentStatusByType {
  type: EntryType;
  /** Individual flights are measured in minutes, group flights in sessions. */
  unit: PaymentUnit;
  flown: number;
  covered: number;
  uncovered: number;
  /** Units still available in packs. */
  packRemaining: number;
  amountPaid: number;
  /** `null` when some uncovered units have no known price. */
  amountOwed: number | null;
}

export interface PaymentStatusResponse {
  byType: PaymentStatusByType[];
}
