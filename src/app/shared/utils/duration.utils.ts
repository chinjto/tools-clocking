import {TimeSlot} from '../../business/models/time-slot';
import {WorkSlot} from '../../business/models/work-slot';
import {NonWorkingPeriod} from '../../business/models/non-working-period';
import {WorkDay} from '../../business/models/work-day';
import {getUniqueNonWorkingPeriods} from './non-working-period.utils';

interface ResolvedTotal {
  resolvedMinutes: number;
  unresolved: boolean;
}

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function computeDuration(slot: TimeSlot|undefined): number | null {
  if (!slot || !slot.start || !slot.end) {
    return null;
  }

  return (toMinutes(slot.end) - toMinutes(slot.start) + 1440) % 1440;
}

export function computeTotalDuration(slots: (TimeSlot|undefined)[]): number {
  return slots.reduce(
    (total, slot) => total + (computeDuration(slot) ?? 0),
    0
  );
}

function toRange(slot: TimeSlot | undefined): [number, number] | null {
  if (!slot?.start || !slot.end) {
    return null;
  }

  const start = toMinutes(slot.start);
  const end = toMinutes(slot.end);

  return [
    start,
    end < start ? end + 1440 : end
  ];
}

function intersectionRanges(
  first: [number, number],
  second: [number, number]
): [number, number][] {
  const variants = [
    [second[0] - 1440, second[1] - 1440],
    second,
    [second[0] + 1440, second[1] + 1440]
  ] as [number, number][];

  return variants
    .map(range => [
      Math.max(first[0], range[0]),
      Math.min(first[1], range[1])
    ] as [number, number])
    .filter(range => range[1] > range[0]);
}

function overlapDuration(
  first: [number, number],
  second: [number, number]
): number {
  return intersectionRanges(first, second).reduce(
    (total, range) => total + range[1] - range[0],
    0
  );
}

function unionOverlapDuration(
  work: [number, number],
  periods: NonWorkingPeriod[]
): number {
  const intersections = periods.flatMap(period => {
    if (period.fullDay) {
      return [work];
    }

    const range = toRange(period.timeSlot);
    return range ? intersectionRanges(work, range) : [];
  }).sort((first, second) => first[0] - second[0]);

  return intersections.reduce((result, range) => {
    const last = result.at(-1);
    if (!last || range[0] > last[1]) {
      result.push([...range]);
    } else {
      last[1] = Math.max(last[1], range[1]);
    }

    return result;
  }, [] as [number, number][]).reduce(
    (total, range) => total + range[1] - range[0],
    0
  );
}

export function computeUncoveredScheduledDuration(
  day: WorkDay,
  slot: WorkSlot
): number {
  const work = toRange(slot.scheduled);
  if (!work) {
    return 0;
  }

  const covered = unionOverlapDuration(
    work,
    day.nonWorkingPeriods ?? []
  );

  return Math.max(0, work[1] - work[0] - covered);
}

export function computeProjectedDuration(
  dayOrSlots: WorkDay | WorkSlot[]
): number {
  const day = Array.isArray(dayOrSlots)
    ? {date: '', slots: dayOrSlots}
    : dayOrSlots;

  return day.slots.reduce((total, slot) => {
    const actual = computeDuration(slot.actual);
    if (actual !== null) {
      return total + actual;
    }

    if (slot.cancelled) {
      return total;
    }

    return total + computeUncoveredScheduledDuration(day, slot);
  }, 0);
}

function isManualDuration(period: NonWorkingPeriod): boolean {
  return period.durationResolution === 'manual'
    || (
      period.durationResolution === undefined
      && period.durationMinutes !== null
    );
}

function scheduledSlotsAvailable(day: WorkDay): boolean {
  return day.slots.some(slot => !!toRange(slot.scheduled));
}

function coveredByRest(day: WorkDay, period: NonWorkingPeriod): boolean {
  if (period.fullDay) {
    return (day.nonWorkingPeriods ?? []).some(rest =>
      rest.type === 'Rest' && rest.fullDay
    );
  }

  const range = toRange(period.timeSlot);
  if (!range) {
    return false;
  }

  return (day.nonWorkingPeriods ?? []).some(rest =>
    rest.type === 'Rest'
    && (
      rest.fullDay
      || (() => {
        const restRange = toRange(rest.timeSlot);
        return !!restRange
          && restRange[0] <= range[0]
          && restRange[1] >= range[1];
      })()
    )
  );
}

export function resolveNonWorkingDuration(
  day: WorkDay,
  period: NonWorkingPeriod
): number | null {
  if (isManualDuration(period)) {
    return period.durationMinutes;
  }

  if (period.type === 'Rest') {
    return 0;
  }

  if (period.scheduleKnownNonWorking) {
    return 0;
  }

  if (scheduledSlotsAvailable(day)) {
    if (period.fullDay) {
      return computeTotalDuration(
        day.slots.map(slot => slot.scheduled)
      );
    }

    const periodRange = toRange(period.timeSlot);
    if (periodRange) {
      return day.slots.reduce((total, slot) => {
        const scheduled = toRange(slot.scheduled);
        return total + (
          scheduled ? overlapDuration(scheduled, periodRange) : 0
        );
      }, 0);
    }
  }

  return coveredByRest(day, period) ? 0 : null;
}

export function computeNonWorkingDuration(day: WorkDay): {
  resolvedMinutes: number;
  unresolved: boolean;
} {
  return getUniqueNonWorkingPeriods(day.nonWorkingPeriods ?? [])
    .filter(period => period.type !== 'Rest')
    .reduce<ResolvedTotal>((result, period) => {
      const duration = resolveNonWorkingDuration(day, period);
      return duration === null
        ? {...result, unresolved: true}
        : {
          ...result,
          resolvedMinutes: result.resolvedMinutes + duration
        };
    }, {
      resolvedMinutes: 0,
      unresolved: false
    });
}

export function resolveContractualAdjustment(
  day: WorkDay,
  period: NonWorkingPeriod
): number | null {
  const mode = period.contractualAdjustmentMode
    ?? (
      period.contractualAdjustmentMinutes > 0
        ? 'manual'
        : 'none'
    );

  if (mode === 'absence') {
    return resolveNonWorkingDuration(day, period);
  }

  return mode === 'manual'
    ? period.contractualAdjustmentMinutes
    : 0;
}

export function computeContractualAdjustment(day: WorkDay): {
  resolvedMinutes: number;
  unresolved: boolean;
} {
  return getUniqueNonWorkingPeriods(day.nonWorkingPeriods ?? [])
    .reduce<ResolvedTotal>((result, period) => {
    const adjustment = resolveContractualAdjustment(day, period);
    return adjustment === null
      ? {...result, unresolved: true}
      : {
        ...result,
        resolvedMinutes: result.resolvedMinutes + adjustment
      };
  }, {
    resolvedMinutes: 0,
    unresolved: false
  });
}
