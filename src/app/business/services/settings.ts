import {effect, inject, Injectable, signal} from '@angular/core';
import {ClockingRounding, Settings} from '../models/settings';
import {StorageService} from './storage';
import {DataManagementService} from './data-management';
import {ReportingConfiguration, MonthlyMode} from '../models/reporting-configuration';
import {ReportingConfigurationService} from './reporting-configuration';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {

  private readonly storageKey = 'settings';
  private readonly storage = inject(StorageService);
  private readonly reporting = inject(ReportingConfigurationService);

  private readonly defaultSettings: Settings = {
    weeklyWorkingMinutes: 35 * 60,
    clockingRounding: 'none'
  };

  private readonly state = signal<Settings>({
    ...this.defaultSettings,
    ...this.storage.get<Settings>(this.storageKey)
  });

  readonly settings = this.state.asReadonly();

  constructor() {
    effect(() => {
      this.storage.set(this.storageKey, this.state());
    });
  }

  updateSettings(settings: Settings): void {
    this.state.set({...settings});
  }

  updateClockingRounding(rounding: ClockingRounding): void {
    this.state.update(settings => ({
      ...settings,
      clockingRounding: rounding
    }));
  }

  updateWeeklyWorkingMinutes(minutes: number): void {
    this.state.update(settings => ({
      ...settings,
      weeklyWorkingMinutes: minutes
    }));
  }

  updateReportingConfiguration(configuration: ReportingConfiguration): void {
    this.reporting.updateConfiguration(configuration);
  }

  updateMonthlyMode(month: string, mode: MonthlyMode): void {
    this.reporting.updateMonthlyMode(month, mode);
  }

  updateWeekWorkingDays(weekStart: string, workingDays: number[]): void {
    this.reporting.updateWeekWorkingDays(weekStart, workingDays);
  }

  reset(): void {
    const settings = {...this.defaultSettings};
    this.state.set(settings);
    this.storage.set(this.storageKey, settings);
  }

}
