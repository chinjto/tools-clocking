import {Component, inject, signal} from '@angular/core';
import {WorkWeekTile} from './shared/tiles/work-week/work-week';
import {WorkWeekService} from './business/services/work-week';
import {FooterSection} from './shared/sections/footer/footer';

@Component({
  selector: 'app-root',
  imports: [WorkWeekTile, FooterSection],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {

  protected title = 'clocking';

  private readonly workWeekService = inject(WorkWeekService);

  protected readonly week = signal(
    this.workWeekService.getCurrentWeek()
  );

}
