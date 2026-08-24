import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private themeSubject = new BehaviorSubject<string>('light');
  theme$ = this.themeSubject.asObservable();

  constructor() {
    if (typeof localStorage !== 'undefined') {
      const storedTheme = localStorage.getItem('theme') || 'light';
      this.themeSubject.next(storedTheme);
    }
  }

  set theme(value: string) {
    this.themeSubject.next(value);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('theme', value);
    }
  }

  get theme(): string {
    return this.themeSubject.value;
  }
}