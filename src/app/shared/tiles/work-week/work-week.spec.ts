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
});
