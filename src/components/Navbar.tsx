"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const cartItems = useCartStore((s) => s.items);
  const cartHydrated = useCartStore((s) => s.hasHydrated);
  const clearCart = useCartStore((s) => s.clearCart);
  const wishlistItems = useWishlistStore((s) => s.items);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const [mobileOpen, setMobileOpen] = useState(false);

  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "Kanso Market";

  const cartCount = cartHydrated
    ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const wishlistCount = wishlistHydrated ? wishlistItems.length : 0;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSignOut = async () => {
    if (session?.user?.id && typeof window !== "undefined") {
      window.sessionStorage.removeItem(`cart_synced_${session.user.id}`);
    }
    clearCart();
    await signOut({ callbackUrl: "/" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/images/logo.png"
            alt={`${storeName} logo`}
            width={38}
            height={38}
            priority
            className="h-9 w-9 rounded-xl border border-stone-200 object-contain p-0.5"
          />
          <span className="text-lg font-bold tracking-tight text-indigo-950">
            {storeName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-950 text-white"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {session?.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                isActive("/admin")
                  ? "bg-amber-600 text-white"
                  : "text-amber-700 hover:bg-amber-50"
              }`}
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2 md:flex">
          {status === "authenticated" && (
            <Link
              href="/wishlist"
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive("/wishlist")
                  ? "bg-indigo-950 text-white"
                  : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ""}
            </Link>
          )}

          <Link
            href="/cart"
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              isActive("/cart")
                ? "bg-indigo-950 text-white"
                : "border border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100"
            }`}
          >
            <span>Cart</span>
            <span className="rounded-full bg-amber-600 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
              {cartCount}
            </span>
          </Link>

          {status === "authenticated" ? (
            <>
              <Link
                href="/orders"
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive("/orders")
                    ? "bg-indigo-950 text-white"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                Orders
              </Link>
              <Link
                href="/account"
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive("/account")
                    ? "bg-indigo-950 text-white"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {session.user.name?.split(" ")[0] || "Account"}
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-full border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-indigo-950 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-900"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm font-medium text-stone-800"
          >
            <span>Cart</span>
            <span className="rounded-full bg-amber-600 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
              {cartCount}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="rounded-full border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-700"
          >
            {mobileOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-6 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium ${
                  isActive(item.href)
                    ? "bg-indigo-950 text-white"
                    : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                {item.label}
              </Link>
            ))}

            {session?.user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50"
              >
                Admin Console
              </Link>
            )}

            {status === "authenticated" ? (
              <>
                <Link
                  href="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  Wishlist ({wishlistCount})
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  My Orders
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  Account
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-1 rounded-xl border border-stone-200 px-3.5 py-2 text-left text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-1 rounded-xl bg-indigo-950 px-3.5 py-2 text-center text-sm font-medium text-white"
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
