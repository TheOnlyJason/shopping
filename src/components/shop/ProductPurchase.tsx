"use client";

import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { startCheckout } from "@/lib/checkout-client";
import { formatPrice } from "@/lib/format";
import type { ProductWithVariants, Variant } from "@/lib/types";

export function ProductPurchase({ product }: { product: ProductWithVariants }) {
  const { addItem } = useCart();
  const inStock = product.variants.filter((v) => v.inventory > 0);
  const [variantId, setVariantId] = useState<string>(
    inStock[0]?.id ?? product.variants[0]?.id ?? "",
  );
  const [qty, setQty] = useState(1);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const variant: Variant | undefined = product.variants.find(
    (v) => v.id === variantId,
  );
  const soldOut =
    product.status === "sold" || !variant || variant.inventory <= 0;
  const isPrint = product.category === "print";

  function buildCartItem(v: Variant) {
    return {
      variantId: v.id,
      productId: product.id,
      slug: product.slug,
      title: product.title,
      variantName: v.name,
      price: v.price,
      image: product.hero_image,
      maxQty: v.inventory,
      isOriginal: v.is_original,
    };
  }

  function onAdd() {
    if (!variant || soldOut) return;
    addItem(buildCartItem(variant), variant.is_original ? 1 : qty);
  }

  async function onBuyNow() {
    if (!variant || soldOut) return;
    setError(null);
    setBuying(true);
    try {
      await startCheckout([
        { ...buildCartItem(variant), quantity: variant.is_original ? 1 : qty },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBuying(false);
    }
  }

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className="font-display text-3xl">
          {variant ? formatPrice(variant.price) : "—"}
        </span>
        {variant?.compare_at_price && (
          <span className="text-muted text-lg line-through">
            {formatPrice(variant.compare_at_price)}
          </span>
        )}
      </div>

      {/* Variant selector */}
      {product.variants.length > 1 && (
        <div className="mt-6">
          <p className="eyebrow mb-3">
            {isPrint ? "Size" : "Edition"}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const disabled = v.inventory <= 0;
              return (
                <button
                  key={v.id}
                  disabled={disabled}
                  onClick={() => setVariantId(v.id)}
                  className={`border px-4 py-2.5 text-left text-sm transition-colors ${
                    v.id === variantId
                      ? "border-ink bg-ink text-paper"
                      : "border-line hover:border-ink"
                  } ${disabled ? "cursor-not-allowed opacity-40 line-through" : ""}`}
                >
                  <span className="block">{v.name}</span>
                  <span
                    className={`text-xs ${
                      v.id === variantId ? "text-paper/70" : "text-muted"
                    }`}
                  >
                    {formatPrice(v.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity for prints */}
      {isPrint && variant && !soldOut && (
        <div className="mt-6">
          <p className="eyebrow mb-3">Quantity</p>
          <div className="inline-flex items-center border border-line">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="px-4 py-2.5 text-muted hover:text-ink"
              aria-label="Decrease"
            >
              –
            </button>
            <span className="w-10 text-center text-sm">{qty}</span>
            <button
              onClick={() =>
                setQty((q) => Math.min(variant.inventory, q + 1))
              }
              className="px-4 py-2.5 text-muted hover:text-ink disabled:opacity-30"
              disabled={qty >= variant.inventory}
              aria-label="Increase"
            >
              +
            </button>
          </div>
          {variant.inventory <= 10 && (
            <p className="text-muted mt-2 text-xs">
              Only {variant.inventory} left in this edition.
            </p>
          )}
        </div>
      )}

      {error && <p className="mt-5 text-sm text-red-700">{error}</p>}

      {/* Actions */}
      <div className="mt-8 flex flex-col gap-3">
        {soldOut ? (
          <button
            disabled
            className="w-full border border-line py-4 text-xs uppercase tracking-[0.18em] text-muted"
          >
            Sold — inquire about a commission
          </button>
        ) : (
          <>
            <button
              onClick={onBuyNow}
              disabled={buying}
              className="w-full bg-ink py-4 text-xs uppercase tracking-[0.18em] text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {buying ? "Redirecting…" : "Buy now"}
            </button>
            <button
              onClick={onAdd}
              className="w-full border border-ink py-4 text-xs uppercase tracking-[0.18em] transition-colors hover:bg-ink hover:text-paper"
            >
              Add to cart
            </button>
          </>
        )}
      </div>

      <ul className="text-muted mt-8 space-y-2 border-t border-line pt-6 text-xs">
        <li>· Signed by the artist with certificate of authenticity</li>
        <li>· Insured, tracked shipping worldwide</li>
        <li>· 14-day returns on prints</li>
      </ul>
    </div>
  );
}
