import {effect, inject, Injectable, signal} from '@angular/core';
import {WorkWeek} from '../models/work-week';
import {addDays, formatDate, getWeekStart} from '../../shared/utils/date.utils';
import {WorkSlot} from '../models/work-slot';
import {WorkDay} from '../models/work-day';
import {SettingsService} from './settings';
import {roundClockingDate} from '../../shared/utils/clocking.utils';
import {StorageService} from './storage';

@Injectable({
  providedIn: 'root'
})
export class WorkWeekService {

  private readonly settingsService = inject(SettingsService);
  private readonly storage = inject(StorageService);
  private readonly storageKey = 'weeks';
  private readonly weeks = signal(
    new Map<string, WorkWeek>(
      this.storage.get<[string, WorkWeek][]>(this.storageKey) ?? []
    )
  );

  constructor() {
    effect(() => {
      this.storage.set(
        this.storageKey,
        Array.from(this.weeks().entries())
      );
    });
  }

  getCurrentWeek(): WorkWeek {
    return this.getWeek(new Date());
  }

  getWeek(date: Date): WorkWeek {
    const weekStart = getWeekStart(date);
    const key = formatDate(weekStart);
    return this.weeks().get(key) ?? this.createEmptyWeek(weekStart);
  }

  private createEmptyWeek(date: Date): WorkWeek {
    return {
      weeklyContract: this.settingsService.settings().weeklyWorkingMinutes,
      days: Array.from({length: 7}, (_, index) => ({
        date: formatDate(addDays(date, index)),
        slots: [],
        nonWorkingPeriods: []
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
            actual,
            cancelled: scheduled
              ? existingSlot?.cancelled ?? false
              : false
          });
        }

        return {
          ...day,
          slots,
          nonWorkingPeriods: day.nonWorkingPeriods ?? []
        };
      })
    };
  }

  private getOpenedSlot(date: Date): {
    week: WorkWeek;
    day: WorkDay;
    slot: WorkSlot;
  } | undefined {
    for (const dayDate of [
      date,
      addDays(date, -1),
      addDays(date, 1)
    ]) {
      const week = this.getWeek(dayDate);

      const day = week.days.find(
        day => day.date === formatDate(dayDate)
      );

      const slot = day?.slots.find(
        slot => slot.actual?.start && !slot.actual.end
      );

      if (slot) {
        return {week, day: day!, slot};
      }
    }

    return undefined;
  }

  isClockedIn(date: Date = new Date()): boolean {
    return !!this.getOpenedSlot(date);
  }

  clock(date: Date = new Date()): WorkWeek {
    const roundedDate = roundClockingDate(
      date,
      this.settingsService.settings().clockingRounding
    );

    const time = [
      roundedDate.getHours(),
      roundedDate.getMinutes()
    ].map(value => String(value).padStart(2, '0')).join(':');

    const opened = this.getOpenedSlot(date);

    if (opened) {
      const updatedSlot: WorkSlot = {
        ...opened.slot,
        actual: {
          ...opened.slot.actual!,
          end: time
        }
      };
      const updatedDay: WorkDay = {
        ...opened.day,
        slots: opened.day.slots.map(slot =>
          slot === opened.slot ? updatedSlot : slot
        )
      };
      const updatedWeek = this.replaceDay(opened.week, updatedDay);

      this.updateWeek(updatedWeek);

      return updatedWeek;
    }

    const week = this.getWeek(roundedDate);

    const day: WorkDay = week.days.find(
      day => day.date === formatDate(roundedDate)
    )!;

    const availableSlot = day.slots.find(
      slot =>
        !slot.cancelled
        && !slot.actual?.start
        && !slot.actual?.end
    );

    const updatedDay: WorkDay = {
      ...day,
      slots: availableSlot
        ? day.slots.map(slot =>
          slot === availableSlot
            ? {
              ...slot,
              actual: {
                start: time,
                end: ''
              }
            }
            : slot
        )
        : [
          ...day.slots,
          {
            uuid: crypto.randomUUID(),
            actual: {
              start: time,
              end: ''
            }
          }
        ]
    };
    const updatedWeek = this.replaceDay(week, updatedDay);

    this.updateWeek(updatedWeek);

    return updatedWeek;
  }

  private replaceDay(week: WorkWeek, updatedDay: WorkDay): WorkWeek {
    return {
      ...week,
      days: week.days.map(day =>
        day.date === updatedDay.date ? updatedDay : day
      )
    };
  }

  public getWeeks(): WorkWeek[] {
    return Array.from(this.weeks().values());
  }

  public replaceWeeks(weeks: WorkWeek[]): void {
    this.weeks.set(
      new Map(
        weeks.map(week => [week.days[0].date, week])
      )
    );
  }

  public reset(): void {
    this.weeks.set(new Map());
    this.storage.set(this.storageKey, []);
  }

}
