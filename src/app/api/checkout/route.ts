import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe, siteUrl } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";

interface IncomingLine {
  variantId: string;
  quantity: number;
}

function orderNumber(): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `AD-${stamp}${rand}`;
}

export async function POST(req: Request) {
  let body: { lines?: IncomingLine[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const lines = (body.lines ?? []).filter(
    (l) => l?.variantId && l.quantity > 0,
  );
  if (lines.length === 0) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  let supabase;
  let stripe;
  try {
    supabase = createAdminClient();
    stripe = getStripe();
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Server not configured." },
      { status: 500 },
    );
  }

  // Fetch authoritative variant + product data from the DB.
  const variantIds = lines.map((l) => l.variantId);
  const { data: variants, error } = await supabase
    .from("product_variants")
    .select(
      "id, name, price, currency, inventory, is_original, product:products(id, title, slug, hero_image, status)",
    )
    .in("id", variantIds);

  if (error) {
    return NextResponse.json({ error: "Could not load cart." }, { status: 500 });
  }

  type Row = {
    id: string;
    name: string;
    price: number;
    currency: string;
    inventory: number;
    is_original: boolean;
    product: {
      id: string;
      title: string;
      slug: string;
      hero_image: string | null;
      status: string;
    } | null;
  };

  const rows = (variants ?? []) as unknown as Row[];
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  const orderItems: {
    product_id: string | null;
    variant_id: string;
    title: string;
    variant_name: string;
    unit_price: number;
    quantity: number;
    image: string | null;
  }[] = [];
  let subtotal = 0;
  let currency = "usd";

  for (const line of lines) {
    const v = rows.find((r) => r.id === line.variantId);
    if (!v || !v.product || v.product.status === "draft") {
      return NextResponse.json(
        { error: "An item in your cart is no longer available." },
        { status: 409 },
      );
    }
    const qty = v.is_original ? 1 : Math.min(line.quantity, v.inventory);
    if (v.inventory <= 0 || qty <= 0) {
      return NextResponse.json(
        { error: `“${v.product.title}” just sold out.` },
        { status: 409 },
      );
    }
    currency = v.currency || "usd";
    subtotal += v.price * qty;

    lineItems.push({
      quantity: qty,
      price_data: {
        currency,
        unit_amount: Math.round(v.price * 100),
        product_data: {
          name: v.product.title,
          description: v.name,
          images: v.product.hero_image ? [v.product.hero_image] : undefined,
          metadata: { variant_id: v.id, product_id: v.product.id },
        },
      },
    });

    orderItems.push({
      product_id: v.product.id,
      variant_id: v.id,
      title: v.product.title,
      variant_name: v.name,
      unit_price: v.price,
      quantity: qty,
      image: v.product.hero_image,
    });
  }

  // Create a pending order up front so the webhook can reconcile it.
  const number = orderNumber();
  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      order_number: number,
      status: "pending",
      subtotal,
      total: subtotal,
      currency,
    })
    .select("id")
    .single();

  if (orderErr || !order) {
    return NextResponse.json(
      { error: "Could not create order." },
      { status: 500 },
    );
  }

  await supabase.from("order_items").insert(
    orderItems.map((oi) => ({ ...oi, order_id: order.id })),
  );

  const base = siteUrl();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    client_reference_id: order.id,
    metadata: { order_id: order.id, order_number: number },
    payment_intent_data: { metadata: { order_id: order.id } },
    billing_address_collection: "auto",
    phone_number_collection: { enabled: true },
    shipping_address_collection: {
      allowed_countries: [
        "US", "CA", "GB", "AU", "DE", "FR", "NL", "IT", "ES", "SE", "JP", "SG",
      ],
    },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: 0, currency },
          display_name: "Complimentary insured shipping",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 5 },
            maximum: { unit: "business_day", value: 12 },
          },
        },
      },
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: 7500, currency },
          display_name: "Expedited white-glove",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 2 },
            maximum: { unit: "business_day", value: 4 },
          },
        },
      },
    ],
    success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/cart`,
  });

  await supabase
    .from("orders")
    .update({ stripe_session_id: session.id })
    .eq("id", order.id);

  return NextResponse.json({ url: session.url });
}
