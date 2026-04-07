import { Component, signal, inject, PLATFORM_ID, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/components/toast/toast.component';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { isPlatformBrowser } from '@angular/common';

import { AuthService } from './core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastComponent, TranslateModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('morsys-ui');
  currentLang = signal('es');
  isDarkMode = signal(true); // Default to dark mode (Industrial Identity)
  
  private translate = inject(TranslateService);
  authService = inject(AuthService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  constructor() {
    this.translate.setDefaultLang('es');
    this.translate.use('es');
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('morsys-theme');
      if (stored) {
        this.isDarkMode.set(stored === 'dark');
      } else {
        // Fallback to dark if not set, or read from OS preference if required
        this.isDarkMode.set(true); 
      }
      this.applyTheme();
    }
  }

  toggleTheme() {
    this.isDarkMode.update(v => !v);
    this.applyTheme();
  }

  private applyTheme() {
    if (isPlatformBrowser(this.platformId)) {
      if (this.isDarkMode()) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('morsys-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('morsys-theme', 'light');
      }
    }
  }

  setLanguage(lang: string): void {
    this.translate.use(lang);
    this.currentLang.set(lang);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
