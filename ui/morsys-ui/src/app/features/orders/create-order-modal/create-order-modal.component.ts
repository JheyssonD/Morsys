import { Component, EventEmitter, inject, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { OrderService } from '../../../core/services/order.service';
import { OrderPriority } from '../../../core/models/order.model';

@Component({
  selector: 'app-create-order-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './create-order-modal.component.html'
})
export class CreateOrderModalComponent {
  private fb = inject(FormBuilder);
  private orderService = inject(OrderService);

  @Output() orderCreated = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);
  priorities = Object.values(OrderPriority);

  createForm: FormGroup = this.fb.group({
    productName: ['', [Validators.required, Validators.maxLength(200)]],
    quantity: [1, [Validators.required, Validators.min(1)]],
    priority: [OrderPriority.Medium, Validators.required],
    vendor: ['', Validators.maxLength(100)],
    lotNumber: ['', Validators.maxLength(50)],
    weightKg: [null, [Validators.min(0.01)]],
    customerName: ['', Validators.maxLength(100)],
    estimatedDeliveryDate: [null]
  });

  onSubmit() {
    if (this.createForm.invalid) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.orderService.createOrder(this.createForm.value).subscribe({
      next: () => {
        this.orderCreated.emit();
        this.isSubmitting.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Error creating order');
        this.isSubmitting.set(false);
      }
    });
  }

  onCancel() {
    this.closed.emit();
  }
}
