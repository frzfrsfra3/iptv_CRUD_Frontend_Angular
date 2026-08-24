import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { RouterLink } from '@angular/router';
import { IpTvStore, Customer } from '../../../core/services/ip-tv-store';
import { IpTvProfilesStore } from '../../../core/services/ip-tv-profiles-store';
import { ConfirmDialog } from '../../../core/components/confirm-dialog/confirm-dialog';
import { debounce } from '../../../core/services/utils';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-ip-tv-index',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatChipsModule,
    RouterLink
  ],
  templateUrl: './index.html'
})
export class Index implements OnInit, OnDestroy {
  Math = Math;
  customers: Customer[] = [];
  totalCustomers = 0;
  profiles: any[] = [];
  filters = {
    q: '',
    page: 1,
    page_size: 10
  };
  totalPages = 0;
  private subs: Subscription[] = [];
  deleteDialogOpen = false;
  tempCustomerId: number | null = null;
  private debouncedFetch = debounce(() => this.fetchCustomers(), 500);

  constructor(
    private ipTvStore: IpTvStore,
    private profilesStore: IpTvProfilesStore,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.subs.push(
      this.ipTvStore.customers$.subscribe(data => (this.customers = data)),
      this.ipTvStore.totalCustomers$.subscribe(total => {
        this.totalCustomers = total;
        this.totalPages = Math.ceil(total / this.filters.page_size);
      }),
      this.profilesStore.profiles$.subscribe(data => (this.profiles = data))
    );
    this.profilesStore.fetchProfiles().subscribe(() => {
      this.fetchCustomers();
    });
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }

  onFilterChange() {
    this.filters.page = 1;
    this.debouncedFetch();
  }

  onPageChange(page: number) {
    this.filters.page = page;
    this.fetchCustomers();
  }

  fetchCustomers() {
    this.ipTvStore.fetchCustomers(this.filters).subscribe();
  }

  openDeleteDialog(id: number) {
    this.tempCustomerId = id;
    const dialogRef = this.dialog.open(ConfirmDialog, {
      data: { confirmationMsg: 'Are you sure you want to delete this customer?' }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result && this.tempCustomerId) {
        this.ipTvStore.deleteCustomer(this.tempCustomerId).subscribe(() => {
          this.snackBar.open('Customer deleted successfully', 'Close', { duration: 3000 });
          this.fetchCustomers();
        });
      }
      this.tempCustomerId = null;
    });
  }

  getProfileName(profileId?: number) {
    const profile = this.profiles.find(p => p.id === profileId);
    return profile ? profile.title : 'Not Found!';
  }

  getActivatorName(user: Customer) {
    if (user.activated_by) {
      return `${user.activated_by.name} ${user.activated_by.last_name}`;
    }
    return 'Unknown';
  }

  getStatusColor(status?: string) {
    switch (status) {
      case 'active': return 'primary';
      case 'cancel': return 'warn';
      case 'expired': return 'accent';
      case 'pending': return 'warn';
      default: return '';
    }
  }
}