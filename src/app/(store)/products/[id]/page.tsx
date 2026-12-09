import { Suspense } from "react";
import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import InteractiveWrapper from "@/components/products/InteractiveWrapper";
import ProductExtraInfo from "@/components/products/ProductExtraInfo";
import ProductPurchaseControls from "@/components/products/ProductPurchaseControls";
import ProductReviewsSection from "@/components/products/ProductReviewsSection";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  getProductById,
  getProducts,
  getRelatedProducts,
} from "@/lib/services/product.service";
import {
  canUserReviewProduct,
  getProductReviews,
} from "@/lib/services/review.service";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const result = await getProducts({ limit: 5 });

  return result.data.map((product) => ({
    id: String(product.id),
  }));
}

interface ProductDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

function formatPrice(price: number | boolean): string {
  if (typeof price === "number") {
    return `$${price.toFixed(2)}`;
  }
  return "Available";
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const [sessionUser, reviewData, relatedProducts] = await Promise.all([
    getSessionUser(),
    getProductReviews(String(product.id)),
    getRelatedProducts(String(product.id), product.category, 3),
  ]);

  const canReview = sessionUser
    ? await canUserReviewProduct(sessionUser.id, String(product.id))
    : false;

  const imageSrc = product.image || product.images?.[0] || "/images/logo.png";

  return (
    <div className="space-y-8 rounded-xl border border-stone-200 bg-white p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
        Dynamic Product Route · Server Component
      </p>

      {/* Server-rendered product details composed inside a Client Component via children */}
      <InteractiveWrapper>
        <div className="grid gap-8 md:grid-cols-[260px_1fr]">
          <div className="space-y-3">
            <div className="relative h-64 w-full overflow-hidden rounded-lg border border-stone-200 bg-white">
              <ProductImage
                src={imageSrc}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 260px"
                className="object-cover"
              />
            </div>
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.slice(0, 4).map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="relative h-14 overflow-hidden rounded border border-stone-200 bg-white"
                  >
                    <ProductImage
                      src={imgUrl}
                      alt={`${product.name} ${idx + 1}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-amber-700">
              <span>{product.brand}</span>
              <span>·</span>
              <span>{product.category}</span>
              {product.subcategory && (
                <>
                  <span>·</span>
                  <span>{product.subcategory}</span>
                </>
              )}
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              {product.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <p className="text-2xl font-bold text-stone-900">
                {formatPrice(product.price)}
              </p>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-stone-700 ring-1 ring-stone-200">
                ★ {Number(product.rating).toFixed(1)} ({product.reviewCount ?? 0}{" "}
                reviews)
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${
                  product.stock > 0
                    ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                    : "bg-rose-50 text-rose-800 ring-rose-200"
                }`}
              >
                {product.stock > 0
                  ? `In Stock: ${product.stock}`
                  : "Out of Stock"}
              </span>
            </div>
          </div>
        </div>
      </InteractiveWrapper>

      {/* Interactive Client Components: Variant, Quantity, Add to Cart, Wishlist */}
      <ProductPurchaseControls
        productId={String(product.id)}
        productName={product.name}
        price={Number(product.price)}
        image={imageSrc}
        brand={product.brand}
        category={product.category}
        stock={product.stock}
        variants={product.variants}
      />

      {/* Suspense-based asynchronous section */}
      <Suspense
        fallback={
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-6 text-sm text-stone-500">
            Loading additional product information...
          </div>
        }
      >
        <ProductExtraInfo product={product} />
      </Suspense>

      {/* Verified Customer Reviews */}
      <ProductReviewsSection
        productId={String(product.id)}
        reviews={reviewData.reviews}
        averageRating={reviewData.averageRating}
        totalReviews={reviewData.totalReviews}
        currentUserId={sessionUser?.id ?? null}
        canReview={canReview}
      />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4 border-t border-stone-200 pt-8">
          <h2 className="text-xl font-bold text-stone-900">Related Products</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/products/${rel.id}`}
                className="rounded-lg border border-stone-200 p-4 transition-colors hover:bg-stone-50"
              >
                <div className="relative h-32 w-full overflow-hidden rounded bg-stone-100">
                  <ProductImage
                    src={rel.image || rel.images?.[0] || "/images/logo.png"}
                    alt={rel.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <p className="mt-3 line-clamp-1 text-sm font-semibold text-stone-900">
                  {rel.name}
                </p>
                <p className="mt-1 text-xs font-medium text-stone-600">
                  ${Number(rel.price).toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
