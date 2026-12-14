import { Injectable } from '@angular/core';
import {WorkWeek} from '../models/work-week';

@Injectable({
  providedIn: 'root'
})
export class WorkWeekService {

  getCurrentWeek(): WorkWeek {
    return this.getWeek(new Date());
  }

  getWeek(date: Date): WorkWeek {
    // TODO: retrieve the requested week
    return this.createWeek(date); // MOCK
  }

  /** MOCK **/
  private createWeek(date: Date): WorkWeek {
    return {
      weeklyContract: "30:00",
      days: [
        {
          date: "2026-12-07",
          slots: [
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '11:45',
                end: '14:00'
              },
              actual: {
                start: '11:45',
                end: '14:00'
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '18:00',
                end: '20:30'
              },
              actual: {
                start: '18:00',
                end: '20:00'
              }
            }
          ]
        },
        {
          date: "2026-12-08",
          slots: [
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '10:30',
                end: '14:00'
              },
              actual: {
                start: '10:30',
                end: '14:00'
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '18:00',
                end: '20:30'
              },
              actual: {
                start: '18:00',
                end: '20:00'
              }
            }
          ]
        },
        {
          date: "2026-12-09",
          slots: [
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '11:45',
                end: '14:00'
              },
              actual: {
                start: '11:45',
                end: '14:00'
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '18:00',
                end: '20:30'
              },
              actual: {
                start: '18:00',
                end: '20:00'
              }
            }
          ]
        },
        {
          date: "2026-12-10",
          slots: [
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '10:30',
                end: '14:00'
              },
              actual: {
                start: '10:30',
                end: '14:00'
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '18:30',
                end: '22:30'
              },
              actual: {
                start: '18:30',
                end: ''
              }
            }
          ]
        },
        {
          date: "2026-12-11",
          slots:[]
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
              scheduled: {
                start: '10:45',
                end: '14:15'
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '17:45',
                end: '23:00'
              }
            }
          ]
        }
      ]
    };
  }
}
