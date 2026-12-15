import {
  getISOWeekNumber,
  getISOWeekStart,
  getReportingPeriod,
  navigateReportingPeriod
} from './reporting-period.utils';

describe('reporting period utilities', () => {
  it('handles December 2026 calendar, ISO, and overlap modes', () => {
    expect(getReportingPeriod(2026, 12, 'calendar').start).toBe('2026-12-01');
    expect(getReportingPeriod(2026, 12, 'iso-weeks').start).toBe('2026-11-30');
    expect(getReportingPeriod(2026, 12, 'iso-weeks').end).toBe('2027-01-03');
    expect(getReportingPeriod(2026, 12, 'overlap').end).toBe('2026-12-31');
  });

  it('handles leap years and year boundaries', () => {
    expect(getReportingPeriod(2028, 2, 'calendar').end).toBe('2028-02-29');
    expect(navigateReportingPeriod(2026, 12, 1, 'calendar').month).toBe(1);
    expect(navigateReportingPeriod(2026, 12, 1, 'calendar').year).toBe(2027);
  });

  it('returns 4 or 5 ISO weeks and ISO year boundaries', () => {
    expect(getReportingPeriod(2026, 12, 'iso-weeks').weekStarts.length).toBe(5);
    expect(getReportingPeriod(2027, 1, 'iso-weeks').weekStarts.length).toBe(5);
    expect(getISOWeekStart(new Date(Date.UTC(2026, 11, 31))).toISOString().slice(0, 10)).toBe('2026-12-28');
    expect(getISOWeekNumber(new Date(Date.UTC(2026, 11, 31)))).toBe(53);
  });
});
