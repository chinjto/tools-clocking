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
});
