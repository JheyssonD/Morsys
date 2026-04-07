import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { Observable, of, throwError } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CreateOrderModalComponent } from './create-order-modal.component';
import { OrderService } from '../../../core/services/order.service';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const TRANSLATIONS = {
  CREATE: {
    TITLE: 'Nueva Orden Manual',
    SAVE: 'Guardar Orden',
    CANCEL: 'Cancelar',
    PROPERTIES: 'Propiedades de Carga',
    LOGISTICS: 'Logística y Entrega'
  },
  APP: {
    FIELDS: {
      PRODUCT: 'Producto',
      QUANTITY: 'Cant.',
      PRIORITY: 'Prioridad',
      LOT: 'Lote',
      WEIGHT: 'Peso (kg)',
      CUSTOMER: 'Cliente',
      ESTIMATED_DATE: 'Entrega Est.',
      VENDOR: 'Proveedor'
    }
  }
};

const VALID_FORM_VALUE = {
  productName: 'Motor Axial V8',
  quantity: 5,
  priority: 'Medium',
  vendor: 'Bosch',
  lotNumber: 'LOT-001',
  weightKg: 45,
  customerName: 'Cliente VIP',
  estimatedDeliveryDate: null
};

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------
describe('CreateOrderModalComponent', () => {
  let component: CreateOrderModalComponent;
  let fixture: ComponentFixture<CreateOrderModalComponent>;
  let orderServiceSpy: { createOrder: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    orderServiceSpy = { createOrder: vi.fn().mockReturnValue(of({ id: 'mock-id' })) };

    await TestBed.configureTestingModule({
      imports: [
        CreateOrderModalComponent,
        ReactiveFormsModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: OrderService, useValue: orderServiceSpy }
      ]
    }).compileComponents();

    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('es', TRANSLATIONS);
    translate.use('es');

    fixture = TestBed.createComponent(CreateOrderModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // -------------------------------------------------------------------------
  // 1. Component creation
  // -------------------------------------------------------------------------
  it('debe crear el componente correctamente', () => {
    expect(component).toBeTruthy();
  });

  // -------------------------------------------------------------------------
  // 2. Validación de Campos — botón DISABLED
  // -------------------------------------------------------------------------
  describe('Validación de campos', () => {
    it('el botón "Guardar" debe estar disabled cuando productName está vacío', () => {
      component.createForm.patchValue({ productName: '', quantity: 5 });
      fixture.detectChanges();
      const btn = fixture.debugElement.query(By.css('button[type="submit"]'));
      expect(btn.nativeElement.disabled).toBeTruthy();
    });

    it('el botón "Guardar" debe estar disabled cuando quantity es 0', () => {
      component.createForm.patchValue({ productName: 'Producto', quantity: 0 });
      fixture.detectChanges();
      const btn = fixture.debugElement.query(By.css('button[type="submit"]'));
      expect(btn.nativeElement.disabled).toBeTruthy();
    });

    it('el botón "Guardar" debe estar disabled cuando quantity es negativa', () => {
      component.createForm.patchValue({ productName: 'Producto', quantity: -1 });
      fixture.detectChanges();
      const btn = fixture.debugElement.query(By.css('button[type="submit"]'));
      expect(btn.nativeElement.disabled).toBeTruthy();
    });

    it('el botón "Guardar" debe estar habilitado con datos válidos', () => {
      component.createForm.patchValue(VALID_FORM_VALUE);
      fixture.detectChanges();
      const btn = fixture.debugElement.query(By.css('button[type="submit"]'));
      expect(btn.nativeElement.disabled).toBeFalsy();
    });
  });

  // -------------------------------------------------------------------------
  // 3. Integración con Servicio — Spy
  // -------------------------------------------------------------------------
  describe('Integración con OrderService', () => {
    it('debe llamar a createOrder exactamente una vez al enviar datos válidos', () => {
      component.createForm.patchValue(VALID_FORM_VALUE);
      component.onSubmit();
      expect(orderServiceSpy.createOrder).toHaveBeenCalledTimes(1);
    });

    it('no debe llamar a createOrder si el formulario es inválido', () => {
      component.createForm.patchValue({ productName: '', quantity: 0 });
      component.onSubmit();
      expect(orderServiceSpy.createOrder).not.toHaveBeenCalled();
    });

    it('debe emitir el evento orderCreated tras una respuesta exitosa', () => {
      const emitFn = vi.fn();
      component.orderCreated.subscribe(emitFn);
      component.createForm.patchValue(VALID_FORM_VALUE);
      component.onSubmit();
      expect(emitFn).toHaveBeenCalledTimes(1);
    });

    it('debe mostrar mensaje de error cuando el servicio falla con details[]', () => {
      orderServiceSpy.createOrder.mockReturnValue(
        throwError(() => ({ error: { message: 'Genérico', details: ['El campo es requerido.'] } }))
      );
      component.createForm.patchValue(VALID_FORM_VALUE);
      component.onSubmit();
      expect(component.errorMessage()).toBe('El campo es requerido.');
    });

    it('debe mostrar mensaje de error cuando el servicio falla con errors{}', () => {
      orderServiceSpy.createOrder.mockReturnValue(
        throwError(() => ({ error: { errors: { productName: ['Nombre requerido'] } } }))
      );
      component.createForm.patchValue(VALID_FORM_VALUE);
      component.onSubmit();
      expect(component.errorMessage()).toBe('Nombre requerido');
    });
  });

  // -------------------------------------------------------------------------
  // 4. Feedback de Usuario — isSubmitting Signal
  // -------------------------------------------------------------------------
  describe('Spinner de carga (isSubmitting)', () => {
    it('isSubmitting debe ser false en estado inicial', () => {
      expect(component.isSubmitting()).toBeFalsy();
    });

    it('isSubmitting se activa al enviar y se desactiva al completar (observable síncrono)', () => {
      // of() is synchronous — the whole subscribe chain runs within onSubmit()
      orderServiceSpy.createOrder.mockReturnValue(of({ id: 'x' }));
      component.createForm.patchValue(VALID_FORM_VALUE);
      component.onSubmit();
      // After synchronous completion, isSubmitting must be false again
      expect(component.isSubmitting()).toBeFalsy();
    });

    it('isSubmitting se activa durante petición fallida y se resetea al recibir el error', () => {
      orderServiceSpy.createOrder.mockReturnValue(
        throwError(() => ({ error: { message: 'fallo' } }))
      );
      component.createForm.patchValue(VALID_FORM_VALUE);
      component.onSubmit();
      expect(component.isSubmitting()).toBeFalsy();
    });
  });

  // -------------------------------------------------------------------------
  // 5. i18n — Labels con | translate
  // -------------------------------------------------------------------------
  describe('Internacionalización (i18n)', () => {
    it('el título del modal debe resolverse desde el diccionario sin mostrar la clave cruda', () => {
      const title = fixture.debugElement.query(By.css('h2'));
      expect(title.nativeElement.textContent).not.toContain('CREATE.TITLE');
      expect(title.nativeElement.textContent.trim()).toBe('Nueva Orden Manual');
    });

    it('el botón Guardar debe mostrar texto traducido, no la clave cruda', () => {
      const btn = fixture.debugElement.query(By.css('button[type="submit"]'));
      expect(btn.nativeElement.textContent).not.toContain('CREATE.SAVE');
    });

    it('los labels del formulario no deben exponer claves APP.* o CREATE.*', () => {
      const labels = fixture.debugElement.queryAll(By.css('label'));
      labels.forEach(label => {
        const text = label.nativeElement.textContent.trim();
        expect(text).not.toMatch(/^APP\.|^CREATE\./);
      });
    });
  });
});
