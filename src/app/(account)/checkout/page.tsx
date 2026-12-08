import CheckoutForm from "@/components/orders/CheckoutForm";
import { requireUserPage } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ promo?: string }>;
}) {
  const user = await requireUserPage("/checkout");
  const [cartItems, resolvedParams] = await Promise.all([
    getUserCart(user.id),
    searchParams,
  ]);

  return (
    <CheckoutForm
      initialItems={cartItems}
      defaultName={user.name ?? ""}
      initialPromo={resolvedParams.promo ?? ""}
    />
  );
}
