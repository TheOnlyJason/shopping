import type { CartItem } from "@/components/cart/CartProvider";

export async function startCheckout(items: CartItem[]): Promise<void> {
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lines: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Unable to start checkout. Please try again.");
  }

  const { url } = await res.json();
  if (!url) throw new Error("No checkout URL returned.");
  window.location.href = url;
}
