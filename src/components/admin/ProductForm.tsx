"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  type ProductActionState,
  type ProductFieldName,
  type ProductFormValues,
  productSchema,
} from "@/lib/validations/product";

interface ProductFormProps {
  mode: "create" | "edit";
  action: (formData: FormData) => Promise<ProductActionState>;
  defaultValues?: Partial<ProductFormValues>;
}

export default function ProductForm({
  mode,
  action,
  defaultValues,
}: ProductFormProps) {
  const [isPending, startTransition] = useTransition();
  const [serverState, setServerState] = useState<ProductActionState | null>(
    null
  );

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      description: defaultValues?.description ?? "",
      price: defaultValues?.price ?? 0,
      category: defaultValues?.category ?? "",
      subCategory: defaultValues?.subCategory ?? "general",
      brand: defaultValues?.brand ?? "Store Brand",
      stock: defaultValues?.stock ?? 0,
      image: defaultValues?.image ?? "",
      isActive: defaultValues?.isActive ?? true,
      isFeatured: defaultValues?.isFeatured ?? false,
    },
  });

  const onSubmit = (data: ProductFormValues) => {
    setServerState(null);

    const formData = new FormData();
    formData.set("name", data.name);
    formData.set("description", data.description);
    formData.set("price", String(data.price));
    formData.set("category", data.category);
    formData.set("subCategory", data.subCategory || "general");
    formData.set("brand", data.brand || "Store Brand");
    formData.set("stock", String(data.stock));
    formData.set("image", data.image);
    formData.set("isActive", String(data.isActive ?? true));
    formData.set("isFeatured", String(data.isFeatured ?? false));

    startTransition(async () => {
      const result = await action(formData);
      if (result && !result.success) {
        setServerState(result);

        if (result.fieldErrors) {
          for (const [field, message] of Object.entries(result.fieldErrors)) {
            if (message) {
              setError(field as ProductFieldName, {
                type: "server",
                message,
              });
            }
          }
        }
      }
    });
  };

  const getFieldError = (field: ProductFieldName) =>
    errors[field]?.message || serverState?.fieldErrors?.[field];

  const submitLabel =
    mode === "create"
      ? isPending
        ? "Creating..."
        : "Create Product"
      : isPending
        ? "Saving..."
        : "Save Changes";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-8 space-y-6"
    >
      {serverState && !serverState.success && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {serverState.message}
        </div>
      )}

      {serverState && serverState.success && (
        <div
          role="status"
          className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-900"
        >
          {serverState.message}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-stone-700"
          >
            Product Name
          </label>
          <input
            id="name"
            type="text"
            {...register("name")}
            aria-invalid={Boolean(getFieldError("name"))}
            aria-describedby={getFieldError("name") ? "name-error" : undefined}
            className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
            placeholder="e.g. Wireless Studio Headphones"
          />
          {getFieldError("name") && (
            <p
              id="name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {getFieldError("name")}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="brand"
            className="block text-sm font-medium text-stone-700"
          >
            Brand
          </label>
          <input
            id="brand"
            type="text"
            {...register("brand")}
            className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
            placeholder="e.g. Sony"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-stone-700"
          >
            Category
          </label>
          <input
            id="category"
            type="text"
            {...register("category")}
            aria-invalid={Boolean(getFieldError("category"))}
            aria-describedby={
              getFieldError("category") ? "category-error" : undefined
            }
            className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
            placeholder="e.g. Electronics"
          />
          {getFieldError("category") && (
            <p
              id="category-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {getFieldError("category")}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="subCategory"
            className="block text-sm font-medium text-stone-700"
          >
            Subcategory
          </label>
          <input
            id="subCategory"
            type="text"
            {...register("subCategory")}
            className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
            placeholder="e.g. headphones"
          />
        </div>

        <div>
          <label
            htmlFor="price"
            className="block text-sm font-medium text-stone-700"
          >
            Price ($)
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0.01"
            {...register("price", { valueAsNumber: true })}
            aria-invalid={Boolean(getFieldError("price"))}
            aria-describedby={
              getFieldError("price") ? "price-error" : undefined
            }
            className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
          />
          {getFieldError("price") && (
            <p
              id="price-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {getFieldError("price")}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="stock"
            className="block text-sm font-medium text-stone-700"
          >
            Stock Quantity
          </label>
          <input
            id="stock"
            type="number"
            step="1"
            min="0"
            {...register("stock", { valueAsNumber: true })}
            aria-invalid={Boolean(getFieldError("stock"))}
            aria-describedby={
              getFieldError("stock") ? "stock-error" : undefined
            }
            className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
          />
          {getFieldError("stock") && (
            <p
              id="stock-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {getFieldError("stock")}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="image"
          className="block text-sm font-medium text-stone-700"
        >
          Image URL
        </label>
        <input
          id="image"
          type="url"
          {...register("image")}
          aria-invalid={Boolean(getFieldError("image"))}
          aria-describedby={getFieldError("image") ? "image-error" : undefined}
          className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
          placeholder="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop&auto=format&q=80"
        />
        {getFieldError("image") && (
          <p
            id="image-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600"
          >
            {getFieldError("image")}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-stone-700"
        >
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          {...register("description")}
          aria-invalid={Boolean(getFieldError("description"))}
          aria-describedby={
            getFieldError("description") ? "description-error" : undefined
          }
          className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
          placeholder="Describe the product features, materials, and sizing..."
        />
        {getFieldError("description") && (
          <p
            id="description-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600"
          >
            {getFieldError("description")}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-700">
          <input
            type="checkbox"
            {...register("isActive")}
            className="h-4 w-4 rounded border-stone-300"
          />
          Active (visible on storefront)
        </label>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-700">
          <input
            type="checkbox"
            {...register("isFeatured")}
            className="h-4 w-4 rounded border-stone-300"
          />
          Featured product
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-indigo-950 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitLabel}
        </button>

        <Link
          href="/admin/products"
          className="rounded-lg border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
