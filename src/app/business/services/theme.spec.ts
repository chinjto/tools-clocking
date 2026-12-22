import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {SettingsService} from './settings';
import {ThemeService} from './theme';

describe('ThemeService', () => {
  let settings: SettingsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    settings = TestBed.inject(SettingsService);
    TestBed.inject(ThemeService);
  });

  it('applies dark and light theme preferences to the document', () => {
    settings.updateThemePreference('dark');
    TestBed.tick();

    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');

    settings.updateThemePreference('light');
    TestBed.tick();

    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });
});
