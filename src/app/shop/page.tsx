import Link from "next/link";
import type { Metadata } from "next";
import { getCollections, getProducts } from "@/lib/db";
import { ProductCard } from "@/components/shop/ProductCard";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse original paintings and limited edition prints.",
};

type SearchParams = Promise<{
  type?: string;
  collection?: string;
}>;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { type, collection } = await searchParams;
  const category =
    type === "original" || type === "print" ? type : undefined;

  const [products, collections] = await Promise.all([
    getProducts({ category, collectionSlug: collection }),
    getCollections(),
  ]);

  const activeCollection = collections.find((c) => c.slug === collection);
  const filters = [
    { label: "All", href: "/shop", active: !category && !collection },
    {
      label: "Originals",
      href: "/shop?type=original",
      active: category === "original",
    },
    {
      label: "Editions",
      href: "/shop?type=print",
      active: category === "print",
    },
    // Show the active collection (reached from the home page) as its own chip.
    ...(activeCollection
      ? [
          {
            label: activeCollection.title,
            href: `/shop?collection=${activeCollection.slug}`,
            active: true,
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-32 lg:px-10">
      <header className="border-b border-line pb-8">
        <p className="eyebrow">The collection</p>
        <h1 className="font-display mt-2 text-5xl sm:text-6xl">Shop</h1>
        <p className="text-muted mt-4 max-w-xl text-sm leading-relaxed">
          Every piece is original or part of a strictly limited edition. Prices
          are in USD and include a certificate of authenticity.
        </p>
      </header>

      <nav className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2">
        {filters.map((f) => (
          <Link
            key={f.label}
            href={f.href}
            className={`whitespace-nowrap border px-5 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
              f.active
                ? "border-ink bg-ink text-paper"
                : "border-line text-ink-soft hover:border-ink"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <p className="text-muted mt-20 text-center">
          No works here yet — check back soon.
        </p>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} priority={i < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
