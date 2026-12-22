import {SerializedData} from '../models/serialized-data';
import {
  isMonthlyMode,
  isWeekdays
} from '../models/reporting-configuration';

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
    )
    && (
      value['cancelled'] === undefined
      || typeof value['cancelled'] === 'boolean'
    );
}

function isNonWorkingType(value: unknown): boolean {
  return value === 'Rest'
    || value === 'PaidLeave'
    || value === 'SickLeave'
    || value === 'UnpaidLeave'
    || value === 'PublicHoliday'
    || value === 'OtherAbsence';
}

function isNonWorkingPeriod(value: unknown): boolean {
  return isObject(value)
    && typeof value['uuid'] === 'string'
    && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value['uuid'])
    && isNonWorkingType(value['type'])
    && typeof value['fullDay'] === 'boolean'
    && (
      value['timeSlot'] === undefined
      || isTimeSlot(value['timeSlot'])
    )
    && (
      value['durationMinutes'] === null
      || isDuration(value['durationMinutes'])
    )
    && (
      value['durationResolution'] === undefined
      || value['durationResolution'] === 'automatic'
      || value['durationResolution'] === 'manual'
    )
    && (
      value['scheduleKnownNonWorking'] === undefined
      || typeof value['scheduleKnownNonWorking'] === 'boolean'
    )
    && (
      value['contractualAdjustmentMode'] === undefined
      || value['contractualAdjustmentMode'] === 'none'
      || value['contractualAdjustmentMode'] === 'absence'
      || value['contractualAdjustmentMode'] === 'manual'
    )
    && isDuration(value['contractualAdjustmentMinutes']);
}

function isWorkDay(value: unknown): boolean {
  return isObject(value)
    && isDate(value['date'])
    && Array.isArray(value['slots'])
    && value['slots'].every(isWorkSlot)
    && (
      value['nonWorkingPeriods'] === undefined
      || (
        Array.isArray(value['nonWorkingPeriods'])
        && value['nonWorkingPeriods'].every(isNonWorkingPeriod)
      )
    );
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
  const absencePolicies = value && isObject(value)
    ? value['absenceAdjustmentPolicies']
    : undefined;

  return isObject(value)
    && isDuration(value['weeklyWorkingMinutes'])
    && (
      value['clockingRounding'] === 'none'
      || value['clockingRounding'] === 'nearest-quarter'
    )
    && (
      value['monthlyReportingMode'] === undefined
      || isMonthlyMode(value['monthlyReportingMode'])
    )
    && (
      value['defaultWorkingDays'] === undefined
      || isWeekdays(value['defaultWorkingDays'])
    )
    && (
      absencePolicies === undefined
      || (
        isObject(absencePolicies)
        && Object.entries(absencePolicies).every(([type, mode]) =>
          (
            type === 'PaidLeave'
            || type === 'SickLeave'
            || type === 'UnpaidLeave'
            || type === 'PublicHoliday'
            || type === 'OtherAbsence'
          )
          && (
            mode === 'none'
            || mode === 'absence'
            || mode === 'manual'
          )
        )
      )
    )
    && (
      value['themePreference'] === undefined
      || value['themePreference'] === 'system'
      || value['themePreference'] === 'light'
      || value['themePreference'] === 'dark'
    );
}

function isReportingConfiguration(value: unknown): boolean {
  if (!isObject(value)) return false;

  if (
    !isObject(value['monthlyModeOverrides'])
    || !isObject(value['weekWorkingDayOverrides'])
  ) {
    return false;
  }

  return Object.entries(value['monthlyModeOverrides']).every(([key, mode]) =>
    /^\d{4}-(0[1-9]|1[0-2])$/.test(key) && isMonthlyMode(mode)
  ) && Object.entries(value['weekWorkingDayOverrides']).every(([key, days]) =>
    isDate(key)
    && new Date(`${key}T00:00:00Z`).getUTCDay() === 1
    && isWeekdays(days)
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

      for (const period of day.nonWorkingPeriods ?? []) {
        const uuid = period.uuid.toLowerCase();

        if (slotIds.has(uuid)) {
          return false;
        }

        slotIds.add(uuid);
      }
    }
  }

  return true;
}
