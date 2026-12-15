import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {ReportingConfigurationService} from './reporting-configuration';
import {StorageService} from './storage';

describe('ReportingConfigurationService', () => {
  let service: ReportingConfigurationService;
  let storage: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    storage = TestBed.inject(StorageService);
    storage.reset();
    service = TestBed.inject(ReportingConfigurationService);
  });

  it('persists explicit month and shared week overrides reactively', () => {
    service.setMonthlyModeOverride(
      '2026-12',
      'full-weeks-first-day'
    );
    service.setWeekWorkingDayOverride('2026-12-07', [1, 2, 5, 6, 7]);
    TestBed.tick();

    expect(
      service.configuration().monthlyModeOverrides['2026-12']
    ).toBe('full-weeks-first-day');
    expect(
      service.configuration().weekWorkingDayOverrides['2026-12-07']
    ).toEqual([1, 2, 5, 6, 7]);
    expect(storage.get('reportingConfiguration'))
      .toEqual(service.configuration());
  });

  it('never accepts empty working-day overrides and restores defaults', () => {
    service.setWeekWorkingDayOverride('2026-12-07', []);
    expect(
      service.configuration().weekWorkingDayOverrides['2026-12-07']
    ).toBeUndefined();

    service.setWeekWorkingDayOverride('2026-12-07', [1]);
    service.clearWeekWorkingDayOverride('2026-12-07');
    expect(
      service.configuration().weekWorkingDayOverrides['2026-12-07']
    ).toBeUndefined();
  });

  it('resets all overrides', () => {
    service.setMonthlyModeOverride('2026-12', 'calendar-month');
    service.setWeekWorkingDayOverride('2026-12-07', [1]);
    service.reset();
    TestBed.tick();

    expect(service.configuration()).toEqual({
      monthlyModeOverrides: {},
      weekWorkingDayOverrides: {}
    });
  });
});
