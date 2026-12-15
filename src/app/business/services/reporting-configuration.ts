import {effect, inject, Injectable, signal} from '@angular/core';
import {
  DEFAULT_REPORTING_CONFIGURATION,
  isWeekdays,
  MonthlyMode,
  ReportingConfiguration,
  Weekday
} from '../models/reporting-configuration';
import {StorageService} from './storage';

@Injectable({
  providedIn: 'root'
})
export class ReportingConfigurationService {
  private readonly storage = inject(StorageService);
  private readonly storageKey = 'reportingConfiguration';
  private readonly state = signal<ReportingConfiguration>({
    ...DEFAULT_REPORTING_CONFIGURATION,
    monthlyModeOverrides: {
      ...DEFAULT_REPORTING_CONFIGURATION.monthlyModeOverrides
    },
    weekWorkingDayOverrides: {
      ...DEFAULT_REPORTING_CONFIGURATION.weekWorkingDayOverrides
    },
    ...(this.storage.get<ReportingConfiguration>(this.storageKey) ?? {})
  });

  readonly configuration = this.state.asReadonly();

  constructor() {
    effect(() => this.storage.set(this.storageKey, this.state()));
  }

  updateConfiguration(configuration: ReportingConfiguration): void {
    this.state.set({
      monthlyModeOverrides: {...configuration.monthlyModeOverrides},
      weekWorkingDayOverrides: Object.fromEntries(
        Object.entries(configuration.weekWorkingDayOverrides)
          .map(([week, days]) => [week, [...(days ?? [])]])
      )
    });
  }

  setMonthlyModeOverride(month: string, mode: MonthlyMode): void {
    this.state.update(configuration => ({
      ...configuration,
      monthlyModeOverrides: {
        ...configuration.monthlyModeOverrides,
        [month]: mode
      }
    }));
  }

  clearMonthlyModeOverride(month: string): void {
    this.state.update(configuration => {
      const overrides = {...configuration.monthlyModeOverrides};
      delete overrides[month];
      return {...configuration, monthlyModeOverrides: overrides};
    });
  }

  setWeekWorkingDayOverride(
    weekStart: string,
    workingDays: Weekday[]
  ): void {
    if (!isWeekdays(workingDays)) {
      return;
    }

    this.state.update(configuration => ({
      ...configuration,
      weekWorkingDayOverrides: {
        ...configuration.weekWorkingDayOverrides,
        [weekStart]: [...workingDays]
      }
    }));
  }

  clearWeekWorkingDayOverride(weekStart: string): void {
    this.state.update(configuration => {
      const overrides = {...configuration.weekWorkingDayOverrides};
      delete overrides[weekStart];
      return {...configuration, weekWorkingDayOverrides: overrides};
    });
  }

  reset(): void {
    const defaults = {
      monthlyModeOverrides: {},
      weekWorkingDayOverrides: {}
    };
    this.state.set(defaults);
    this.storage.set(this.storageKey, defaults);
  }
}
