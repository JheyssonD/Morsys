import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/components/toast/toast.component';
import { TranslateService, TranslateModule } from '@ngx-translate/core';

import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastComponent, TranslateModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('morsys-ui');
  currentLang = signal('es');

  private translate = inject(TranslateService);
  authService = inject(AuthService);
  themeService = inject(ThemeService);
  private router = inject(Router);

  constructor() {
    this.translate.setDefaultLang('es');
    this.translate.use('es');
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  isDarkMode() {
    return this.themeService.isDark();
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

