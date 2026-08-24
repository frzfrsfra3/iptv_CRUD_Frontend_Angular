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
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { IpTvProfilesStore, Profile } from '../../../../core/services/ip-tv-profiles-store';
import { ConfirmDialog } from '../../../../core/components/confirm-dialog/confirm-dialog';
import { debounce } from '../../../../core/services/utils';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profiles-index',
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
    MatMenuModule,
    RouterLink
  ],
  template: `
    <mat-card>
      <mat-card-title class="page-title">
        <div class="header">
          <h2>IPTV profiles</h2>
          <button mat-raised-button color="primary" routerLink="/ip-tv/profiles/add">Add Profile</button>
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
              <th>Profile title</th>
              <th>Profile type</th>
              <th>Days</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let profile of profiles">
              <td>{{ profile.title }}</td>
              <td>{{ profile.profile_type }}</td>
              <td>{{ profile.days }}</td>
              <td>{{ profile.price_usd }}</td>
              <td>
                <button mat-icon-button [matMenuTriggerFor]="menu">
                  <mat-icon>more_vert</mat-icon>
                </button>
                <mat-menu #menu>
                  <a mat-menu-item [routerLink]="['/ip-tv/profiles/edit', profile.id]">
                    <mat-icon>edit</mat-icon> Edit
                  </a>
                  <button mat-menu-item (click)="openDeleteDialog(profile.id)">
                    <mat-icon>delete</mat-icon> Delete
                  </button>
                </mat-menu>
              </td>
            </tr>
            <tr *ngIf="!profiles.length">
              <td colspan="5" class="text-center">No data available</td>
            </tr>
          </tbody>
        </table>
        <div class="pagination">
          <span>
            Showing {{ getStartIndex() }} to {{ getEndIndex() }} of {{ totalProfiles }} entries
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
export class ProfilesIndexComponent implements OnInit, OnDestroy {
  profiles: Profile[] = [];
  totalProfiles = 0;
  filters = { q: '', page: 1, page_size: 10 };
  totalPages = 0;
  private subs: Subscription[] = [];
  private debouncedFetch = debounce(() => this.fetchProfiles(), 500);

  constructor(
    private profilesStore: IpTvProfilesStore,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.subs.push(
      this.profilesStore.profiles$.subscribe((data: Profile[]) => (this.profiles = data)),
      this.profilesStore.totalProfiles$.subscribe((total: number) => {
        this.totalProfiles = total;
        this.totalPages = Math.ceil(total / this.filters.page_size);
      })
    );
    this.fetchProfiles();
  }

  ngOnDestroy() { this.subs.forEach(s => s.unsubscribe()); }

  onFilterChange() { this.filters.page = 1; this.debouncedFetch(); }
  onPageChange(page: number) { this.filters.page = page; this.fetchProfiles(); }

  fetchProfiles() {
    this.profilesStore.fetchProfiles(this.filters).subscribe();
  }

  openDeleteDialog(id: number) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      data: { confirmationMsg: 'Are you sure you want to delete this profile?' }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.profilesStore.deleteProfile(id).subscribe(() => {
          this.snackBar.open('Profile deleted successfully', 'Close', { duration: 2000 });
          this.fetchProfiles();
        });
      }
    });
  }

  getStartIndex(): number {
    return this.totalProfiles ? (this.filters.page - 1) * this.filters.page_size + 1 : 0;
  }

  getEndIndex(): number {
    return Math.min(this.filters.page * this.filters.page_size, this.totalProfiles);
  }
}