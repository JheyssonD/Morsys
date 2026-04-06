export enum OrderStatus {
  Created = 'Created',
  InProgress = 'InProgress',
  Completed = 'Completed'
}

export enum OrderPriority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High'
}

export interface Order {
  id: string;
  orderNumber: string;
  productName: string;
  quantity: number;
  priority: string;
  status: OrderStatus;
  createdAt: string;
  vendor?: string;
  lotNumber?: string;
  weightKg?: number;
  customerName?: string;
  estimatedDeliveryDate?: string;
  locationId?: string;
  receivedAt?: string;
}

export interface ReceiveOrderRequest {
  locationCode: string;
}

export interface OrderHistoryItem {
  eventType: string;
  timestamp: string;
  description: string;
  metadata?: string;
}

export interface OrderHistoryResponse {
  orderId: string;
  events: OrderHistoryItem[];
}

export interface ReceiveOrderResponse {
  // Empty payload response per backend
}

export interface ApiError {
  code: string;
  message: string;
  details?: string[];
}
