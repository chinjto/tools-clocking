import {provideZonelessChangeDetection} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkSlotTile } from './work-slot';

describe('WorkSlotTile', () => {
  let component: WorkSlotTile;
  let fixture: ComponentFixture<WorkSlotTile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [WorkSlotTile]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkSlotTile);
    fixture.componentRef.setInput('slot', {
      uuid: '10000000-0000-4000-8000-000000000001',
      actual: {start: '', end: ''}
    });
    component = fixture.componentInstance;
    fixture.componentRef.setInput('slot', {
      uuid: '123e4567-e89b-12d3-a456-426614174000'
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows covered absence state instead of empty actual controls', () => {
    fixture.componentRef.setInput('slot', {
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      scheduled: {start: '11:45', end: '14:00'}
    });
    fixture.componentRef.setInput('coveredBy', {
      uuid: '123e4567-e89b-12d3-a456-426614174001',
      type: 'SickLeave',
      fullDay: false,
      timeSlot: {start: '11:45', end: '14:00'},
      durationResolution: 'automatic',
      durationMinutes: null,
      contractualAdjustmentMode: 'none',
      contractualAdjustmentMinutes: 0
    });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.covered-slot')?.textContent)
      .toContain('Covered by sick leave');
    expect(element.querySelector('[aria-label="Actual start time"]')).toBeNull();
    expect(element.textContent).toContain('11:45');
  });

  it('preserves completed actual controls when a slot is covered', () => {
    fixture.componentRef.setInput('slot', {
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      scheduled: {start: '18:00', end: '22:00'},
      actual: {start: '18:00', end: '21:30'}
    });
    fixture.componentRef.setInput('coveredBy', {
      uuid: '123e4567-e89b-12d3-a456-426614174001',
      type: 'PaidLeave',
      fullDay: true,
      durationResolution: 'automatic',
      durationMinutes: null,
      contractualAdjustmentMode: 'none',
      contractualAdjustmentMinutes: 0
    });
    fixture.detectChanges();

    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('[aria-label="Actual start time"]')
    ).not.toBeNull();
  });
});
