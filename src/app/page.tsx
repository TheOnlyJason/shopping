import Image from "next/image";
import Link from "next/link";
import { getProducts, getCollections } from "@/lib/db";
import { ProductCard } from "@/components/shop/ProductCard";

export default async function HomePage() {
  const [featured, all, collections] = await Promise.all([
    getProducts({ featured: true, limit: 6 }),
    getProducts({ limit: 6 }),
    getCollections(),
  ]);

  const hero = featured[0] ?? all[0];
  const grid = (featured.length >= 3 ? featured : all).slice(0, 6);

  return (
    <>
      {/* Hero */}
      <section className="relative h-screen min-h-[640px] w-full overflow-hidden">
        {hero?.hero_image && (
          <Image
            src={hero.hero_image}
            alt={hero.title}
            fill
            priority
            sizes="100vw"
            className="animate-kenburns object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/10 to-ink/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-paper">
          <p className="eyebrow animate-fade-up !text-paper/70">
            Original paintings & limited editions
          </p>
          <h1 className="font-display animate-fade-up mt-4 max-w-4xl text-5xl leading-[1.05] sm:text-7xl lg:text-8xl">
            Art that holds
            <br />a room together.
          </h1>
          <p className="animate-fade-up mt-6 max-w-xl text-sm leading-relaxed text-paper/80 sm:text-base">
            Hand-made works by Jason Dai. Signed, authenticated, and shipped
            worldwide with white-glove care.
          </p>
          <div className="animate-fade-up mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/shop"
              className="bg-paper px-8 py-4 text-xs uppercase tracking-[0.18em] text-ink transition-transform hover:-translate-y-0.5"
            >
              View the collection
            </Link>
            {hero && (
              <Link
                href={`/shop/${hero.slug}`}
                className="link-underline !text-paper text-xs uppercase tracking-[0.18em]"
              >
                Featured: {hero.title}
              </Link>
            )}
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-paper/70">
          <span className="eyebrow !text-paper/60">Scroll</span>
        </div>
      </section>

      {/* Featured works */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="flex items-end justify-between border-b border-line pb-6">
          <div>
            <p className="eyebrow">Selected works</p>
            <h2 className="font-display mt-2 text-4xl sm:text-5xl">
              In the studio now
            </h2>
          </div>
          <Link
            href="/shop"
            className="link-underline hidden text-sm sm:inline"
          >
            See everything
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {grid.map((product, i) => (
            <ProductCard key={product.id} product={product} priority={i < 3} />
          ))}
        </div>
      </section>

      {/* Statement band */}
      <section className="bg-ink py-28 text-paper">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="eyebrow !text-paper/50">The studio</p>
          <p className="font-display mt-6 text-3xl leading-snug sm:text-4xl">
            “I paint slowly, in layers, until a surface feels like weather —
            something you can stand inside of.”
          </p>
          <p className="mt-8 text-sm text-paper/60">— Jason Dai</p>
          <Link
            href="/about"
            className="link-underline !text-paper mt-10 inline-block text-xs uppercase tracking-[0.18em]"
          >
            Read more
          </Link>
        </div>
      </section>

      {/* Collections */}
      {collections.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <p className="eyebrow">Browse by</p>
          <h2 className="font-display mt-2 text-4xl sm:text-5xl">Collections</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {collections.map((c) => (
              <Link
                key={c.id}
                href={`/shop?collection=${c.slug}`}
                className="group border border-line p-8 transition-colors hover:border-ink"
              >
                <h3 className="font-display text-2xl">{c.title}</h3>
                <p className="text-muted mt-3 text-sm leading-relaxed">
                  {c.description}
                </p>
                <span className="link-underline mt-6 inline-block text-xs uppercase tracking-[0.18em]">
                  Explore →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
