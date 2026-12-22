import {provideZonelessChangeDetection} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {DataManagementService} from '../../../business/services/data-management';
import {SettingsService} from '../../../business/services/settings';
import {SettingsDialog} from './settings';

describe('SettingsDialog', () => {
  let component: SettingsDialog;
  let fixture: ComponentFixture<SettingsDialog>;
  let dataManagement: DataManagementService;
  let settingsService: SettingsService;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsDialog],
      providers: [provideZonelessChangeDetection()]
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsDialog);
    component = fixture.componentInstance;
    dataManagement = TestBed.inject(DataManagementService);
    settingsService = TestBed.inject(SettingsService);
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('cancels a reset without deleting data', () => {
    const reset = spyOn(dataManagement, 'resetData');

    component.open();
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('.destructive-action')!
      .click();
    fixture.detectChanges();

    expect(
      element.querySelector('h2')?.textContent
    ).toContain('Reset all data');

    const cancel = Array.from<HTMLButtonElement>(
      element.querySelectorAll('button')
    ).find(button => button.textContent?.trim() === 'Cancel')!;
    cancel.click();
    fixture.detectChanges();

    expect(reset).not.toHaveBeenCalled();
    expect(
      element.querySelector('h2')?.textContent
    ).toContain('Settings');
  });

  it('exports a backup without resetting data', () => {
    const exportData = spyOn(dataManagement, 'exportData');
    const reset = spyOn(dataManagement, 'resetData');

    component.open();
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('.destructive-action')!
      .click();
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('.backup-action')!
      .click();

    expect(exportData).toHaveBeenCalled();
    expect(reset).not.toHaveBeenCalled();
    expect(
      element.querySelector('h2')?.textContent
    ).toContain('Reset all data');
  });

  it('resets data only after explicit confirmation', () => {
    const reset = spyOn(dataManagement, 'resetData');

    component.open();
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('.destructive-action')!
      .click();
    fixture.detectChanges();

    element.querySelector<HTMLButtonElement>('.danger')!
      .click();

    expect(reset).toHaveBeenCalledTimes(1);
    expect(
      element.querySelector<HTMLDialogElement>('dialog')?.open
    ).toBeFalse();
  });

  it('updates theme preference from settings', () => {
    component.open();
    fixture.detectChanges();

    const themeSelect = element.querySelector<HTMLSelectElement>(
      '#theme-preference'
    )!;

    themeSelect.value = 'dark';
    themeSelect.dispatchEvent(new Event('change'));

    expect(settingsService.settings().themePreference).toBe('dark');
  });
});
