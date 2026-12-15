import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import { App } from './app';
import {SettingsDialog} from './shared/dialogs/settings/settings';
import {getWeekStart} from './shared/utils/date.utils';
import {SettingsService} from './business/services/settings';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideZonelessChangeDetection()]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Clocking');
  });

  it('displays the onboarding dialog on first use', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    const onboardingDialog = element.querySelector(
      'dialog-onboarding dialog'
    ) as HTMLDialogElement | null;

    expect(onboardingDialog?.open).toBeTrue();
    expect(
      onboardingDialog?.querySelector('h2')?.textContent
    ).toContain('Welcome to Clocking!');
    expect(
      onboardingDialog?.querySelector('button')?.textContent?.trim()
    ).toBe('Get started');
  });

  it('does not display onboarding for existing users', async () => {
    localStorage.setItem('tool-clocking:settings', JSON.stringify({
      weeklyWorkingMinutes: 2100,
      clockingRounding: 'none'
    }));

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    const onboardingDialog = element.querySelector(
      'dialog-onboarding dialog'
    ) as HTMLDialogElement | null;

    expect(onboardingDialog?.open).toBeFalse();
  });

  it('refreshes statistics immediately after clocking out', () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2025, 0, 6, 9, 0));

    try {
      localStorage.setItem('tool-clocking:settings', JSON.stringify({
        weeklyWorkingMinutes: 2100,
        clockingRounding: 'none'
      }));
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;
      const clockButton = element.querySelector<HTMLButtonElement>('.clock-button')!;

      clockButton.click();
      fixture.detectChanges();
      jasmine.clock().mockDate(new Date(2025, 0, 6, 17, 0));
      clockButton.click();
      fixture.detectChanges();

      const metric = (label: string) =>
        Array.from(element.querySelectorAll<HTMLElement>('.metric'))
          .find(item => item.querySelector('.metric-label')?.textContent === label)
          ?.querySelector('strong')?.textContent?.trim();

      expect(metric('Worked')).toBe('8h00');
      expect(metric('Projected total')).toBe('8h00');
      expect(metric('Projected balance')).toBe('-27h00');
      expect(element.querySelector('.day .duration-row strong')?.textContent?.trim())
        .toBe('8h00');
      expect(element.querySelector('.day .cumulative strong')?.textContent?.trim())
        .toBe('8h00');
      expect(element.querySelector('.progress-track')?.getAttribute('aria-label'))
        .toContain('Worked: 8h00, Projected: 8h00');
      expect(
        element.querySelector<HTMLElement>('.progress-actual')?.style.width
      ).not.toBe('0%');
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('returns to an empty current week after resetting data', () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2025, 0, 8, 9, 0));

    try {
      localStorage.setItem('tool-clocking:settings', JSON.stringify({
        weeklyWorkingMinutes: 2100,
        clockingRounding: 'none'
      }));
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance;
      fixture.detectChanges();
      app['previousWeek']();
      app['planningMode'].set(true);
      fixture.detectChanges();

      const settings = fixture.debugElement
        .query(By.directive(SettingsDialog))
        .componentInstance as SettingsDialog;
      settings.open();
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;
      element.querySelector<HTMLButtonElement>('.destructive-action')!.click();
      fixture.detectChanges();
      element.querySelector<HTMLButtonElement>('.danger')!.click();
      fixture.detectChanges();

      expect(app['selectedWeekStart']()).toEqual(
        getWeekStart(new Date())
      );
      expect(app['planningMode']()).toBeFalse();
      expect(app['week']().days.every(day => day.slots.length === 0))
        .toBeTrue();
      expect(
        element.querySelector<HTMLDialogElement>('dialog-onboarding dialog')?.open
      ).toBeTrue();
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('navigates the monthly overview without persisting empty weeks', () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 11, 15, 9, 0));

    try {
      localStorage.setItem('tool-clocking:settings', JSON.stringify({
        weeklyWorkingMinutes: 2100,
        clockingRounding: 'none'
      }));
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance;
      fixture.detectChanges();

      app['selectView']('monthly');
      fixture.detectChanges();

      const element = fixture.nativeElement as HTMLElement;
      expect(element.querySelector('tile-monthly-overview')).not.toBeNull();
      expect(element.querySelector('.month-dates')?.textContent)
        .toContain('1 Dec 2026');
      expect(element.querySelectorAll('.week-summary').length).toBe(5);
      expect(element.querySelector('.clock-button')).not.toBeNull();
      expect(
        JSON.parse(localStorage.getItem('tool-clocking:weeks') ?? '[]')
      ).toEqual([]);

      (
        element.querySelector('.week-summary') as HTMLButtonElement
      ).click();
      fixture.detectChanges();

      expect(app['view']()).toBe('weekly');
      expect(app['selectedWeekStart']()).toEqual(
        new Date(2026, 10, 30)
      );
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('refreshes monthly statistics immediately after quick clocking', () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 11, 15, 9, 0));

    try {
      localStorage.setItem('tool-clocking:settings', JSON.stringify({
        weeklyWorkingMinutes: 2100,
        clockingRounding: 'none'
      }));
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance;
      fixture.detectChanges();
      app['selectView']('monthly');
      fixture.detectChanges();

      const element = fixture.nativeElement as HTMLElement;
      const clockButton =
        element.querySelector<HTMLButtonElement>('.clock-button')!;
      clockButton.click();
      jasmine.clock().mockDate(new Date(2026, 11, 15, 17, 0));
      fixture.detectChanges();
      clockButton.click();
      fixture.detectChanges();

      const worked = Array.from(
        element.querySelectorAll<HTMLElement>('.metric')
      ).find(metric =>
        metric.querySelector('.metric-label')?.textContent === 'Worked'
      )?.querySelector('strong')?.textContent?.trim();
      expect(worked).toBe('8h00');
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('shows a human-readable default monthly reporting label', () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 11, 15, 9, 0));

    try {
      localStorage.setItem('tool-clocking:settings', JSON.stringify({
        weeklyWorkingMinutes: 2100,
        clockingRounding: 'none',
        monthlyReportingMode: 'full-weeks-last-day',
        defaultWorkingDays: [1, 2, 3, 4, 5]
      }));
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();

      const element = fixture.nativeElement as HTMLElement;
      element.querySelectorAll<HTMLButtonElement>(
        '.view-selector button'
      )[1].click();
      fixture.detectChanges();
      element.querySelector<HTMLButtonElement>(
        '.configuration-button'
      )!.click();
      fixture.detectChanges();

      expect(element.textContent).toContain(
        'currently Full weeks — Sunday in month'
      );
      expect(element.textContent).not.toContain(
        'currently full-weeks-last-day'
      );
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('anchors boundary weeks by Sunday in full-weeks-last-day mode', () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 11, 1, 9, 0));

    try {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance;
      TestBed.inject(SettingsService).updateMonthlyReportingMode(
        'full-weeks-last-day'
      );
      app['selectedWeekStart'].set(new Date(2026, 10, 30));
      fixture.detectChanges();

      app['selectView']('monthly');
      fixture.detectChanges();

      expect(app['selectedMonth']().getFullYear()).toBe(2026);
      expect(app['selectedMonth']().getMonth()).toBe(11);
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
