import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReceiveOrderRequest } from '../models/order.model';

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
}
