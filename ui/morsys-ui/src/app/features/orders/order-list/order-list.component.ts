import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderStatus } from '../../../core/models/order.model';
import { ReceiveOrderModalComponent } from '../receive-order-modal/receive-order-modal.component';
import { LoadingService } from '../../../core/services/loading.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, ReceiveOrderModalComponent, LoadingSpinnerComponent],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit {
  orders = signal<Order[]>([]);
  orderStatusEnum = OrderStatus;
  
  showDevGenerator = environment.enableDevDataGenerators;
  
  selectedOrderId = signal<string | null>(null);

  loadingService = inject(LoadingService);
  private notificationService = inject(NotificationService);
  private orderService = inject(OrderService);

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getOrders().subscribe({
      next: (data) => this.orders.set(data),
      error: () => this.notificationService.error('Error al cargar las órdenes')
    });
  }

  createRandomOrder(): void {
    const randomProduct = ['Motor V8', 'Filtro Aire', 'Bujías Set', 'Eje Transmisión', 'Pastillas Freno'][Math.floor(Math.random() * 5)];
    const randomQty = Math.floor(Math.random() * 50) + 1;
    
    this.orderService.createOrder(randomProduct, randomQty).subscribe({
      next: () => {
        this.notificationService.success(`Nueva orden (${randomProduct}) creada.`);
        this.loadOrders();
      },
      error: (err) => {
        this.notificationService.error(err.error?.message || 'Error al crear orden');
      }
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
    this.notificationService.success('Orden recibida en inventario correctamente.');
    this.loadOrders(); 
  }
}
