import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {SettingsService} from './settings';
import {StorageService} from './storage';

describe('SettingsService', () => {
  let service: SettingsService;
  let storage: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    storage = TestBed.inject(StorageService);
    storage.reset();
    service = TestBed.inject(SettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('restores and persists default settings', () => {
    service.updateSettings({
      weeklyWorkingMinutes: 1200,
      clockingRounding: 'nearest-quarter',
      monthlyReportingMode: 'full-weeks-last-day',
      defaultWorkingDays: [1, 3, 5]
    });

    service.reset();
    TestBed.tick();

    expect(service.settings()).toEqual({
      weeklyWorkingMinutes: 35 * 60,
      clockingRounding: 'none',
      monthlyReportingMode: 'calendar-month',
      defaultWorkingDays: [1, 2, 3, 4, 5],
      themePreference: 'system',
      absenceAdjustmentPolicies: {}
    });
    expect(storage.get('settings')).toEqual(service.settings());
  });

  it('loads old settings with calendar-month reporting defaults', () => {
    storage.set('settings', {
      weeklyWorkingMinutes: 1800,
      clockingRounding: 'none'
    });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    const reloaded = TestBed.inject(SettingsService);

    expect(reloaded.settings().monthlyReportingMode)
      .toBe('calendar-month');
    expect(reloaded.settings().defaultWorkingDays)
      .toEqual([1, 2, 3, 4, 5]);
    expect(reloaded.settings().themePreference)
      .toBe('system');
  });

  it('persists category absence adjustment policies', () => {
    service.updateAbsenceAdjustmentPolicy('SickLeave', 'absence');
    service.updateAbsenceAdjustmentPolicy('PaidLeave', 'manual');
    TestBed.tick();

    expect(storage.get('settings')).toEqual(jasmine.objectContaining({
      absenceAdjustmentPolicies: {
        SickLeave: 'absence',
        PaidLeave: 'manual'
      }
    }));
  });
});
