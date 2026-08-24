import { TestBed } from '@angular/core/testing';

import { IpTvStore } from './ip-tv-store';

describe('IpTvStore', () => {
  let service: IpTvStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(IpTvStore);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
