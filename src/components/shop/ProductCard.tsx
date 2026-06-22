import Image from "next/image";
import Link from "next/link";
import type { ProductWithVariants } from "@/lib/types";
import { fromPrice, totalInventory } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductWithVariants;
  priority?: boolean;
}) {
  const price = fromPrice(product);
  const soldOut = product.status === "sold" || totalInventory(product) === 0;
  const isPrint = product.category === "print";

  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="relative aspect-4/5 overflow-hidden bg-canvas">
        {product.hero_image && (
          <Image
            src={product.hero_image}
            alt={product.title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
            className={`object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
              soldOut ? "opacity-90" : ""
            }`}
          />
        )}
        <div className="absolute left-4 top-4 flex gap-2">
          {soldOut && (
            <span className="bg-ink/85 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-paper backdrop-blur">
              Sold
            </span>
          )}
          {!soldOut && product.featured && (
            <span className="bg-paper/85 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-ink backdrop-blur">
              Featured
            </span>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl leading-snug group-hover:text-accent">
            {product.title}
          </h3>
          <p className="text-muted mt-0.5 text-xs uppercase tracking-[0.14em]">
            {isPrint ? "Limited edition" : product.medium ?? "Original"}
          </p>
        </div>
        <p className="whitespace-nowrap pt-0.5 text-sm">
          {isPrint && <span className="text-muted text-xs">from </span>}
          {formatPrice(price)}
        </p>
      </div>
    </Link>
  );
}
