import { Injectable } from '@angular/core';
import {StorageMetadata} from '../models/storage-metadata';
import {APP_VERSION} from '../../shared/constants/app.constants';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private readonly prefix = 'tool-clocking:';
  private readonly schemaVersion = 1;
  private readonly metadataKey = 'metadata';

  constructor() {
    this.initializeMetadata();
  }

  private initializeMetadata(): void {
    const metadata = this.get<StorageMetadata>(this.metadataKey);

    if (metadata && metadata.schemaVersion !== this.schemaVersion) {
      throw new Error(
        `Unsupported storage schema version: ${metadata.schemaVersion}`
      );
    }

    this.set(this.metadataKey, {
      appVersion: APP_VERSION,
      schemaVersion: this.schemaVersion
    } satisfies StorageMetadata);
  }

  public getMetadata(): StorageMetadata {
    return this.get<StorageMetadata>(this.metadataKey)!;
  }

  public get<T>(key: string): T | undefined {
    const value = localStorage.getItem(this.prefix + key);

    return value === null
      ? undefined
      : JSON.parse(value) as T;
  }

  public set<T>(key: string, value: T): void {
    localStorage.setItem(
      this.prefix + key,
      JSON.stringify(value)
    );
  }

  public remove(key: string): void {
    localStorage.removeItem(this.prefix + key);
  }

  public reset(): void {
    const keys = Array.from(
      {length: localStorage.length},
      (_, index) => localStorage.key(index)
    ).filter((key): key is string =>
      key !== null && key.startsWith(this.prefix)
    );

    keys.forEach(key => localStorage.removeItem(key));
    this.initializeMetadata();
  }
}
