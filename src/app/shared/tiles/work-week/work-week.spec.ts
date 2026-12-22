import {provideZonelessChangeDetection} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkWeekTile } from './work-week';

describe('WorkWeekTile', () => {
  let component: WorkWeekTile;
  let fixture: ComponentFixture<WorkWeekTile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [WorkWeekTile]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkWeekTile);
    fixture.componentRef.setInput('week', {
      weeklyContract: 2100,
      days: Array.from({length: 7}, (_, index) => ({
        date: `2026-12-${String(index + 14).padStart(2, '0')}`,
        slots: []
      }))
    });
    component = fixture.componentInstance;
    fixture.componentRef.setInput('week', {
      weeklyContract: 2100,
      days: Array.from({length: 7}, (_, index) => ({
        date: `2026-12-${String(index + 7).padStart(2, '0')}`,
        slots: [],
        nonWorkingPeriods: []
      }))
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders five primary metrics without zero secondary indicators', () => {
    const element = fixture.nativeElement as HTMLElement;
    const labels = Array.from(
      element.querySelectorAll<HTMLElement>('.metric-label')
    ).map(item => item.textContent?.trim());

    expect(labels).toEqual([
      'Worked',
      'Scheduled',
      'Contract',
      'Projected',
      'Balance'
    ]);
    expect(element.querySelector('.secondary-information')).toBeNull();
    expect(element.querySelectorAll('.day-status-icons').length).toBe(0);
  });

  it('labels a fully resolved past period balance as final', () => {
    fixture.componentRef.setInput('week', {
      weeklyContract: 2100,
      days: Array.from({length: 7}, (_, index) => ({
        date: `2026-12-${String(index + 7).padStart(2, '0')}`,
        slots: [],
        nonWorkingPeriods: [{
          uuid: `123e4567-e89b-12d3-a456-4266141740${
            index.toString(16).padStart(2, '0')
          }`,
          type: 'Rest',
          fullDay: true,
          durationResolution: 'automatic',
          durationMinutes: null,
          contractualAdjustmentMode: 'none',
          contractualAdjustmentMinutes: 0
        }]
      }))
    });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const balance = Array.from(
      element.querySelectorAll<HTMLElement>('.metric')
    ).find(metric =>
      metric.querySelector('.metric-label')?.textContent?.trim() === 'Balance'
    );

    expect(balance?.querySelector('.metric-detail')?.textContent?.trim())
      .toBe('Final');
  });
});
