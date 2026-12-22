import {provideZonelessChangeDetection} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkDayTile } from './work-day';
import {SettingsService} from '../../../business/services/settings';

describe('WorkDayTile', () => {
  let component: WorkDayTile;
  let fixture: ComponentFixture<WorkDayTile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [WorkDayTile]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkDayTile);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('workDay', {
      date: '2026-12-07',
      slots: [],
      nonWorkingPeriods: []
    });
    fixture.componentRef.setInput('cumulativeDuration', 0);
    fixture.componentRef.setInput('cumulativeScheduledDuration', 0);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps only one compact action row when no non-working periods exist', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('.day-actions .add-slot').length).toBe(2);
    expect(element.querySelector('.non-working-periods')).toBeNull();
    expect(element.textContent).not.toContain('No non-working periods');
  });

  it('suppresses the empty slot message for a full-day declaration', () => {
    fixture.componentRef.setInput('workDay', {
      date: '2026-12-07',
      slots: [],
      nonWorkingPeriods: [{
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        type: 'Rest',
        fullDay: true,
        durationResolution: 'automatic',
        durationMinutes: null,
        contractualAdjustmentMode: 'none',
        contractualAdjustmentMinutes: 0
      }]
    });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).not.toContain('No work slots');
    expect(element.querySelector('.day-actions')).toBeNull();
    expect(element.querySelector('.additional-absence')).toBeNull();
  });

  it('hides the absence action after all scheduled slots resolve', () => {
    fixture.componentRef.setInput('workDay', {
      date: '2026-12-07',
      slots: [{
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        scheduled: {start: '18:00', end: '22:00'},
        actual: {start: '18:00', end: '21:30'}
      }]
    });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('.day-actions button').length).toBe(1);
    expect(element.textContent).not.toContain('+ Absence');
    expect(element.textContent).toContain('+ Additional absence');
  });

  it('keeps absence available for days without scheduled slots', () => {
    fixture.componentRef.setInput('workDay', {
      date: '2026-12-07',
      slots: [{
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        actual: {start: '09:00', end: '10:00'}
      }]
    });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('.day-actions button').length).toBe(2);
  });

  it('removes creation actions for a full-day absence', () => {
    fixture.componentRef.setInput('workDay', {
      date: '2026-12-07',
      slots: [],
      nonWorkingPeriods: [{
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        type: 'PaidLeave',
        fullDay: true,
        durationResolution: 'manual',
        durationMinutes: 0,
        contractualAdjustmentMode: 'none',
        contractualAdjustmentMinutes: 0
      }]
    });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.day-actions')).toBeNull();
  });

  it('uses configured category defaults only for new declarations', () => {
    const settings = TestBed.inject(SettingsService);
    settings.updateAbsenceAdjustmentPolicy('SickLeave', 'absence');

    component['openNonWorkingDialog']('SickLeave');

    expect(component['draft']().contractualAdjustmentMode)
      .toBe('absence');
  });

  it('restores creation availability after removing an absence', () => {
    fixture.componentRef.setInput('workDay', {
      date: '2026-12-07',
      slots: [{
        uuid: '123e4567-e89b-12d3-a456-426614174000',
        scheduled: {start: '09:00', end: '17:00'}
      }],
      nonWorkingPeriods: [{
        uuid: '123e4567-e89b-12d3-a456-426614174001',
        type: 'SickLeave',
        fullDay: true,
        durationResolution: 'automatic',
        durationMinutes: null,
        contractualAdjustmentMode: 'absence',
        contractualAdjustmentMinutes: 0
      }]
    });
    fixture.detectChanges();
    component['removeNonWorkingPeriod'](
      '123e4567-e89b-12d3-a456-426614174001'
    );
    fixture.detectChanges();

    expect(component['canAddAbsence']()).toBeTrue();
  });
});
