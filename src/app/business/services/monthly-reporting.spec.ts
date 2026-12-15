import {DEFAULT_REPORTING_CONFIGURATION} from '../models/reporting-configuration';
import {WorkWeek} from '../models/work-week';
import {
  aggregateMonthlyReport,
  complementaryRoundMinutes,
  findMonthlyCoverageWarnings
} from './monthly-reporting';

function week(start: string, contract: number, slots: WorkWeek['days'][number]['slots'][] = []): WorkWeek {
  const monday = new Date(`${start}T00:00:00Z`);
  return {
    weeklyContract: contract,
    days: Array.from({length: 7}, (_, index) => {
      const date = new Date(monday);
      date.setUTCDate(date.getUTCDate() + index);
      return {date: date.toISOString().slice(0, 10), slots: slots[index] ?? []};
    })
  };
}

describe('monthly reporting', () => {
  it('uses complementary deterministic rounding and historical week contracts', () => {
    expect(complementaryRoundMinutes([10.4, 10.4, 10.2])).toEqual([11, 10, 10]);

    const weeks = [
      week('2026-11-30', 2100),
      week('2026-12-07', 1800),
      week('2026-12-14', 1800)
    ];
    const report = aggregateMonthlyReport(weeks, 2026, 12, {
      ...DEFAULT_REPORTING_CONFIGURATION,
      monthlyModeOverrides: {'2026-12': 'calendar'}
    });
    expect(report.contractualMinutes).toBe(5280);
  });

  it('attributes overnight work to the owner day and does not double count UUIDs', () => {
    const overnight = week('2026-12-07', 2100, [[{
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      actual: {start: '23:00', end: '01:00'},
      scheduled: {start: '23:00', end: '01:00'}
    }]]);
    const report = aggregateMonthlyReport([overnight], 2026, 12, {
      ...DEFAULT_REPORTING_CONFIGURATION,
      monthlyMode: 'overlap'
    });
    expect(report.actualMinutes).toBe(120);
    expect(report.projectedMinutes).toBe(120);
  });

  it('applies day overrides and shared week historical contracts', () => {
    const report = aggregateMonthlyReport([week('2026-12-07', 1500)], 2026, 12, {
      ...DEFAULT_REPORTING_CONFIGURATION,
      monthlyMode: 'calendar',
      workingDays: [1, 2, 3],
      weekWorkingDayOverrides: {'2026-12-07': [1, 3]}
    });
    expect(report.contractualMinutes).toBe(1500);
  });

  it('detects overlapping weeks and gaps', () => {
    expect(findMonthlyCoverageWarnings([
      week('2026-12-07', 2100),
      week('2026-12-14', 2100)
    ], '2026-12-01', '2026-12-31').every(w => w.type !== 'overlap')).toBeTrue();
    expect(findMonthlyCoverageWarnings([], '2026-12-01', '2026-12-31')[0].type).toBe('gap');
  });
});
