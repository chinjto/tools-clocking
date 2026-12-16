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
import {MonthlyOverviewTile} from './shared/tiles/monthly-overview/monthly-overview';
import {
  addMonths,
  parseDate
} from './shared/utils/reporting-period.utils';
import {MonthlyReportingService} from './business/services/monthly-reporting';
import {ThemeService} from './business/services/theme';

type View = 'weekly' | 'monthly';

@Component({
  selector: 'app-root',
  imports: [
    WorkWeekTile,
    FooterSection,
    CopyPlanningDialog,
    SettingsDialog,
    OnboardingDialog,
    MonthlyOverviewTile
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {

  protected title = 'clocking';

  private readonly onboardingService = inject(OnboardingService);
  private readonly workWeekService = inject(WorkWeekService);
  private readonly monthlyReportingService = inject(MonthlyReportingService);
  private readonly themeService = inject(ThemeService);
  private readonly onboardingDialog = viewChild(OnboardingDialog);
  protected readonly planningMode = signal(false);
  protected readonly view = signal<View>('weekly');
  protected readonly onboardingVisible = this.onboardingService.shouldShow;

  constructor() {
    void this.themeService;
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
  protected readonly selectedMonth = signal(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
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

  protected selectView(view: View): void {
    if (view === this.view()) {
      return;
    }

    if (view === 'monthly') {
      const weekStart = this.selectedWeekStart();
      const mondayMonthMode = this.monthlyReportingService
        .getEffectiveMode(
          weekStart.getFullYear(),
          weekStart.getMonth() + 1
        );
      const anchor = mondayMonthMode === 'full-weeks-last-day'
        ? addDays(weekStart, 6)
        : weekStart;
      this.selectedMonth.set(
        new Date(anchor.getFullYear(), anchor.getMonth(), 1)
      );
      this.planningMode.set(false);
    } else {
      const report = this.monthlyReportingService.getReport(
        this.selectedMonth().getFullYear(),
        this.selectedMonth().getMonth() + 1
      );
      const selectedKey = this.selectedWeekStart().toLocaleDateString(
        'sv-SE'
      );

      if (!report.period.weekStarts.includes(selectedKey)) {
        this.selectedWeekStart.set(
          parseDate(report.period.weekStarts[0])
        );
      }
    }

    this.view.set(view);
  }

  protected previousMonth(): void {
    this.selectedMonth.update(date => {
      const next = addMonths(
        date.getFullYear(),
        date.getMonth() + 1,
        -1
      );
      return new Date(next.year, next.month - 1, 1);
    });
  }

  protected nextMonth(): void {
    this.selectedMonth.update(date => {
      const next = addMonths(
        date.getFullYear(),
        date.getMonth() + 1,
        1
      );
      return new Date(next.year, next.month - 1, 1);
    });
  }

  protected goToCurrentMonth(): void {
    const current = new Date();
    this.selectedMonth.set(
      new Date(current.getFullYear(), current.getMonth(), 1)
    );
  }

  protected selectMonthWeek(weekStart: string): void {
    this.selectedWeekStart.set(parseDate(weekStart));
    this.view.set('weekly');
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
    this.view.set('weekly');
    this.goToCurrentWeek();
    this.goToCurrentMonth();
    this.onboardingService.requireAfterDataReset();
    this.onboardingDialog()?.open();
  }

}
