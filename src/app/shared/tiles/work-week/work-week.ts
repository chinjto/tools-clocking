import {Component, computed, ElementRef, input, model, output, signal, viewChildren} from '@angular/core';
import {WorkDay} from '../../../business/models/work-day';
import {computeProjectedDuration, computeTotalDuration} from '../../utils/duration.utils';
import {WorkWeek} from '../../../business/models/work-week';
import {WorkDayTile} from '../work-day/work-day';
import {DatePipe} from '@angular/common';
import {DurationPipe} from '../../pipes/duration-pipe';

@Component({
  selector: 'tile-work-week',
  imports: [WorkDayTile, DatePipe, DurationPipe],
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
        total + computeProjectedDuration(day.slots),
      0
    )
  );

  protected readonly weeklyDifference = computed(() =>
    this.weeklyDuration() - this.weeklyContract()
  );

  protected readonly weeklyProjectedDifference = computed(() =>
    this.weeklyProjectedDuration() - this.weeklyContract()
  );

  protected readonly progressScale = computed(() =>
    Math.max(
      1,
      this.weeklyContract(),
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
    this.weeklyContract() / this.progressScale() * 100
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

}
