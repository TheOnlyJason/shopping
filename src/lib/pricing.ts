import type { Product } from "./types";

/**
 * Future resale / markup support.
 *
 * Products can be sourced from a supplier (`source = 'supplier'`) with a
 * `supplier_cost`. The selling price is derived by applying a markup:
 *   - markup_type 'percent': price = cost * (1 + markup_value/100)
 *   - markup_type 'fixed':   price = cost + markup_value
 *
 * This is the single place that defines how a sourced product is priced,
 * so the eventual import automation can reuse it.
 */
export function suggestedResalePrice(
  cost: number,
  markupType: "percent" | "fixed",
  markupValue: number,
): number {
  const raw =
    markupType === "percent"
      ? cost * (1 + markupValue / 100)
      : cost + markupValue;
  // Round to a tidy .00 / nearest dollar for higher-priced art resale.
  return Math.round(raw);
}

export function productMargin(
  product: Pick<Product, "supplier_cost">,
  sellingPrice: number,
): { margin: number; marginPct: number } | null {
  if (product.supplier_cost == null) return null;
  const margin = sellingPrice - product.supplier_cost;
  const marginPct = sellingPrice > 0 ? (margin / sellingPrice) * 100 : 0;
  return { margin, marginPct };
}
