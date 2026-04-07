import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let controller: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthService);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controller.verify();
    localStorage.clear();
  });

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('isLoggedIn debe ser false en estado inicial (sin token)', () => {
    expect(service.isLoggedIn()).toBeFalsy();
  });

  it('isLoggedIn debe estar activo si hay un token en localStorage al iniciar', () => {
    // Reload service with token pre-seeded via TestBed re-creation
    localStorage.setItem('morsys_token', 'existing-token');
    localStorage.setItem('morsys_user', 'admin');
    localStorage.setItem('morsys_role', 'Admin');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting()]
    });

    const freshService = TestBed.inject(AuthService);
    expect(freshService.isLoggedIn()).toBeTruthy();
    expect(freshService.currentUser()).toBe('admin');
    expect(freshService.currentRole()).toBe('Admin');
  });

  it('login() debe almacenar el token en localStorage y activar isLoggedIn', () => {
    const mockResponse = {
      token: 'jwt.test.token',
      userName: 'admin',
      role: 'Admin',
      expiresAt: new Date(Date.now() + 8 * 3600000).toISOString()
    };

    let emitted = false;
    service.login({ email: 'admin@morsys.com', password: 'Admin@Morsys2024!' }).subscribe(() => {
      emitted = true;
    });

    const req = controller.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    expect(emitted).toBeTruthy();
    expect(localStorage.getItem('morsys_token')).toBe('jwt.test.token');
    expect(service.isLoggedIn()).toBeTruthy();
    expect(service.currentUser()).toBe('admin');
    expect(service.currentRole()).toBe('Admin');
  });

  it('logout() debe limpiar localStorage y resetear los signals', () => {
    localStorage.setItem('morsys_token', 'jwt.test.token');
    service.isLoggedIn.set(true);
    service.currentUser.set('admin');
    service.currentRole.set('Admin');

    service.logout();

    expect(localStorage.getItem('morsys_token')).toBeNull();
    expect(service.isLoggedIn()).toBeFalsy();
    expect(service.currentUser()).toBeNull();
    expect(service.currentRole()).toBeNull();
  });

  it('getToken() debe retornar el token almacenado', () => {
    localStorage.setItem('morsys_token', 'my-token');
    expect(service.getToken()).toBe('my-token');
  });

  it('getToken() debe retornar null si no hay token', () => {
    expect(service.getToken()).toBeNull();
  });
});
