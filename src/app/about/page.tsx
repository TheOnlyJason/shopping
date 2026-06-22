import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Atelier Dai — original paintings and limited editions, with shipping, returns, and authenticity information.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-32 lg:px-10">
      <p className="eyebrow">The studio</p>
      <h1 className="font-display mt-3 text-5xl sm:text-6xl">About the work</h1>

      <div className="mt-10 space-y-6 leading-relaxed text-ink-soft">
        <p>
          Atelier Dai is the studio practice of Jason Dai — a painter working
          in oil, cold wax, and mixed media. The work lives somewhere between
          landscape and abstraction: layered surfaces built slowly over weeks,
          scraped back and rebuilt until they feel like weather rather than
          image.
        </p>
        <p>
          Every original is a single, unrepeatable object. Limited editions are
          produced in small numbered runs on museum-grade cotton rag, so the
          work can find more walls without losing its integrity.
        </p>
      </div>

      <section id="authenticity" className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-3xl">Authenticity</h2>
        <p className="mt-4 leading-relaxed text-ink-soft">
          Each piece ships signed and dated, with a numbered certificate of
          authenticity. Editions note their position in the run (e.g. 7 / 40).
        </p>
      </section>

      <section id="shipping" className="mt-12 border-t border-line pt-10">
        <h2 className="font-display text-3xl">Shipping & returns</h2>
        <ul className="mt-4 space-y-3 leading-relaxed text-ink-soft">
          <li>
            · Originals are crated or custom-packed and shipped fully insured and
            tracked. Larger works include white-glove options at checkout.
          </li>
          <li>
            · Editions ship flat or rolled in protective tubes, typically within
            3–5 business days.
          </li>
          <li>
            · Prints may be returned within 14 days in original condition.
            Originals are final sale, with condition guaranteed on arrival.
          </li>
        </ul>
      </section>

      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-3xl">Commissions</h2>
        <p className="mt-4 leading-relaxed text-ink-soft">
          Interested in a commission or a sold piece? Reach out and we&apos;ll
          start a conversation.
        </p>
        <div className="mt-6 flex gap-4">
          <a
            href="mailto:studio@atelierdai.com"
            className="bg-ink px-8 py-4 text-xs uppercase tracking-[0.18em] text-paper"
          >
            Email the studio
          </a>
          <Link
            href="/shop"
            className="border border-ink px-8 py-4 text-xs uppercase tracking-[0.18em] transition-colors hover:bg-ink hover:text-paper"
          >
            View available work
          </Link>
        </div>
      </section>
    </div>
  );
}
