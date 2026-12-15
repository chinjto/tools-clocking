import {effect, inject, Injectable, signal} from '@angular/core';
import {ClockingRounding, Settings} from '../models/settings';
import {StorageService} from './storage';
import {DataManagementService} from './data-management';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {

  private readonly storageKey = 'settings';
  private readonly storage = inject(StorageService);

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

  reset(): void {
    const settings = {...this.defaultSettings};
    this.state.set(settings);
    this.storage.set(this.storageKey, settings);
  }

}
