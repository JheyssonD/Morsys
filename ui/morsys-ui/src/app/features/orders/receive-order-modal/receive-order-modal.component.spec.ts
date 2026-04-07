import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReceiveOrderModalComponent } from './receive-order-modal.component';
import { OrderService } from '../../../core/services/order.service';
import { LocationService } from '../../../core/services/location.service';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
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
      imports: [
        ReceiveOrderModalComponent,
        ReactiveFormsModule,
        TranslateModule.forRoot()   // required — component uses | translate pipe
      ],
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

  it('should set errorMessage on the signal if service fails', () => {
    component.receiveForm.get('locationCode')?.setValue('A1');
    const mockError = new HttpErrorResponse({
      error: { message: 'Invalid location' },
      status: 400
    });
    mockOrderService.receiveOrder.mockReturnValue(throwError(() => mockError));

    component.onSubmit();
    fixture.detectChanges();

    // Validate the signal value directly (no stale Bootstrap class selectors)
    expect(component.errorMessage()).toBe('Invalid location');
  });

  it('should emit orderReceived with the UPPERCASE location code on success', () => {
    // Set a lowercase value — component uppercases it before emitting
    component.receiveForm.get('locationCode')?.setValue('a1');
    mockOrderService.receiveOrder.mockReturnValue(of(undefined));

    const emitSpy = vi.spyOn(component.orderReceived, 'emit');

    component.onSubmit();

    expect(mockOrderService.receiveOrder).toHaveBeenCalledWith('test-id', 'a1');
    expect(emitSpy).toHaveBeenCalledWith('A1');  // component does .toUpperCase()
  });
});
