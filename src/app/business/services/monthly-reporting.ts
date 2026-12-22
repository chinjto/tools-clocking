import {Injectable, inject} from '@angular/core';
import {MonthlyReport, MonthlyWeekReport} from '../models/monthly-report';
import {
  MonthlyMode,
  ReportingConfiguration,
  Weekday
} from '../models/reporting-configuration';
import {WorkWeek} from '../models/work-week';
import {SettingsService} from './settings';
import {ReportingConfigurationService} from './reporting-configuration';
import {WorkWeekService} from './work-week';
import {
  addDays,
  addMonths,
  formatDate,
  getMonthKey,
  getReportingCoverageWarnings,
  getReportingPeriod,
  parseDate
} from '../../shared/utils/reporting-period.utils';
import {
  computeNonWorkingDuration,
  computeProjectedDuration,
  computeTotalDuration
} from '../../shared/utils/duration.utils';

function getISOWeekday(date: string): Weekday {
  return (parseDate(date).getDay() || 7) as Weekday;
}

function workingDaysBetween(
  start: string,
  end: string,
  workingDays: Weekday[]
): number {
  let result = 0;

  for (
    let cursor = parseDate(start);
    formatDate(cursor) <= end;
    cursor = addDays(cursor, 1)
  ) {
    if (workingDays.includes(getISOWeekday(formatDate(cursor)))) {
      result++;
    }
  }

  return result;
}

export function calculatePartialContract(
  weeklyContract: number,
  weekStart: string,
  includedStart: string,
  includedEnd: string,
  workingDays: Weekday[]
): number {
  const weekEnd = formatDate(addDays(parseDate(weekStart), 6));
  const includedCount = workingDaysBetween(
    includedStart,
    includedEnd,
    workingDays
  );

  if (includedStart === weekStart && includedEnd === weekEnd) {
    return weeklyContract;
  }

  if (includedStart === weekStart) {
    return Math.floor(
      weeklyContract * includedCount / workingDays.length
    );
  }

  const excludedEnd = formatDate(addDays(parseDate(includedStart), -1));
  const excludedCount = workingDaysBetween(
    weekStart,
    excludedEnd,
    workingDays
  );
  const complementary = Math.floor(
    weeklyContract * excludedCount / workingDays.length
  );

  return weeklyContract - complementary;
}

