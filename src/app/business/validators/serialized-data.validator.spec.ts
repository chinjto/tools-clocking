import {isSerializedData} from './serialized-data.validator';

describe('serialized data validator', () => {
  it('accepts old schema-v1 backups without reporting configuration', () => {
    expect(isSerializedData({
      appVersion: '1.2.0',
      schemaVersion: 1,
      exportedAt: '2026-12-15T21:14:00.000Z',
      settings: {weeklyWorkingMinutes: 2100, clockingRounding: 'none'},
      weeks: []
    })).toBeTrue();
  });

  it('validates optional reporting configuration', () => {
    expect(isSerializedData({
      appVersion: '1.2.0',
      schemaVersion: 1,
      exportedAt: '2026-12-15T21:14:00.000Z',
      settings: {weeklyWorkingMinutes: 2100, clockingRounding: 'none'},
      reportingConfiguration: {
        monthlyMode: 'calendar',
        monthlyModeOverrides: {},
        workingDays: [1, 2, 3, 4, 5],
        weekWorkingDayOverrides: {}
      },
      weeks: []
    })).toBeTrue();
  });
});
