import {Component, computed, input, model} from '@angular/core';
import {DurationPipe} from '../../pipes/duration-pipe';
import {FormsModule} from '@angular/forms';
import {WorkSlot} from '../../../business/models/work-slot';
import {computeDuration} from '../../utils/duration.utils';

@Component({
  selector: 'tile-work-slot',
  imports: [FormsModule, DurationPipe],
  templateUrl: './work-slot.html',
  styleUrl: './work-slot.scss',
})
export class WorkSlotTile {

  readonly slot = model.required<WorkSlot>();
  readonly planningMode = input<boolean>(false);

  protected readonly actualDuration = computed(() =>
    computeDuration(this.slot().actual)
  );
  protected readonly scheduledDuration = computed(() =>
    computeDuration(this.slot().scheduled)
  );

  protected updateStart(start: string): void {
    const key = this.planningMode() ? 'scheduled' : 'actual';

    this.slot.update(slot => ({
      ...slot,
      [key]: {
        start,
        end: slot[key]?.end ?? ''
      }
    }));
  }

  protected updateEnd(end: string): void {
    const key = this.planningMode() ? 'scheduled' : 'actual';

    this.slot.update(slot => ({
      ...slot,
      [key]: {
        start: slot[key]?.start ?? '',
        end
      }
    }));
  }

  protected updateCancelled(cancelled: boolean): void {
    this.slot.update(slot => ({
      ...slot,
      cancelled
    }));
  }

}
