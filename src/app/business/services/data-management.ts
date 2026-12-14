import {inject, Injectable} from '@angular/core';
import {StorageService} from './storage';
import {SettingsService} from './settings';
import {WorkWeekService} from './work-week';
import {SerializedData} from '../models/serialized-data';

@Injectable({
  providedIn: 'root'
})
export class DataManagementService {

  private readonly storage = inject(StorageService);
  private readonly settingsService = inject(SettingsService);
  private readonly workWeekService = inject(WorkWeekService);

  public exportData(): void {
    const backup: SerializedData = {
      ...this.storage.getMetadata(),
      exportedAt: new Date().toISOString(),
      settings: this.settingsService.settings(),
      weeks: this.workWeekService.getWeeks()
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

}
