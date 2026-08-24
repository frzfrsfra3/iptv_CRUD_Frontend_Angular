import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class StreamsStore {
  private streamsSubject = new BehaviorSubject<any[]>([]);
  streams$ = this.streamsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private paginationSubject = new BehaviorSubject<any>({
    total: 0,
    lastPage: 1,
    perPage: 10,
    currentPage: 1
  });
  pagination$ = this.paginationSubject.asObservable();

  constructor(private http: HttpClient) {}

  fetchStreams(params: any = {}) {
    this.loadingSubject.next(true);
    return this.http.get<any>('/api/streams', { params }).pipe(
      tap({
        next: res => {
          this.streamsSubject.next(res.data);
          this.paginationSubject.next({
            total: res.total,
            lastPage: res.last_page,
            perPage: res.per_page,
            currentPage: res.current_page || 1
          });
          this.loadingSubject.next(false);
        },
        error: () => this.loadingSubject.next(false)
      })
    );
  }

  createStream(form: any) {
    return this.http.post('/api/streams', form).pipe(
      tap(() => this.fetchStreams().subscribe())
    );
  }

  deleteStream(id: number) {
    return this.http.delete(`/api/streams/${id}`).pipe(
      tap(() => this.fetchStreams().subscribe())
    );
  }

  startStream(id: number) {
    return this.http.post(`/api/streams/${id}/start`, {});
  }

  stopStream(id: number) {
    return this.http.post(`/api/streams/${id}/stop`, {});
  }

  restartStream(id: number) {
    return this.http.post(`/api/streams/${id}/restart`, {});
  }

  updateStreamInList(updated: any) {
    const streams = this.streamsSubject.value;
    const idx = streams.findIndex(s => s.id === updated.id);
    if (idx !== -1) {
      streams[idx] = { ...streams[idx], ...updated };
      this.streamsSubject.next([...streams]);
    }
  }
}