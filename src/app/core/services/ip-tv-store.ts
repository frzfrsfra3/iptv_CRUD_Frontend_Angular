import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

export interface Customer {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  password?: string;
  phone_number?: string;
  profile_id?: number;
  mac_address?: string;
  device_number?: string;
  status?: number;
  activate_status_exp?: string;
  expired_date?: string;
  activated_by?: any;
}

@Injectable({ providedIn: 'root' })
export class IpTvStore {
  private customersSubject = new BehaviorSubject<Customer[]>([]);
  customers$ = this.customersSubject.asObservable();

  private totalCustomersSubject = new BehaviorSubject<number>(0);
  totalCustomers$ = this.totalCustomersSubject.asObservable();

  private pendingCustomersSubject = new BehaviorSubject<Customer[]>([]);
  pendingCustomers$ = this.pendingCustomersSubject.asObservable();

  private totalPendingCustomersSubject = new BehaviorSubject<number>(0);
  totalPendingCustomers$ = this.totalPendingCustomersSubject.asObservable();

  isActivationAPICalling = false;

  constructor(private http: HttpClient) {}

  fetchCustomers(params: any = {}) {
    return this.http.post<any>('/api/tvs/index', params).pipe(
      tap(res => {
        this.customersSubject.next(res.data);
        this.totalCustomersSubject.next(res.total);
      })
    );
  }

  fetchPendingCustomers(params: any = {}) {
    return this.http.post<any>('/api/tvs/pending', params).pipe(
      tap(res => {
        this.pendingCustomersSubject.next(res.data);
        this.totalPendingCustomersSubject.next(res.total);
      })
    );
  }

  deleteCustomer(id: number) {
    return this.http.post('/api/tvs/delete', { id });
  }

  createCustomer(data: any) {
    return this.http.post('/api/tvs/create', data);
  }

  fetchCustomerById(id: number) {
    return this.http.get(`/api/tvs/get/${id}`);
  }

  updateCustomer(data: any) {
    return this.http.post('/api/tvs/update', data);
  }

  activateCustomer(payload: any) {
    this.isActivationAPICalling = true;
    return this.http.post('/api/tvs/activate', payload).pipe(
      tap(() => (this.isActivationAPICalling = false))
    );
  }

  updateCustomerStatus(payload: any) {
    return this.http.post('/api/tvs/activate_or_cancel', payload);
  }
}