import { TestBed } from '@angular/core/testing';

import { SettingsService } from './settings';

describe('SettingsService', () => {
  let service: Settings;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Settings);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
