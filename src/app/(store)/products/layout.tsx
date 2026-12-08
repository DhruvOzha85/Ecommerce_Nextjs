import ProductSidebar from "@/components/products/ProductSidebar";

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <ProductSidebar />
        <section className="min-w-0 flex-1">{children}</section>
      </div>
    </div>
  );
}
