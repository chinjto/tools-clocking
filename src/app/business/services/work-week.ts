import { Injectable } from '@angular/core';
import {WorkWeek} from '../models/work-week';
import {addDays, formatDate, getWeekStart} from '../../shared/utils/date.utils';

@Injectable({
  providedIn: 'root'
})
export class WorkWeekService {

  private readonly weeks = new Map<string, WorkWeek>();

  getCurrentWeek(): WorkWeek {
    return this.getWeek(new Date());
  }

  getWeek(date: Date): WorkWeek {
    const weekStart = getWeekStart(date);
    const key = formatDate(weekStart);

    let week = this.weeks.get(key);

    if (!week) {
      week = this.createWeek(weekStart);
      this.weeks.set(key, week);
    }

    return week;
  }

  private createWeek(date: Date): WorkWeek {
    // TODO remove mocks and replace by local storage getting
    switch (formatDate(date)) {
      case '2026-12-07':
        return this.mockPreviousWeek();
      case '2026-12-14':
        return this.mockCurrentWeek();
      default:
        return this.createEmptyWeek(date);
    }
  }

  private createEmptyWeek(date: Date): WorkWeek {
    return {
      weeklyContract: '30:00',
      days: Array.from({length: 7}, (_, index) => ({
        date: formatDate(addDays(date, index)),
        slots: []
      }))
    };
  }

  updateWeek(week: WorkWeek): void {
    this.weeks.set(week.days[0].date, week);
  }

  /** MOCK **/
  private mockPreviousWeek(): WorkWeek {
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
                end: '23:00'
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
              },
              actual: {
                start: '10:45',
                end: '14:15'
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '17:45',
                end: '23:00'
              },
              actual: {
                start: '17:45',
                end: '23:30'
              }
            }
          ]
        }
      ]
    };
  }

  /** MOCK **/
  private mockCurrentWeek(): WorkWeek {
    return {
      weeklyContract: "30:00",
      days: [
        {
          date: "2026-12-14",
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
                end: ''
              }
            }
          ]
        },
        {
          date: "2026-12-15",
          slots: [
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '10:30',
                end: '14:00'
              },
              actual: {
                start: '',
                end: ''
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '18:00',
                end: '20:30'
              },
              actual: {
                start: '',
                end: ''
              }
            }
          ]
        },
        {
          date: "2026-12-16",
          slots: [
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '11:45',
                end: '14:00'
              },
              actual: {
                start: '',
                end: ''
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '18:00',
                end: '20:30'
              },
              actual: {
                start: '',
                end: ''
              }
            }
          ]
        },
        {
          date: "2026-12-17",
          slots: [
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '10:30',
                end: '14:00'
              },
              actual: {
                start: '',
                end: ''
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '18:30',
                end: '22:30'
              },
              actual: {
                start: '',
                end: ''
              }
            }
          ]
        },
        {
          date: "2026-12-18",
          slots:[]
        },
        {
          date: "2026-12-19",
          slots: []
        },
        {
          date: "2026-12-20",
          slots: [
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '10:45',
                end: '14:15'
              },
              actual: {
                start: '',
                end: ''
              }
            },
            {
              uuid: crypto.randomUUID(),
              scheduled: {
                start: '17:45',
                end: '23:00'
              },
              actual: {
                start: '',
                end: ''
              }
            }
          ]
        }
      ]
    };
  }

}
