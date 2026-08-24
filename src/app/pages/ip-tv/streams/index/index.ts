import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { StreamsStore } from '../../../../core/services/streams';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-streams-index',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    RouterLink
  ],
  template: `
    <mat-card>
      <mat-card-title class="page-title">Streams</mat-card-title>
      <mat-card-content>
        <div class="actions">
          <button mat-raised-button color="primary" [routerLink]="['/ip-tv/streams/add']">Add Stream</button>
        </div>
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Slug</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let stream of streams">
              <td>{{ stream.title }}</td>
              <td>{{ stream.slug }}</td>
              <td>{{ stream.status }}</td>
              <td>
                <button mat-icon-button [matMenuTriggerFor]="menu">
                  <mat-icon>more_vert</mat-icon>
                </button>
                <mat-menu #menu>
                  <button mat-menu-item (click)="startStream(stream.id)" [disabled]="stream.status === 'active'">Start</button>
                  <button mat-menu-item (click)="stopStream(stream.id)" [disabled]="stream.status !== 'active'">Stop</button>
                  <button mat-menu-item (click)="restartStream(stream.id)" [disabled]="stream.status !== 'active'">Restart</button>
                  <button mat-menu-item (click)="deleteStream(stream.id)">Delete</button>
                </mat-menu>
              </td>
            </tr>
            <tr *ngIf="!streams.length">
              <td colspan="4" class="text-center">No streams found</td>
            </tr>
          </tbody>
        </table>
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `.page-title { padding: 16px; }
     .actions { display: flex; justify-content: flex-end; margin-bottom: 16px; }
     table { width: 100%; border-collapse: collapse; }
     th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ccc; }
     .text-center { text-align: center; }`
  ]
})
export class StreamsIndexComponent implements OnInit, OnDestroy {
  streams: any[] = [];
  private subs: Subscription[] = [];

  constructor(private streamsStore: StreamsStore, private snackBar: MatSnackBar) {}

  ngOnInit() {
    this.subs.push(this.streamsStore.streams$.subscribe((data: any[]) => (this.streams = data)));
    this.streamsStore.fetchStreams().subscribe();
  }

  ngOnDestroy() { this.subs.forEach(s => s.unsubscribe()); }

  startStream(id: number) {
    this.streamsStore.startStream(id).subscribe({
      error: (err: any) => this.snackBar.open('Failed to start', 'Close', { duration: 3000 })
    });
  }

  stopStream(id: number) {
    this.streamsStore.stopStream(id).subscribe({
      error: (err: any) => this.snackBar.open('Failed to stop', 'Close', { duration: 3000 })
    });
  }

  restartStream(id: number) {
    this.streamsStore.restartStream(id).subscribe({
      error: (err: any) => this.snackBar.open('Failed to restart', 'Close', { duration: 3000 })
    });
  }

  deleteStream(id: number) {
    this.streamsStore.deleteStream(id).subscribe({
      next: () => this.snackBar.open('Stream deleted', 'Close', { duration: 2000 }),
      error: (err: any) => this.snackBar.open('Failed to delete', 'Close', { duration: 3000 })
    });
  }
}