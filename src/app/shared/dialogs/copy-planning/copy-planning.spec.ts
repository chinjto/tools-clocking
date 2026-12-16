import {provideZonelessChangeDetection} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CopyPlanningDialog } from './copy-planning';

describe('CopyPlanningDialog', () => {
  let component: CopyPlanningDialog;
  let fixture: ComponentFixture<CopyPlanningDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [CopyPlanningDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CopyPlanningDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
