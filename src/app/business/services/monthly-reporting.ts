import {WorkWeek} from '../models/work-week';
import {MonthlyReport, MonthlyReportingWarning} from '../models/monthly-report';
import {ReportingConfiguration} from '../models/reporting-configuration';
import {
  addDays,
  getReportingPeriod,
  parseDate,
  toDateString
} from '../../shared/utils/reporting-period.utils';
import {computeDuration} from '../../shared/utils/duration.utils';
import {Injectable} from '@angular/core';

export function complementaryRoundMinutes(values: number[]): number[] {
  const floors = values.map(value => Math.floor(value));
  const remainder = Math.round(values.reduce((sum, value) => sum + value, 0)) - floors.reduce((sum, value) => sum + value, 0);
  const ranked = values
    .map((value, index) => ({index, fraction: value - floors[index]}))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);

  const result = [...floors];
  for (let i = 0; i < remainder; i++) {
    if (ranked[i]) result[ranked[i].index]++;
  }
  return result;
}

function inRange(date: string, start: string, end: string): boolean {
  return date >= start && date <= end;
}

function workingDaysForWeek(
  weekStart: string,
  configuration: ReportingConfiguration
): number[] {
  return configuration.weekWorkingDayOverrides[weekStart] ?? configuration.workingDays;
}

export function aggregateMonthlyReport(
  weeks: WorkWeek[],
  year: number,
  month: number,
  configuration: ReportingConfiguration
): MonthlyReport {
  const key = `${year}-${String(month).padStart(2, '0')}`;
  const mode = configuration.monthlyModeOverrides[key] ?? configuration.monthlyMode;
  const period = getReportingPeriod(year, month, mode);

  let actualMinutes = 0;
  let scheduledMinutes = 0;
  let projectedMinutes = 0;
  const contributions: Record<string, number> = {};
  const seen = new Set<string>();

  for (const week of weeks) {
    const weekStart = week.days[0]?.date;
    if (!weekStart) continue;
    const workingDays = workingDaysForWeek(weekStart, configuration);

    for (const day of week.days) {
      if (!inRange(day.date, period.start, period.end)) continue;

      for (const slot of day.slots) {
        if (seen.has(slot.uuid)) continue;
        seen.add(slot.uuid);

        if (slot.actual?.start && slot.actual.end) {
          actualMinutes += computeDuration(slot.actual) ?? 0;
        }
        if (slot.scheduled?.start && slot.scheduled.end) {
          scheduledMinutes += computeDuration(slot.scheduled) ?? 0;
        }

        const projectedStart = slot.actual?.start || slot.scheduled?.start;
        const projectedEnd = slot.actual?.end || slot.scheduled?.end;
        if (projectedStart && projectedEnd) {
          projectedMinutes += computeDuration({start: projectedStart, end: projectedEnd}) ?? 0;
        }
      }
    }

    const overlapStart = weekStart > period.start ? weekStart : period.start;
    const overlapEnd = week.days[6].date < period.end ? week.days[6].date : period.end;
    if (overlapStart <= overlapEnd) {
      let overlapWorkingDays = 0;
      for (let cursor = parseDate(overlapStart); toDateString(cursor) <= overlapEnd; cursor = addDays(cursor, 1)) {
        const isoDay = cursor.getUTCDay() || 7;
        if (workingDays.includes(isoDay)) overlapWorkingDays++;
      }
      const daysPerWeek = workingDays.length;
      const value = daysPerWeek
        ? week.weeklyContract * overlapWorkingDays / daysPerWeek
        : 0;
      contributions[weekStart] = value;
    }
  }

  const roundedContract = complementaryRoundMinutes(Object.values(contributions));
  Object.keys(contributions).forEach((week, index) => {
    contributions[week] = roundedContract[index];
  });
  const contractualMinutes = roundedContract.reduce((sum, value) => sum + value, 0);

  return {
    actualMinutes,
    scheduledMinutes,
    projectedMinutes,
    contractualMinutes,
    actual: actualMinutes,
    scheduled: scheduledMinutes,
    projected: projectedMinutes,
    contractual: contractualMinutes,
    contributions,
    warnings: findMonthlyCoverageWarnings(weeks, period.start, period.end)
  };
}

export function findMonthlyCoverageWarnings(
  weeks: WorkWeek[],
  start: string,
  end: string
): MonthlyReportingWarning[] {
  const warnings: MonthlyReportingWarning[] = [];
  const ranges = weeks
    .filter(week => week.days.length === 7)
    .map(week => ({
      start: week.days[0].date,
      end: week.days[6].date
    }))
    .sort((a, b) => a.start.localeCompare(b.start));

  for (let i = 1; i < ranges.length; i++) {
    if (ranges[i].start <= ranges[i - 1].end) {
      warnings.push({
        type: 'overlap',
        message: 'Work weeks overlap',
        dates: [ranges[i - 1].start, ranges[i].end]
      });
    }
  }

  let coveredEnd = start;
  for (const range of ranges) {
    if (range.end < start || range.start > end) continue;
    if (range.start > coveredEnd) {
      warnings.push({
        type: 'gap',
        message: 'Reporting period has a gap',
        dates: [coveredEnd > start ? addDays(parseDate(coveredEnd), 1).toISOString().slice(0, 10) : start,
          addDays(parseDate(range.start), -1).toISOString().slice(0, 10)]
      });
    }
    if (range.end > coveredEnd) coveredEnd = range.end;
  }
  if (coveredEnd < end) {
    warnings.push({
      type: 'gap',
      message: 'Reporting period has a gap',
      dates: [coveredEnd > start ? addDays(parseDate(coveredEnd), 1).toISOString().slice(0, 10) : start, end]
    });
  }
  return warnings;
}

export const calculateMonthlyReport = aggregateMonthlyReport;
export const aggregateMonthlyStats = aggregateMonthlyReport;
export const getMonthlyReport = aggregateMonthlyReport;

@Injectable({providedIn: 'root'})
export class MonthlyReportingService {
  aggregate(
    weeks: WorkWeek[],
    year: number,
    month: number,
    configuration: ReportingConfiguration
  ): MonthlyReport {
    return aggregateMonthlyReport(weeks, year, month, configuration);
  }
}
