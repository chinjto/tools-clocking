import {provideZonelessChangeDetection} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FooterSection } from './footer';

describe('FooterSection', () => {
  let component: FooterSection;
  let fixture: ComponentFixture<FooterSection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [FooterSection]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FooterSection);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
