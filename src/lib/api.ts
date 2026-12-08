import type {
  Product,
  ProductDetailApiResponse,
  ProductsApiResponse,
} from "@/types/product";

function getApiBaseUrl(): string {
  return process.env.API_BASE_URL || "http://localhost:4000";
}

export interface FetchProductsParams {
  category?: string;
  subCategory?: string;
  page?: number;
  limit?: number;
}

export async function fetchProducts({
  category,
  subCategory,
  page = 1,
  limit = 12,
}: FetchProductsParams = {}): Promise<ProductsApiResponse> {
  const params = new URLSearchParams();

  if (category) {
    params.set("category", category);
  }
  if (subCategory) {
    params.set("subCategory", subCategory);
  }
  params.set("page", String(page));
  params.set("limit", String(limit));

  const response = await fetch(
    `${getApiBaseUrl()}/products?${params.toString()}`,
    { next: { revalidate: 60 } }
  );

  if (!response.ok) {
    throw new Error(`Failed to load products (status ${response.status})`);
  }

  return response.json();
}

export async function fetchProductById(
  id: string,
  options?: { noStore?: boolean }
): Promise<Product | null> {
  const response = await fetch(
    `${getApiBaseUrl()}/products/${encodeURIComponent(id)}`,
    options?.noStore ? { cache: "no-store" } : { next: { revalidate: 60 } }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to load product details (status ${response.status})`);
  }

  const payload: ProductDetailApiResponse = await response.json();
  return payload.data;
}

export interface ProductMutationInput {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image: string;
}

export async function createProductOnApi(
  input: ProductMutationInput
): Promise<Product> {
  const response = await fetch(`${getApiBaseUrl()}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to create product (status ${response.status})`);
  }

  const payload: ProductDetailApiResponse = await response.json();
  return payload.data;
}

export async function updateProductOnApi(
  id: string,
  input: ProductMutationInput
): Promise<Product | null> {
  const response = await fetch(
    `${getApiBaseUrl()}/products/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      cache: "no-store",
    }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to update product (status ${response.status})`);
  }

  const payload: ProductDetailApiResponse = await response.json();
  return payload.data;
}

export async function deleteProductOnApi(id: string): Promise<boolean> {
  const response = await fetch(
    `${getApiBaseUrl()}/products/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      cache: "no-store",
    }
  );

  if (response.status === 404) {
    return false;
  }

  if (!response.ok) {
    throw new Error(`Failed to delete product (status ${response.status})`);
  }

  return true;
}
