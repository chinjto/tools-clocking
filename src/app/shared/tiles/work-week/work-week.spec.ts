import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkWeek } from './work-week';

describe('WorkWeek', () => {
  let component: WorkWeek;
  let fixture: ComponentFixture<WorkWeek>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkWeek]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkWeek);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
