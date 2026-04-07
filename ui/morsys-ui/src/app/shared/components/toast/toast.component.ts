import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-6 right-6 z-[9999] flex flex-col gap-4 pointer-events-none">
      <div *ngFor="let toast of notificationService.toasts()" 
           class="pointer-events-auto flex items-start min-w-[320px] max-w-[420px] bg-morsys-surface/90 backdrop-blur-md shadow-2xl rounded-lg border-l-4 p-4 animate-slide-in relative"
           [ngClass]="{
             'border-emerald-500': toast.type === 'success',
             'border-red-500': toast.type === 'error',
             'border-sky-500': toast.type === 'info'
           }">
        <span class="mr-3 mt-0.5 shrink-0">
          <!-- Success Icon -->
          <svg *ngIf="toast.type === 'success'" class="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <!-- Error Icon -->
          <svg *ngIf="toast.type === 'error'" class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <!-- Info Icon -->
          <svg *ngIf="toast.type === 'info'" class="w-6 h-6 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </span>
        <div class="flex-1 pr-6">
          <p class="text-sm font-semibold text-morsys-text leading-snug">{{ toast.message }}</p>
        </div>
        <button class="absolute top-3 right-3 text-morsys-muted hover:text-morsys-text transition-colors p-1" (click)="notificationService.remove(toast.id)">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./toast.component.scss']
})
export class ToastComponent {
  notificationService = inject(NotificationService);
}
