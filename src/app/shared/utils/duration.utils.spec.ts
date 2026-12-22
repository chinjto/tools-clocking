import {computeProjectedDuration} from './duration.utils';
import {WorkSlot} from '../../business/models/work-slot';

describe('duration utils', () => {
  it('excludes cancelled scheduled slots from projected duration', () => {
    const slots: WorkSlot[] = [
      {
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        scheduled: {start: '09:00', end: '17:00'},
        cancelled: true
      }
    ];

    expect(computeProjectedDuration(slots)).toBe(0);
  });

  it('keeps actual duration in projection even if the slot is marked cancelled', () => {
    const slots: WorkSlot[] = [
      {
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        scheduled: {start: '09:00', end: '17:00'},
        actual: {start: '09:00', end: '12:00'},
        cancelled: true
      }
    ];

    expect(computeProjectedDuration(slots)).toBe(180);
  });
});
