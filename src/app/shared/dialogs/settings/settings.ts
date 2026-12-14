import {
  Component, ElementRef, inject, viewChild
} from '@angular/core';
import {SettingsService} from '../../../business/services/settings';
import {ClockingRounding} from '../../../business/models/settings';

@Component({
  selector: 'dialog-settings',
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class SettingsDialog {

  private readonly settingsService = inject(SettingsService);

  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly settings = this.settingsService.settings;

  open(): void {
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected updateClockingRounding(rounding: ClockingRounding): void {
    this.settingsService.updateClockingRounding(rounding);
  }
}
