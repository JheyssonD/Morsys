import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-receive-order-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './receive-order-modal.component.html',
  styleUrls: ['./receive-order-modal.component.scss']
})
export class ReceiveOrderModalComponent {
  @Input({ required: true }) orderId!: string;
  @Output() orderReceived = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  locationCodeControl = new FormControl('', [Validators.required]);
  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(private orderService: OrderService) {}

  confirm(): void {
    if (this.locationCodeControl.invalid) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const locationCode = this.locationCodeControl.value!;

    this.orderService.receiveOrder(this.orderId, locationCode).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.orderReceived.emit();
      },
      error: (error: HttpErrorResponse) => {
        this.isSubmitting.set(false);
        const msg = error.error?.message || 'Ocurrió un error al intentar recibir la orden.';
        this.errorMessage.set(msg);
      }
    });
  }

  cancel(): void {
    this.cancelled.emit();
  }
}
