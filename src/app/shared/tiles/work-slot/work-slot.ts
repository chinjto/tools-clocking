import {Component, computed, model} from '@angular/core';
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

  protected readonly actualDuration = computed(() =>
    computeDuration(this.slot().actual)
  );
  protected readonly scheduledDuration = computed(() =>
    computeDuration(this.slot().scheduled)
  );

  protected updateStart(start: string): void {
    this.slot.update(slot => ({
      ...slot,
      actual: {
        start,
        end: slot.actual?.end ?? ''
      }
    }));
  }

  protected updateEnd(end: string): void {
    this.slot.update(slot => ({
      ...slot,
      actual: {
        start: slot.actual?.start ?? '',
        end
      }
    }));
  }

}
