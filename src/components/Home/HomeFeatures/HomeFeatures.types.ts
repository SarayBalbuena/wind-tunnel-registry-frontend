import { type IconType } from 'react-icons';

export interface Feature {
  id: 'log' | 'totals' | 'fix';
  icon: IconType;
  type: 'individual' | 'shared' | 'total';
}

export interface Step {
  id: 'signIn' | 'addFlight' | 'watch';
}
