import { Component, EventEmitter, inject, Input, OnInit, Output, signal, computed } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { OrderService } from '../../../core/services/order.service';
import { LocationService, Location } from '../../../core/services/location.service';
import { MESSAGES } from '../../../core/constants/messages';

@Component({
  selector: 'app-receive-order-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './receive-order-modal.component.html',
  styleUrls: ['./receive-order-modal.component.scss']
})
export class ReceiveOrderModalComponent implements OnInit {
  @Input() orderId!: string;
  @Output() cancelled = new EventEmitter<void>();
  @Output() orderReceived = new EventEmitter<string>(); // Emits the location code used

  receiveForm: FormGroup;
  isSubmitting = signal(false);
  errorMessage = signal('');
  
  knownLocations = signal<Location[]>([]);

  typedLocation = signal<string>('');
  isNewLocation = computed(() => {
    const code = this.typedLocation()?.trim()?.toUpperCase();
    if (!code) return false;
    return !this.knownLocations().some(l => l.code.toUpperCase() === code);
  });

  private orderService = inject(OrderService);
  private locationService = inject(LocationService);

  constructor(private fb: FormBuilder) {
    this.receiveForm = this.fb.group({
      locationCode: ['', Validators.required]
    });
    
    this.receiveForm.get('locationCode')?.valueChanges.subscribe(val => {
      this.typedLocation.set(val);
    });
  }

  ngOnInit(): void {
    this.locationService.getLocations().subscribe({
      next: (locs) => this.knownLocations.set(locs),
      error: () => console.warn(MESSAGES.LOCATIONS.LOAD_ERROR)
    });
  }

  onSubmit(): void {
    if (this.receiveForm.invalid) return;

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    
    const locationCode = this.receiveForm.value.locationCode;

    this.orderService.receiveOrder(this.orderId, locationCode).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.orderReceived.emit(locationCode.toUpperCase()); // Return the parsed string
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.message || MESSAGES.ORDERS.RECEIVE_ERROR);
      }
    });
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
