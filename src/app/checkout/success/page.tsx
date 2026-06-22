import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import { ClearCartOnMount } from "@/components/cart/ClearCartOnMount";
import type { OrderItem } from "@/lib/types";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false },
};

type SearchParams = Promise<{ session_id?: string }>;

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { session_id } = await searchParams;

  let order: {
    order_number: string | null;
    email: string | null;
    total: number | null;
    currency: string;
  } | null = null;
  let items: OrderItem[] = [];

  if (session_id) {
    try {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("orders")
        .select("id, order_number, email, total, currency")
        .eq("stripe_session_id", session_id)
        .maybeSingle();
      if (data) {
        order = data;
        const { data: oi } = await supabase
          .from("order_items")
          .select("*")
          .eq("order_id", data.id);
        items = (oi ?? []) as OrderItem[];
      }
    } catch {
      /* keys not set in dev — show generic confirmation */
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 pb-24 pt-36 text-center lg:px-10">
      <ClearCartOnMount />
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-ink">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 12.5l4.5 4.5L19 7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <p className="eyebrow mt-8">Thank you</p>
      <h1 className="font-display mt-3 text-5xl">Your order is confirmed</h1>
      <p className="text-muted mt-4 leading-relaxed">
        {order?.email
          ? `A receipt is on its way to ${order.email}. `
          : "A receipt is on its way to your inbox. "}
        We&apos;ll be in touch as your work is prepared for shipping.
      </p>

      {order?.order_number && (
        <p className="mt-6 text-sm">
          Order <span className="font-medium">{order.order_number}</span>
        </p>
      )}

      {items.length > 0 && (
        <div className="mx-auto mt-10 max-w-md border border-line p-6 text-left">
          <ul className="divide-y">
            {items.map((it) => (
              <li key={it.id} className="flex items-center gap-4 py-4">
                {it.image && (
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-canvas">
                    <Image
                      src={it.image}
                      alt={it.title ?? ""}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-display text-lg">{it.title}</p>
                  <p className="text-muted text-xs">
                    {it.variant_name} · Qty {it.quantity}
                  </p>
                </div>
                <span className="text-sm">
                  {formatPrice((it.unit_price ?? 0) * it.quantity)}
                </span>
              </li>
            ))}
          </ul>
          {order?.total != null && (
            <div className="mt-2 flex justify-between border-t border-line pt-4 text-sm">
              <span className="text-muted">Total paid</span>
              <span>{formatPrice(order.total, order.currency)}</span>
            </div>
          )}
        </div>
      )}

      <div className="mt-12">
        <Link
          href="/shop"
          className="bg-ink px-8 py-4 text-xs uppercase tracking-[0.18em] text-paper"
        >
          Continue browsing
        </Link>
      </div>
    </div>
  );
}
