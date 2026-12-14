import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private readonly prefix = 'tool-clocking:';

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
}
