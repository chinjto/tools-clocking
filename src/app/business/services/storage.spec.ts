import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {APP_VERSION} from '../../shared/constants/app.constants';
import {StorageService} from './storage';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    service = TestBed.inject(StorageService);
    service.reset();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('removes every Clocking entry and reinitializes metadata', () => {
    service.set('settings', {custom: true});
    service.set('future-feature', {custom: true});
    localStorage.setItem('other-application', 'preserved');

    service.reset();

    expect(service.get('settings')).toBeUndefined();
    expect(service.get('future-feature')).toBeUndefined();
    expect(service.getMetadata()).toEqual({
      appVersion: APP_VERSION,
      schemaVersion: 1
    });
    expect(localStorage.getItem('other-application')).toBe('preserved');
  });
});
