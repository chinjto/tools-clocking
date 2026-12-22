import {NonWorkingPeriod} from '../../business/models/non-working-period';
import {WorkDay} from '../../business/models/work-day';
import {WorkSlot} from '../../business/models/work-slot';

function toMinutes(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

function range(period: NonWorkingPeriod): [number, number] | null {
  if (period.fullDay) {
    return [0, 1440];
  }

  if (!period.timeSlot?.start || !period.timeSlot.end) {
    return null;
  }

  const start = toMinutes(period.timeSlot.start);
  const end = toMinutes(period.timeSlot.end);

  return [
    start,
    end < start ? end + 1440 : end
  ];
}

export function nonWorkingPeriodsOverlap(
  first: NonWorkingPeriod,
  second: NonWorkingPeriod
): boolean {
  if (first.uuid === second.uuid) {
    return false;
  }

  const firstRange = range(first);
  const secondRange = range(second);

  if (!firstRange || !secondRange) {
    return false;
  }

  const overlaps = (left: [number, number], right: [number, number]) =>
    left[0] < right[1] && right[0] < left[1];

  return overlaps(firstRange, secondRange)
    || overlaps(firstRange, [
      secondRange[0] - 1440,
      secondRange[1] - 1440
    ])
    || overlaps(firstRange, [
      secondRange[0] + 1440,
      secondRange[1] + 1440
    ]);
}

export function getNonWorkingPeriodConflict(
  day: WorkDay,
  candidate: NonWorkingPeriod
): NonWorkingPeriod | undefined {
  return (day.nonWorkingPeriods ?? []).find(period =>
    nonWorkingPeriodsOverlap(period, candidate)
  );
}

export function getConflictingNonWorkingPeriodUuids(day: WorkDay): Set<string> {
  const result = new Set<string>();
  const periods = day.nonWorkingPeriods ?? [];

  periods.forEach((period, index) => {
    periods.slice(index + 1).forEach(other => {
      if (nonWorkingPeriodsOverlap(period, other)) {
        result.add(period.uuid);
        result.add(other.uuid);
      }
    });
  });

  return result;
}

export function getUniqueNonWorkingPeriods(
  periods: NonWorkingPeriod[]
): NonWorkingPeriod[] {
  return periods.filter((period, index) =>
    !periods
      .slice(0, index)
      .some(previous => nonWorkingPeriodsOverlap(previous, period))
  );
}

export function fullyCoversSlot(
  slot: WorkSlot,
  periods: NonWorkingPeriod[]
): NonWorkingPeriod | undefined {
  if (!slot.scheduled?.start || !slot.scheduled.end) {
    return undefined;
  }

  const scheduledStart = toMinutes(slot.scheduled.start);
  const scheduledEndRaw = toMinutes(slot.scheduled.end);
  const scheduledEnd = scheduledEndRaw < scheduledStart
    ? scheduledEndRaw + 1440
    : scheduledEndRaw;
  const candidates = periods.flatMap(period => {
    const periodRange = range(period);
    if (!periodRange) {
      return [];
    }

    return [
      periodRange,
      [periodRange[0] - 1440, periodRange[1] - 1440],
      [periodRange[0] + 1440, periodRange[1] + 1440]
    ].map(item => ({
      period,
      range: item as [number, number]
    })).filter(item =>
      item.range[0] < scheduledEnd && item.range[1] > scheduledStart
    );
  });
  const merged = candidates
    .map(candidate => candidate.range)
    .sort((first, second) => first[0] - second[0])
    .reduce((result, item) => {
      const last = result.at(-1);
      if (!last || item[0] > last[1]) {
        result.push([...item]);
      } else {
        last[1] = Math.max(last[1], item[1]);
      }
      return result;
    }, [] as [number, number][]);

  return merged.some(item =>
    item[0] <= scheduledStart && item[1] >= scheduledEnd
  ) ? candidates[0]?.period : undefined;
}
