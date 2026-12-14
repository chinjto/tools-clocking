import {Component, computed, input, model} from '@angular/core';
import {WorkSlot} from '../../../business/models/work-slot';
import {computeTotalDuration} from '../../utils/duration.utils';
import {DurationPipe} from '../../pipes/duration-pipe';
import {WorkSlotTile} from '../work-slot/work-slot';
import {WorkDay} from '../../../business/models/work-day';

@Component({
  selector: 'tile-work-day',
  imports: [DurationPipe, WorkSlotTile],
  templateUrl: './work-day.html',
  styleUrl: './work-day.scss',
})
export class WorkDayTile {

  readonly workDay = model.required<WorkDay>();
  readonly cumulativeDuration = input.required<number>();
  readonly cumulativeScheduledDuration = input.required<number>();
  readonly planningMode = input<boolean>(false);

  protected readonly slots = computed(() => this.workDay().slots);

  protected addSlot(): void {
    this.workDay.update(day => ({
      ...day,
      slots: [
        ...day.slots,
        {
          uuid: crypto.randomUUID(),
          actual: {
            start: '',
            end: ''
          }
        }
      ]
    }));
  }

  protected updateSlot(updatedSlot: WorkSlot): void {
    this.workDay.update(day => ({
      ...day,
      slots: day.slots.map(slot =>
        slot.uuid === updatedSlot.uuid ? updatedSlot : slot
      )
    }));
  }

  protected removeSlot(uuid: string): void {
    this.workDay.update(day => ({
      ...day,
      slots: day.slots.filter(slot => slot.uuid !== uuid)
    }));
  }

  protected readonly dailyDuration = computed(() =>
    computeTotalDuration(this.slots().flatMap(slot => slot.actual))
  );

  protected readonly dailyScheduledDuration = computed(() =>
    computeTotalDuration(this.slots().flatMap(slot => slot.scheduled))
  );

}
