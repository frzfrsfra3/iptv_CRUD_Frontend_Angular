import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { IpTvProfilesStore } from '../../../../core/services/ip-tv-profiles-store';

@Component({
  selector: 'app-profiles-add',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <mat-card>
      <mat-card-title class="page-title"><h2>Add IPTV profile</h2></mat-card-title>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="row">
            <mat-form-field appearance="outline">
              <mat-label>Profile title</mat-label>
              <input matInput formControlName="title">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Profile type</mat-label>
              <input matInput formControlName="profile_type">
            </mat-form-field>
          </div>
          <div class="row">
            <mat-form-field appearance="outline">
              <mat-label>Profile duration in days</mat-label>
              <input matInput formControlName="days" type="number">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Profile price in dollar</mat-label>
              <input matInput formControlName="price_usd" type="number">
            </mat-form-field>
          </div>
          <div class="actions">
            <button mat-raised-button color="primary" type="submit">Add new profile</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `.row { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
     .actions { display: flex; justify-content: flex-end; margin-top: 16px; }`
  ]
})
export class ProfilesAddComponent implements OnInit {
  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private profilesStore: IpTvProfilesStore,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      title: ['', Validators.required],
      profile_type: ['', Validators.required],
      days: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      price_usd: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.profilesStore.storeProfile(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('Profile Added Successfully', 'Close', { duration: 2000 });
        setTimeout(() => this.router.navigate(['/ip-tv/profiles']), 1500);
      },
      error: (err: any) => {
        this.snackBar.open(err.error?.message || 'Something bad happened', 'Close', { duration: 3000 });
      }
    });
  }
}