"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ADMIN_COOKIE, sessionToken } from "@/lib/admin-auth";
import type { OrderStatus, ProductStatus } from "@/lib/types";

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const from = String(formData.get("from") ?? "/admin");
  const expected = process.env.ADMIN_PASSWORD ?? "";

  if (!expected || password !== expected) {
    redirect("/admin/login?error=1");
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, await sessionToken(expected), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect(from.startsWith("/admin") ? from : "/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

export async function updateOrder(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as OrderStatus;
  const carrier = String(formData.get("carrier") ?? "").trim() || null;
  const tracking_number =
    String(formData.get("tracking_number") ?? "").trim() || null;
  const tracking_url =
    String(formData.get("tracking_url") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;

  const supabase = createAdminClient();
  await supabase
    .from("orders")
    .update({ status, carrier, tracking_number, tracking_url, notes })
    .eq("id", id);

  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin");
}

export async function setProductStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as ProductStatus;
  const supabase = createAdminClient();
  await supabase.from("products").update({ status }).eq("id", id);
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

export async function toggleFeatured(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const featured = String(formData.get("featured")) === "true";
  const supabase = createAdminClient();
  await supabase.from("products").update({ featured: !featured }).eq("id", id);
  revalidatePath("/admin/products");
}

export async function updateProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const supabase = createAdminClient();

  const markupTypeRaw = String(formData.get("markup_type") ?? "");
  await supabase
    .from("products")
    .update({
      title: String(formData.get("title") ?? "").trim(),
      subtitle: String(formData.get("subtitle") ?? "").trim() || null,
      description: String(formData.get("description") ?? "").trim() || null,
      medium: String(formData.get("medium") ?? "").trim() || null,
      status: String(formData.get("status")) as ProductStatus,
      source: String(formData.get("source")) === "supplier" ? "supplier" : "own",
      supplier_name: String(formData.get("supplier_name") ?? "").trim() || null,
      supplier_url: String(formData.get("supplier_url") ?? "").trim() || null,
      supplier_cost: numOrNull(formData.get("supplier_cost")),
      markup_type:
        markupTypeRaw === "percent" || markupTypeRaw === "fixed"
          ? markupTypeRaw
          : null,
      markup_value: numOrNull(formData.get("markup_value")),
    })
    .eq("id", id);

  // Update each variant's price + inventory.
  const variantIds = formData.getAll("variant_id").map(String);
  for (const vid of variantIds) {
    const price = numOrNull(formData.get(`price_${vid}`));
    const inventory = numOrNull(formData.get(`inventory_${vid}`));
    const update: Record<string, number> = {};
    if (price != null) update.price = price;
    if (inventory != null) update.inventory = inventory;
    if (Object.keys(update).length) {
      await supabase.from("product_variants").update(update).eq("id", vid);
    }
  }

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/shop");
  redirect("/admin/products");
}

function numOrNull(v: FormDataEntryValue | null): number | null {
  if (v == null) return null;
  const s = String(v).trim();
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
