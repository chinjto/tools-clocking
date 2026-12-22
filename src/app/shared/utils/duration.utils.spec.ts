import {
  computeContractualAdjustment,
  computeNonWorkingDuration,
  computeProjectedDuration,
  resolveContractualAdjustment,
  resolveNonWorkingDuration
} from './duration.utils';
import {WorkSlot} from '../../business/models/work-slot';
import {WorkDay} from '../../business/models/work-day';
import {NonWorkingPeriod} from '../../business/models/non-working-period';

function scheduledDay(
  nonWorkingPeriods: NonWorkingPeriod[] = [],
  slots: WorkSlot[] = [{
    uuid: '123e4567-e89b-12d3-a456-426614174000',
    scheduled: {start: '09:00', end: '17:00'}
  }]
): WorkDay {
  return {
    date: '2026-12-08',
    slots,
    nonWorkingPeriods
  };
}

function absence(
  value: Partial<NonWorkingPeriod> = {}
): NonWorkingPeriod {
  return {
    uuid: '123e4567-e89b-12d3-a456-426614174001',
    type: 'SickLeave',
    fullDay: true,
    durationResolution: 'automatic',
    durationMinutes: null,
    contractualAdjustmentMode: 'none',
    contractualAdjustmentMinutes: 0,
    ...value
  };
}

describe('duration utils', () => {
  it('excludes cancelled scheduled slots from projected duration', () => {
    const slots: WorkSlot[] = [
      {
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        scheduled: {start: '09:00', end: '17:00'},
        cancelled: true
      }
    ];

    expect(computeProjectedDuration(slots)).toBe(0);
  });

  it('keeps actual duration in projection even if the slot is marked cancelled', () => {
    const slots: WorkSlot[] = [
      {
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        scheduled: {start: '09:00', end: '17:00'},
        actual: {start: '09:00', end: '12:00'},
        cancelled: true
      }
    ];

    expect(computeProjectedDuration(slots)).toBe(180);
  });

  it('excludes full-day absence from projected scheduled duration', () => {
    const day = scheduledDay([absence()]);

    expect(computeProjectedDuration(day)).toBe(0);
    expect(resolveNonWorkingDuration(day, day.nonWorkingPeriods![0]))
      .toBe(480);
    expect(day.slots[0].scheduled).toEqual({start: '09:00', end: '17:00'});
  });

  it('excludes only the scheduled portion covered by a partial absence', () => {
    const day = scheduledDay([
      absence({
        fullDay: false,
        timeSlot: {start: '13:00', end: '17:00'}
      })
    ]);

    expect(computeProjectedDuration(day)).toBe(240);
    expect(resolveNonWorkingDuration(day, day.nonWorkingPeriods![0]))
      .toBe(240);
  });

  it('does not double-count overlapping partial absences', () => {
    const day = scheduledDay([
      absence({
        fullDay: false,
        timeSlot: {start: '12:00', end: '16:00'}
      }),
      absence({
        uuid: '123e4567-e89b-12d3-a456-426614174002',
        type: 'PaidLeave',
        fullDay: false,
        timeSlot: {start: '14:00', end: '17:00'}
      })
    ]);

    expect(computeProjectedDuration(day)).toBe(180);
  });

  it('preserves actual duration when an absence covers the schedule', () => {
    const day = scheduledDay([absence()], [{
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      scheduled: {start: '09:00', end: '17:00'},
      actual: {start: '09:00', end: '12:00'}
    }]);

    expect(computeProjectedDuration(day)).toBe(180);
    expect(day.slots[0].actual).toEqual({start: '09:00', end: '12:00'});
  });

  it('resolves a known rest day to zero without treating empty schedules as rest', () => {
    const knownRest = scheduledDay([
      absence({type: 'Rest'}),
      absence({
        uuid: '123e4567-e89b-12d3-a456-426614174002',
        type: 'SickLeave'
      })
    ], []);
    const unknown = scheduledDay([absence()], []);

    expect(resolveNonWorkingDuration(
      knownRest,
      knownRest.nonWorkingPeriods![1]
    )).toBe(0);
    expect(resolveNonWorkingDuration(
      unknown,
      unknown.nonWorkingPeriods![0]
    )).toBeNull();
    expect(computeNonWorkingDuration(unknown)).toEqual({
      resolvedMinutes: 0,
      unresolved: true
    });
  });

  it('distinguishes explicit zero and manual duration overrides', () => {
    const zero = absence({
      durationResolution: 'manual',
      durationMinutes: 0
    });
    const override = absence({
      durationResolution: 'manual',
      durationMinutes: 330
    });
    const emptyDay = scheduledDay([zero, override], []);

    expect(resolveNonWorkingDuration(emptyDay, zero)).toBe(0);
    expect(resolveNonWorkingDuration(emptyDay, override)).toBe(330);
  });

  it('can reuse resolved absence duration as an independent adjustment', () => {
    const period = absence({contractualAdjustmentMode: 'absence'});
    const day = scheduledDay([period]);

    expect(resolveNonWorkingDuration(day, period)).toBe(480);
    expect(resolveContractualAdjustment(day, period)).toBe(480);

    period.contractualAdjustmentMode = 'manual';
    period.contractualAdjustmentMinutes = 120;
    expect(resolveContractualAdjustment(day, period)).toBe(120);
  });

  it('does not double imported overlapping absence or adjustment values', () => {
    const first = absence({
      durationResolution: 'manual',
      durationMinutes: 480,
      contractualAdjustmentMode: 'absence'
    });
    const duplicate = absence({
      uuid: '123e4567-e89b-12d3-a456-426614174002',
      durationResolution: 'manual',
      durationMinutes: 480,
      contractualAdjustmentMode: 'absence'
    });
    const day = scheduledDay([first, duplicate]);

    expect(computeNonWorkingDuration(day)).toEqual({
      resolvedMinutes: 480,
      unresolved: false
    });
    expect(computeContractualAdjustment(day)).toEqual({
      resolvedMinutes: 480,
      unresolved: false
    });
  });

  it('resolves an absence on a known non-working day to zero', () => {
    const period = absence({scheduleKnownNonWorking: true});
    const day = scheduledDay([period], []);

    expect(resolveNonWorkingDuration(day, period)).toBe(0);
    expect(computeNonWorkingDuration(day)).toEqual({
      resolvedMinutes: 0,
      unresolved: false
    });
  });
});
