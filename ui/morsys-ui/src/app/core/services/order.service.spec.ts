import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { OrderService } from './order.service';
import { provideHttpClient } from '@angular/common/http';
import { describe, beforeEach, it, expect, afterEach } from 'vitest';

describe('OrderService', () => {
  let service: OrderService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        OrderService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(OrderService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('receiveOrder() should POST to the API endpoint and complete', () => {
    const testOrderId = '00000000-0000-0000-0000-000000000001';
    const testLocationCode = 'A1';

    service.receiveOrder(testOrderId, testLocationCode).subscribe(response => {
      expect(response).toBe(null);
    });

    const req = httpTestingController.expectOne(`/api/orders/${testOrderId}/receive`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ locationCode: testLocationCode });

    req.flush(null); 
  });
});
