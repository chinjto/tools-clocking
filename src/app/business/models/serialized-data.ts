import {StorageMetadata} from './storage-metadata';
import {Settings} from './settings';
import {WorkWeek} from './work-week';

export interface SerializedData extends StorageMetadata {
  exportedAt: string;
  settings: Settings;
  weeks: WorkWeek[];
}
