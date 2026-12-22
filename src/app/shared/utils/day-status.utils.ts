import {WorkDay} from '../../business/models/work-day';
import {
  computeUncoveredScheduledDuration
} from './duration.utils';

export type DayWarningType =
  | 'Missing entry'
  | 'Missing clocking'
  | 'Incomplete clocking';

function isPastDay(date: string, today: string): boolean {
  return date < today;
}

function hasNonWorkingDeclaration(day: WorkDay): boolean {
  return (day.nonWorkingPeriods?.length ?? 0) > 0;
}

function hasIncompleteActualClocking(day: WorkDay): boolean {
  return day.slots.some(slot => {
    const start = !!slot.actual?.start;
    const end = !!slot.actual?.end;
    return start !== end;
  });
}

function hasMissingScheduledClocking(day: WorkDay): boolean {
  return day.slots.some(slot =>
    !slot.cancelled
    && !!slot.scheduled?.start
    && !!slot.scheduled?.end
    && !(slot.actual?.start && slot.actual?.end)
    && computeUncoveredScheduledDuration(day, slot) > 0
  );
}

function hasAnyActualClocking(day: WorkDay): boolean {
  return day.slots.some(slot => !!slot.actual?.start || !!slot.actual?.end);
}

function hasCancelledScheduledSlot(day: WorkDay): boolean {
  return day.slots.some(slot =>
    !!slot.cancelled
    && !!slot.scheduled?.start
    && !!slot.scheduled?.end
  );
}

export function getDayWarning(
  day: WorkDay,
  today: string
): DayWarningType | null {
  if (!isPastDay(day.date, today)) {
    return null;
  }

  if (hasIncompleteActualClocking(day)) {
    return 'Incomplete clocking';
  }

  if (hasMissingScheduledClocking(day)) {
    return 'Missing clocking';
  }

  if (
    !hasAnyActualClocking(day)
    && !hasNonWorkingDeclaration(day)
    && !hasCancelledScheduledSlot(day)
  ) {
    return 'Missing entry';
  }

  return null;
}
