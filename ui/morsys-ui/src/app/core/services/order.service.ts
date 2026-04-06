import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, ReceiveOrderRequest, OrderHistoryResponse } from '../models/order.model';

export interface PaginatedList<T> {
  data: T[];
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);
  private apiUrl = '/api/orders';

  receiveOrder(id: string, locationCode: string): Observable<void> {
    const request: ReceiveOrderRequest = { locationCode };
    return this.http.post<void>(`${this.apiUrl}/${id}/receive`, request);
  }

  getOrders(skip: number = 0, take: number = 10): Observable<PaginatedList<Order>> {
    const params = new HttpParams().set('skip', skip).set('take', take);
    return this.http.get<PaginatedList<Order>>(this.apiUrl, { params });
  }

  getOrderHistory(id: string): Observable<OrderHistoryResponse> {
    return this.http.get<OrderHistoryResponse>(`${this.apiUrl}/${id}/history`);
  }

  finalizeOrder(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/finalize`, {});
  }

  createOrder(request: Partial<Order>): Observable<{ id: string }> {
    return this.http.post<{ id: string }>(this.apiUrl, request);
  }
}
