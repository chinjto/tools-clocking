import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CopyPlanning } from './copy-planning';

describe('CopyPlanning', () => {
  let component: CopyPlanning;
  let fixture: ComponentFixture<CopyPlanning>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CopyPlanning]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CopyPlanning);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
