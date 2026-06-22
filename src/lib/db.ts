import { createReadClient } from "./supabase/server";
import type {
  Collection,
  Product,
  ProductWithVariants,
  Variant,
} from "./types";

const PRODUCT_COLS =
  "id,slug,title,subtitle,description,story,artist,year,medium,category,status,featured,hero_image,images,tags,collection_id,source,supplier_name,supplier_url,supplier_cost,markup_type,markup_value,sort,created_at,updated_at";

function sortVariants(variants: Variant[]): Variant[] {
  return [...variants].sort((a, b) => a.position - b.position || a.price - b.price);
}

export async function getCollections(): Promise<Collection[]> {
  const supabase = createReadClient();
  const { data, error } = await supabase
    .from("collections")
    .select("*")
    .order("sort");
  if (error) throw error;
  return (data ?? []) as Collection[];
}

export async function getProducts(options?: {
  collectionSlug?: string;
  category?: "original" | "print";
  featured?: boolean;
  limit?: number;
}): Promise<ProductWithVariants[]> {
  const supabase = createReadClient();
  let query = supabase
    .from("products")
    .select(`${PRODUCT_COLS}, variants:product_variants(*)`)
    .in("status", ["available", "sold"])
    .order("sort");

  if (options?.category) query = query.eq("category", options.category);
  if (options?.featured) query = query.eq("featured", true);
  if (options?.limit) query = query.limit(options.limit);

  if (options?.collectionSlug) {
    const { data: col } = await supabase
      .from("collections")
      .select("id")
      .eq("slug", options.collectionSlug)
      .maybeSingle();
    if (col?.id) query = query.eq("collection_id", col.id);
  }

  const { data, error } = await query;
  if (error) throw error;
  return ((data ?? []) as unknown as ProductWithVariants[]).map((p) => ({
    ...p,
    variants: sortVariants(p.variants ?? []),
  }));
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductWithVariants | null> {
  const supabase = createReadClient();
  const { data, error } = await supabase
    .from("products")
    .select(`${PRODUCT_COLS}, variants:product_variants(*), collection:collections(*)`)
    .eq("slug", slug)
    .in("status", ["available", "sold"])
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const product = data as unknown as ProductWithVariants;
  return { ...product, variants: sortVariants(product.variants ?? []) };
}

export async function getRelatedProducts(
  product: Product,
  limit = 3,
): Promise<ProductWithVariants[]> {
  const all = await getProducts({});
  return all
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aMatch = a.collection_id === product.collection_id ? 0 : 1;
      const bMatch = b.collection_id === product.collection_id ? 0 : 1;
      return aMatch - bMatch;
    })
    .slice(0, limit);
}

/** Lowest active variant price for a product (its "from" price). */
export function fromPrice(product: ProductWithVariants): number {
  const prices = product.variants.map((v) => v.price);
  return prices.length ? Math.min(...prices) : 0;
}

export function totalInventory(product: ProductWithVariants): number {
  return product.variants.reduce((sum, v) => sum + v.inventory, 0);
}
