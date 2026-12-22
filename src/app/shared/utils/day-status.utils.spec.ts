import {getDayWarning} from './day-status.utils';
import {WorkDay} from '../../business/models/work-day';

function day(value: Partial<WorkDay> & Pick<WorkDay, 'date'>): WorkDay {
  return {
    date: value.date,
    slots: value.slots ?? [],
    nonWorkingPeriods: value.nonWorkingPeriods ?? []
  };
}

describe('day status warnings', () => {
  const today = '2026-12-10';

  it('does not warn current and future days', () => {
    expect(getDayWarning(day({date: today}), today)).toBeNull();
    expect(getDayWarning(day({date: '2026-12-11'}), today)).toBeNull();
  });

  it('marks incomplete clocking before any other warning', () => {
    expect(getDayWarning(day({
      date: '2026-12-09',
      slots: [{
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        actual: {start: '09:00', end: ''}
      }]
    }), today)).toBe('Incomplete clocking');
  });

  it('marks missing scheduled clocking when unresolved', () => {
    expect(getDayWarning(day({
      date: '2026-12-09',
      slots: [{
        uuid: '123e4567-e89b-12d3-a456-426614174001',
        scheduled: {start: '09:00', end: '17:00'}
      }]
    }), today)).toBe('Missing clocking');
  });

  it('does not warn cancelled scheduled slots without actual clocking', () => {
    expect(getDayWarning(day({
      date: '2026-12-09',
      slots: [{
        uuid: '123e4567-e89b-12d3-a456-426614174001',
        scheduled: {start: '09:00', end: '17:00'},
        cancelled: true
      }]
    }), today)).toBeNull();
  });

  it('uses missing entry for unresolved empty past days', () => {
    expect(getDayWarning(day({
      date: '2026-12-09',
      slots: []
    }), today)).toBe('Missing entry');
  });

  it('considers full-day rest as resolved', () => {
    expect(getDayWarning(day({
      date: '2026-12-09',
      slots: [],
      nonWorkingPeriods: [{
        uuid: '123e4567-e89b-12d3-a456-426614174010',
        type: 'Rest',
        fullDay: true,
        durationMinutes: 0,
        contractualAdjustmentMinutes: 0
      }]
    }), today)).toBeNull();
  });

  it('does not report an absent day as a missing entry', () => {
    expect(getDayWarning(day({
      date: '2026-12-09',
      slots: [],
      nonWorkingPeriods: [{
        uuid: '123e4567-e89b-12d3-a456-426614174011',
        type: 'SickLeave',
        fullDay: true,
        durationResolution: 'automatic',
        durationMinutes: null,
        contractualAdjustmentMode: 'none',
        contractualAdjustmentMinutes: 0
      }]
    }), today)).toBeNull();
  });
});
