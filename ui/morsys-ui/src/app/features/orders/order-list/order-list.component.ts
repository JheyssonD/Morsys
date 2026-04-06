import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderStatus, OrderPriority } from '../../../core/models/order.model';
import { ReceiveOrderModalComponent } from '../receive-order-modal/receive-order-modal.component';
import { CreateOrderModalComponent } from '../create-order-modal/create-order-modal.component';
import { LoadingService } from '../../../core/services/loading.service';
import { NotificationService } from '../../../core/services/notification.service';
import { TranslateModule } from '@ngx-translate/core';
import { environment } from '../../../../environments/environment';
import { MESSAGES } from '../../../core/constants/messages';
import { OrderHistoryModalComponent } from '../order-history-modal/order-history-modal.component';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, ReceiveOrderModalComponent, CreateOrderModalComponent, OrderHistoryModalComponent, TranslateModule],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit {
  orders = signal<Order[]>([]);
  totalOrders = signal<number>(0);
  skip = signal<number>(0);
  take = signal<number>(10); // Standard for high density
  environment = environment;
  
  selectedOrderId = signal<string | null>(null);
  showCreateModal = signal<boolean>(false);
  showHistoryModal = signal<boolean>(false);
  selectedOrderForHistory = signal<Order | null>(null);

  // Pagination computations
  currentPage = computed(() => Math.floor(this.skip() / this.take()) + 1);
  totalPages = computed(() => Math.ceil(this.totalOrders() / this.take()));
  hasNextPage = computed(() => this.skip() + this.take() < this.totalOrders());
  hasPrevPage = computed(() => this.skip() > 0);

  constructor(
    private orderService: OrderService,
    public loadingService: LoadingService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getOrders(this.skip(), this.take()).subscribe({
      next: (res: any) => {
        this.orders.set(res.data);
        this.totalOrders.set(res.total);
      },
      error: (err) => this.notificationService.error(err.error?.code || err.error?.message || MESSAGES.ORDERS.LOAD_ERROR)
    });
  }

  openCreateModal(): void {
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
  }

  onOrderCreated(): void {
    this.closeCreateModal();
    this.notificationService.success('Orden creada exitosamente');
    this.loadOrders();
  }

  nextPage(): void {
    if (this.hasNextPage()) {
      this.skip.update(s => s + this.take());
      this.loadOrders();
    }
  }

  prevPage(): void {
    if (this.hasPrevPage()) {
      this.skip.update(s => Math.max(0, s - this.take()));
      this.loadOrders();
    }
  }

  changePageSize(event: Event): void {
    const size = parseInt((event.target as HTMLSelectElement).value, 10);
    this.take.set(size);
    this.skip.set(0);
    this.loadOrders();
  }

  createRandomOrder(): void {
    const randomProduct = ['Motor Axial V8', 'Filtro Aire Industrial', 'Bujías Set G-20', 'Aceite Sintético 5W40', 'Eje de Transmisión'][Math.floor(Math.random() * 5)];
    const randomQty = Math.floor(Math.random() * 100) + 1;
    const randomVendor = ['Bosch Industrial', 'Siemens Logistics', 'Generic Parts Co.', 'Morsys Global'][Math.floor(Math.random() * 4)];
    const randomPriority = [OrderPriority.Low, OrderPriority.Medium, OrderPriority.High][Math.floor(Math.random() * 3)];
    
    const request: Partial<Order> = {
      productName: randomProduct,
      quantity: randomQty,
      priority: randomPriority,
      vendor: randomVendor,
      lotNumber: `LOT-${Math.floor(Math.random() * 9000) + 1000}`,
      customerName: 'Cliente Demo VIP',
      weightKg: (Math.random() * 50) + 1
    };

    this.orderService.createOrder(request).subscribe({
      next: () => {
        this.notificationService.success(MESSAGES.ORDERS.CREATE_SUCCESS(randomProduct));
        this.loadOrders();
      },
      error: (err) => {
        this.notificationService.error(err.error?.code || err.error?.message || MESSAGES.ORDERS.CREATE_ERROR);
      }
    });
  }

  openReceiveModal(id: string): void {
    this.selectedOrderId.set(id);
  }

  openHistoryModal(order: Order): void {
    this.selectedOrderForHistory.set(order);
    this.showHistoryModal.set(true);
  }

  closeHistoryModal(): void {
    this.showHistoryModal.set(false);
    this.selectedOrderForHistory.set(null);
  }

  closeModal(): void {
    this.selectedOrderId.set(null);
  }

  onOrderReceived(locationCode: string): void {
    const fullOrder = this.orders().find(o => o.id === this.selectedOrderId());
    const shortId = fullOrder?.orderNumber || this.selectedOrderId()?.substring(0,8) || 'N/A';
    
    this.closeModal();
    this.notificationService.success(MESSAGES.ORDERS.RECEIVE_SUCCESS(shortId, locationCode));
    this.loadOrders(); 
  }

  finalizeOrder(order: Order): void {
    if (confirm(`¿Desea finalizar la entrega de la orden ${order.orderNumber}?`)) {
      this.orderService.finalizeOrder(order.id).subscribe({
        next: () => {
          this.notificationService.success(`Entrega de orden ${order.orderNumber} finalizada exitosamente.`);
          // Optimistic UI Update utilizing Signals
          this.orders.update(orders => 
            orders.map(o => o.id === order.id ? { ...o, status: OrderStatus.Completed } as Order : o)
          );
        },
        error: (err) => {
          this.notificationService.error(err.error?.message || 'Error al finalizar la orden.');
        }
      });
    }
  }
}
