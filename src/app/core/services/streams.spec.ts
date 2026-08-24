import { TestBed } from '@angular/core/testing';

import { Streams } from './streams';

describe('Streams', () => {
  let service: Streams;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Streams);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
