import {WorkDay} from '../../business/models/work-day';

export type DayWarningType =
  | 'Missing entry'
  | 'Missing clocking'
  | 'Incomplete clocking';

function isPastDay(date: string, today: string): boolean {
  return date < today;
}

function hasResolvedNonWorkingPeriod(day: WorkDay): boolean {
  return (day.nonWorkingPeriods ?? []).some(period =>
    period.fullDay
    || period.durationMinutes !== null
    || !!period.timeSlot?.start
    || !!period.timeSlot?.end
  );
}

function hasIncompleteActualClocking(day: WorkDay): boolean {
  return day.slots.some(slot => {
    const start = !!slot.actual?.start;
    const end = !!slot.actual?.end;
    return start !== end;
  });
}

function hasMissingScheduledClocking(day: WorkDay): boolean {
  const resolvedByDeclaration = hasResolvedNonWorkingPeriod(day);

  if (resolvedByDeclaration) {
    return false;
  }

  return day.slots.some(slot =>
    !slot.cancelled
    && !!slot.scheduled?.start
    && !!slot.scheduled?.end
    && !(slot.actual?.start && slot.actual?.end)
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
    && !hasResolvedNonWorkingPeriod(day)
    && !hasCancelledScheduledSlot(day)
  ) {
    return 'Missing entry';
  }

  return null;
}
