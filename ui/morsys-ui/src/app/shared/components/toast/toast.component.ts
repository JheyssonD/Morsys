import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let toast of notificationService.toasts()" 
           class="toast" 
           [ngClass]="'toast--' + toast.type">
        <span class="toast__icon">
           {{ toast.type === 'success' ? '✓' : '✗' }}
        </span>
        <span class="toast__message">{{ toast.message }}</span>
        <button class="toast__close" (click)="notificationService.remove(toast.id)">&times;</button>
      </div>
    </div>
  `,
  styleUrls: ['./toast.component.scss']
})
export class ToastComponent {
  notificationService = inject(NotificationService);
}
