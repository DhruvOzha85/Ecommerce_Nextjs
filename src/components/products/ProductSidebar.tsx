import Link from "next/link";

const sidebarSections = [
  {
    title: "Categories",
    items: [
      { label: "All Products", href: "/products" },
      { label: "Electronics", href: "/categories/electronics" },
      { label: "Food", href: "/categories/food" },
      { label: "Health", href: "/categories/health" },
      { label: "Home", href: "/categories/home" },
      { label: "Fitness", href: "/categories/fitness" },
    ],
  },
  {
    title: "Subcategories",
    items: [
      { label: "Mobile", href: "/categories/electronics/mobile" },
      { label: "Bedding", href: "/categories/home/bedding" },
      { label: "Board Games", href: "/categories/toys/board-games" },
      { label: "Water Bottles", href: "/categories/fitness/water-bottles" },
    ],
  },
  {
    title: "Brands",
    items: [
      { label: "Sony", href: "/products?brand=sony" },
      { label: "Apple", href: "/products?brand=apple" },
      { label: "Samsung", href: "/products?brand=samsung" },
      { label: "Parachute", href: "/products?brand=parachute" },
    ],
  },
  {
    title: "Price Ranges",
    items: [
      { label: "Under $50", href: "/products?maxPrice=50" },
      { label: "$50 – $150", href: "/products?minPrice=50&maxPrice=150" },
      { label: "$150+", href: "/products?minPrice=150" },
    ],
  },
];

export default function ProductSidebar() {
  return (
    <aside
      aria-label="Product navigation"
      className="w-full shrink-0 rounded-xl border border-stone-200 bg-white p-6 lg:w-64"
    >
      <div className="space-y-6">
        {sidebarSections.map((section) => (
          <div key={section.title}>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-amber-700">
              {section.title}
            </h2>
            <ul className="mt-3 space-y-1.5">
              {section.items.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="block rounded-md px-2.5 py-1.5 text-sm text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
