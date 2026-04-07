import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let authService: AuthService;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });

    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    controller.verify();
    localStorage.clear();
  });

  it('debe añadir el header Authorization: Bearer cuando hay token', () => {
    localStorage.setItem('morsys_token', 'test-jwt-token');

    http.get('/api/orders').subscribe();

    const req = controller.expectOne('/api/orders');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-jwt-token');
    req.flush([]);
  });

  it('NO debe añadir Authorization si no hay token', () => {
    // no token in localStorage
    http.get('/api/orders').subscribe();

    const req = controller.expectOne('/api/orders');
    expect(req.request.headers.get('Authorization')).toBeNull();
    req.flush([]);
  });

  it('NO debe añadir Authorization para rutas de /api/auth/', () => {
    localStorage.setItem('morsys_token', 'test-token');

    http.post('/api/auth/login', {}).subscribe();

    const req = controller.expectOne('/api/auth/login');
    expect(req.request.headers.get('Authorization')).toBeNull();
    req.flush({ token: 'new-token', userName: 'admin', role: 'Admin', expiresAt: new Date().toISOString() });
  });

  it('debe preservar los demás headers ya presentes', () => {
    localStorage.setItem('morsys_token', 'test-jwt-token');

    http.get('/api/orders', { headers: { 'Accept-Language': 'es' } }).subscribe();

    const req = controller.expectOne('/api/orders');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-jwt-token');
    expect(req.request.headers.get('Accept-Language')).toBe('es');
    req.flush([]);
  });
});
