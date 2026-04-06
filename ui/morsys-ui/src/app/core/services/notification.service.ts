import { Injectable, signal } from '@angular/core';

export enum NotificationType {
  Success = 'success',
  Error = 'error',
  Info = 'info'
}

export interface ToastMessage {
  id: number;
  message: string;
  type: NotificationType;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private toastCounter = 0;
  toasts = signal<ToastMessage[]>([]);

  success(message: string): void {
    this.addToast(message, NotificationType.Success);
  }

  error(message: string): void {
    this.addToast(message, NotificationType.Error);
  }

  private addToast(message: string, type: NotificationType): void {
    const id = ++this.toastCounter;
    this.toasts.update(t => [...t, { id, message, type }]);

    setTimeout(() => this.remove(id), 3500);
  }

  remove(id: number): void {
    this.toasts.update(t => t.filter(toast => toast.id !== id));
  }
}
