import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkDay } from './work-day';

describe('WorkDay', () => {
  let component: WorkDay;
  let fixture: ComponentFixture<WorkDay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkDay]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkDay);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
