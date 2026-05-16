import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CreateOrderRequest, Order } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private base = `${environment.apiUrl}/api/orders`;
  constructor(private http: HttpClient) {}

  createOrder(req: CreateOrderRequest) {
    return this.http.post<Order>(this.base, req);
  }

  getOrders() {
    return this.http.get<Order[]>(this.base);
  }
}
