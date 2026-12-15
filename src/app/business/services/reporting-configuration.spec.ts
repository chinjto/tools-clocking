import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {ReportingConfigurationService} from './reporting-configuration';
import {StorageService} from './storage';

describe('ReportingConfigurationService', () => {
  let service: ReportingConfigurationService;
  let storage: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({providers: [provideZonelessChangeDetection()]});
    storage = TestBed.inject(StorageService);
    storage.reset();
    service = TestBed.inject(ReportingConfigurationService);
  });

  it('persists monthly overrides and shared day overrides reactively', () => {
    service.updateMonthlyMode('2026-12', 'iso-weeks');
    service.updateWorkingDays([1, 2, 3, 4]);
    service.updateWeekWorkingDays('2026-12-07', [1, 2, 5]);
    TestBed.tick();

    expect(service.configuration().monthlyModeOverrides['2026-12']).toBe('iso-weeks');
    expect(service.configuration().workingDays).toEqual([1, 2, 3, 4]);
    expect(service.configuration().weekWorkingDayOverrides['2026-12-07']).toEqual([1, 2, 5]);
    expect(storage.get('reportingConfiguration')).toEqual(service.configuration());
  });

  it('never accepts an empty Monday-Friday working-day configuration', () => {
    service.updateWorkingDays([]);
    expect(service.configuration().workingDays).toEqual([1, 2, 3, 4, 5]);
  });

  it('resets reporting configuration and monthly stats are not persisted', () => {
    service.updateMonthlyMode('2026-12', 'iso-weeks');
    service.reset();
    TestBed.tick();

    expect(service.configuration().monthlyMode).toBe('calendar');
    expect(service.configuration().monthlyModeOverrides).toEqual({});
    expect(service.configuration().workingDays).toEqual([1, 2, 3, 4, 5]);
  });
});
