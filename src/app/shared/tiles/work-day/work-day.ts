import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  signal,
  viewChild
} from '@angular/core';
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
  LucidePencil,
  LucidePartyPopper,
  LucidePlaneTakeoff,
  LucideTrash2
} from '@lucide/angular';
import {FormsModule} from '@angular/forms';
import {NON_WORKING_PERIOD_ICONS} from '../../constants/non-working-icons';
import {
  fullyCoversSlot,
  getConflictingNonWorkingPeriodUuids,
  getNonWorkingPeriodConflict
} from '../../utils/non-working-period.utils';
import {SettingsService} from '../../../business/services/settings';

interface NonWorkingPeriodDraft {
  uuid: string;
  type: NonWorkingPeriodType;
  fullDay: boolean;
  start: string;
  end: string;
  durationResolution: 'automatic' | 'manual';
  scheduleKnownNonWorking: boolean;
  durationHours: number;
  durationMinutes: number;
  contractualAdjustmentMode: 'none' | 'absence' | 'manual';
  adjustmentHours: number;
  adjustmentMinutes: number;
}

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
    LucideInfo,
    LucidePencil,
    LucideTrash2
  ],
  templateUrl: './work-day.html',
  styleUrl: './work-day.scss',
})
export class WorkDayTile {

  readonly workDay = model.required<WorkDay>();
  readonly cumulativeDuration = input.required<number>();
  readonly cumulativeScheduledDuration = input.required<number>();
  readonly planningMode = input<boolean>(false);
  private readonly settingsService = inject(SettingsService);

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
  private readonly nonWorkingDialog =
    viewChild<ElementRef<HTMLDialogElement>>('nonWorkingDialog');
  protected readonly draft = signal<NonWorkingPeriodDraft>({
    uuid: '',
    type: 'PaidLeave' as NonWorkingPeriodType,
    fullDay: true,
    start: '',
    end: '',
    durationResolution: 'automatic' as 'automatic' | 'manual',
    scheduleKnownNonWorking: false,
    durationHours: 0,
    durationMinutes: 0,
    contractualAdjustmentMode: 'none' as 'none' | 'absence' | 'manual',
    adjustmentHours: 0,
    adjustmentMinutes: 0
  });
  protected readonly editingPeriodUuid = signal<string | null>(null);
  protected readonly validationMessage = signal('');
  protected readonly conflictingPeriodUuids = computed(() =>
    getConflictingNonWorkingPeriodUuids(this.workDay())
  );
  protected readonly hasFullDayPeriod = computed(() =>
    (this.workDay().nonWorkingPeriods ?? []).some(period => period.fullDay)
  );
  protected readonly canAddSlot = computed(() =>
    !this.hasFullDayPeriod()
  );
  protected readonly canAddAbsence = computed(() => {
    if (this.hasFullDayPeriod()) {
      return false;
    }

    const scheduled = this.workDay().slots.filter(slot =>
      !!slot.scheduled?.start && !!slot.scheduled.end
    );

    return scheduled.length === 0
      || scheduled.some(slot =>
        !slot.cancelled
        && !(
          slot.actual?.start
          && slot.actual.end
        )
        && !fullyCoversSlot(
          slot,
          this.workDay().nonWorkingPeriods ?? []
        )
      );
  });
  protected readonly showAdditionalAbsence = computed(() =>
    !this.canAddAbsence()
    && this.canAddSlot()
  );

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

  protected openNonWorkingDialog(type: NonWorkingPeriodType = 'PaidLeave'): void {
    this.editingPeriodUuid.set(null);
    this.validationMessage.set('');
    this.draft.set({
      uuid: crypto.randomUUID(),
      type,
      fullDay: true,
      start: '',
      end: '',
      durationResolution: 'automatic',
      scheduleKnownNonWorking: false,
      durationHours: 0,
      durationMinutes: 0,
      contractualAdjustmentMode:
        type === 'Rest'
          ? 'none'
          : this.settingsService.settings()
            .absenceAdjustmentPolicies?.[type]
          ?? 'none',
      adjustmentHours: 0,
      adjustmentMinutes: 0
    });
    this.nonWorkingDialog()?.nativeElement.showModal();
  }

