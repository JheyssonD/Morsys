import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private platformId = inject(PLATFORM_ID);

  isDark = signal(true);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('morsys-theme');
      if (stored) {
        this.isDark.set(stored === 'dark');
      } else {
        // Fallback to OS preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.isDark.set(prefersDark);
      }
      this._applyTheme();
    }
  }

  toggle(): void {
    this.isDark.update(v => !v);
    this._applyTheme();
  }

  private _applyTheme(): void {
    if (isPlatformBrowser(this.platformId)) {
      const root = document.documentElement;
      if (this.isDark()) {
        root.classList.add('dark');
        localStorage.setItem('morsys-theme', 'dark');
      } else {
        root.classList.remove('dark');
        localStorage.setItem('morsys-theme', 'light');
      }
    }
  }
}
