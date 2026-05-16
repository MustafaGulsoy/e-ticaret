export type ProductCategory = 'Tshirt' | 'Shirt' | 'Pants' | 'Jeans' | 'Jacket' | 'Coat' | 'Sweater' | 'Shorts' | 'Suit' | 'Shoes';
export type ColorTone = 'Light' | 'Dark' | 'Neutral' | 'Warm' | 'Cool';
export type ProductSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'AllSeason';

export interface Product {
  id: number;
  name: string;
  brand: string;
  category: ProductCategory;
  color: string;
  colorTone: ColorTone;
  price: number;
  originalPrice: number;
  stockQuantity: number;
  size: ProductSize;
  description: string;
  imageUrl: string;
  material: string;
  season: Season;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProductListQuery {
  category?: ProductCategory;
  colorTone?: ColorTone;
  minPrice?: number;
  maxPrice?: number;
  size?: ProductSize;
  ids?: string;
  page?: number;
  pageSize?: number;
}
