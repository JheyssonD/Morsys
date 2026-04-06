import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { OrderService } from '../../../core/services/order.service';
import { OrderHistoryItem } from '../../../core/models/order.model';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-order-history-modal',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './order-history-modal.component.html',
  styleUrls: ['./order-history-modal.component.scss']
})
export class OrderHistoryModalComponent implements OnInit {
  @Input() orderId!: string;
  @Input() orderNumber!: string;
  @Output() closed = new EventEmitter<void>();

  historyEvents = signal<OrderHistoryItem[]>([]);
  errorMessage = signal('');

  private orderService = inject(OrderService);
  public loadingService = inject(LoadingService);

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.orderService.getOrderHistory(this.orderId).subscribe({
      next: (response) => {
        this.historyEvents.set(response.events);
      },
      error: (err) => {
        this.errorMessage.set('No se pudo cargar el historial.');
      }
    });
  }

  onClose(): void {
    this.closed.emit();
  }

  getEventIcon(type: string): string {
    switch (type.toLowerCase()) {
      case 'created': return '📦';
      case 'received': return '📍';
      case 'completed': return '✅';
      default: return 'ℹ️';
    }
  }

  getEventColor(type: string): string {
    switch (type.toLowerCase()) {
      case 'created': return 'bg-blue-500';
      case 'received': return 'bg-aquamarine';
      case 'completed': return 'bg-emerald-500';
      default: return 'bg-gray-400';
    }
  }
}
