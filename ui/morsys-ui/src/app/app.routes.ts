import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'orders',
    loadComponent: () => import('./features/orders/order-list/order-list.component')
      .then(m => m.OrderListComponent)
  },
  { path: '', redirectTo: 'orders', pathMatch: 'full' }
];
