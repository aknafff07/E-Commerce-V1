// src/types/category.ts
export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface CategoryResponse {
  data: Category[];
}