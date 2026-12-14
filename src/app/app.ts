import {Component, computed, inject, signal} from '@angular/core';
import {WorkWeekTile} from './shared/tiles/work-week/work-week';
import {WorkWeekService} from './business/services/work-week';
import {FooterSection} from './shared/sections/footer/footer';
import {addDays, getWeekStart} from './shared/utils/date.utils';
import {WorkWeek} from './business/models/work-week';
import {CopyPlanningDialog} from './shared/dialogs/copy-planning/copy-planning';
import {SettingsDialog} from './shared/dialogs/settings/settings';

@Component({
  selector: 'app-root',
  imports: [WorkWeekTile, FooterSection, CopyPlanningDialog, SettingsDialog],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {

  protected title = 'clocking';

  private readonly workWeekService = inject(WorkWeekService);
  protected readonly planningMode = signal(false);
  private readonly weekRevision = signal(0);

  protected togglePlanningMode(): void {
    this.planningMode.update(value => !value);
  }

  protected readonly selectedWeekStart = signal(
    getWeekStart(new Date())
  );

  protected readonly week = computed(() => {
    this.weekRevision();

    return {
      ...this.workWeekService.getWeek(this.selectedWeekStart())
    };
  });

  protected readonly clockedIn = computed(() => {
    this.weekRevision();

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
    this.weekRevision.update(value => value + 1);
  }

  protected copyPlanning(source: WorkWeek): void {
    this.updateWeek(
      this.workWeekService.copyPlanning(source, this.week())
    );
  }

  protected clock(): void {
    this.workWeekService.clock();
    this.weekRevision.update(value => value + 1);
  }

}
