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
});
