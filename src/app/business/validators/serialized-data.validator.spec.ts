import {isSerializedData} from './serialized-data.validator';

describe('serialized data validator', () => {
  it('accepts old schema-v1 backups without reporting settings', () => {
    expect(isSerializedData({
      appVersion: '1.2.0',
      schemaVersion: 1,
      exportedAt: '2026-12-15T21:14:00.000Z',
      settings: {weeklyWorkingMinutes: 2100, clockingRounding: 'none'},
      weeks: []
    })).toBeTrue();
  });

  it('validates optional reporting defaults and overrides', () => {
    expect(isSerializedData({
      appVersion: '1.2.0',
      schemaVersion: 1,
      exportedAt: '2026-12-15T21:14:00.000Z',
      settings: {
        weeklyWorkingMinutes: 2100,
        clockingRounding: 'none',
        monthlyReportingMode: 'calendar-month',
        defaultWorkingDays: [1, 2, 3, 4, 5],
        themePreference: 'dark'
      },
      reportingConfiguration: {
        monthlyModeOverrides: {
          '2026-12': 'full-weeks-last-day'
        },
        weekWorkingDayOverrides: {
          '2026-12-07': [1, 2, 3, 6, 7]
        }
      },
      weeks: []
    })).toBeTrue();

    expect(isSerializedData({
      appVersion: '1.2.0',
      schemaVersion: 1,
      exportedAt: '2026-12-15T21:14:00.000Z',
      settings: {
        weeklyWorkingMinutes: 2100,
        clockingRounding: 'none',
        defaultWorkingDays: []
      },
      weeks: []
    })).toBeFalse();
  });

  it('rejects invalid theme preferences', () => {
    expect(isSerializedData({
      appVersion: '1.2.0',
      schemaVersion: 1,
      exportedAt: '2026-12-15T21:14:00.000Z',
      settings: {
        weeklyWorkingMinutes: 2100,
        clockingRounding: 'none',
        themePreference: 'sepia'
      },
      weeks: []
    })).toBeFalse();
  });

  it('accepts cancelled slots and non-working periods', () => {
    expect(isSerializedData({
      appVersion: '1.3.0',
      schemaVersion: 1,
      exportedAt: '2026-12-15T21:14:00.000Z',
      settings: {weeklyWorkingMinutes: 2100, clockingRounding: 'none'},
      weeks: [
        {
          weeklyContract: 2100,
          days: [
            {
              date: '2026-12-07',
              slots: [
                {
                  uuid: '123e4567-e89b-12d3-a456-426614174000',
                  scheduled: {start: '09:00', end: '17:00'},
                  cancelled: true
                }
              ],
              nonWorkingPeriods: [
                {
                  uuid: '123e4567-e89b-12d3-a456-426614174001',
                  type: 'PaidLeave',
                  fullDay: true,
                  durationResolution: 'automatic',
                  durationMinutes: 480,
                  contractualAdjustmentMode: 'absence',
                  contractualAdjustmentMinutes: 0
                },
                {
                  uuid: '123e4567-e89b-12d3-a456-426614174002',
                  type: 'OtherAbsence',
                  fullDay: false,
                  timeSlot: {start: '14:00', end: '16:00'},
                  durationResolution: 'manual',
                  durationMinutes: null,
                  contractualAdjustmentMode: 'manual',
                  contractualAdjustmentMinutes: 60
                }
              ]
            },
            {date: '2026-12-08', slots: []},
            {date: '2026-12-09', slots: []},
            {date: '2026-12-10', slots: []},
            {date: '2026-12-11', slots: []},
            {date: '2026-12-12', slots: []},
            {date: '2026-12-13', slots: []}
          ]
        }
      ]
    })).toBeTrue();
  });

  it('validates per-category absence accounting policies', () => {
    const backup = {
      appVersion: '1.3.0',
      schemaVersion: 1,
      exportedAt: '2026-12-15T21:14:00.000Z',
      settings: {
        weeklyWorkingMinutes: 2100,
        clockingRounding: 'none',
        absenceAdjustmentPolicies: {
          SickLeave: 'absence',
          PaidLeave: 'manual'
        }
      },
      weeks: []
    };

    expect(isSerializedData(backup)).toBeTrue();
    expect(isSerializedData({
      ...backup,
      settings: {
        ...backup.settings,
        absenceAdjustmentPolicies: {SickLeave: 'automatic'}
      }
    })).toBeFalse();
  });
});
