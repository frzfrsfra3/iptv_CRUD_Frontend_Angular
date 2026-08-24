import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

export interface Profile {
  id: number;
  title: string;
  profile_type: string;
  days: number;
  price_usd: number;
}

@Injectable({ providedIn: 'root' })
export class IpTvProfilesStore {
  private profilesSubject = new BehaviorSubject<Profile[]>([]);
  profiles$ = this.profilesSubject.asObservable();

  private totalProfilesSubject = new BehaviorSubject<number>(0);
  totalProfiles$ = this.totalProfilesSubject.asObservable();

  constructor(private http: HttpClient) {}

  fetchProfiles(params: any = {}) {
    return this.http.post<any>('/api/tv_profiles/index', params).pipe(
      tap(res => {
        this.profilesSubject.next(res.data);
        this.totalProfilesSubject.next(res.total);
      })
    );
  }

  getProfilesForActivation() {
    return this.http.get<any>('/api/tvs/get_profiles').pipe(
      tap(res => {
        this.profilesSubject.next(res.profiles);
        this.totalProfilesSubject.next(res.profiles.length);
      })
    );
  }

  storeProfile(data: any) {
    return this.http.post('/api/tv_profiles/create', data);
  }

  updateProfile(data: any) {
    return this.http.post('/api/tv_profiles/update', data);
  }

  fetchProfileByID(id: number) {
    return this.http.get(`/api/tv_profiles/get/${id}`);
  }

  deleteProfile(id: number) {
    return this.http.post('/api/tv_profiles/delete', { id });
  }
}