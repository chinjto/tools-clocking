import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {APP_VERSION} from '../../shared/constants/app.constants';
import {WorkWeek} from '../models/work-week';
import {DataManagementService} from './data-management';
import {SettingsService} from './settings';
import {StorageService} from './storage';
import {WorkWeekService} from './work-week';
import {ReportingConfigurationService} from './reporting-configuration';

describe('DataManagementService', () => {
  let service: DataManagementService;
  let settings: SettingsService;
  let storage: StorageService;
  let weeks: WorkWeekService;
  let reporting: ReportingConfigurationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    storage = TestBed.inject(StorageService);
    storage.reset();
    localStorage.removeItem('another-app:data');
    service = TestBed.inject(DataManagementService);
    settings = TestBed.inject(SettingsService);
    weeks = TestBed.inject(WorkWeekService);
    reporting = TestBed.inject(ReportingConfigurationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('resets Clocking data without affecting other applications', () => {
    const week: WorkWeek = {
      weeklyContract: 1200,
      days: Array.from({length: 7}, (_, index) => ({
        date: `2025-01-${String(index + 6).padStart(2, '0')}`,
        slots: []
      }))
    };

    settings.updateSettings({
      weeklyWorkingMinutes: 1200,
      clockingRounding: 'nearest-quarter',
      monthlyReportingMode: 'full-weeks-first-day',
      defaultWorkingDays: [1, 2, 3]
    });
    weeks.updateWeek(week);
    storage.set('onboarding-acknowledged', true);
    storage.set('future-feature', {enabled: true});
    localStorage.setItem('another-app:data', 'keep me');

    service.resetData();
    TestBed.tick();

    expect(settings.settings()).toEqual({
      weeklyWorkingMinutes: 35 * 60,
      clockingRounding: 'none',
      monthlyReportingMode: 'calendar-month',
      defaultWorkingDays: [1, 2, 3, 4, 5],
      absenceAdjustmentPolicies: {},
      themePreference: 'system'
    });
    expect(weeks.getWeeks()).toEqual([]);
    expect(reporting.configuration()).toEqual({
      monthlyModeOverrides: {},
      weekWorkingDayOverrides: {}
    });
    expect(weeks.getCurrentWeek().weeklyContract).toBe(35 * 60);
    expect(storage.get('future-feature')).toBeUndefined();
    expect(storage.get('onboarding-acknowledged')).toBeUndefined();
    expect(storage.get<[string, WorkWeek][]>('weeks')).toEqual([]);
    expect(storage.get('settings')).toEqual(settings.settings());
    expect(storage.getMetadata()).toEqual({
      appVersion: APP_VERSION,
      schemaVersion: 1
    });
    expect(localStorage.getItem('another-app:data')).toBe('keep me');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    const reloadedStorage = TestBed.inject(StorageService);
    const reloadedSettings = TestBed.inject(SettingsService);
    const reloadedWeeks = TestBed.inject(WorkWeekService);
    TestBed.tick();

    expect(reloadedSettings.settings()).toEqual(settings.settings());
    expect(reloadedWeeks.getWeeks()).toEqual([]);
    expect(TestBed.inject(ReportingConfigurationService).configuration())
      .toEqual(reporting.configuration());
    expect(reloadedStorage.getMetadata()).toEqual(storage.getMetadata());
  });

  it('does not overwrite onboarding acknowledgement when importing a backup', () => {
    storage.set('onboarding-acknowledged', true);
    storage.set('onboarding-required', true);

    service.importData({
      appVersion: APP_VERSION,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      settings: {
        weeklyWorkingMinutes: 7 * 60,
        clockingRounding: 'nearest-quarter'
      },
      weeks: []
    }, 'replace');

    expect(storage.get<boolean>('onboarding-acknowledged')).toBeTrue();
    expect(storage.get<boolean>('onboarding-required')).toBeTrue();
  });

  it('imports old backups and optional reporting configuration', () => {
    reporting.setMonthlyModeOverride(
      '2026-12',
      'full-weeks-first-day'
    );

    service.importData({
      appVersion: APP_VERSION,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      settings: {
        weeklyWorkingMinutes: 7 * 60,
        clockingRounding: 'none'
      },
      weeks: []
    }, 'replace');

    expect(reporting.configuration().monthlyModeOverrides).toEqual({});

    service.importData({
      appVersion: APP_VERSION,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      settings: {
        weeklyWorkingMinutes: 7 * 60,
        clockingRounding: 'nearest-quarter'
      },
      reportingConfiguration: {
        monthlyModeOverrides: {
          '2026-12': 'full-weeks-first-day'
        },
        weekWorkingDayOverrides: {'2026-12-07': [1, 2, 3]}
      },
      weeks: []
    }, 'replace');

    expect(reporting.configuration().monthlyModeOverrides['2026-12'])
      .toBe('full-weeks-first-day');
  });

  it('keeps local settings and overrides when merging weeks', () => {
    settings.updateMonthlyReportingMode('full-weeks-last-day');
    reporting.setMonthlyModeOverride('2026-12', 'calendar-month');

    service.importData({
      appVersion: APP_VERSION,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      settings: {
        weeklyWorkingMinutes: 1800,
        clockingRounding: 'none',
        monthlyReportingMode: 'full-weeks-first-day',
        defaultWorkingDays: [1]
      },
      reportingConfiguration: {
        monthlyModeOverrides: {
          '2027-01': 'full-weeks-first-day'
        },
        weekWorkingDayOverrides: {}
      },
      weeks: []
    }, 'merge');

    expect(settings.settings().monthlyReportingMode)
      .toBe('full-weeks-last-day');
    expect(reporting.configuration().monthlyModeOverrides)
      .toEqual({'2026-12': 'calendar-month'});
  });

  it('includes reporting settings and overrides in exported backups',
    async () => {
      let blob: Blob | undefined;
      settings.updateMonthlyReportingMode('full-weeks-last-day');
      settings.updateDefaultWorkingDays([1, 2, 3, 6, 7]);
      reporting.setMonthlyModeOverride(
        '2026-12',
        'calendar-month'
      );
      reporting.setWeekWorkingDayOverride(
        '2026-12-28',
        [1, 2, 3]
      );
      spyOn(URL, 'createObjectURL').and.callFake(value => {
        blob = value as Blob;
        return 'blob:clocking-backup';
      });
      spyOn(HTMLAnchorElement.prototype, 'click');

      service.exportData();
      const backup = JSON.parse(await blob!.text());

      expect(backup.settings.monthlyReportingMode)
        .toBe('full-weeks-last-day');
      expect(backup.settings.defaultWorkingDays)
        .toEqual([1, 2, 3, 6, 7]);
      expect(backup.reportingConfiguration).toEqual(
        reporting.configuration()
      );
    }
  );

  it('exports and imports absence accounting policies', async () => {
    settings.updateAbsenceAdjustmentPolicy('SickLeave', 'absence');
    let blob: Blob | undefined;
    spyOn(URL, 'createObjectURL').and.callFake(value => {
      blob = value as Blob;
      return 'blob:clocking-backup';
    });
    spyOn(HTMLAnchorElement.prototype, 'click');

    service.exportData();
    const backup = JSON.parse(await blob!.text());
    expect(backup.settings.absenceAdjustmentPolicies)
      .toEqual({SickLeave: 'absence'});

    settings.updateAbsenceAdjustmentPolicy('SickLeave', 'none');
    service.importData(backup, 'replace');
    expect(settings.settings().absenceAdjustmentPolicies)
      .toEqual({SickLeave: 'absence'});
  });
});
