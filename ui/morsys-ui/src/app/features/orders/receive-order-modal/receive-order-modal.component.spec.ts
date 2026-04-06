import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReceiveOrderModalComponent } from './receive-order-modal.component';
import { OrderService } from '../../../core/services/order.service';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('ReceiveOrderModalComponent', () => {
  let component: ReceiveOrderModalComponent;
  let fixture: ComponentFixture<ReceiveOrderModalComponent>;
  let mockOrderService: any;

  beforeEach(async () => {
    mockOrderService = {
      receiveOrder: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ReceiveOrderModalComponent, ReactiveFormsModule],
      providers: [
        { provide: OrderService, useValue: mockOrderService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ReceiveOrderModalComponent);
    component = fixture.componentInstance;
    component.orderId = 'test-id';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have disabled confirm button when locationCode is empty', () => {
    component.locationCodeControl.setValue('');
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.receive-modal__confirm-btn');
    expect(button.disabled).toBe(true);
  });

  it('should display error message if service fails', () => {
    component.locationCodeControl.setValue('A1');
    const mockError = new HttpErrorResponse({
      error: { message: 'Invalid location' },
      status: 400
    });
    mockOrderService.receiveOrder.mockReturnValue(throwError(() => mockError));

    component.confirm();
    fixture.detectChanges();

    expect(component.errorMessage()).toBe('Invalid location');
    const errorEl = fixture.nativeElement.querySelector('.receive-modal__error');
    expect(errorEl.textContent).toContain('Invalid location');
  });

  it('should emit orderReceived and call service on success', () => {
    component.locationCodeControl.setValue('A1');
    mockOrderService.receiveOrder.mockReturnValue(of(undefined));
    
    const emitSpy = vi.spyOn(component.orderReceived, 'emit');

    component.confirm();

    expect(mockOrderService.receiveOrder).toHaveBeenCalledWith('test-id', 'A1');
    expect(emitSpy).toHaveBeenCalled();
  });
});
