import { TestBed } from '@angular/core/testing';

import { IpTvProfilesStore } from './ip-tv-profiles-store';

describe('IpTvProfilesStore', () => {
  let service: IpTvProfilesStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(IpTvProfilesStore);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
