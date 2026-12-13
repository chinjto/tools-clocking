import { WorkSlot } from '../../business/models/work-slot';

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function computeDuration(slot: WorkSlot): number | null {
  if (!slot.start || !slot.end) {
    return null;
  }

  return (toMinutes(slot.end) - toMinutes(slot.start) + 1440) % 1440;
}

export function computeTotalDuration(slots: WorkSlot[]): number {
  return slots.reduce(
    (total, slot) => total + (computeDuration(slot) ?? 0),
    0
  );
}
