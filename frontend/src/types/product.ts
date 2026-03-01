// src/types/product.ts

export interface ProductImage {
  id: number;
  product_id: string;
  image_url: string;
  is_primary: boolean;
}

export interface Product {
  id: string;
  category_id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  images: ProductImage[];
}

export interface ProductResponse {
  data: Product[];
}