import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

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

  it('refreshes statistics immediately after clocking out', () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2025, 0, 6, 9, 0));

    try {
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
});
