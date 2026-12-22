import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  viewChild
} from '@angular/core';
import {DatePipe} from '@angular/common';
import {DurationPipe} from '../../pipes/duration-pipe';
import {MonthlyReportingService} from '../../../business/services/monthly-reporting';
import {SettingsService} from '../../../business/services/settings';
import {ReportingConfigurationService} from '../../../business/services/reporting-configuration';
import {
  getISOWeekNumber,
  getMonthKey,
  parseDate
} from '../../utils/reporting-period.utils';
import {
  MonthlyMode,
  Weekday
} from '../../../business/models/reporting-configuration';
import {MonthlyWeekReport} from '../../../business/models/monthly-report';
import {LucideAlertTriangle, LucideClockAlert} from '@lucide/angular';
import {getDayWarning} from '../../utils/day-status.utils';

@Component({
  selector: 'tile-monthly-overview',
  imports: [DatePipe, DurationPipe, LucideAlertTriangle, LucideClockAlert],
  templateUrl: './monthly-overview.html',
  styleUrl: './monthly-overview.scss'
})
export class MonthlyOverviewTile {
  readonly month = input.required<Date>();
  readonly previousMonth = output<void>();
  readonly nextMonth = output<void>();
  readonly currentMonth = output<void>();
  readonly weekSelected = output<string>();

  private readonly reportingService = inject(MonthlyReportingService);
  private readonly settingsService = inject(SettingsService);
  private readonly configurationService =
    inject(ReportingConfigurationService);
  private readonly configurationDialog =
    viewChild<ElementRef<HTMLDialogElement>>('configurationDialog');

  protected readonly weekdays: {value: Weekday; label: string}[] = [
    {value: 1, label: 'Mon'},
    {value: 2, label: 'Tue'},
    {value: 3, label: 'Wed'},
    {value: 4, label: 'Thu'},
    {value: 5, label: 'Fri'},
    {value: 6, label: 'Sat'},
    {value: 7, label: 'Sun'}
  ];
  protected readonly modeLabels: Record<MonthlyMode, string> = {
    'calendar-month': 'Calendar month',
    'full-weeks-first-day': 'Full weeks — Monday in month',
    'full-weeks-last-day': 'Full weeks — Sunday in month'
  };
  protected readonly settings = this.settingsService.settings;
  protected readonly configuration =
    this.configurationService.configuration;
  protected readonly report = computed(() =>
    this.reportingService.getReport(
      this.month().getFullYear(),
      this.month().getMonth() + 1
    )
  );
  protected readonly monthKey = computed(() =>
    getMonthKey(
      this.month().getFullYear(),
      this.month().getMonth() + 1
    )
  );
  protected readonly monthModeOverride = computed(() =>
    this.configuration().monthlyModeOverrides[this.monthKey()]
  );
  protected readonly partialWeeks = computed(() =>
    this.report().weeks.filter(week => week.partial)
  );
  protected readonly actualDifference = computed(() =>
    this.report().actualMinutes - this.report().adjustedContractualMinutes
  );
  protected readonly projectedDifference = computed(() =>
    this.report().projectedMinutes - this.report().adjustedContractualMinutes
  );
  protected readonly displayedDifference = computed(() =>
    this.isComplete() ? this.actualDifference() : this.projectedDifference()
  );
  protected readonly progressScale = computed(() =>
    Math.max(
      1,
      this.report().actualMinutes,
      this.report().projectedMinutes,
      this.report().adjustedContractualMinutes
    )
  );
  protected readonly actualProgressWidth = computed(() =>
    this.report().actualMinutes / this.progressScale() * 100
  );
  protected readonly projectedProgressWidth = computed(() =>
    this.report().projectedMinutes / this.progressScale() * 100
  );
  protected readonly contractProgressPosition = computed(() =>
    this.report().adjustedContractualMinutes / this.progressScale() * 100
  );
  protected readonly isCurrentMonth = computed(() => {
    const current = new Date();
    return current.getFullYear() === this.month().getFullYear()
      && current.getMonth() === this.month().getMonth();
  });

  protected readonly isComplete = computed(() => {
    const today = new Date().toLocaleDateString('sv-SE');
    return this.report().period.end < today
      && !this.report().unresolvedAbsence
      && !this.report().weeks.some(week =>
        this.weekDays(week).some(day => !!getDayWarning(day, today))
      );
  });

  protected readonly isIncomplete = computed(() => {
    const today = new Date().toLocaleDateString('sv-SE');
    return this.report().weeks.some(week =>
      this.weekDays(week).some(day => !!getDayWarning(day, today))
    );
  });

  protected openConfiguration(): void {
    this.configurationDialog()?.nativeElement.showModal();
  }

  protected closeConfiguration(): void {
    this.configurationDialog()?.nativeElement.close();
  }

  protected selectMode(mode: MonthlyMode | 'inherited'): void {
    if (mode === 'inherited') {
      this.configurationService.clearMonthlyModeOverride(this.monthKey());
    } else {
      this.configurationService.setMonthlyModeOverride(
        this.monthKey(),
        mode
      );
    }
  }

  protected weekWorkingDays(week: MonthlyWeekReport): Weekday[] {
    return this.configuration()
      .weekWorkingDayOverrides[week.weekStart]
      ?? this.settings().defaultWorkingDays
      ?? [1, 2, 3, 4, 5];
  }

  protected toggleWeekday(week: MonthlyWeekReport, day: Weekday): void {
    const selected = this.weekWorkingDays(week);
    const updated = selected.includes(day)
      ? selected.filter(value => value !== day)
      : [...selected, day].sort((a, b) => a - b);

    this.configurationService.setWeekWorkingDayOverride(
      week.weekStart,
      updated
    );
  }

  protected hasWeekOverride(week: MonthlyWeekReport): boolean {
    return !!this.configuration()
      .weekWorkingDayOverrides[week.weekStart];
  }

  protected restoreWeekDefaults(week: MonthlyWeekReport): void {
    this.configurationService.clearWeekWorkingDayOverride(
      week.weekStart
    );
  }

  protected weekNumber(weekStart: string): number {
    return getISOWeekNumber(parseDate(weekStart));
  }

  protected modeLabel(mode: MonthlyMode): string {
    return this.modeLabels[mode];
  }

  protected weekComplete(week: MonthlyWeekReport): boolean {
    const today = new Date().toLocaleDateString('sv-SE');
    return week.effectiveEnd < today
      && !week.unresolvedAbsence
      && !this.weekIncomplete(week);
  }

  protected weekIncomplete(week: MonthlyWeekReport): boolean {
    const today = new Date().toLocaleDateString('sv-SE');
    return this.weekDays(week).some(day => !!getDayWarning(day, today));
  }

  protected weekBalance(week: MonthlyWeekReport): number {
    return this.weekComplete(week)
      ? week.actualMinutes - week.adjustedContractualMinutes
      : week.projectedMinutes - week.adjustedContractualMinutes;
  }

  private weekDays(week: MonthlyWeekReport) {
    return week.week.days.filter(day =>
      day.date >= week.effectiveStart
      && day.date <= week.effectiveEnd
    );
  }
}
