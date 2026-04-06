import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderStatus } from '../../../core/models/order.model';
import { ReceiveOrderModalComponent } from '../receive-order-modal/receive-order-modal.component';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, ReceiveOrderModalComponent],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit {
  orders = signal<Order[]>([]);
  orderStatusEnum = OrderStatus;
  
  selectedOrderId = signal<string | null>(null);

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getOrders().subscribe(data => {
      this.orders.set(data);
    });
  }

  openReceiveModal(id: string): void {
    this.selectedOrderId.set(id);
  }

  closeModal(): void {
    this.selectedOrderId.set(null);
  }

  onOrderReceived(): void {
    this.closeModal();
    this.loadOrders(); // Refresh table dynamically
  }
}
