import {
  Component, computed, ElementRef, inject, output, signal, viewChild
} from '@angular/core';
import {SettingsService} from '../../../business/services/settings';
import {
  ClockingRounding,
  Settings,
  ThemePreference
} from '../../../business/models/settings';
import {DataManagementService} from '../../../business/services/data-management';
import {SerializedData} from '../../../business/models/serialized-data';
import {ImportMode} from '../../../business/models/import-mode';
import {
  MonthlyMode,
  Weekday
} from '../../../business/models/reporting-configuration';
import {
  ContractualAdjustmentMode,
  NonWorkingPeriodType
} from '../../../business/models/non-working-period';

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
  protected readonly weekdays: {value: Weekday; label: string}[] = [
    {value: 1, label: 'Mon'},
    {value: 2, label: 'Tue'},
    {value: 3, label: 'Wed'},
    {value: 4, label: 'Thu'},
    {value: 5, label: 'Fri'},
    {value: 6, label: 'Sat'},
    {value: 7, label: 'Sun'}
  ];
  protected readonly absenceTypes: {
    value: Exclude<NonWorkingPeriodType, 'Rest'>;
    label: string;
  }[] = [
    {value: 'PaidLeave', label: 'Paid leave'},
    {value: 'SickLeave', label: 'Sick leave'},
    {value: 'UnpaidLeave', label: 'Unpaid leave'},
    {value: 'PublicHoliday', label: 'Public holiday'},
    {value: 'OtherAbsence', label: 'Other absence'}
  ];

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

  protected updateMonthlyReportingMode(mode: MonthlyMode): void {
    this.settingsService.updateMonthlyReportingMode(mode);
  }

  protected updateThemePreference(theme: ThemePreference): void {
    this.settingsService.updateThemePreference(theme);
  }

  protected updateAbsencePolicy(
    type: Exclude<NonWorkingPeriodType, 'Rest'>,
    mode: ContractualAdjustmentMode
  ): void {
    this.settingsService.updateAbsenceAdjustmentPolicy(type, mode);
  }

  protected toggleWorkingDay(day: Weekday): void {
    const selected = this.settings().defaultWorkingDays ?? [1, 2, 3, 4, 5];
    const updated = selected.includes(day)
      ? selected.filter(value => value !== day)
      : [...selected, day].sort((a, b) => a - b);

    this.settingsService.updateDefaultWorkingDays(updated);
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
