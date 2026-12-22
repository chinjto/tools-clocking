import {provideZonelessChangeDetection} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkDayTile } from './work-day';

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
    fixture.componentRef.setInput('workDay', {
      date: '2026-12-14',
      slots: []
    });
    fixture.componentRef.setInput('cumulativeDuration', 0);
    fixture.componentRef.setInput('cumulativeScheduledDuration', 0);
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
});
