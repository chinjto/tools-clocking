import { TestBed } from '@angular/core/testing';

import { WorkWeek } from './work-week';

describe('WorkWeek', () => {
  let service: WorkWeek;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkWeek);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
