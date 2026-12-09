"use client";

import { useState } from "react";
import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QuickAddButton from "@/components/products/QuickAddButton";
import WishlistToggleButton from "@/components/wishlist/WishlistToggleButton";
import type { Product } from "@/types/product";

interface ProductFiltersProps {
  initialProducts: Product[];
  initialSearch?: string;
  initialSort?: string;
  initialCategory?: string;
  initialSubCategory?: string;
  initialBrand?: string;
  initialMinPrice?: string;
  initialMaxPrice?: string;
}

function formatPrice(price: number | boolean): string {
  if (typeof price === "number") {
    return `$${price.toFixed(2)}`;
  }
  return "Available";
}

export default function ProductFilters({
  initialProducts,
  initialSearch = "",
  initialSort = "newest",
  initialCategory = "",
  initialSubCategory = "",
  initialBrand = "",
  initialMinPrice = "",
  initialMaxPrice = "",
}: ProductFiltersProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedSort, setSelectedSort] = useState(initialSort);
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || "all"
  );
  const [selectedBrand, setSelectedBrand] = useState(initialBrand || "all");
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);

  const categories = Array.from(
    new Set(initialProducts.map((product) => product.category).filter(Boolean))
  );
  const brands = Array.from(
    new Set(initialProducts.map((product) => product.brand).filter(Boolean))
  );

  const applyServerQuery = (e?: React.FormEvent) => {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    if (initialSubCategory) params.set("subCategory", initialSubCategory);
    if (selectedBrand !== "all") params.set("brand", selectedBrand);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (selectedSort && selectedSort !== "newest") {
      params.set("sort", selectedSort);
    }
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedSort("newest");
    setSelectedCategory("all");
    setSelectedBrand("all");
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  };

  return (
    <div className="mt-8 space-y-6">
      {/* Search, Sort & Filter Controls */}
      <form
        onSubmit={applyServerQuery}
        className="rounded-lg border border-stone-200 bg-stone-50 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-700">
            Search &amp; Filters
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-medium text-amber-700 hover:underline"
          >
            Reset Filters
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label
              htmlFor="product-search"
              className="block text-xs font-medium text-stone-600"
            >
              Search
            </label>
            <input
              id="product-search"
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search name, brand, or category..."
              className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="category-filter"
              className="block text-xs font-medium text-stone-600"
            >
              Category
            </label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {initialCategory &&
                !categories.some(
                  (c) => c.toLowerCase() === initialCategory.toLowerCase()
                ) && <option value={initialCategory}>{initialCategory}</option>}
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="brand-filter"
              className="block text-xs font-medium text-stone-600"
            >
              Brand
            </label>
            <select
              id="brand-filter"
              value={selectedBrand}
              onChange={(event) => setSelectedBrand(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
            >
              <option value="all">All Brands</option>
              {initialBrand &&
                !brands.some(
                  (b) => b.toLowerCase() === initialBrand.toLowerCase()
                ) && <option value={initialBrand}>{initialBrand}</option>}
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sort-filter"
              className="block text-xs font-medium text-stone-600"
            >
              Sort By
            </label>
            <select
              id="sort-filter"
              value={selectedSort}
              onChange={(event) => setSelectedSort(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-4">
          <div>
            <label
              htmlFor="min-price"
              className="block text-xs font-medium text-stone-600"
            >
              Min Price ($)
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              step="1"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="mt-1.5 w-28 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label
              htmlFor="max-price"
              className="block text-xs font-medium text-stone-600"
            >
              Max Price ($)
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              step="1"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="500"
              className="mt-1.5 w-28 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-950 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-900"
          >
            Apply Filters
          </button>
        </div>
      </form>

      {/* Product Grid */}
      {initialProducts.length === 0 ? (
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-8 text-center">
          <p className="text-base font-semibold text-stone-900">
            No products match your search or filters
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Try adjusting your search term, category, brand, or price range.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 rounded-lg bg-indigo-950 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {initialProducts.map((product) => {
            const imageSrc =
              product.image || product.images?.[0] || "/images/logo.png";

            return (
              <div
                key={product.id}
                className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
              >
                <Link href={`/products/${product.id}`} className="block">
                  <div className="relative h-48 w-full overflow-hidden rounded-xl bg-stone-100">
                    <ProductImage
                      src={imageSrc}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-amber-700">
                    {product.brand} · {product.category}
                  </p>
                  <h2 className="mt-1 line-clamp-1 text-lg font-bold text-stone-900 transition-colors group-hover:text-indigo-900">
                    {product.name}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
                    {product.description}
                  </p>
                </Link>

                <div className="mt-4 space-y-3 border-t border-stone-100 pt-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-stone-900">
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-xs text-stone-500">
                      ★ {Number(product.rating).toFixed(1)} ·{" "}
                      {product.stock > 0
                        ? `Stock: ${product.stock}`
                        : "Out of stock"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <WishlistToggleButton
                      productId={String(product.id)}
                      name={product.name}
                      price={Number(product.price)}
                      image={imageSrc}
                      brand={product.brand}
                      category={product.category}
                      stock={product.stock}
                      compact
                    />
                    <QuickAddButton
                      productId={String(product.id)}
                      name={product.name}
                      price={Number(product.price)}
                      image={imageSrc}
                      stock={product.stock}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
