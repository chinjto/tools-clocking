import {inject, Injectable} from '@angular/core';
import {StorageService} from './storage';
import {SettingsService} from './settings';
import {WorkWeekService} from './work-week';
import {SerializedData} from '../models/serialized-data';
import {isSerializedData} from '../validators/serialized-data.validator';
import {ImportMode} from '../models/import-mode';
import {ReportingConfigurationService} from './reporting-configuration';

@Injectable({
  providedIn: 'root'
})
export class DataManagementService {

  private readonly storage = inject(StorageService);
  private readonly settingsService = inject(SettingsService);
  private readonly workWeekService = inject(WorkWeekService);
  private readonly reporting = inject(ReportingConfigurationService);

  public exportData(): void {
    const backup: SerializedData = {
      ...this.storage.getMetadata(),
      exportedAt: new Date().toISOString(),
      settings: this.settingsService.settings(),
      weeks: this.workWeekService.getWeeks(),
      reportingConfiguration: this.reporting.configuration()
    };

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      {type: 'application/json'}
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download =
      `chinto-tools_clocking-backup-${backup.exportedAt.slice(0, 10)}.json`;

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  public async readData(file: File): Promise<SerializedData> {
    let data: unknown;

    try {
      data = JSON.parse(await file.text());
    } catch {
      throw new Error('Invalid JSON file.');
    }

    if (!isSerializedData(data)) {
      throw new Error('Invalid Clocking data file.');
    }

    if (data.schemaVersion !== this.storage.getMetadata().schemaVersion) {
      throw new Error(
        `Unsupported schema version: ${data.schemaVersion}.`
      );
    }

    return data;
  }

  public importData(data: SerializedData, mode: ImportMode): void {
    if (
      !isSerializedData(data)
      || data.schemaVersion !== this.storage.getMetadata().schemaVersion
    ) {
      throw new Error('Invalid or incompatible Clocking data.');
    }

    const weeks = new Map(
      mode === 'merge'
        ? this.workWeekService.getWeeks().map(
          week => [week.days[0].date, week] as const
        )
        : []
    );

    for (const week of data.weeks) {
      weeks.set(week.days[0].date, week);
    }

    const importedWeeks = Array.from(weeks.values());

    if (!isSerializedData({...data, weeks: importedWeeks})) {
      throw new Error('Import would create conflicting data.');
    }

    if (mode === 'replace') {
      this.settingsService.updateSettings(data.settings);
      if (data.reportingConfiguration) {
        this.reporting.updateConfiguration(data.reportingConfiguration);
      } else {
        this.reporting.reset();
      }
    }

    this.workWeekService.replaceWeeks(importedWeeks);
  }

  public resetData(): void {
    this.storage.reset();
    this.settingsService.reset();
    this.reporting.reset();
    this.workWeekService.reset();
  }

}
