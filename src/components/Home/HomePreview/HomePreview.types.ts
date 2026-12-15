export interface PreviewCard {
  type: 'total' | 'individual' | 'shared';
  labelKey: string;
  hours: number;
  minutes: number;
}

export interface PreviewEntry {
  type: 'individual' | 'shared';
  labelKey: string;
  duration: string;
}
