import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {computeProjectedDuration, computeTotalDuration} from '../../shared/utils/duration.utils';
import {WorkWeek} from '../models/work-week';
import {StorageService} from './storage';
import {WorkWeekService} from './work-week';

describe('WorkWeekService', () => {
  let service: WorkWeekService;
  let storage: StorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    service = TestBed.inject(WorkWeekService);
    storage = TestBed.inject(StorageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('updates clock-out durations with an immutable week', () => {
    const clockIn = new Date(2025, 0, 6, 9, 0);
    const clockOut = new Date(2025, 0, 6, 17, 0);
    const openedWeek = service.clock(clockIn);
    const openedDay = openedWeek.days[0];
    const openedSlot = openedDay.slots[0];

    expect(service.isClockedIn(clockIn)).toBeTrue();

    const completedWeek = service.clock(clockOut);
    const completedDay = completedWeek.days[0];
    const completedSlot = completedDay.slots[0];
    const actualDuration = computeTotalDuration(
      completedWeek.days.flatMap(day =>
        day.slots.flatMap(slot => slot.actual)
      )
    );
    const projectedDuration = completedWeek.days.reduce(
      (total, day) => total + computeProjectedDuration(day.slots),
      0
    );

    expect(completedWeek).not.toBe(openedWeek);
    expect(completedDay).not.toBe(openedDay);
    expect(completedSlot).not.toBe(openedSlot);
    expect(completedSlot.actual).not.toBe(openedSlot.actual);
    expect(completedSlot.actual?.end).toBe('17:00');
    expect(actualDuration).toBe(480);
    expect(projectedDuration).toBe(480);
    expect(service.isClockedIn(clockOut)).toBeFalse();

    TestBed.tick();
    const persistedWeeks = storage.get<[string, WorkWeek][]>('weeks');
    const persistedWeek = persistedWeeks?.at(-1)?.[1];

    expect(persistedWeek).toEqual(completedWeek);
  });
});
