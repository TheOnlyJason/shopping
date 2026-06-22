import type { OrderStatus } from "@/lib/types";

const STYLES: Record<OrderStatus, string> = {
  pending: "bg-canvas text-muted border-line",
  paid: "bg-amber-50 text-amber-800 border-amber-200",
  fulfilled: "bg-blue-50 text-blue-800 border-blue-200",
  shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  delivered: "bg-green-50 text-green-800 border-green-200",
  cancelled: "bg-stone-100 text-stone-600 border-stone-200",
  refunded: "bg-red-50 text-red-700 border-red-200",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block rounded-full border px-3 py-0.5 text-xs capitalize ${STYLES[status]}`}
    >
      {status}
    </span>
  );
}
