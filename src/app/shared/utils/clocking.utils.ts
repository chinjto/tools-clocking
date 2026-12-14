import {ClockingRounding} from '../../business/models/settings';

export function roundClockingDate(
  date: Date,
  rounding: ClockingRounding
): Date {
  const result = new Date(date);

  switch (rounding) {
    case 'nearest-quarter':
      result.setMinutes(
        Math.round(result.getMinutes() / 15) * 15,
        0,
        0
      );
      break;

    case 'none':
      result.setSeconds(0, 0);
      break;
  }

  return result;
}
