import {Component, computed, ElementRef, input, model, output, signal, viewChildren} from '@angular/core';
import {WorkDay} from '../../../business/models/work-day';
import {
  computeContractualAdjustment,
  computeNonWorkingDuration,
  computeProjectedDuration,
  computeTotalDuration
} from '../../utils/duration.utils';
import {WorkWeek} from '../../../business/models/work-week';
import {WorkDayTile} from '../work-day/work-day';
import {DatePipe} from '@angular/common';
import {DurationPipe} from '../../pipes/duration-pipe';
import {DayWarningType, getDayWarning} from '../../utils/day-status.utils';
import {NonWorkingPeriodType} from '../../../business/models/non-working-period';
import {
  LucideAlertTriangle,
  LucideBedSingle,
  LucideCalendar,
  LucideClockAlert,
  LucideEllipsisVertical,
  LucideHeartPulse,
  LucideInfo,
  LucidePartyPopper,
  LucidePlaneTakeoff
} from '@lucide/angular';
import {DAY_WARNING_ICONS} from '../../constants/non-working-icons';
import {
  fullyCoversSlot,
  getConflictingNonWorkingPeriodUuids
} from '../../utils/non-working-period.utils';

@Component({
  selector: 'tile-work-week',
  imports: [
    WorkDayTile,
    DatePipe,
    DurationPipe,
    LucideBedSingle,
    LucidePlaneTakeoff,
    LucideHeartPulse,
    LucideCalendar,
    LucidePartyPopper,
    LucideInfo,
    LucideAlertTriangle,
    LucideClockAlert,
    LucideEllipsisVertical
  ],
  templateUrl: './work-week.html',
  styleUrl: './work-week.scss',
})
export class WorkWeekTile {

  readonly week = model.required<WorkWeek>();
  readonly previousWeek = output<void>();
  readonly nextWeek = output<void>();
  readonly currentWeek = output<void>();
  readonly planningMode = input<boolean>(false);
  readonly copyPlanning = output<void>();
  protected readonly days = computed(() => this.week().days);
  protected readonly weeklyContract = computed(() => this.week().weeklyContract);
  protected readonly contractHours = computed(() => Math.floor(this.weeklyContract() / 60));
  protected readonly contractMinutes = computed(() => this.weeklyContract() % 60);
  protected readonly today = signal(new Date().toLocaleDateString('sv-SE'));
  protected readonly weeklyProgress = computed(() => {
    const contract = this.weeklyContract();
    return contract > 0 ? this.weeklyDuration() / contract * 100 : 0;
  });
  protected readonly weeklyProgressWidth = computed(() => Math.min(100, Math.max(0, this.weeklyProgress())));
  protected readonly cumulativeDurations = computed(() => {
    let total = 0;
    return this.week().days.map(day => {
      total += computeTotalDuration(
        day.slots.flatMap(slot => slot.actual)
      );
      return total;
    });
  });
  protected readonly cumulativeScheduledDurations = computed(() => {
    let total = 0;
    return this.days().map(day => {
      total += computeTotalDuration(
        day.slots.flatMap(slot => slot.scheduled)
      );
      return total;
    });
  });

  protected updateWorkDay(updatedDay: WorkDay): void {
    this.week.update(week => ({
      ...week,
      days: week.days.map(day =>
        day.date === updatedDay.date ? updatedDay : day
      )
    }));
  }

  protected readonly weeklyDuration = computed(() =>
    computeTotalDuration(
      this.week().days.flatMap(day => day.slots.flatMap(slot => slot.actual))
    )
  );

  protected readonly weeklyScheduledDuration = computed(() =>
    computeTotalDuration(
      this.days().flatMap(day =>
        day.slots.flatMap(slot => slot.scheduled)
      )
    )
  );

  protected readonly weeklyProjectedDuration = computed(() =>
    this.days().reduce(
      (total, day) =>
        total + computeProjectedDuration(day),
      0
    )
  );

  protected readonly weeklyAbsenceDuration = computed(() =>
    this.days().reduce(
      (total, day) =>
        total + computeNonWorkingDuration(day).resolvedMinutes,
      0
    )
  );

