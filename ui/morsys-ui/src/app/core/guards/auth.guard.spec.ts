import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

describe('authGuard', () => {
  let authService: AuthService;
  let router: Router;

  const mockRoute = {} as ActivatedRouteSnapshot;
  const mockState = { url: '/orders' } as RouterStateSnapshot;

  function runGuard() {
    return TestBed.runInInjectionContext(() => authGuard(mockRoute, mockState));
  }

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideRouter([
          { path: 'orders', component: class {} as any },
          { path: 'login', component: class {} as any }
        ])
      ]
    });

    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => localStorage.clear());

  it('debe retornar true si el usuario está autenticado', () => {
    authService.isLoggedIn.set(true);
    const result = runGuard();
    expect(result).toBeTruthy();
  });

  it('debe retornar false si el usuario NO está autenticado', () => {
    authService.isLoggedIn.set(false);
    const result = runGuard();
    expect(result).toBeFalsy();
  });

  it('debe navegar a /login si el usuario NO está autenticado', () => {
    const navSpy = vi.spyOn(router, 'navigate');
    authService.isLoggedIn.set(false);
    runGuard();
    expect(navSpy).toHaveBeenCalledWith(['/login']);
  });

  it('NO debe redirigir si el usuario está autenticado', () => {
    const navSpy = vi.spyOn(router, 'navigate');
    authService.isLoggedIn.set(true);
    runGuard();
    expect(navSpy).not.toHaveBeenCalled();
  });
});
