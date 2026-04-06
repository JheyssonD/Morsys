import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, ReceiveOrderRequest } from '../models/order.model';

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

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }

  createOrder(productName: string, quantity: number): Observable<{ id: string }> {
    return this.http.post<{ id: string }>(this.apiUrl, { productName, quantity });
  }
}
