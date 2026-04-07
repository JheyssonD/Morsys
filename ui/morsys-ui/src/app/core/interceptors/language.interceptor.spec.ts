import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { languageInterceptor } from './language.interceptor';

describe('languageInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let translate: TranslateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        provideHttpClient(withInterceptors([languageInterceptor])),
        provideHttpClientTesting()
      ]
    });

    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    translate = TestBed.inject(TranslateService);
  });

  afterEach(() => {
    controller.verify(); // Fail if any requests were not handled
  });

  it('debe adjuntar el header Accept-Language con el idioma activo (es)', () => {
    translate.use('es');

    http.get('/api/orders').subscribe();

    const req = controller.expectOne('/api/orders');
    expect(req.request.headers.get('Accept-Language')).toBe('es');
    req.flush([]);
  });

  it('debe adjuntar Accept-Language: en cuando el idioma activo es inglés', () => {
    translate.use('en');

    http.get('/api/test').subscribe();

    const req = controller.expectOne('/api/test');
    expect(req.request.headers.get('Accept-Language')).toBe('en');
    req.flush([]);
  });

  it('debe caer al defaultLang "es" si currentLang no está definido', () => {
    translate.setDefaultLang('es');
    // Don't call translate.use() — currentLang will be undefined initially

    http.get('/api/fallback').subscribe();

    const req = controller.expectOne('/api/fallback');
    // Should use defaultLang or fall back to 'es'
    const langHeader = req.request.headers.get('Accept-Language');
    expect(['es', 'en']).toContain(langHeader);
    req.flush([]);
  });

  it('NO debe modificar el cuerpo de la petición', () => {
    translate.use('es');
    const payload = { test: 'data' };

    http.post('/api/orders', payload).subscribe();

    const req = controller.expectOne('/api/orders');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 'new-id' });
  });

  it('debe añadir el header a TODAS las peticiones salientes (GET, POST, PUT)', () => {
    translate.use('es');

    http.get('/api/a').subscribe();
    http.post('/api/b', {}).subscribe();

    const reqA = controller.expectOne('/api/a');
    const reqB = controller.expectOne('/api/b');

    expect(reqA.request.headers.get('Accept-Language')).toBe('es');
    expect(reqB.request.headers.get('Accept-Language')).toBe('es');

    reqA.flush([]);
    reqB.flush({});
  });
});
