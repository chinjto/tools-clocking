import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkSlot } from './work-slot';

describe('WorkSlot', () => {
  let component: WorkSlot;
  let fixture: ComponentFixture<WorkSlot>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkSlot]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkSlot);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
