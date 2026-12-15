import {effect, inject, Injectable, signal} from '@angular/core';
import {
  DEFAULT_REPORTING_CONFIGURATION,
  ReportingConfiguration
} from '../models/reporting-configuration';
import {StorageService} from './storage';

@Injectable({providedIn: 'root'})
export class ReportingConfigurationService {
  private readonly storage = inject(StorageService);
  private readonly storageKey = 'reportingConfiguration';

  private readonly state = signal<ReportingConfiguration>({
    ...DEFAULT_REPORTING_CONFIGURATION,
    workingDays: [...DEFAULT_REPORTING_CONFIGURATION.workingDays],
    monthlyModeOverrides: {},
    weekWorkingDayOverrides: {},
    ...(this.storage.get<ReportingConfiguration>(this.storageKey) ?? {})
  });

  readonly configuration = this.state.asReadonly();

  constructor() {
    effect(() => this.storage.set(this.storageKey, this.state()));
  }

  updateConfiguration(configuration: ReportingConfiguration): void {
    this.state.set({
      ...configuration,
      monthlyModeOverrides: {...configuration.monthlyModeOverrides},
      workingDays: [...configuration.workingDays],
      weekWorkingDayOverrides: {...configuration.weekWorkingDayOverrides}
    });
  }

  updateMonthlyMode(month: string, mode: ReportingConfiguration['monthlyMode']): void {
    this.state.update(configuration => ({
      ...configuration,
      monthlyModeOverrides: {...configuration.monthlyModeOverrides, [month]: mode}
    }));
  }

  updateWorkingDays(workingDays: number[]): void {
    const valid = [...new Set(workingDays)].filter(day => day >= 1 && day <= 5).sort();
    if (!valid.length) return;
    this.state.update(configuration => ({...configuration, workingDays: valid}));
  }

  updateWeekWorkingDays(weekStart: string, workingDays: number[]): void {
    const valid = [...new Set(workingDays)].filter(day => day >= 1 && day <= 5).sort();
    if (!valid.length) return;
    this.state.update(configuration => ({
      ...configuration,
      weekWorkingDayOverrides: {
        ...configuration.weekWorkingDayOverrides,
        [weekStart]: valid
      }
    }));
  }

  setMonthlyModeOverride(month: string, mode: ReportingConfiguration['monthlyMode']): void {
    this.updateMonthlyMode(month, mode);
  }

  setWeekWorkingDayOverride(weekStart: string, workingDays: number[]): void {
    this.updateWeekWorkingDays(weekStart, workingDays);
  }

  reset(): void {
    const defaults = {
      ...DEFAULT_REPORTING_CONFIGURATION,
      monthlyModeOverrides: {},
      workingDays: [...DEFAULT_REPORTING_CONFIGURATION.workingDays],
      weekWorkingDayOverrides: {}
    };
    this.state.set(defaults);
    this.storage.set(this.storageKey, defaults);
  }
}
