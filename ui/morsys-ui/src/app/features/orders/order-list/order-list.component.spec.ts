import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderListComponent } from './order-list.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { By } from '@angular/platform-browser';
import { OrderStatus, OrderPriority } from '../../../core/models/order.model';

describe('OrderListComponent - i18n validations', () => {
  let component: OrderListComponent;
  let fixture: ComponentFixture<OrderListComponent>;
  let translate: TranslateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        OrderListComponent,
        HttpClientTestingModule,
        TranslateModule.forRoot()
      ]
    }).compileComponents();

    translate = TestBed.inject(TranslateService);
    // Mock the specific translations to prevent [object Object] leaks
    translate.setTranslation('es', {
      APP: {
        FIELDS: {
          ACTIONS: 'Acciones' // Validating it resolves to String, not object
        },
        ACTIONS: {
          FINISH: 'Finalizar'
        }
      }
    });
    translate.use('es');

    fixture = TestBed.createComponent(OrderListComponent);
    component = fixture.componentInstance;
    
    // Inject mock orders
    component.orders.set([
      { id: '1', status: OrderStatus.InProgress, orderNumber: 'TST-123', productName: 'Motor', quantity: 1, priority: OrderPriority.High, vendor: 'A', customerName: 'Z', lotNumber: '', locationId: '', weightKg: 10, estimatedDeliveryDate: new Date().toISOString(), createdAt: new Date().toISOString() }
    ]);
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('no debe retornar un objeto [object Object] en el texto del header de Acciones', () => {
    const tableHeaders = fixture.debugElement.queryAll(By.css('th'));
    // The "Actions" header is the last one
    const actionsHeader = tableHeaders[tableHeaders.length - 1].nativeElement;
    expect(actionsHeader.textContent.trim()).toBe('Acciones');
    expect(actionsHeader.textContent).not.toContain('[object Object]');
  });

  it('debe mostrar el texto de "Finalizar" traducido en el botón de estado InProgress, sin exponer llaves', () => {
    const buttons = fixture.debugElement.queryAll(By.css('button'));
    const finishBtn = buttons.find(b => b.nativeElement.textContent.includes('Finalizar'));
    expect(finishBtn).toBeTruthy();
    expect(finishBtn!.nativeElement.textContent).not.toContain('APP.ACTIONS.FINISH');
    expect(finishBtn!.nativeElement.textContent.trim()).toContain('Finalizar');
  });
});