export function aggregateMonthlyReport(
  weeks: WorkWeek[],
  year: number,
  month: number,
  mode: MonthlyMode,
  defaultWorkingDays: Weekday[],
  configuration: ReportingConfiguration,
  warningPeriods?: {
    previousMode: MonthlyMode;
    nextMode: MonthlyMode;
  }
): MonthlyReport {
  const period = getReportingPeriod(year, month, mode);
  const weekByStart = new Map(
    weeks.map(week => [week.days[0].date, week])
  );
  const reports: MonthlyWeekReport[] = [];

  for (const weekStart of period.weekStarts) {
    const week = weekByStart.get(weekStart);
    if (!week) {
      continue;
    }

    const weekEnd = week.days[6].date;
    const effectiveStart = weekStart < period.start ? period.start : weekStart;
    const effectiveEnd = weekEnd > period.end ? period.end : weekEnd;
    const partial = effectiveStart !== weekStart || effectiveEnd !== weekEnd;
    const days = week.days.filter(day =>
      day.date >= effectiveStart && day.date <= effectiveEnd
    );
    const workingDays =
      configuration.weekWorkingDayOverrides[weekStart] ?? defaultWorkingDays;

    reports.push({
      week,
      weekStart,
      effectiveStart,
      effectiveEnd,
      partial,
      originalScheduledMinutes: computeTotalDuration(
        days.flatMap(day => day.slots.map(slot => slot.scheduled))
      ),
      actualMinutes: computeTotalDuration(
        days.flatMap(day => day.slots.map(slot => slot.actual))
      ),
      absenceMinutes: days.reduce(
        (total, day) =>
          total + computeNonWorkingDuration(
            (day.nonWorkingPeriods ?? []).filter(
              period => period.type !== 'Rest'
            )
          ),
        0
      ),
      scheduledMinutes: computeTotalDuration(
        days.flatMap(day => day.slots.map(slot => slot.scheduled))
      ),
      projectedMinutes: days.reduce(
        (total, day) => total + computeProjectedDuration(day.slots),
        0
      ),
      contractualMinutes: partial
        ? calculatePartialContract(
          week.weeklyContract,
          weekStart,
          effectiveStart,
          effectiveEnd,
          workingDays
        )
        : week.weeklyContract,
      contractualAdjustmentMinutes: days.reduce(
        (total, day) =>
          total + (day.nonWorkingPeriods ?? []).reduce(
            (adjustment, period) =>
              adjustment + period.contractualAdjustmentMinutes,
            0
          ),
        0
      ),
      adjustedContractualMinutes: 0,
      unresolvedAbsence: days.some(day =>
        (day.nonWorkingPeriods ?? []).some(period =>
          period.type !== 'Rest'
          && period.durationMinutes === null
        )
      )
    });
  }

  reports.forEach(week => {
    week.adjustedContractualMinutes = Math.max(
      0,
      week.contractualMinutes - week.contractualAdjustmentMinutes
    );
  });

  const previous = addMonths(year, month, -1);
  const next = addMonths(year, month, 1);
  const previousPeriod = getReportingPeriod(
    previous.year,
    previous.month,
    warningPeriods?.previousMode ?? mode
  );
  const nextPeriod = getReportingPeriod(
    next.year,
    next.month,
    warningPeriods?.nextMode ?? mode
  );
  const warnings = getReportingCoverageWarnings(
    period,
    previousPeriod,
    nextPeriod
  ).map(warning => ({
    ...warning,
    message: warning.type === 'overlap'
      ? 'Adjacent reporting periods overlap. Some days may be counted twice.'
      : 'Adjacent reporting periods have a gap. Some days may not be included.'
  }));

  return {
    period,
    mode,
    weeks: reports,
    warnings,
    originalScheduledMinutes: reports.reduce(
      (total, week) => total + week.originalScheduledMinutes,
      0
    ),
    actualMinutes: reports.reduce(
      (total, week) => total + week.actualMinutes,
      0
    ),
    absenceMinutes: reports.reduce(
      (total, week) => total + week.absenceMinutes,
      0
    ),
    scheduledMinutes: reports.reduce(
      (total, week) => total + week.scheduledMinutes,
      0
    ),
    projectedMinutes: reports.reduce(
      (total, week) => total + week.projectedMinutes,
      0
    ),
    contractualMinutes: reports.reduce(
      (total, week) => total + week.contractualMinutes,
      0
    ),
    contractualAdjustmentMinutes: reports.reduce(
      (total, week) => total + week.contractualAdjustmentMinutes,
      0
    ),
    adjustedContractualMinutes: reports.reduce(
      (total, week) => total + week.adjustedContractualMinutes,
      0
    ),
    unresolvedAbsence: reports.some(week => week.unresolvedAbsence)
  };
}

@Injectable({
  providedIn: 'root'
})
export class MonthlyReportingService {
  private readonly settingsService = inject(SettingsService);
  private readonly configurationService =
    inject(ReportingConfigurationService);
  private readonly workWeekService = inject(WorkWeekService);

  getEffectiveMode(year: number, month: number): MonthlyMode {
    return this.configurationService.configuration()
      .monthlyModeOverrides[getMonthKey(year, month)]
      ?? this.settingsService.settings().monthlyReportingMode
      ?? 'calendar-month';
  }

  getReport(year: number, month: number): MonthlyReport {
    const settings = this.settingsService.settings();
    const configuration = this.configurationService.configuration();
    const mode = this.getEffectiveMode(year, month);
    const previous = addMonths(year, month, -1);
    const next = addMonths(year, month, 1);
    const period = getReportingPeriod(year, month, mode);
    const weeks = period.weekStarts.map(weekStart =>
      this.workWeekService.getWeek(parseDate(weekStart))
    );

    return aggregateMonthlyReport(
      weeks,
      year,
      month,
      mode,
      settings.defaultWorkingDays ?? [1, 2, 3, 4, 5],
      configuration,
      {
        previousMode:
          this.getEffectiveMode(previous.year, previous.month),
        nextMode:
          this.getEffectiveMode(next.year, next.month)
      }
    );
  }
}
