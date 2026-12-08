import type { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: "101",
    name: "Wireless Noise-Canceling Headphones",
    description:
      "Over-ear studio-grade wireless headphones featuring active noise cancellation, 30-hour battery life, and memory-foam ear cushions for all-day comfort.",
    price: 249.99,
    brand: "Sony",
    category: "Electronics",
    rating: 4.8,
    stock: 18,
    images: ["/images/logo.png"],
    variants: [
      { id: "101-black", label: "Matte Black", color: "Black", inStock: true },
      { id: "101-silver", label: "Warm Silver", color: "Silver", inStock: true },
      { id: "101-navy", label: "Midnight Blue", color: "Navy", inStock: false },
    ],
  },
  {
    id: "123",
    name: "Minimalist Leather Tote",
    description:
      "Structured everyday tote crafted from full-grain vegetable-tanned leather with a padded laptop sleeve and reinforced shoulder straps.",
    price: 128.0,
    brand: "Atelier Nord",
    category: "Accessories",
    rating: 4.7,
    stock: 12,
    images: ["/images/logo.png"],
    variants: [
      { id: "123-tan", label: "Saddle Tan", color: "Tan", size: "Standard", inStock: true },
      { id: "123-espresso", label: "Espresso", color: "Brown", size: "Standard", inStock: true },
      { id: "123-charcoal", label: "Charcoal", color: "Black", size: "Large", inStock: true },
    ],
  },
  {
    id: "205",
    name: "Matte Ceramic Pour-Over Set",
    description:
      "Hand-finished stoneware coffee dripper and matching carafe engineered for even extraction and clean thermal retention.",
    price: 64.0,
    brand: "Kinto Studio",
    category: "Home & Living",
    rating: 4.9,
    stock: 25,
    images: ["/images/logo.png"],
    variants: [
      { id: "205-stone", label: "Sandstone (500ml)", size: "500ml", inStock: true },
      { id: "205-slate", label: "Matte Slate (750ml)", size: "750ml", inStock: true },
    ],
  },
];

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}
