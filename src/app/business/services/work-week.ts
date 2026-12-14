import {Injectable, signal} from '@angular/core';
import {WorkWeek} from '../models/work-week';
import {addDays, formatDate, getWeekStart} from '../../shared/utils/date.utils';
import {WorkSlot} from '../models/work-slot';

@Injectable({
  providedIn: 'root'
})
export class WorkWeekService {

  private readonly weeks = signal(new Map<string, WorkWeek>());

  getCurrentWeek(): WorkWeek {
    return this.getWeek(new Date());
  }

  getWeek(date: Date): WorkWeek {
    const weekStart = getWeekStart(date);
    const key = formatDate(weekStart);

    return this.weeks().get(key) ?? this.createWeek(weekStart);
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
    this.weeks.update(weeks => {
      const updatedWeeks = new Map(weeks);
      updatedWeeks.set(week.days[0].date, week);
      return updatedWeeks;
    });
  }

  copyPlanning(source: WorkWeek, target: WorkWeek): WorkWeek {
    return {
      ...target,
      days: target.days.map((day, index) => {
        const scheduledSlots = source.days[index].slots
          .filter(slot => slot.scheduled?.start || slot.scheduled?.end)
          .map(slot => ({...slot.scheduled!}));

        const slots: WorkSlot[] = [];

        const slotCount = Math.max(
          scheduledSlots.length,
          day.slots.length
        );

        for (let i = 0; i < slotCount; i++) {
          const existingSlot = day.slots[i];
          const scheduled = scheduledSlots[i];
          const actual = existingSlot?.actual;

          if (!scheduled && !actual?.start && !actual?.end) {
            continue;
          }

          slots.push({
            uuid: existingSlot?.uuid ?? crypto.randomUUID(),
            scheduled,
            actual
          });
        }

        return {
          ...day,
          slots
        };
      })
    };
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
