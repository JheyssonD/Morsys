import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderHistoryModalComponent } from './order-history-modal.component';
import { OrderService } from '../../../core/services/order.service';
import { NotificationService } from '../../../core/services/notification.service';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { vi } from 'vitest';

class MockOrderService {
  getOrderHistory(id: string) {
    return of({
      orderId: id,
      events: [
        {
          eventType: 'Created',
          timestamp: new Date().toISOString(),
          description: 'Order created manually',
          metadata: null
        }
      ]
    });
  }
}

class MockNotificationService {
  error(msg: string) {}
}

describe('OrderHistoryModalComponent', () => {
  let component: OrderHistoryModalComponent;
  let fixture: ComponentFixture<OrderHistoryModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderHistoryModalComponent, HttpClientTestingModule, TranslateModule.forRoot()],
      providers: [
        { provide: OrderService, useClass: MockOrderService },
        { provide: NotificationService, useClass: MockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(OrderHistoryModalComponent);
    component = fixture.componentInstance;
    
    // Set required inputs
    component.orderId = 'test-id';
    component.orderNumber = 'TEST-001';
    
    fixture.detectChanges();
  });

  it('should create the timeline component', () => {
    expect(component).toBeTruthy();
  });

  it('should load order history events on init', () => {
    expect(component.historyEvents().length).toBe(1);
    expect(component.historyEvents()[0].eventType).toBe('Created');
  });

  it('should emit closed event when onClose is called', () => {
    vi.spyOn(component.closed, 'emit');
    component.onClose();
    expect(component.closed.emit).toHaveBeenCalled();
  });
});
