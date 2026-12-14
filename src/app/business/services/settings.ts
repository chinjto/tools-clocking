import {Injectable, signal} from '@angular/core';
import {ClockingRounding, Settings} from '../models/settings';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {

  private readonly state = signal<Settings>({
    weeklyWorkingMinutes: 35 * 60,
    //clockingRounding: 'none'
    clockingRounding: 'nearest-quarter'
  });

  readonly settings = this.state.asReadonly();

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

}
