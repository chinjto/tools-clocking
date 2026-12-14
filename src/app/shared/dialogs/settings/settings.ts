import {
  Component, computed, ElementRef, inject, viewChild
} from '@angular/core';
import {SettingsService} from '../../../business/services/settings';
import {ClockingRounding, Settings} from '../../../business/models/settings';
import {DataManagementService} from '../../../business/services/data-management';

@Component({
  selector: 'dialog-settings',
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class SettingsDialog {

  private readonly settingsService = inject(SettingsService);
  private readonly dataManagementService = inject(DataManagementService);

  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly settings = this.settingsService.settings;

  protected readonly weeklyWorkingHours = computed(() =>
    Math.floor(this.settings().weeklyWorkingMinutes / 60)
  );

  protected readonly weeklyWorkingMinutes = computed(() =>
    this.settings().weeklyWorkingMinutes % 60
  );

  open(): void {
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected updateClockingRounding(rounding: ClockingRounding): void {
    this.settingsService.updateClockingRounding(rounding);
  }

  protected updateWeeklyWorkingHours(hours: number): void {
    if (!Number.isInteger(hours) || hours < 0 || hours > 168) {
      return;
    }

    this.updateWeeklyWorkingDuration(
      hours,
      this.weeklyWorkingMinutes()
    );
  }

  protected updateWeeklyWorkingMinutes(minutes: number): void {
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 59) {
      return;
    }

    this.updateWeeklyWorkingDuration(
      this.weeklyWorkingHours(),
      minutes
    );
  }

  private updateWeeklyWorkingDuration(
    hours: number,
    minutes: number
  ): void {
    const duration = hours * 60 + minutes;

    if (duration > 168 * 60) {
      return;
    }

    this.settingsService.updateWeeklyWorkingMinutes(duration);
  }

  protected exportData(): void {
    this.dataManagementService.exportData();
  }

}
