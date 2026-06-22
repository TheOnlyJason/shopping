import "server-only";
import { createAdminClient } from "./supabase/server";
import type { Order, OrderWithItems, ProductWithVariants } from "./types";

export async function getOrders(): Promise<Order[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Order[];
}

export async function getOrder(id: string): Promise<OrderWithItems | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as OrderWithItems) ?? null;
}

export async function getAllProducts(): Promise<ProductWithVariants[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, variants:product_variants(*)")
    .order("sort");
  if (error) throw error;
  return (data ?? []) as unknown as ProductWithVariants[];
}

export async function getProductForEdit(
  id: string,
): Promise<ProductWithVariants | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, variants:product_variants(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as ProductWithVariants) ?? null;
}
