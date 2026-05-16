import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { PagedResult, Product, ProductListQuery } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private base = `${environment.apiUrl}/api/products`;

  constructor(private http: HttpClient) {}

  getProducts(query: ProductListQuery = {}) {
    let params = new HttpParams();
    if (query.category)  params = params.set('category', query.category);
    if (query.colorTone) params = params.set('colorTone', query.colorTone);
    if (query.minPrice)  params = params.set('minPrice', query.minPrice.toString());
    if (query.maxPrice)  params = params.set('maxPrice', query.maxPrice.toString());
    if (query.size)      params = params.set('size', query.size);
    if (query.ids)       params = params.set('ids', query.ids);
    if (query.page)      params = params.set('page', query.page.toString());
    if (query.pageSize)  params = params.set('pageSize', query.pageSize.toString());

    return this.http.get<PagedResult<Product>>(this.base, { params });
  }

  getById(id: number) {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  getByIds(ids: number[]) {
    return this.http.get<PagedResult<Product>>(this.base, {
      params: new HttpParams().set('ids', ids.join(',')).set('pageSize', '50')
    });
  }
}
