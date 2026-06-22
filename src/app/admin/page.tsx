import Link from "next/link";
import { getOrders } from "@/lib/admin-db";
import { formatDateTime, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  let orders;
  try {
    orders = await getOrders();
  } catch {
    return <ConfigNotice />;
  }

  const paid = orders.filter((o) =>
    ["paid", "fulfilled", "shipped", "delivered"].includes(o.status),
  );
  const revenue = paid.reduce((s, o) => s + (o.total ?? 0), 0);
  const toShip = orders.filter((o) => o.status === "paid").length;

  const stats = [
    { label: "Revenue", value: formatPrice(revenue) },
    { label: "Paid orders", value: String(paid.length) },
    { label: "Awaiting fulfillment", value: String(toShip) },
  ];

  return (
    <div>
      <h1 className="font-display text-4xl">Orders</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="border border-line bg-paper p-6">
            <p className="eyebrow">{s.label}</p>
            <p className="font-display mt-2 text-3xl">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 border border-line bg-paper">
        {orders.length === 0 ? (
          <p className="text-muted p-8 text-center text-sm">
            No orders yet. Once a checkout completes, it will appear here.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr
                  key={o.id}
                  className="border-b border-line last:border-0 hover:bg-canvas"
                >
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="font-medium hover:text-accent"
                    >
                      {o.order_number ?? o.id.slice(0, 8)}
                    </Link>
                  </td>
                  <td className="text-muted px-5 py-3">
                    {formatDateTime(o.created_at)}
                  </td>
                  <td className="px-5 py-3">
                    {o.customer_name ?? o.email ?? "—"}
                  </td>
                  <td className="px-5 py-3">{formatPrice(o.total, o.currency)}</td>
                  <td className="px-5 py-3">
                    <OrderStatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function ConfigNotice() {
  return (
    <div className="border border-line bg-paper p-8">
      <h1 className="font-display text-3xl">Almost there</h1>
      <p className="text-muted mt-3 max-w-lg text-sm leading-relaxed">
        The admin needs your Supabase <code>service_role</code> key to read
        orders. Add <code>SUPABASE_SERVICE_ROLE_KEY</code> to{" "}
        <code>.env.local</code> and restart the dev server.
      </p>
    </div>
  );
}
