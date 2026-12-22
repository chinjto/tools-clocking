import {Component, computed, input, model} from '@angular/core';
import {WorkSlot} from '../../../business/models/work-slot';
import {
  computeTotalDuration,
  resolveContractualAdjustment,
  resolveNonWorkingDuration
} from '../../utils/duration.utils';
import {DurationPipe} from '../../pipes/duration-pipe';
import {WorkSlotTile} from '../work-slot/work-slot';
import {WorkDay} from '../../../business/models/work-day';
import {
  NonWorkingPeriod,
  NonWorkingPeriodType
} from '../../../business/models/non-working-period';
import {
  LucideBedSingle,
  LucideCalendar,
  LucideHeartPulse,
  LucideInfo,
  LucidePartyPopper,
  LucidePlaneTakeoff
} from '@lucide/angular';
import {FormsModule} from '@angular/forms';
import {NON_WORKING_PERIOD_ICONS} from '../../constants/non-working-icons';

@Component({
  selector: 'tile-work-day',
  imports: [
    DurationPipe,
    WorkSlotTile,
    FormsModule,
    LucideBedSingle,
    LucidePlaneTakeoff,
    LucideHeartPulse,
    LucideCalendar,
    LucidePartyPopper,
    LucideInfo
  ],
  templateUrl: './work-day.html',
  styleUrl: './work-day.scss',
})
export class WorkDayTile {

  readonly workDay = model.required<WorkDay>();
  readonly cumulativeDuration = input.required<number>();
  readonly cumulativeScheduledDuration = input.required<number>();
  readonly planningMode = input<boolean>(false);

  protected readonly slots = computed(() => this.workDay().slots);
  protected readonly nonWorkingPeriods = computed(() =>
    this.workDay().nonWorkingPeriods ?? []
  );
  protected readonly nonWorkingTypes = (
    Object.keys(NON_WORKING_PERIOD_ICONS) as NonWorkingPeriodType[]
  ).map(type => ({
    value: type,
    label: NON_WORKING_PERIOD_ICONS[type].label
  }));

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

  protected addNonWorkingPeriod(type: NonWorkingPeriodType): void {
    this.workDay.update(day => ({
      ...day,
      nonWorkingPeriods: [
        ...(day.nonWorkingPeriods ?? []),
        {
          uuid: crypto.randomUUID(),
          type,
          fullDay: true,
          durationResolution: 'automatic',
          durationMinutes: null,
          contractualAdjustmentMode: 'none',
          contractualAdjustmentMinutes: 0
        }
      ]
    }));
  }

  protected updateNonWorkingPeriod(
    uuid: string,
    update: Partial<NonWorkingPeriod>
  ): void {
    this.workDay.update(day => ({
      ...day,
      nonWorkingPeriods: (day.nonWorkingPeriods ?? []).map(period =>
        period.uuid === uuid
          ? {
            ...period,
            ...update
          }
          : period
      )
    }));
  }

  protected removeNonWorkingPeriod(uuid: string): void {
    this.workDay.update(day => ({
      ...day,
      nonWorkingPeriods: (day.nonWorkingPeriods ?? []).filter(period =>
        period.uuid !== uuid
      )
    }));
  }

  protected iconLabel(type: NonWorkingPeriodType): string {
    return NON_WORKING_PERIOD_ICONS[type]?.label ?? 'Non-working period';
  }

  protected resolvedDuration(period: NonWorkingPeriod): number | null {
    return resolveNonWorkingDuration(this.workDay(), period);
  }

  protected durationResolution(period: NonWorkingPeriod):
  'automatic' | 'manual' {
    return period.durationResolution
      ?? (period.durationMinutes === null ? 'automatic' : 'manual');
  }

  protected setDurationResolution(
    period: NonWorkingPeriod,
    resolution: 'automatic' | 'manual'
  ): void {
    this.updateNonWorkingPeriod(period.uuid, {
      durationResolution: resolution,
      durationMinutes: resolution === 'manual'
        ? resolveNonWorkingDuration(this.workDay(), period)
        : null
    });
  }

  protected contractualAdjustmentMode(period: NonWorkingPeriod):
  'none' | 'absence' | 'manual' {
    return period.contractualAdjustmentMode
      ?? (period.contractualAdjustmentMinutes > 0 ? 'manual' : 'none');
  }

  protected resolvedContractualAdjustment(
    period: NonWorkingPeriod
  ): number | null {
    return resolveContractualAdjustment(this.workDay(), period);
  }

  protected setContractualAdjustmentMode(
    period: NonWorkingPeriod,
    mode: 'none' | 'absence' | 'manual'
  ): void {
    this.updateNonWorkingPeriod(period.uuid, {
      contractualAdjustmentMode: mode,
      contractualAdjustmentMinutes: mode === 'manual'
        ? (resolveContractualAdjustment(this.workDay(), period) ?? 0)
        : 0
    });
  }

}
