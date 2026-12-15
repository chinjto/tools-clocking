import {
  Component, ElementRef, input, output, signal, viewChild
} from '@angular/core';

@Component({
  selector: 'dialog-onboarding',
  templateUrl: './onboarding.html',
  styleUrl: './onboarding.scss'
})
export class OnboardingDialog {

  readonly visible = input(false);
  readonly acknowledged = output<void>();

  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly startButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('startButton');
  private readonly preventReopen = signal(false);

  open(): void {
    if (this.dialog().nativeElement.open) {
      return;
    }

    this.preventReopen.set(false);
    this.dialog().nativeElement.showModal();
    this.startButton().nativeElement.focus();
  }

  protected getStarted(): void {
    this.preventReopen.set(true);
    this.acknowledged.emit();
    this.dialog().nativeElement.close();
  }

  protected preventDismiss(event: Event): void {
    event.preventDefault();
  }

  protected preventUnexpectedClose(): void {
    if (this.preventReopen()) {
      this.preventReopen.set(false);
      return;
    }

    if (this.visible()) {
      this.dialog().nativeElement.showModal();
      this.startButton().nativeElement.focus();
    }
  }

}
