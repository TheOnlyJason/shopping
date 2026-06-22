import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) {
    return NextResponse.json(
      { error: "Webhook not configured." },
      { status: 400 },
    );
  }

  const stripe = getStripe();
  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, sig, secret);
  } catch (err) {
    return NextResponse.json(
      { error: `Signature verification failed: ${(err as Error).message}` },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    try {
      await fulfillOrder(session);
    } catch (e) {
      console.error("Fulfillment error:", e);
      return NextResponse.json({ error: "Fulfillment failed." }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}

async function fulfillOrder(session: Stripe.Checkout.Session) {
  const supabase = createAdminClient();
  const orderId =
    session.metadata?.order_id ?? (session.client_reference_id || undefined);

  // Locate the pending order.
  const { data: order } = orderId
    ? await supabase.from("orders").select("*").eq("id", orderId).maybeSingle()
    : await supabase
        .from("orders")
        .select("*")
        .eq("stripe_session_id", session.id)
        .maybeSingle();

  if (!order) {
    console.error("No matching order for session", session.id);
    return;
  }
  if (order.status === "paid" || order.status === "fulfilled") {
    return; // idempotent — already processed
  }

  // Shipping address (location varies by API version).
  type LooseSession = Stripe.Checkout.Session & {
    shipping_details?: { name?: string; address?: Stripe.Address } | null;
    collected_information?: {
      shipping_details?: { name?: string; address?: Stripe.Address } | null;
    } | null;
  };
  const loose = session as LooseSession;
  const shipping =
    loose.shipping_details ?? loose.collected_information?.shipping_details ?? null;
  const addr = shipping?.address;

  const shippingAddress = addr
    ? {
        name: shipping?.name ?? session.customer_details?.name ?? undefined,
        line1: addr.line1 ?? undefined,
        line2: addr.line2 ?? undefined,
        city: addr.city ?? undefined,
        state: addr.state ?? undefined,
        postal_code: addr.postal_code ?? undefined,
        country: addr.country ?? undefined,
      }
    : null;

  await supabase
    .from("orders")
    .update({
      status: "paid",
      email: session.customer_details?.email ?? null,
      customer_name: session.customer_details?.name ?? null,
      stripe_payment_intent:
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : (session.payment_intent?.id ?? null),
      total: (session.amount_total ?? 0) / 100,
      tax: (session.total_details?.amount_tax ?? 0) / 100,
      shipping: (session.total_details?.amount_shipping ?? 0) / 100,
      shipping_address: shippingAddress,
    })
    .eq("id", order.id);

  // Decrement inventory and mark sold-out originals.
  const { data: items } = await supabase
    .from("order_items")
    .select("variant_id, quantity")
    .eq("order_id", order.id);

  for (const item of items ?? []) {
    if (!item.variant_id) continue;
    const { data: variant } = await supabase
      .from("product_variants")
      .select("id, inventory, is_original, product_id")
      .eq("id", item.variant_id)
      .maybeSingle();
    if (!variant) continue;

    const nextInventory = Math.max(0, variant.inventory - item.quantity);
    await supabase
      .from("product_variants")
      .update({ inventory: nextInventory })
      .eq("id", variant.id);

    if (variant.is_original && nextInventory <= 0) {
      await supabase
        .from("products")
        .update({ status: "sold" })
        .eq("id", variant.product_id);
    }
  }
}
