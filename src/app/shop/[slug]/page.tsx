import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getProducts,
  getRelatedProducts,
} from "@/lib/db";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { ProductPurchase } from "@/components/shop/ProductPurchase";
import { ProductCard } from "@/components/shop/ProductCard";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const products = await getProducts({});
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Not found" };
  return {
    title: product.title,
    description: product.description ?? undefined,
    openGraph: {
      title: product.title,
      images: product.hero_image ? [product.hero_image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product);
  const specs: { label: string; value: string }[] = [];
  if (product.year) specs.push({ label: "Year", value: String(product.year) });
  if (product.medium) specs.push({ label: "Medium", value: product.medium });
  const v0 = product.variants[0];
  if (v0?.width_in && v0?.height_in) {
    specs.push({
      label: "Dimensions",
      value: `${v0.width_in} × ${v0.height_in} in`,
    });
  }
  if (product.artist) specs.push({ label: "Artist", value: product.artist });

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-28 lg:px-10">
      <nav className="text-muted mb-8 text-xs">
        <Link href="/shop" className="link-underline">
          Shop
        </Link>
        <span className="mx-2">/</span>
        <span>{product.title}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <ProductGallery images={product.images} title={product.title} />

        <div className="lg:pt-4">
          <p className="eyebrow">
            {product.category === "print" ? "Limited edition" : "Original work"}
          </p>
          <h1 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">
            {product.title}
          </h1>
          {product.subtitle && (
            <p className="text-ink-soft mt-2 text-lg">{product.subtitle}</p>
          )}

          <div className="mt-8">
            <ProductPurchase product={product} />
          </div>

          {product.description && (
            <div className="mt-10 border-t border-line pt-8">
              <p className="leading-relaxed text-ink-soft">
                {product.description}
              </p>
            </div>
          )}

          {product.story && (
            <div className="mt-6">
              <p className="leading-relaxed text-ink-soft">{product.story}</p>
            </div>
          )}

          {specs.length > 0 && (
            <dl className="mt-10 grid grid-cols-2 gap-y-4 border-t border-line pt-8 text-sm">
              {specs.map((s) => (
                <div key={s.label}>
                  <dt className="eyebrow mb-1">{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-28">
          <div className="flex items-end justify-between border-b border-line pb-6">
            <h2 className="font-display text-3xl">You may also like</h2>
            <Link href="/shop" className="link-underline text-sm">
              View all
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
