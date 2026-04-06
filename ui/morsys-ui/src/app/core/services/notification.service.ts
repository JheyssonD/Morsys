import { Injectable, signal, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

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
  private translate = inject(TranslateService);
  private toastCounter = 0;
  toasts = signal<ToastMessage[]>([]);

  success(message: string): void {
    const translation = this.translate.instant(message);
    this.addToast(translation !== message ? translation : message, NotificationType.Success);
  }

  error(messageOrKey: string): void {
    const translation = this.translate.instant(messageOrKey);
    this.addToast(translation !== messageOrKey ? translation : messageOrKey, NotificationType.Error);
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
