import {effect, inject, Injectable, signal} from '@angular/core';
import {ClockingRounding, Settings} from '../models/settings';
import {
  DEFAULT_WORKING_DAYS,
  isWeekdays,
  MonthlyMode,
  Weekday
} from '../models/reporting-configuration';
import {StorageService} from './storage';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly storageKey = 'settings';
  private readonly storage = inject(StorageService);
  private readonly defaultSettings: Required<Settings> = {
    weeklyWorkingMinutes: 35 * 60,
    clockingRounding: 'none',
    monthlyReportingMode: 'calendar-month',
    defaultWorkingDays: DEFAULT_WORKING_DAYS
  };

  private readonly state = signal<Settings>(
    this.normalizeSettings(
      this.storage.get<Settings>(this.storageKey)
    )
  );

  readonly settings = this.state.asReadonly();

  constructor() {
    effect(() => {
      this.storage.set(this.storageKey, this.state());
    });
  }

  private normalizeSettings(settings?: Settings): Settings {
    return {
      ...this.defaultSettings,
      ...settings,
      defaultWorkingDays: isWeekdays(settings?.defaultWorkingDays)
        ? [...settings.defaultWorkingDays]
        : [...this.defaultSettings.defaultWorkingDays]
    };
  }

  updateSettings(settings: Settings): void {
    this.state.set(this.normalizeSettings(settings));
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

  updateMonthlyReportingMode(mode: MonthlyMode): void {
    this.state.update(settings => ({
      ...settings,
      monthlyReportingMode: mode
    }));
  }

  updateDefaultWorkingDays(workingDays: Weekday[]): void {
    if (!isWeekdays(workingDays)) {
      return;
    }

    this.state.update(settings => ({
      ...settings,
      defaultWorkingDays: [...workingDays]
    }));
  }

  reset(): void {
    const settings = this.normalizeSettings();
    this.state.set(settings);
    this.storage.set(this.storageKey, settings);
  }
}
