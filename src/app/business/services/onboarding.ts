import {inject, Injector, Injectable, signal} from '@angular/core';
import {StorageService} from './storage';

@Injectable({
  providedIn: 'root'
})
export class OnboardingService {

  private readonly prefix = 'tool-clocking:';
  private readonly acknowledgedKey = 'onboarding-acknowledged';
  private readonly requiredKey = 'onboarding-required';
  private readonly onboardingKeys = new Set([
    this.acknowledgedKey,
    this.requiredKey
  ]);
  private readonly state = signal(this.computeInitialState());
  private readonly injector = inject(Injector);
  private storage?: StorageService;

  readonly shouldShow = this.state.asReadonly();

  private computeInitialState(): boolean {
    if (this.readFlag(this.acknowledgedKey)) {
      return false;
    }

    if (this.readFlag(this.requiredKey)) {
      return true;
    }

    if (this.hasExistingBusinessData()) {
      return false;
    }

    this.writeFlag(this.requiredKey, true);
    return true;
  }

  acknowledge(): void {
    this.getStorage().set(this.acknowledgedKey, true);
    this.getStorage().remove(this.requiredKey);
    this.state.set(false);
  }

  requireAfterDataReset(): void {
    this.getStorage().set(this.requiredKey, true);
    this.getStorage().remove(this.acknowledgedKey);
    this.state.set(true);
  }

  private hasExistingBusinessData(): boolean {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);

      if (!key || !key.startsWith(this.prefix)) {
        continue;
      }

      const namespacedKey = key.slice(this.prefix.length);

      if (!this.onboardingKeys.has(namespacedKey)) {
        return true;
      }
    }

    return false;
  }

  private readFlag(key: string): boolean {
    return localStorage.getItem(this.prefix + key) === 'true';
  }

  private writeFlag(key: string, value: boolean): void {
    localStorage.setItem(
      this.prefix + key,
      JSON.stringify(value)
    );
  }

  private getStorage(): StorageService {
    if (!this.storage) {
      this.storage = this.injector.get(StorageService);
    }

    return this.storage;
  }

}
