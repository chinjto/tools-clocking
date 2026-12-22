import {NonWorkingPeriod} from '../../business/models/non-working-period';
import {WorkDay} from '../../business/models/work-day';
import {
  fullyCoversSlot,
  getConflictingNonWorkingPeriodUuids,
  getNonWorkingPeriodConflict,
  getUniqueNonWorkingPeriods
} from './non-working-period.utils';

function period(
  uuid: string,
  value: Partial<NonWorkingPeriod> = {}
): NonWorkingPeriod {
  return {
    uuid,
    type: 'SickLeave',
    fullDay: true,
    durationResolution: 'automatic',
    durationMinutes: null,
    contractualAdjustmentMode: 'none',
    contractualAdjustmentMinutes: 0,
    ...value
  };
}

describe('non-working period validation', () => {
  it('rejects multiple full-day declarations for one day', () => {
    const day: WorkDay = {
      date: '2026-12-08',
      slots: [],
      nonWorkingPeriods: [period('one')]
    };

    expect(getNonWorkingPeriodConflict(day, period('two'))).toBeDefined();
  });

  it('rejects a partial period overlapping a full-day period', () => {
    const day: WorkDay = {
      date: '2026-12-08',
      slots: [],
      nonWorkingPeriods: [period('one')]
    };

    expect(getNonWorkingPeriodConflict(day, period('two', {
      fullDay: false,
      timeSlot: {start: '09:00', end: '12:00'}
    }))).toBeDefined();
  });

  it('allows multiple non-overlapping partial-day declarations', () => {
    const day: WorkDay = {
      date: '2026-12-08',
      slots: [],
      nonWorkingPeriods: [period('one', {
        fullDay: false,
        timeSlot: {start: '09:00', end: '12:00'}
      })]
    };

    expect(getNonWorkingPeriodConflict(day, period('two', {
      fullDay: false,
      timeSlot: {start: '13:00', end: '17:00'}
    }))).toBeUndefined();
  });

  it('does not report an edited declaration as conflicting with itself', () => {
    const existing = period('one');
    const day: WorkDay = {
      date: '2026-12-08',
      slots: [],
      nonWorkingPeriods: [existing]
    };

    expect(getNonWorkingPeriodConflict(day, existing)).toBeUndefined();
  });

  it('deduplicates invalid imported declarations for calculations', () => {
    const first = period('one', {
      durationResolution: 'manual',
      durationMinutes: 480
    });
    const duplicate = period('two', {
      durationResolution: 'manual',
      durationMinutes: 480
    });
    const day: WorkDay = {
      date: '2026-12-08',
      slots: [],
      nonWorkingPeriods: [first, duplicate]
    };

    expect(getUniqueNonWorkingPeriods(day.nonWorkingPeriods!))
      .toEqual([first]);
    expect(getConflictingNonWorkingPeriodUuids(day))
      .toEqual(new Set(['one', 'two']));
  });

  it('detects full scheduled coverage without requiring exact times', () => {
    const slot = {
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      scheduled: {start: '18:00', end: '22:00'}
    };
    const leave = period('one', {
      fullDay: false,
      timeSlot: {start: '18:00', end: '23:00'}
    });

    expect(fullyCoversSlot(slot, [leave])).toBe(leave);
  });

  it('does not mark a partially covered scheduled slot as fully covered', () => {
    const slot = {
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      scheduled: {start: '18:00', end: '22:00'}
    };
    const leave = period('one', {
      fullDay: false,
      timeSlot: {start: '19:00', end: '21:00'}
    });

    expect(fullyCoversSlot(slot, [leave])).toBeUndefined();
  });

  it('recognizes adjacent declarations that collectively cover a slot', () => {
    const slot = {
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      scheduled: {start: '09:00', end: '17:00'}
    };
    const morning = period('one', {
      fullDay: false,
      timeSlot: {start: '09:00', end: '13:00'}
    });
    const afternoon = period('two', {
      type: 'PaidLeave',
      fullDay: false,
      timeSlot: {start: '13:00', end: '17:00'}
    });

    expect(fullyCoversSlot(slot, [morning, afternoon])).toBe(morning);
  });
});
