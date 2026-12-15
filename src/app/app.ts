import {
  afterNextRender, Component, computed, inject, signal, viewChild
} from '@angular/core';
import {WorkWeekTile} from './shared/tiles/work-week/work-week';
import {WorkWeekService} from './business/services/work-week';
import {FooterSection} from './shared/sections/footer/footer';
import {addDays, getWeekStart} from './shared/utils/date.utils';
import {WorkWeek} from './business/models/work-week';
import {CopyPlanningDialog} from './shared/dialogs/copy-planning/copy-planning';
import {SettingsDialog} from './shared/dialogs/settings/settings';
import {OnboardingService} from './business/services/onboarding';
import {OnboardingDialog} from './shared/dialogs/onboarding/onboarding';

@Component({
  selector: 'app-root',
  imports: [
    WorkWeekTile,
    FooterSection,
    CopyPlanningDialog,
    SettingsDialog,
    OnboardingDialog
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {

  protected title = 'clocking';

  private readonly onboardingService = inject(OnboardingService);
  private readonly workWeekService = inject(WorkWeekService);
  private readonly onboardingDialog = viewChild(OnboardingDialog);
  protected readonly planningMode = signal(false);
  protected readonly onboardingVisible = this.onboardingService.shouldShow;

  constructor() {
    afterNextRender(() => {
      if (this.onboardingVisible()) {
        this.onboardingDialog()?.open();
      }
    });
  }

  protected togglePlanningMode(): void {
    this.planningMode.update(value => !value);
  }

  protected readonly selectedWeekStart = signal(
    getWeekStart(new Date())
  );

  protected readonly week = computed(() => {
    return {
      ...this.workWeekService.getWeek(this.selectedWeekStart())
    };
  });

  protected readonly clockedIn = computed(() => {
    return this.workWeekService.isClockedIn();
  });

  protected previousWeek(): void {
    this.selectedWeekStart.update(date => addDays(date, -7));
  }

  protected nextWeek(): void {
    this.selectedWeekStart.update(date => addDays(date, 7));
  }

  protected goToCurrentWeek(): void {
    this.selectedWeekStart.set(getWeekStart(new Date()));
  }

  protected updateWeek(week: WorkWeek): void {
    this.workWeekService.updateWeek(week);
  }

  protected copyPlanning(source: WorkWeek): void {
    this.updateWeek(
      this.workWeekService.copyPlanning(source, this.week())
    );
  }

  protected clock(): void {
    this.workWeekService.clock();
  }

  protected acknowledgeOnboarding(): void {
    this.onboardingService.acknowledge();
  }

  protected onDataReset(): void {
    this.planningMode.set(false);
    this.goToCurrentWeek();
    this.onboardingService.requireAfterDataReset();
    this.onboardingDialog()?.open();
  }

}
