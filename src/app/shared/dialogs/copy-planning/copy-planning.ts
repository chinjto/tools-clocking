import {
  Component, computed, ElementRef, inject,
  output, signal, viewChild
} from '@angular/core';
import {DatePipe} from '@angular/common';
import {WorkWeekService} from '../../../business/services/work-week';
import {WorkWeek} from '../../../business/models/work-week';
import {addDays, formatDate} from '../../utils/date.utils';
import {computeTotalDuration} from '../../utils/duration.utils';
import {DurationPipe} from '../../pipes/duration-pipe';

@Component({
  selector: 'dialog-copy-planning',
  imports: [DatePipe, DurationPipe],
  templateUrl: './copy-planning.html',
  styleUrl: './copy-planning.scss'
})
export class CopyPlanningDialog {

  private readonly workWeekService = inject(WorkWeekService);

  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly planningSelected = output<WorkWeek>();

  protected readonly targetWeekStart = signal(new Date());
  protected readonly sourceWeekStart = signal(new Date());

  protected readonly sourceWeek = computed(() =>
    this.workWeekService.getWeek(this.sourceWeekStart())
  );

  protected readonly sourceWeekEnd = computed(() =>
    addDays(this.sourceWeekStart(), 6)
  );

  protected readonly scheduledDuration = computed(() =>
    computeTotalDuration(
      this.sourceWeek().days.flatMap(day =>
        day.slots.map(slot => slot.scheduled)
      )
    )
  );

  protected readonly sameWeek = computed(() =>
    formatDate(this.sourceWeekStart()) ===
    formatDate(this.targetWeekStart())
  );

  open(targetWeekStart: Date): void {
    this.targetWeekStart.set(new Date(targetWeekStart));
    this.sourceWeekStart.set(addDays(targetWeekStart, -7));

    this.dialog().nativeElement.showModal();
  }

  protected previousWeek(): void {
    this.sourceWeekStart.update(date => addDays(date, -7));
  }

  protected nextWeek(): void {
    this.sourceWeekStart.update(date => addDays(date, 7));
  }

  protected cancel(): void {
    this.dialog().nativeElement.close();
  }

  protected confirm(): void {
    if (this.sameWeek()) {
      return;
    }

    this.planningSelected.emit(this.sourceWeek());
    this.dialog().nativeElement.close();
  }

}
