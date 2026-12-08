import WishlistPageClient from "@/components/wishlist/WishlistPageClient";
import { requireUserPage } from "@/lib/auth-helpers";

export default async function WishlistPage() {
  await requireUserPage("/wishlist");
  return <WishlistPageClient />;
}
