import {Component, computed, input, model} from '@angular/core';
import {DurationPipe} from '../../pipes/duration-pipe';
import {FormsModule} from '@angular/forms';
import {WorkSlot} from '../../../business/models/work-slot';
import {computeDuration} from '../../utils/duration.utils';
import {NonWorkingPeriod} from '../../../business/models/non-working-period';
import {
  LucideBedSingle,
  LucideCalendar,
  LucideHeartPulse,
  LucideInfo,
  LucidePartyPopper,
  LucidePlaneTakeoff
} from '@lucide/angular';
import {NON_WORKING_PERIOD_ICONS} from '../../constants/non-working-icons';

@Component({
  selector: 'tile-work-slot',
  imports: [
    FormsModule,
    DurationPipe,
    LucideBedSingle,
    LucidePlaneTakeoff,
    LucideHeartPulse,
    LucideCalendar,
    LucidePartyPopper,
    LucideInfo
  ],
  templateUrl: './work-slot.html',
  styleUrl: './work-slot.scss',
})
export class WorkSlotTile {

  readonly slot = model.required<WorkSlot>();
  readonly planningMode = input<boolean>(false);
  readonly coveredBy = input<NonWorkingPeriod>();

  protected readonly actualDuration = computed(() =>
    computeDuration(this.slot().actual)
  );
  protected readonly scheduledDuration = computed(() =>
    computeDuration(this.slot().scheduled)
  );
  protected readonly hasCompletedActual = computed(() =>
    !!this.slot().actual?.start && !!this.slot().actual?.end
  );
  protected coveringLabel = computed(() => {
    const period = this.coveredBy();
    return period
      ? NON_WORKING_PERIOD_ICONS[period.type].label
      : '';
  });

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
