import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { OrderListComponent } from './order-list.component';
import { OrderService } from '../../../core/services/order.service';
import { LoadingService } from '../../../core/services/loading.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderStatus, OrderPriority } from '../../../core/models/order.model';
import type { Order } from '../../../core/models/order.model';

// ---------------------------------------------------------------------------
// Shared test data
// ---------------------------------------------------------------------------
const TRANSLATIONS = {
  APP: {
    TABLE_ORDERS: 'Órdenes Activas',
    NEW_ORDER: 'Nueva Orden',
    NO_ORDERS: 'No hay órdenes activas',
    DEV_TOOLS: 'Dev Tools',
    DEV_GENERATE: 'Generar Random',
    FIELDS: {
      ORDER_NUMBER: 'N° Orden',
      PRODUCT: 'Producto',
      QUANTITY: 'Cant.',
      PRIORITY: 'Prioridad',
      LOT: 'Lote',
      VENDOR: 'Proveedor',
      WEIGHT: 'Peso',
      CUSTOMER: 'Cliente',
      ESTIMATED_DATE: 'Entrega Est.',
      STATUS: 'Estado',
      CREATED: 'Creada',
      ACTIONS: 'Acciones'
    },
    ACTIONS: {
      RECEIVE: 'Recibir',
      FINISH: 'Finalizar',
      HISTORY: 'Ver Historial',
      DETAILS: 'Ver Detalles'
    }
  }
};

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: `id-${Math.random()}`,
    orderNumber: 'TST-001',
    productName: 'Motor Axial',
    quantity: 5,
    priority: OrderPriority.Medium,
    status: OrderStatus.Created,
    createdAt: new Date().toISOString(),
    ...overrides
  };
}

