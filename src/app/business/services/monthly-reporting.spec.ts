import {DEFAULT_REPORTING_CONFIGURATION} from '../models/reporting-configuration';
import {WorkWeek} from '../models/work-week';
import {
  aggregateMonthlyReport,
  calculatePartialContract
} from './monthly-reporting';
import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {MonthlyReportingService} from './monthly-reporting';
import {StorageService} from './storage';
import {WorkWeekService} from './work-week';
import {SettingsService} from './settings';
import {ReportingConfigurationService} from './reporting-configuration';

function week(
  start: string,
  contract: number,
  slots: WorkWeek['days'][number]['slots'][] = []
): WorkWeek {
  const monday = new Date(`${start}T00:00:00`);
  return {
    weeklyContract: contract,
    days: Array.from({length: 7}, (_, index) => {
      const date = new Date(monday);
      date.setDate(date.getDate() + index);
      return {
        date: [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, '0'),
          String(date.getDate()).padStart(2, '0')
        ].join('-'),
        slots: slots[index] ?? []
      };
    })
  };
}

describe('monthly reporting', () => {
  const configuration = {
    ...DEFAULT_REPORTING_CONFIGURATION,
    monthlyModeOverrides: {},
    weekWorkingDayOverrides: {}
  };

  it('uses each historical weekly contract without prorating full weeks', () => {
    const report = aggregateMonthlyReport(
      [
        week('2026-12-07', 1800),
        week('2026-12-14', 2100),
        week('2026-12-21', 1500),
        week('2026-12-28', 1200)
      ],
      2026,
      12,
      'full-weeks-first-day',
      [1, 2, 3, 4, 5],
      configuration
    );

    expect(report.contractualMinutes).toBe(6600);
    expect(report.weeks.map(item => item.contractualMinutes))
      .toEqual([1800, 2100, 1500, 1200]);
  });

  it('prorates partial calendar weeks with complementary rounding', () => {
    const first = calculatePartialContract(
      2101,
      '2026-11-30',
      '2026-11-30',
      '2026-11-30',
      [1, 2, 3, 4, 5]
    );
    const last = calculatePartialContract(
      2101,
      '2026-11-30',
      '2026-12-01',
      '2026-12-06',
      [1, 2, 3, 4, 5]
    );
    expect(first + last).toBe(2101);

    const december = aggregateMonthlyReport(
      [
        week('2026-11-30', 2100),
        week('2026-12-07', 2100),
        week('2026-12-14', 2100),
        week('2026-12-21', 2100),
        week('2026-12-28', 2100)
      ],
      2026,
      12,
      'calendar-month',
      [1, 2, 3, 4, 5],
      configuration
    );
    expect(december.weeks.map(item => item.contractualMinutes))
      .toEqual([1680, 2100, 2100, 2100, 1680]);
    expect(december.contractualMinutes).toBe(9660);
  });

  it('uses explicit shared boundary-week working-day overrides', () => {
    const report = aggregateMonthlyReport(
      [week('2026-11-30', 2100)],
      2026,
      12,
      'calendar-month',
      [1, 2, 3, 4, 5],
      {
        ...configuration,
        weekWorkingDayOverrides: {'2026-11-30': [1, 2, 3]}
      }
    );

    expect(report.weeks[0].contractualMinutes).toBe(1400);
  });

  it('keeps overnight work on its owning day at reporting boundaries', () => {
    const slot = {
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      actual: {start: '23:00', end: '02:00'},
      scheduled: {start: '23:00', end: '02:00'}
    };
    const weeks = [
      week('2026-12-28', 2100, [[], [], [], [slot]])
    ];
    const report = aggregateMonthlyReport(
      weeks,
      2026,
      12,
      'calendar-month',
      [1, 2, 3, 4, 5],
      configuration
    );

    expect(report.actualMinutes).toBe(180);
    expect(report.projectedMinutes).toBe(180);
  });

  it('does not duplicate or lose days with consecutive equal modes', () => {
    const december = aggregateMonthlyReport(
      [week('2026-11-30', 2100), week('2026-12-28', 2100)],
      2026,
      12,
      'calendar-month',
      [1, 2, 3, 4, 5],
      configuration
    );

    expect(december.warnings).toEqual([]);
  });

  it('reacts to clocking and configuration changes without persisting views', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    const storage = TestBed.inject(StorageService);
    storage.reset();
    const weeks = TestBed.inject(WorkWeekService);
    const settings = TestBed.inject(SettingsService);
    const reporting = TestBed.inject(ReportingConfigurationService);
    const service = TestBed.inject(MonthlyReportingService);

    service.getReport(2026, 12);
    expect(weeks.getWeeks()).toEqual([]);
    expect(storage.get('weeks') ?? []).toEqual([]);

    weeks.clock(new Date(2026, 11, 15, 9, 0));
    weeks.clock(new Date(2026, 11, 15, 17, 0));
    expect(service.getReport(2026, 12).actualMinutes).toBe(480);

    settings.updateDefaultWorkingDays([1]);
    settings.updateMonthlyReportingMode('full-weeks-first-day');
    reporting.setMonthlyModeOverride('2026-12', 'calendar-month');
    expect(service.getReport(2026, 12).contractualMinutes).toBe(8400);
    expect(service.getReport(2026, 12).mode).toBe('calendar-month');

    reporting.clearMonthlyModeOverride('2026-12');
    expect(service.getReport(2026, 12).mode)
      .toBe('full-weeks-first-day');
  });

  it('separates absence duration from contractual adjustments', () => {
    const report = aggregateMonthlyReport(
      [
        week(
          '2026-12-07',
          2100,
          [[
            {
              uuid: '123e4567-e89b-12d3-a456-426614174000',
              scheduled: {start: '09:00', end: '17:00'},
              cancelled: true
            }
          ]]
        )
      ].map(workWeek => ({
        ...workWeek,
        days: workWeek.days.map((day, index) =>
          index === 0
            ? {
              ...day,
              nonWorkingPeriods: [{
                uuid: '123e4567-e89b-12d3-a456-426614174001',
                type: 'PaidLeave',
                fullDay: true,
                durationMinutes: 480,
                contractualAdjustmentMinutes: 120
              }]
            }
            : day
        )
      })),
      2026,
      12,
      'full-weeks-first-day',
      [1, 2, 3, 4, 5],
      configuration
    );

    expect(report.absenceMinutes).toBe(480);
    expect(report.contractualAdjustmentMinutes).toBe(120);
    expect(report.adjustedContractualMinutes).toBe(
      report.contractualMinutes - 120
    );
    expect(report.projectedMinutes).toBe(0);
    expect(report.weeks[0].unresolvedAbsence).toBeFalse();
  });
});
