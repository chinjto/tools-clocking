import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {SettingsService} from './settings';
import {StorageService} from './storage';

describe('SettingsService', () => {
  let service: SettingsService;
  let storage: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    storage = TestBed.inject(StorageService);
    storage.reset();
    service = TestBed.inject(SettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('restores and persists default settings', () => {
    service.updateSettings({
      weeklyWorkingMinutes: 1200,
      clockingRounding: 'nearest-quarter'
    });

    service.reset();
    TestBed.tick();

    expect(service.settings()).toEqual({
      weeklyWorkingMinutes: 35 * 60,
      clockingRounding: 'none'
    });
    expect(storage.get('settings')).toEqual(service.settings());
  });
});
