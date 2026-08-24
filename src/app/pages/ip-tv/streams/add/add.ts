import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { StreamsStore } from '../../../../core/services/streams';
import { IpTvProfilesStore } from '../../../../core/services/ip-tv-profiles-store';

@Component({
  selector: 'app-streams-add',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <mat-card>
      <mat-card-title class="page-title">Add New Stream</mat-card-title>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="row">
            <mat-form-field appearance="outline">
              <mat-label>Title</mat-label>
              <input matInput formControlName="title" (input)="generateSlug()">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Slug (URL identifier)</mat-label>
              <input matInput formControlName="slug">
            </mat-form-field>
          </div>
          <div class="row">
            <mat-form-field appearance="outline">
              <mat-label>Source Type</mat-label>
              <mat-select formControlName="source_type">
                <mat-option value="hls">HLS</mat-option>
                <mat-option value="rtmp">RTMP</mat-option>
                <mat-option value="file">File</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Source URL</mat-label>
              <input matInput formControlName="source_url">
            </mat-form-field>
          </div>
          <div class="row">
            <mat-form-field appearance="outline">
              <mat-label>Restrict to Profile (optional)</mat-label>
              <mat-select formControlName="profile_id" clearable>
                <mat-option *ngFor="let p of profiles" [value]="p.id">{{ p.title }}</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="actions">
            <button mat-raised-button color="primary" type="submit">Save</button>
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
export class StreamsAddComponent implements OnInit {
  form!: FormGroup;
  profiles: any[] = [];

  constructor(
    private fb: FormBuilder,
    private streamsStore: StreamsStore,
    private profilesStore: IpTvProfilesStore,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      title: ['', Validators.required],
      slug: ['', Validators.required],
      source_url: ['', Validators.required],
      source_type: ['hls'],
      profile_id: [null]
    });
    this.profilesStore.fetchProfiles().subscribe(() => {
      this.profilesStore.profiles$.subscribe((data: any[]) => (this.profiles = data));
    });
  }

  generateSlug() {
    const title = this.form.get('title')?.value;
    if (title) {
      const slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      this.form.patchValue({ slug });
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.streamsStore.createStream(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('Stream created', 'Close', { duration: 2000 });
        this.router.navigate(['/ip-tv/streams']);
      },
      error: (err: any) => {
        this.snackBar.open(err.error?.message || 'Failed to create stream', 'Close', { duration: 3000 });
      }
    });
  }
}