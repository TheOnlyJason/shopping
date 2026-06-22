"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/format";
import { startCheckout } from "@/lib/checkout-client";

export function CartDrawer() {
  const { items, isOpen, close, subtotal, updateQty, removeItem, count } =
    useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    if (isOpen) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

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
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 ${isOpen ? "" : "pointer-events-none"}`}
    >
      <div
        onClick={close}
        className={`absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-500 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b px-6 py-5">
          <h2 className="font-display text-2xl">
            Your cart{" "}
            <span className="text-muted text-base">({count})</span>
          </h2>
          <button
            onClick={close}
            aria-label="Close cart"
            className="text-muted hover:text-ink transition-colors"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-muted">Your cart is empty.</p>
            <button onClick={close} className="link-underline text-sm">
              Continue browsing
            </button>
          </div>
        ) : (
          <>
            <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-4">
              <ul className="divide-y">
                {items.map((item) => (
                  <li key={item.variantId} className="flex gap-4 py-5">
                    <Link
                      href={`/shop/${item.slug}`}
                      onClick={close}
                      className="relative h-24 w-20 shrink-0 overflow-hidden bg-canvas"
                    >
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-2">
                        <Link
                          href={`/shop/${item.slug}`}
                          onClick={close}
                          className="font-display text-lg leading-tight hover:text-accent"
                        >
                          {item.title}
                        </Link>
                        <span className="whitespace-nowrap text-sm">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                      <p className="text-muted mt-0.5 text-xs">
                        {item.variantName}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        {item.isOriginal ? (
                          <span className="eyebrow">Original · 1 of 1</span>
                        ) : (
                          <div className="flex items-center border">
                            <button
                              onClick={() =>
                                updateQty(item.variantId, item.quantity - 1)
                              }
                              className="px-2.5 py-1 text-muted hover:text-ink"
                              aria-label="Decrease quantity"
                            >
                              –
                            </button>
                            <span className="w-8 text-center text-sm">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQty(item.variantId, item.quantity + 1)
                              }
                              disabled={item.quantity >= item.maxQty}
                              className="px-2.5 py-1 text-muted hover:text-ink disabled:opacity-30"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        )}
                        <button
                          onClick={() => removeItem(item.variantId)}
                          className="text-muted hover:text-ink text-xs underline underline-offset-2"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <footer className="border-t px-6 py-5">
              <div className="flex items-center justify-between">
                <span className="eyebrow">Subtotal</span>
                <span className="font-display text-2xl">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="text-muted mt-1 text-xs">
                Shipping & taxes calculated at checkout.
              </p>
              {error && (
                <p className="mt-3 text-xs text-red-700">{error}</p>
              )}
              <button
                onClick={onCheckout}
                disabled={loading}
                className="mt-4 w-full bg-ink py-4 text-sm tracking-wide text-paper uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {loading ? "Redirecting…" : "Proceed to checkout"}
              </button>
              <button
                onClick={close}
                className="mt-3 w-full text-center text-xs text-muted hover:text-ink"
              >
                Continue browsing
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
