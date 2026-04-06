import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReceiveOrderModalComponent } from './receive-order-modal.component';
import { OrderService } from '../../../core/services/order.service';
import { LocationService } from '../../../core/services/location.service';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('ReceiveOrderModalComponent', () => {
  let component: ReceiveOrderModalComponent;
  let fixture: ComponentFixture<ReceiveOrderModalComponent>;
  let mockOrderService: any;
  let mockLocationService: any;

  beforeEach(async () => {
    mockOrderService = {
      receiveOrder: vi.fn()
    };
    mockLocationService = {
      getLocations: vi.fn().mockReturnValue(of([{ code: 'A1', name: 'Zona A1' }]))
    };

    await TestBed.configureTestingModule({
      imports: [ReceiveOrderModalComponent, ReactiveFormsModule],
      providers: [
        { provide: OrderService, useValue: mockOrderService },
        { provide: LocationService, useValue: mockLocationService }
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
    component.receiveForm.get('locationCode')?.setValue('');
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(button.disabled).toBe(true);
  });

  it('should display error message if service fails', () => {
    component.receiveForm.get('locationCode')?.setValue('A1');
    const mockError = new HttpErrorResponse({
      error: { message: 'Invalid location' },
      status: 400
    });
    mockOrderService.receiveOrder.mockReturnValue(throwError(() => mockError));

    component.onSubmit();
    fixture.detectChanges();

    expect(component.errorMessage()).toBe('Invalid location');
    const errorEl = fixture.nativeElement.querySelector('.alert-danger');
    expect(errorEl.textContent).toContain('Invalid location');
  });

  it('should emit orderReceived and call service on success', () => {
    component.receiveForm.get('locationCode')?.setValue('a1');
    mockOrderService.receiveOrder.mockReturnValue(of(undefined));
    
    const emitSpy = vi.spyOn(component.orderReceived, 'emit');

    component.onSubmit();

    expect(mockOrderService.receiveOrder).toHaveBeenCalledWith('test-id', 'a1');
    expect(emitSpy).toHaveBeenCalledWith('A1');
  });
});
