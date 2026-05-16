export type OrderStatus = 'Pending' | 'Confirmed';

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: string;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
}
