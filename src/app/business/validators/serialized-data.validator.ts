import {SerializedData} from '../models/serialized-data';
import {ReportingConfiguration} from '../models/reporting-configuration';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object'
    && value !== null
    && !Array.isArray(value);
}

function isDuration(value: unknown): boolean {
  return typeof value === 'number'
    && Number.isInteger(value)
    && value >= 0
    && value <= 168 * 60;
}

function isTime(value: unknown): boolean {
  return typeof value === 'string'
    && (value === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(value));
}

function isTimeSlot(value: unknown): boolean {
  return isObject(value)
    && isTime(value['start'])
    && isTime(value['end']);
}

function isDate(value: unknown): value is string {
  if (
    typeof value !== 'string'
    || !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(date.getTime())
    && date.toISOString().slice(0, 10) === value;
}

function isWorkSlot(value: unknown): boolean {
  return isObject(value)
    && typeof value['uuid'] === 'string'
    && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value['uuid'])
    && (
      value['scheduled'] === undefined
      || isTimeSlot(value['scheduled'])
    )
    && (
      value['actual'] === undefined
      || isTimeSlot(value['actual'])
    );
}

function isWorkDay(value: unknown): boolean {
  return isObject(value)
    && isDate(value['date'])
    && Array.isArray(value['slots'])
    && value['slots'].every(isWorkSlot);
}

function isWorkWeek(value: unknown): boolean {
  if (
    !isObject(value)
    || !isDuration(value['weeklyContract'])
    || !Array.isArray(value['days'])
    || value['days'].length !== 7
    || !value['days'].every(isWorkDay)
  ) {
    return false;
  }

  const days = value['days'];
  const monday = new Date(`${days[0].date}T00:00:00Z`);

  if (monday.getUTCDay() !== 1) {
    return false;
  }

  return days.every((day, index) => {
    const expected = new Date(monday);
    expected.setUTCDate(expected.getUTCDate() + index);

    return day.date === expected.toISOString().slice(0, 10);
  });
}

function isSettings(value: unknown): boolean {
  return isObject(value)
    && isDuration(value['weeklyWorkingMinutes'])
    && (
      value['clockingRounding'] === 'none'
      || value['clockingRounding'] === 'nearest-quarter'
    );
}

function isReportingConfiguration(value: unknown): boolean {
  if (!isObject(value)) return false;

  const modes = [
    'calendar', 'calendar-month', 'iso-weeks', 'iso', 'overlap', 'four-five-four',
    'four-four-five', 'five-four-four', '4-4-5', '4-5-4', '5-4-4'
  ];
  const validWorkingDays = (days: unknown): boolean =>
    Array.isArray(days)
    && days.length > 0
    && days.every(day =>
      typeof day === 'number'
      && Number.isInteger(day)
      && day >= 1
      && day <= 5
    );

  if (
    !modes.includes(value['monthlyMode'] as string)
    || !isObject(value['monthlyModeOverrides'])
    || !validWorkingDays(value['workingDays'])
    || !isObject(value['weekWorkingDayOverrides'])
  ) {
    return false;
  }

  return Object.entries(value['monthlyModeOverrides']).every(([key, mode]) =>
    /^\d{4}-\d{2}$/.test(key) && modes.includes(mode as string)
  ) && Object.entries(value['weekWorkingDayOverrides']).every(([key, days]) =>
    /^\d{4}-\d{2}-\d{2}$/.test(key) && validWorkingDays(days)
  );
}

export function isSerializedData(
  value: unknown
): value is SerializedData {
  if (
    !isObject(value)
    || typeof value['appVersion'] !== 'string'
    || !value['appVersion'].trim()
    || typeof value['schemaVersion'] !== 'number'
    || !Number.isInteger(value['schemaVersion'])
    || value['schemaVersion'] < 1
    || typeof value['exportedAt'] !== 'string'
    || Number.isNaN(Date.parse(value['exportedAt']))
    || !isSettings(value['settings'])
    || (
      value['reportingConfiguration'] !== undefined
      && !isReportingConfiguration(value['reportingConfiguration'])
    )
    || !Array.isArray(value['weeks'])
    || !value['weeks'].every(isWorkWeek)
  ) {
    return false;
  }

  const weekKeys = new Set<string>();
  const slotIds = new Set<string>();

  for (const week of value['weeks']) {
    const key = week.days[0].date;

    if (weekKeys.has(key)) {
      return false;
    }

    weekKeys.add(key);

    for (const day of week.days) {
      for (const slot of day.slots) {
        const uuid = slot.uuid.toLowerCase();

        if (slotIds.has(uuid)) {
          return false;
        }

        slotIds.add(uuid);
      }
    }
  }

  return true;
}
