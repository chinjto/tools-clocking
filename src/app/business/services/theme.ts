import {
  DestroyRef,
  effect,
  inject,
  Injectable
} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {SettingsService} from './settings';
import {ThemePreference} from '../models/settings';

type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly settingsService = inject(SettingsService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private readonly mediaQuery = typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : undefined;

  constructor() {
    const listener = () => {
      if (this.settingsService.settings().themePreference === 'system') {
        this.applyTheme('system');
      }
    };

    this.mediaQuery?.addEventListener('change', listener);
    this.destroyRef.onDestroy(() =>
      this.mediaQuery?.removeEventListener('change', listener)
    );

    effect(() => {
      this.applyTheme(
        this.settingsService.settings().themePreference ?? 'system'
      );
    });
  }

  private applyTheme(preference: ThemePreference): void {
    const theme: ThemeMode = preference === 'system'
      ? this.resolveSystemTheme()
      : preference;

    const element = this.document.documentElement;
    element.dataset['theme'] = theme;
    element.style.colorScheme = theme;
  }

  private resolveSystemTheme(): ThemeMode {
    return this.mediaQuery?.matches ? 'dark' : 'light';
  }
}
