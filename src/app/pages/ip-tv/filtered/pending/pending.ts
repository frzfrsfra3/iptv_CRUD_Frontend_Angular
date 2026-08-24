import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { IpTvStore, Customer } from '../../../../core/services/ip-tv-store';
import { IpTvProfilesStore } from '../../../../core/services/ip-tv-profiles-store';
import { ConfirmDialog } from '../../../../core/components/confirm-dialog/confirm-dialog';
import { debounce } from '../../../../core/services/utils';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-pending',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  template: `
    <mat-card>
      <mat-card-title class="page-title">
        <div class="header">
          <h2>Pending IPTV customers</h2>
        </div>
      </mat-card-title>
      <mat-card-content>
        <div class="filters">
          <mat-form-field appearance="outline">
            <mat-label>Show</mat-label>
            <mat-select [(ngModel)]="filters.page_size" (selectionChange)="onFilterChange()">
              <mat-option *ngFor="let size of [10,20,30,50]" [value]="size">{{ size }}</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Search...</mat-label>
            <input matInput [(ngModel)]="filters.q" (input)="onFilterChange()">
            <mat-icon matPrefix>search</mat-icon>
          </mat-form-field>
        </div>
        <table>
          <thead>
            <tr>
              <th>Full name</th>
              <th>User name</th>
              <th>Password</th>
              <th>Profile</th>
              <th>Expiration Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of pendingCustomers">
              <td>{{ user.first_name }} {{ user.last_name }}</td>
              <td>{{ user.username }}</td>
              <td>{{ user.password }}</td>
              <td>{{ getProfileName(user.profile_id) }}</td>
              <td>{{ user.expired_date }}</td>
              <td>
                <mat-chip [color]="getStatusColor(user.status)" selected>{{ user.activate_status_exp }}</mat-chip>
              </td>
              <td>
                <button mat-icon-button (click)="openStatusDialog(user.id)">
                  <mat-icon>edit</mat-icon>
                </button>
              </td>
            </tr>
            <tr *ngIf="!pendingCustomers.length">
              <td colspan="7" class="text-center">No data available</td>
            </tr>
          </tbody>
        </table>
        <div class="pagination">
          <span>
            Showing {{ totalPendingCustomers ? (filters.page - 1) * filters.page_size + 1 : 0 }}
            to {{ Math.min(filters.page * filters.page_size, totalPendingCustomers) }} of {{ totalPendingCustomers }} entries
          </span>
          <nav>
            <button mat-icon-button (click)="onPageChange(filters.page - 1)" [disabled]="filters.page <= 1">
              <mat-icon>chevron_left</mat-icon>
            </button>
            <span>{{ filters.page }} / {{ totalPages }}</span>
            <button mat-icon-button (click)="onPageChange(filters.page + 1)" [disabled]="filters.page >= totalPages">
              <mat-icon>chevron_right</mat-icon>
            </button>
          </nav>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `.page-title { padding: 16px; }
     .header { display: flex; justify-content: space-between; align-items: center; }
     .filters { display: flex; gap: 16px; align-items: center; margin-bottom: 16px; }
     .search-field { width: 250px; }
     table { width: 100%; border-collapse: collapse; }
     th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ccc; }
     .text-center { text-align: center; }
     .pagination { display: flex; justify-content: space-between; align-items: center; margin-top: 16px; }`
  ]
})
export class PendingComponent implements OnInit, OnDestroy {
  Math = Math;
  pendingCustomers: Customer[] = [];
  totalPendingCustomers = 0;
  profiles: any[] = [];
  filters = { q: '', page: 1, page_size: 10 };
  totalPages = 0;
  private subs: Subscription[] = [];
  private debouncedFetch = debounce(() => this.fetchPendingCustomers(), 500);

  constructor(
    private ipTvStore: IpTvStore,
    private profilesStore: IpTvProfilesStore,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.subs.push(
      this.ipTvStore.pendingCustomers$.subscribe(data => (this.pendingCustomers = data)),
      this.ipTvStore.totalPendingCustomers$.subscribe(total => {
        this.totalPendingCustomers = total;
        this.totalPages = Math.ceil(total / this.filters.page_size);
      }),
      this.profilesStore.profiles$.subscribe(data => (this.profiles = data))
    );
    this.profilesStore.fetchProfiles().subscribe(() => this.fetchPendingCustomers());
  }

  ngOnDestroy() { this.subs.forEach(s => s.unsubscribe()); }

  onFilterChange() { this.filters.page = 1; this.debouncedFetch(); }
  onPageChange(page: number) { this.filters.page = page; this.fetchPendingCustomers(); }

  fetchPendingCustomers() {
    this.ipTvStore.fetchPendingCustomers(this.filters).subscribe();
  }

  openStatusDialog(id: number) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      data: { confirmationMsg: 'Update customer status?' }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const payload = { id, status: 'active' }; 
        this.ipTvStore.updateCustomerStatus(payload).subscribe({
          next: () => {
            this.snackBar.open('Customer Updated Successfully', 'Close', { duration: 2000 });
            this.fetchPendingCustomers();
          },
          error: (err: any) => {
            this.snackBar.open(err.error?.message || 'Something bad happened', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  getProfileName(profileId?: number) {
    const profile = this.profiles.find(p => p.id === profileId);
    return profile ? profile.title : 'Not Found!';
  }

  getStatusColor(status?: number) {
    return status === 1 ? 'primary' : 'warn';
  }
}