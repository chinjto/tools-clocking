import {provideZonelessChangeDetection} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MonthlyOverviewTile} from './monthly-overview';
import {StorageService} from '../../../business/services/storage';

describe('MonthlyOverviewTile', () => {
  let fixture: ComponentFixture<MonthlyOverviewTile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonthlyOverviewTile],
      providers: [provideZonelessChangeDetection()]
    }).compileComponents();

    TestBed.inject(StorageService).reset();
    fixture = TestBed.createComponent(MonthlyOverviewTile);
    fixture.componentRef.setInput('month', new Date(2026, 11, 1));
    fixture.detectChanges();
  });

  it('uses the same five primary metrics as the weekly view', () => {
    const element = fixture.nativeElement as HTMLElement;
    const labels = Array.from(
      element.querySelectorAll<HTMLElement>('.month-summary .metric-label')
    ).map(item => item.textContent?.trim());

    expect(labels).toEqual([
      'Worked',
      'Scheduled',
      'Contract',
      'Projected',
      'Balance'
    ]);
    expect(element.querySelector('.secondary-information')).toBeNull();
  });
});