function makePaginatedResponse(orders: Order[], total?: number) {
  return of({ data: orders, total: total ?? orders.length });
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------
describe('OrderListComponent', () => {
  let component: OrderListComponent;
  let fixture: ComponentFixture<OrderListComponent>;
  let orderServiceSpy: { getOrders: ReturnType<typeof vi.fn>; createOrder: ReturnType<typeof vi.fn>; finalizeOrder: ReturnType<typeof vi.fn> };
  let notificationSpy: { success: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    orderServiceSpy = {
      getOrders: vi.fn().mockReturnValue(makePaginatedResponse([])),
      createOrder: vi.fn().mockReturnValue(of({})),
      finalizeOrder: vi.fn().mockReturnValue(of({}))
    };
    notificationSpy = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [
        OrderListComponent,
        HttpClientTestingModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: OrderService, useValue: orderServiceSpy },
        { provide: NotificationService, useValue: notificationSpy },
        LoadingService
      ]
    }).compileComponents();

    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('es', TRANSLATIONS);
    translate.use('es');

    fixture = TestBed.createComponent(OrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  // -------------------------------------------------------------------------
  // 1. Renderizado de Señales
  // -------------------------------------------------------------------------
  describe('Renderizado de Señales — Rows', () => {
    it('debe mostrar 0 filas de datos cuando orders() está vacío', () => {
      component.orders.set([]);
      fixture.detectChanges();
      const rows = fixture.debugElement.queryAll(By.css('tbody tr'));
      // @empty renders a single colspan row
      expect(rows.length).toBe(1);
    });

    it('debe mostrar 3 filas cuando se inyectan 3 órdenes en el Signal', () => {
      component.orders.set([
        makeOrder({ orderNumber: 'TST-001' }),
        makeOrder({ orderNumber: 'TST-002' }),
        makeOrder({ orderNumber: 'TST-003' })
      ]);
      fixture.detectChanges();
      const rows = fixture.debugElement.queryAll(By.css('tbody tr'));
      expect(rows.length).toBe(3);
    });

    it('debe actualizar las filas reactivamente al cambiar el Signal', () => {
      component.orders.set([makeOrder()]);
      fixture.detectChanges();
      expect(fixture.debugElement.queryAll(By.css('tbody tr')).length).toBe(1);

      component.orders.set([makeOrder(), makeOrder(), makeOrder(), makeOrder(), makeOrder()]);
      fixture.detectChanges();
      expect(fixture.debugElement.queryAll(By.css('tbody tr')).length).toBe(5);
    });
  });

  // -------------------------------------------------------------------------
  // 2. Lógica de Paginación
  // -------------------------------------------------------------------------
  describe('Lógica de Paginación', () => {
    it('el servicio getOrders debe llamarse en ngOnInit', () => {
      expect(orderServiceSpy.getOrders).toHaveBeenCalledTimes(1);
    });

    it('cambiar pageSize debe llamar a getOrders una segunda vez con el nuevo take', () => {
      orderServiceSpy.getOrders.mockClear();

      const select = fixture.debugElement.query(By.css('select')).nativeElement as HTMLSelectElement;
      select.value = '20';
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(orderServiceSpy.getOrders).toHaveBeenCalledTimes(1);
      expect(orderServiceSpy.getOrders).toHaveBeenCalledWith(0, 20);
    });

    it('cambiar pageSize debe resetear skip a 0', () => {
      component.skip.set(10); // Simulate being on page 2
      const select = fixture.debugElement.query(By.css('select')).nativeElement as HTMLSelectElement;
      select.value = '5';
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(component.skip()).toBe(0);
    });

    it('nextPage() debe incrementar skip y recargar', () => {
      component.orders.set([makeOrder()]);
      component.totalOrders.set(25);
      component.take.set(10);
      component.skip.set(0);
      orderServiceSpy.getOrders.mockClear();

      component.nextPage();

      expect(component.skip()).toBe(10);
      expect(orderServiceSpy.getOrders).toHaveBeenCalledTimes(1);
    });

    it('prevPage() no debe decrementar si ya está en página 1', () => {
      component.skip.set(0);
      orderServiceSpy.getOrders.mockClear();

      component.prevPage();

      expect(component.skip()).toBe(0);
      expect(orderServiceSpy.getOrders).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // 3. Acciones Dinámicas por Estado
  // -------------------------------------------------------------------------
  describe('Acciones Dinámicas', () => {
    it('orden CREATED debe mostrar botón "Recibir"', () => {
      component.orders.set([makeOrder({ status: OrderStatus.Created })]);
      fixture.detectChanges();

      const buttons = fixture.debugElement.queryAll(By.css('tbody button'));
      const texts = buttons.map(b => b.nativeElement.textContent.trim());
      expect(texts.some(t => t.includes('Recibir'))).toBe(true);
    });

    it('orden CREATED no debe mostrar botón "Finalizar"', () => {
      component.orders.set([makeOrder({ status: OrderStatus.Created })]);
      fixture.detectChanges();

      const buttons = fixture.debugElement.queryAll(By.css('tbody button'));
      const texts = buttons.map(b => b.nativeElement.textContent.trim());
      expect(texts.some(t => t.includes('Finalizar'))).toBe(false);
    });

    it('orden INPROGRESS debe mostrar botón con "Finalizar"', () => {
      component.orders.set([makeOrder({ status: OrderStatus.InProgress })]);
      fixture.detectChanges();

      const buttons = fixture.debugElement.queryAll(By.css('tbody button'));
      const texts = buttons.map(b => b.nativeElement.textContent.trim());
      expect(texts.some(t => t.includes('Finalizar'))).toBe(true);
    });

    it('orden INPROGRESS debe mostrar botón de historial (icon button)', () => {
      component.orders.set([makeOrder({ status: OrderStatus.InProgress })]);
      fixture.detectChanges();

      // The history button for InProgress has a title attribute "Ver Historial"
      const historyBtn = fixture.debugElement.query(By.css('tbody button[title="Ver Historial"]'));
      expect(historyBtn).not.toBeNull();
    });

    it('orden COMPLETED no debe mostrar botón "Recibir"', () => {
      component.orders.set([makeOrder({ status: OrderStatus.Completed })]);
      fixture.detectChanges();

      const buttons = fixture.debugElement.queryAll(By.css('tbody button'));
      const texts = buttons.map(b => b.nativeElement.textContent.trim());
      expect(texts.some(t => t.includes('Recibir'))).toBe(false);
    });

    it('orden COMPLETED debe mostrar botón "Ver Detalles"', () => {
      component.orders.set([makeOrder({ status: OrderStatus.Completed })]);
      fixture.detectChanges();

      const buttons = fixture.debugElement.queryAll(By.css('tbody button'));
      const texts = buttons.map(b => b.nativeElement.textContent.trim());
      expect(texts.some(t => t.includes('Ver Detalles'))).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // 4. Empty State
  // -------------------------------------------------------------------------
  describe('Empty State', () => {
    it('debe mostrar el mensaje "No hay órdenes activas" cuando no hay órdenes', () => {
      component.orders.set([]);
      fixture.detectChanges();

      const emptyCell = fixture.debugElement.query(By.css('td[colspan]'));
      expect(emptyCell).not.toBeNull();
      expect(emptyCell.nativeElement.textContent).toContain('No hay órdenes activas');
    });

    it('debe mostrar el botón "Generar Random" en el empty state', () => {
      component.orders.set([]);
      fixture.detectChanges();

      const emptyCell = fixture.debugElement.query(By.css('td[colspan]'));
      const btn = emptyCell.query(By.css('button'));
      expect(btn).not.toBeNull();
      expect(btn.nativeElement.textContent.trim()).toContain('Generar Random');
    });

    it('no debe mostrar el empty state si hay órdenes', () => {
      component.orders.set([makeOrder()]);
      fixture.detectChanges();

      const emptyCell = fixture.debugElement.query(By.css('td[colspan]'));
      expect(emptyCell).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // 5. i18n — Headers con | translate (existentes)
  // -------------------------------------------------------------------------
  describe('i18n — Headers', () => {
    it('no debe mostrar [object Object] en el header de Acciones', () => {
      const headers = fixture.debugElement.queryAll(By.css('th'));
      const actionsHeader = headers[headers.length - 1].nativeElement;
      expect(actionsHeader.textContent).not.toContain('[object Object]');
      expect(actionsHeader.textContent.trim()).toBe('Acciones');
    });

    it('el botón Finalizar debe mostrar texto traducido, no clave APP.ACTIONS.FINISH', () => {
      component.orders.set([makeOrder({ status: OrderStatus.InProgress })]);
      fixture.detectChanges();

      const buttons = fixture.debugElement.queryAll(By.css('tbody button'));
      const texts = buttons.map(b => b.nativeElement.textContent.trim());
      expect(texts.some(t => t.includes('APP.ACTIONS.FINISH'))).toBe(false);
    });
  });
});
