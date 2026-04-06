export enum OrderStatus {
  Created = 'Created',
  InProgress = 'InProgress',
  Completed = 'Completed'
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  productName: string;
  quantity: number;
  locationId?: string;
  createdAt: Date;
  receivedAt?: Date;
}

export interface ReceiveOrderRequest {
  locationCode: string;
}

export interface ReceiveOrderResponse {
  // Empty payload response per backend
}

export interface ApiError {
  code: string;
  message: string;
  details?: string[];
}
