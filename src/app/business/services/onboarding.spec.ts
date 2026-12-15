import {provideZonelessChangeDetection} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {OnboardingService} from './onboarding';

describe('OnboardingService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
  });

  it('requires onboarding on first use and keeps it pending until acknowledged', () => {
    const service = TestBed.inject(OnboardingService);

    expect(service.shouldShow()).toBeTrue();
    expect(localStorage.getItem('tool-clocking:onboarding-required'))
      .toBe('true');
    expect(localStorage.getItem('tool-clocking:onboarding-acknowledged'))
      .toBeNull();
  });

  it('does not require onboarding for existing users with stored Clocking data', () => {
    localStorage.setItem('tool-clocking:settings', '{"weeklyWorkingMinutes":2100}');

    const service = TestBed.inject(OnboardingService);

    expect(service.shouldShow()).toBeFalse();
    expect(localStorage.getItem('tool-clocking:onboarding-required'))
      .toBeNull();
  });

  it('persists acknowledgement across subsequent visits', () => {
    const service = TestBed.inject(OnboardingService);
    service.acknowledge();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    const reloaded = TestBed.inject(OnboardingService);

    expect(reloaded.shouldShow()).toBeFalse();
    expect(localStorage.getItem('tool-clocking:onboarding-acknowledged'))
      .toBe('true');
    expect(localStorage.getItem('tool-clocking:onboarding-required'))
      .toBeNull();
  });

  it('requires onboarding again after a complete data reset', () => {
    const service = TestBed.inject(OnboardingService);
    service.acknowledge();

    service.requireAfterDataReset();

    expect(service.shouldShow()).toBeTrue();
    expect(localStorage.getItem('tool-clocking:onboarding-acknowledged'))
      .toBeNull();
    expect(localStorage.getItem('tool-clocking:onboarding-required'))
      .toBe('true');
  });
});
