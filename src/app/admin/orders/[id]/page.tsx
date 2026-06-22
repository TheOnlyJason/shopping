import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/admin-db";
import { formatDateTime, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { updateOrder } from "../../actions";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUSES: OrderStatus[] = [
  "pending",
  "paid",
  "fulfilled",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

type Params = Promise<{ id: string }>;

export default async function OrderDetail({ params }: { params: Params }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  const addr = order.shipping_address;

  return (
    <div>
      <Link href="/admin" className="text-muted text-xs hover:text-ink">
        ← Back to orders
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <h1 className="font-display text-4xl">
            {order.order_number ?? order.id.slice(0, 8)}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-muted text-sm">{formatDateTime(order.created_at)}</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* Items + totals */}
        <div className="border border-line bg-paper">
          <ul className="divide-y">
            {order.items.map((it) => (
              <li key={it.id} className="flex items-center gap-4 p-5">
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
          <dl className="space-y-1.5 border-t border-line p-5 text-sm">
            <Row label="Subtotal" value={formatPrice(order.subtotal, order.currency)} />
            <Row label="Shipping" value={formatPrice(order.shipping, order.currency)} />
            <Row label="Tax" value={formatPrice(order.tax, order.currency)} />
            <div className="flex justify-between border-t border-line pt-2 font-medium">
              <dt>Total</dt>
              <dd>{formatPrice(order.total, order.currency)}</dd>
            </div>
          </dl>
        </div>

        {/* Customer + fulfillment */}
        <div className="space-y-6">
          <div className="border border-line bg-paper p-5">
            <p className="eyebrow mb-3">Customer</p>
            <p className="text-sm">{order.customer_name ?? "—"}</p>
            <p className="text-muted text-sm">{order.email ?? "—"}</p>
            {addr && (
              <address className="text-muted mt-3 text-sm not-italic leading-relaxed">
                {addr.line1}
                {addr.line2 ? <><br />{addr.line2}</> : null}
                <br />
                {[addr.city, addr.state, addr.postal_code]
                  .filter(Boolean)
                  .join(", ")}
                <br />
                {addr.country}
              </address>
            )}
          </div>

          <form
            action={updateOrder}
            className="space-y-4 border border-line bg-paper p-5"
          >
            <input type="hidden" name="id" value={order.id} />
            <p className="eyebrow">Fulfillment</p>

            <label className="block text-xs">
              <span className="text-muted">Status</span>
              <select
                name="status"
                defaultValue={order.status}
                className="mt-1 w-full border border-line bg-canvas px-3 py-2.5 text-sm capitalize outline-none focus:border-ink"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="text-muted">Carrier</span>
                <input
                  name="carrier"
                  defaultValue={order.carrier ?? ""}
                  placeholder="UPS, FedEx…"
                  className="mt-1 w-full border border-line bg-canvas px-3 py-2.5 text-sm outline-none focus:border-ink"
                />
              </label>
              <label className="block text-xs">
                <span className="text-muted">Tracking #</span>
                <input
                  name="tracking_number"
                  defaultValue={order.tracking_number ?? ""}
                  className="mt-1 w-full border border-line bg-canvas px-3 py-2.5 text-sm outline-none focus:border-ink"
                />
              </label>
            </div>

            <label className="block text-xs">
              <span className="text-muted">Tracking URL</span>
              <input
                name="tracking_url"
                defaultValue={order.tracking_url ?? ""}
                placeholder="https://…"
                className="mt-1 w-full border border-line bg-canvas px-3 py-2.5 text-sm outline-none focus:border-ink"
              />
            </label>

            <label className="block text-xs">
              <span className="text-muted">Internal notes</span>
              <textarea
                name="notes"
                defaultValue={order.notes ?? ""}
                rows={3}
                className="mt-1 w-full border border-line bg-canvas px-3 py-2.5 text-sm outline-none focus:border-ink"
              />
            </label>

            <button className="w-full bg-ink py-3 text-xs uppercase tracking-[0.18em] text-paper">
              Save
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
