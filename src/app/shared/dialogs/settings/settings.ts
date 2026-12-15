import {
  Component, computed, ElementRef, inject, output, signal, viewChild
} from '@angular/core';
import {SettingsService} from '../../../business/services/settings';
import {ClockingRounding, Settings} from '../../../business/models/settings';
import {DataManagementService} from '../../../business/services/data-management';
import {SerializedData} from '../../../business/models/serialized-data';
import {ImportMode} from '../../../business/models/import-mode';

@Component({
  selector: 'dialog-settings',
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class SettingsDialog {

  private readonly settingsService = inject(SettingsService);
  private readonly dataManagementService = inject(DataManagementService);
  protected readonly pendingImport = signal<SerializedData | undefined>(undefined);
  protected readonly importMode = signal<ImportMode>('replace');
  protected readonly importError = signal<string | undefined>(undefined);
  protected readonly importSuccess = signal(false);
  protected readonly importLoading = signal(false);
  protected readonly resetConfirmation = signal(false);
  protected readonly dataReset = output<void>();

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
    if (this.importLoading()) {
      return;
    }
    this.cancelImport();
    this.resetConfirmation.set(false);
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    if (this.importLoading()) {
      return;
    }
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

  protected requestReset(): void {
    this.cancelImport();
    this.resetConfirmation.set(true);
  }

  protected cancelReset(): void {
    this.resetConfirmation.set(false);
  }

  protected confirmReset(): void {
    this.dataManagementService.resetData();
    this.resetConfirmation.set(false);
    this.dialog().nativeElement.close();
    this.dataReset.emit();
  }

  protected async selectImportFile(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];

    input.value = '';

    if (!file || this.importLoading()) {
      return;
    }

    this.importError.set(undefined);
    this.importSuccess.set(false);
    this.pendingImport.set(undefined);
    this.importLoading.set(true);

    try {
      const data = await this.dataManagementService.readData(file);

      this.importMode.set('replace');
      this.pendingImport.set(data);
    } catch (error) {
      this.importError.set(
        error instanceof Error
          ? error.message
          : 'Unable to read the selected file.'
      );
    } finally {
      this.importLoading.set(false);
    }
  }

  protected selectImportMode(mode: ImportMode): void {
    this.importMode.set(mode);
    this.importError.set(undefined);
  }

  protected confirmImport(): void {
    const data = this.pendingImport();

    if (!data) {
      return;
    }

    this.importError.set(undefined);

    try {
      this.dataManagementService.importData(
        data,
        this.importMode()
      );

      this.pendingImport.set(undefined);
      this.importSuccess.set(true);
    } catch (error) {
      this.importError.set(
        error instanceof Error
          ? error.message
          : 'Unable to import data.'
      );
    }
  }

  protected cancelImport(): void {
    this.pendingImport.set(undefined);
    this.importError.set(undefined);
    this.importSuccess.set(false);
  }

}
