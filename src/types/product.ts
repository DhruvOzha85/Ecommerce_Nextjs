export interface ProductVariant {
  id: string;
  label: string;
  color?: string;
  size?: string;
  inStock: boolean;
}

export interface Product {
  id: number | string;
  name: string;
  slug?: string;
  description: string;
  price: number | boolean;
  stock: number;
  category: string;
  subcategory?: string;
  brand: string;
  image?: string;
  images?: string[];
  rating: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isActive?: boolean;
  variants?: ProductVariant[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ProductsApiResponse {
  success: boolean;
  data: Product[];
  pagination: PaginationInfo;
}

export interface ProductDetailApiResponse {
  success: boolean;
  data: Product;
}
