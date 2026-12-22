import {NonWorkingPeriodType} from '../../business/models/non-working-period';
import {DayWarningType} from '../utils/day-status.utils';

export const NON_WORKING_PERIOD_ICONS: Record<
NonWorkingPeriodType,
{iconName: string; label: string}
> = {
  Rest: {
    iconName: 'bed-single',
    label: 'Rest period'
  },
  PaidLeave: {
    iconName: 'plane-takeoff',
    label: 'Paid leave'
  },
  SickLeave: {
    iconName: 'heart-pulse',
    label: 'Sick leave'
  },
  UnpaidLeave: {
    iconName: 'calendar',
    label: 'Unpaid leave'
  },
  PublicHoliday: {
    iconName: 'party-popper',
    label: 'Public holiday'
  },
  OtherAbsence: {
    iconName: 'info',
    label: 'Other absence'
  }
};

export const DAY_WARNING_ICONS: Record<
DayWarningType,
{iconName: string; label: string}
> = {
  'Missing entry': {
    iconName: 'alert-triangle',
    label: 'Missing entry'
  },
  'Missing clocking': {
    iconName: 'alert-triangle',
    label: 'Missing clocking'
  },
  'Incomplete clocking': {
    iconName: 'clock-alert',
    label: 'Incomplete clocking'
  }
};
