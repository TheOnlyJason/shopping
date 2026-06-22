"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { startCheckout } from "@/lib/checkout-client";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, subtotal, updateQty, removeItem } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onCheckout() {
    setError(null);
    setLoading(true);
    try {
      await startCheckout(items);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24 pt-32 lg:px-10">
      <h1 className="font-display text-5xl">Cart</h1>

      {items.length === 0 ? (
        <div className="mt-12 border-t border-line pt-12 text-center">
          <p className="text-muted">Your cart is empty.</p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-ink px-8 py-4 text-xs uppercase tracking-[0.18em] text-paper"
          >
            Browse the collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <ul className="divide-y border-t border-line">
            {items.map((item) => (
              <li key={item.variantId} className="flex gap-5 py-6">
                <Link
                  href={`/shop/${item.slug}`}
                  className="relative h-32 w-28 shrink-0 overflow-hidden bg-canvas"
                >
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  )}
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between gap-4">
                    <Link
                      href={`/shop/${item.slug}`}
                      className="font-display text-2xl hover:text-accent"
                    >
                      {item.title}
                    </Link>
                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </div>
                  <p className="text-muted mt-1 text-sm">{item.variantName}</p>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    {item.isOriginal ? (
                      <span className="eyebrow">Original · 1 of 1</span>
                    ) : (
                      <div className="inline-flex items-center border border-line">
                        <button
                          onClick={() =>
                            updateQty(item.variantId, item.quantity - 1)
                          }
                          className="px-3 py-1.5 text-muted hover:text-ink"
                        >
                          –
                        </button>
                        <span className="w-10 text-center text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQty(item.variantId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.maxQty}
                          className="px-3 py-1.5 text-muted hover:text-ink disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => removeItem(item.variantId)}
                      className="text-muted text-sm underline underline-offset-2 hover:text-ink"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit border border-line p-8">
            <h2 className="font-display text-2xl">Summary</h2>
            <div className="mt-6 flex justify-between border-b border-line pb-4 text-sm">
              <span className="text-muted">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <p className="text-muted mt-4 text-xs">
              Shipping and any applicable taxes are calculated at checkout.
            </p>
            {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
            <button
              onClick={onCheckout}
              disabled={loading}
              className="mt-6 w-full bg-ink py-4 text-xs uppercase tracking-[0.18em] text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Redirecting…" : "Checkout"}
            </button>
            <Link
              href="/shop"
              className="mt-3 block text-center text-xs text-muted hover:text-ink"
            >
              Continue browsing
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
