import {Component, signal} from '@angular/core';
import {WorkWeekTile} from './shared/tiles/work-week/work-week';
import {WorkWeek} from './business/models/work-week';
import {FooterSection} from './shared/sections/footer/footer';

@Component({
  selector: 'app-root',
  imports: [WorkWeekTile, FooterSection],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {

  protected title = 'clocking';
  protected week = signal<WorkWeek>({
    weeklyContract: "30:00",
    days: [
    {
      date: "2026-12-07",
      slots: [
        {
          uuid: crypto.randomUUID(),
          start: '11:45',
          end: '14:00'
        },
        {
          uuid: crypto.randomUUID(),
          start: '18:00',
          end: '20:30'
        }
      ]
    },
    {
      date: "2026-12-08",
      slots: [
        {
          uuid: crypto.randomUUID(),
          start: '10:30',
          end: '14:00'
        },
        {
          uuid: crypto.randomUUID(),
          start: '18:00',
          end: '20:30'
        }
      ]
    },
    {
      date: "2026-12-09",
      slots: [
        {
          uuid: crypto.randomUUID(),
          start: '11:45',
          end: '14:00'
        },
        {
          uuid: crypto.randomUUID(),
          start: '18:00',
          end: '20:30'
        }
      ]
    },
    {
      date: "2026-12-10",
      slots: [
        {
          uuid: crypto.randomUUID(),
          start: '10:30',
          end: '14:00'
        },
        {
          uuid: crypto.randomUUID(),
          start: '18:30',
          end: '23:00'
        }
      ]
    },
    {
      date: "2026-12-11",
      slots: []
    },
    {
      date: "2026-12-12",
      slots: []
    },
    {
      date: "2026-12-13",
      slots: [
        {
          uuid: crypto.randomUUID(),
          start: '10:45',
          end: '14:15'
        },
        {
          uuid: crypto.randomUUID(),
          start: '17:45',
          end: '23:30'
        }
      ]
    }
  ]
  });

}