  protected openEditNonWorkingDialog(period: NonWorkingPeriod): void {
    const duration = period.durationMinutes ?? 0;
    const adjustment = period.contractualAdjustmentMinutes ?? 0;

    this.editingPeriodUuid.set(period.uuid);
    this.validationMessage.set('');
    this.draft.set({
      uuid: period.uuid,
      type: period.type,
      fullDay: period.fullDay,
      start: period.timeSlot?.start ?? '',
      end: period.timeSlot?.end ?? '',
      durationResolution: this.durationResolution(period),
      scheduleKnownNonWorking:
        period.type === 'Rest' || !!period.scheduleKnownNonWorking,
      durationHours: Math.floor(duration / 60),
      durationMinutes: duration % 60,
      contractualAdjustmentMode: this.contractualAdjustmentMode(period),
      adjustmentHours: Math.floor(adjustment / 60),
      adjustmentMinutes: adjustment % 60
    });
    this.nonWorkingDialog()?.nativeElement.showModal();
  }

  protected closeNonWorkingDialog(): void {
    this.nonWorkingDialog()?.nativeElement.close();
  }

  protected updateDraft<K extends keyof NonWorkingPeriodDraft>(
    key: K,
    value: NonWorkingPeriodDraft[K]
  ): void {
    this.validationMessage.set('');
    this.draft.update(draft => ({
      ...draft,
      [key]: value,
      ...(key === 'type'
        ? {
          contractualAdjustmentMode: value === 'Rest'
            ? 'none'
            : this.settingsService.settings()
              .absenceAdjustmentPolicies?.[
                value as Exclude<NonWorkingPeriodType, 'Rest'>
              ]
              ?? 'none'
        }
        : {})
    }));
  }

  protected saveNonWorkingPeriod(): void {
    const draft = this.draft();
    const period: NonWorkingPeriod = {
      uuid: draft.uuid,
      type: draft.type,
      fullDay: draft.fullDay,
      timeSlot: draft.fullDay
        ? undefined
        : {
          start: draft.start,
          end: draft.end
        },
      durationResolution: draft.type === 'Rest'
        ? 'automatic'
        : draft.durationResolution,
      durationMinutes: draft.type === 'Rest'
        ? null
        : draft.durationResolution === 'manual'
          ? draft.durationHours * 60 + draft.durationMinutes
          : null,
      scheduleKnownNonWorking:
        draft.type !== 'Rest' && draft.scheduleKnownNonWorking,
      contractualAdjustmentMode: draft.type === 'Rest'
        ? 'none'
        : draft.contractualAdjustmentMode,
      contractualAdjustmentMinutes:
        draft.contractualAdjustmentMode === 'manual'
          ? draft.adjustmentHours * 60 + draft.adjustmentMinutes
          : 0
    };

    const conflict = getNonWorkingPeriodConflict(
      this.workDay(),
      period
    );

    if (conflict) {
      this.validationMessage.set(
        `This period overlaps ${this.iconLabel(conflict.type)}.`
      );
      return;
    }

    if (this.editingPeriodUuid()) {
      this.updateNonWorkingPeriod(this.editingPeriodUuid()!, period);
    } else {
      this.workDay.update(day => ({
        ...day,
        nonWorkingPeriods: [
          ...(day.nonWorkingPeriods ?? []),
          period
        ]
      }));
    }

    this.closeNonWorkingDialog();
  }

  protected periodSummary(period: NonWorkingPeriod): string {
    if (period.fullDay) {
      return 'Full day';
    }

    return `${period.timeSlot?.start || '--:--'} → ${period.timeSlot?.end || '--:--'}`;
  }

  protected coveringPeriod(slot: WorkSlot): NonWorkingPeriod | undefined {
    return fullyCoversSlot(
      slot,
      this.workDay().nonWorkingPeriods ?? []
    );
  }

  protected isConflicting(period: NonWorkingPeriod): boolean {
    return this.conflictingPeriodUuids().has(period.uuid);
  }

}
