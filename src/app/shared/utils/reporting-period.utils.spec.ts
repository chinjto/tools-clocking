import {
  addMonths,
  getISOWeekNumber,
  getReportingCoverageWarnings,
  getReportingPeriod,
  getWeekStart,
  parseDate,
  formatDate
} from './reporting-period.utils';

describe('reporting period utilities', () => {
  it('calculates all December 2026 reporting modes', () => {
    expect(getReportingPeriod(2026, 12, 'calendar-month'))
      .toEqual(jasmine.objectContaining({
        start: '2026-12-01',
        end: '2026-12-31'
      }));
    expect(getReportingPeriod(2026, 12, 'full-weeks-first-day'))
      .toEqual(jasmine.objectContaining({
        start: '2026-12-07',
        end: '2027-01-03'
      }));
    expect(getReportingPeriod(2026, 12, 'full-weeks-last-day'))
      .toEqual(jasmine.objectContaining({
        start: '2026-11-30',
        end: '2026-12-27'
      }));
  });

  it('handles leap years, month boundaries, and year transitions', () => {
    expect(getReportingPeriod(2028, 2, 'calendar-month').end)
      .toBe('2028-02-29');
    expect(addMonths(2026, 12, 1)).toEqual({year: 2027, month: 1});
    expect(addMonths(2027, 1, -1)).toEqual({year: 2026, month: 12});
  });

  it('returns four or five complete weeks and ISO week boundaries', () => {
    expect(
      getReportingPeriod(2026, 12, 'full-weeks-first-day')
        .weekStarts.length
    ).toBe(4);
    expect(
      getReportingPeriod(2027, 1, 'full-weeks-first-day')
        .weekStarts.length
    ).toBe(4);
    expect(
      getReportingPeriod(2027, 3, 'full-weeks-first-day')
        .weekStarts.length
    ).toBe(5);
    expect(formatDate(getWeekStart(parseDate('2026-12-31'))))
      .toBe('2026-12-28');
    expect(getISOWeekNumber(parseDate('2026-12-31'))).toBe(53);
    expect(getISOWeekNumber(parseDate('2027-01-04'))).toBe(1);
  });

  it('detects mode overlaps and gaps without modifying periods', () => {
    const current = getReportingPeriod(
      2026,
      12,
      'full-weeks-first-day'
    );
    const previous = getReportingPeriod(
      2026,
      11,
      'full-weeks-first-day'
    );
    const next = getReportingPeriod(
      2027,
      1,
      'calendar-month'
    );

    expect(getReportingCoverageWarnings(current, previous, next))
      .toEqual([jasmine.objectContaining({type: 'overlap'})]);
    expect(current.start).toBe('2026-12-07');
    expect(current.end).toBe('2027-01-03');

    const calendar = getReportingPeriod(
      2026,
      12,
      'calendar-month'
    );
    const gapNext = getReportingPeriod(
      2027,
      1,
      'full-weeks-first-day'
    );
    expect(getReportingCoverageWarnings(
      calendar,
      getReportingPeriod(2026, 11, 'calendar-month'),
      gapNext
    )).toEqual([jasmine.objectContaining({type: 'gap'})]);
  });
});