  protected readonly weeklyContractAdjustment = computed(() =>
    this.days().reduce(
      (total, day) =>
        total + computeContractualAdjustment(day).resolvedMinutes,
      0
    )
  );

  protected readonly weeklyUnresolved = computed(() =>
    this.days().some(day =>
      computeNonWorkingDuration(day).unresolved
      || computeContractualAdjustment(day).unresolved
      || getConflictingNonWorkingPeriodUuids(day).size > 0
    )
  );

  protected readonly weeklyIncomplete = computed(() =>
    this.days().some(day => !!getDayWarning(day, this.today()))
  );

  protected readonly weeklyComplete = computed(() =>
    this.days()[6].date < this.today()
    && !this.weeklyIncomplete()
    && !this.weeklyUnresolved()
  );

  protected readonly adjustedWeeklyContract = computed(() =>
    Math.max(0, this.weeklyContract() - this.weeklyContractAdjustment())
  );

  protected readonly weeklyDifference = computed(() =>
    this.weeklyDuration() - this.adjustedWeeklyContract()
  );

  protected readonly weeklyProjectedDifference = computed(() =>
    this.weeklyProjectedDuration() - this.adjustedWeeklyContract()
  );

  protected readonly weeklyDisplayedBalance = computed(() =>
    this.weeklyComplete()
      ? this.weeklyDifference()
      : this.weeklyProjectedDifference()
  );

  protected readonly progressScale = computed(() =>
    Math.max(
      1,
      this.weeklyContract(),
      this.adjustedWeeklyContract(),
      this.weeklyDuration(),
      this.weeklyProjectedDuration()
    )
  );

  protected readonly actualProgressWidth = computed(() =>
    this.weeklyDuration() / this.progressScale() * 100
  );

  protected readonly projectedProgressWidth = computed(() =>
    this.weeklyProjectedDuration() / this.progressScale() * 100
  );

  protected readonly contractProgressPosition = computed(() =>
    this.adjustedWeeklyContract() / this.progressScale() * 100
  );

  private readonly workDayTiles = viewChildren(
    'workDayTile',
    { read: ElementRef<HTMLElement> }
  );

  protected scrollToToday(): void {
    this.workDayTiles()
      .find(tile => tile.nativeElement.classList.contains('today'))
      ?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }

  protected readonly isCurrentWeek = computed(() =>
    this.days().some(day => day.date === this.today())
  );
  protected readonly dayWarnings = computed(() =>
    new Map(
      this.days().map(day => [
        day.date,
        getDayWarning(day, this.today())
      ])
    )
  );

  protected updateContractHours(hours: number): void {
    if (!Number.isInteger(hours) || hours < 0 || hours > 168) {
      return;
    }

    this.updateContractDuration(hours, this.contractMinutes());
  }

  protected updateContractMinutes(minutes: number): void {
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 59) {
      return;
    }

    this.updateContractDuration(this.contractHours(), minutes);
  }

  private updateContractDuration(hours: number, minutes: number): void {
    const duration = hours * 60 + minutes;

    if (!this.planningMode() || duration > 168 * 60) {
      return;
    }

    this.week.update(week => ({
      ...week,
      weeklyContract: duration
    }));
  }

  protected warningFor(day: WorkDay): DayWarningType | null {
    return this.dayWarnings().get(day.date) ?? null;
  }

  protected warningLabel(day: WorkDay): string {
    const warning = this.warningFor(day);
    return warning ? DAY_WARNING_ICONS[warning].label : '';
  }

  protected nonWorkingTypes(day: WorkDay): NonWorkingPeriodType[] {
    return Array.from(
      new Set((day.nonWorkingPeriods ?? []).map(period => period.type))
    );
  }

  protected canShowAdditionalAbsenceMenu(day: WorkDay): boolean {
    const periods = day.nonWorkingPeriods ?? [];

    if (periods.some(period => period.fullDay)) {
      return false;
    }

    const scheduled = day.slots.filter(slot =>
      !!slot.scheduled?.start && !!slot.scheduled.end
    );

    const canAddAbsence = scheduled.length === 0
      || scheduled.some(slot =>
        !slot.cancelled
        && !(slot.actual?.start && slot.actual.end)
        && !fullyCoversSlot(slot, periods)
      );

    return !canAddAbsence;
  }

}
