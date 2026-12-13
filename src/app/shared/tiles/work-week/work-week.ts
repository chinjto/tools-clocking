import {Component, computed, ElementRef, input, model, signal, viewChildren} from '@angular/core';
import {WorkDay} from '../../../business/models/work-day';
import {computeTotalDuration, toMinutes} from '../../utils/duration.utils';
import {WorkWeek} from '../../../business/models/work-week';
import {WorkDayTile} from '../work-day/work-day';
import {DatePipe, DecimalPipe} from '@angular/common';
import {DurationPipe} from '../../pipes/duration-pipe';

@Component({
  selector: 'tile-work-week',
  imports: [WorkDayTile, DatePipe, DurationPipe, DecimalPipe],
  templateUrl: './work-week.html',
  styleUrl: './work-week.scss',
})
export class WorkWeekTile {

  readonly week = model.required<WorkWeek>();

  protected readonly days = computed(() => this.week().days);
  protected readonly weeklyContract = computed(() => toMinutes(this.week().weeklyContract));

  //protected readonly today = signal(new Date().toLocaleDateString('sv-SE'));
  protected readonly today = signal('2026-12-10'); // MOCK
  protected readonly weeklyProgress = computed(() => {
    const contract = this.weeklyContract();
    return contract > 0 ? this.weeklyDuration() / contract * 100 : 0;
  });
  protected readonly weeklyProgressWidth = computed(() =>
    Math.min(100, Math.max(0, this.weeklyProgress()))
  );
  protected readonly cumulativeDurations = computed(() => {
    let total = 0;
    return this.week().days.map(day => {
      total += computeTotalDuration(day.slots);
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
      this.week().days.flatMap(day => day.slots)
    )
  );

  protected readonly weeklyDifference = computed(() =>
    this.weeklyDuration() - this.weeklyContract()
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

}
