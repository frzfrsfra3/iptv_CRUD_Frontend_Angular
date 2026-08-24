import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { HttpClient } from '@angular/common/http';
import Hls from 'hls.js';

@Component({
  selector: 'app-streams-watch',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule],
  template: `
    <mat-card>
      <mat-card-title>Watch Stream</mat-card-title>
      <mat-card-content>
        <div class="row">
          <mat-form-field appearance="outline">
            <mat-label>Select Stream</mat-label>
            <mat-select [(ngModel)]="selectedStreamId" (selectionChange)="onStreamSelect()">
              <mat-option *ngFor="let s of streams" [value]="s.id">{{ s.title }}</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Username</mat-label>
            <input matInput [(ngModel)]="username">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Password</mat-label>
            <input matInput [(ngModel)]="password" type="password">
          </mat-form-field>
          <button mat-raised-button color="primary" (click)="loadStream()" [disabled]="loading">
            {{ loading ? 'Loading...' : 'Play' }}
          </button>
        </div>
        <div *ngIf="sourceUrl" class="mt-4">
          <video #videoPlayer controls style="width:100%; max-height:70vh;"></video>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`.row { display: flex; gap: 16px; flex-wrap: wrap; align-items: center; } .mt-4 { margin-top: 16px; }`]
})
export class StreamsWatchComponent implements OnInit {
  streams: any[] = [];
  selectedStreamId: number | null = null;
  selectedStream: any = null;
  username = '';
  password = '';
  sourceUrl = '';
  loading = false;
  private hls: any = null;

  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any>('/api/streams').subscribe({
      next: (data) => {
        this.streams = data.data || data;
      }
    });
  }

  onStreamSelect() {
    this.selectedStream = this.streams.find(s => s.id === this.selectedStreamId);
    this.destroyHls();
    this.sourceUrl = '';
  }

  loadStream() {
    if (!this.selectedStream || !this.username || !this.password) return;
    this.loading = true;
    const url = `http://localhost:8080/live/${this.selectedStream.slug}/index.m3u8`;
    this.sourceUrl = url;
    setTimeout(() => {
      if (this.videoPlayer) {
        const video = this.videoPlayer.nativeElement;
        if (Hls.isSupported()) {
          this.hls = new Hls({
            xhrSetup: (xhr) => {
              xhr.setRequestHeader('Authorization', 'Basic ' + btoa(`${this.username}:${this.password}`));
            }
          });
          this.hls.loadSource(url);
          this.hls.attachMedia(video);
          this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
            video.play();
            this.loading = false;
          });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = url;
          video.play();
          this.loading = false;
        }
      }
    }, 100);
  }

  destroyHls() {
    if (this.hls) {
      this.hls.destroy();
      this.hls = null;
    }
    if (this.videoPlayer) {
      const video = this.videoPlayer.nativeElement;
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
  }
}