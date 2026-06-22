import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-paper">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-display text-3xl">Atelier Dai</p>
            <p className="text-muted mt-3 max-w-sm text-sm leading-relaxed">
              Original paintings and limited editions, made by hand and shipped
              worldwide. Each work is signed and accompanied by a certificate of
              authenticity.
            </p>
          </div>
          <div>
            <p className="eyebrow mb-4">Explore</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/shop" className="link-underline">All works</Link></li>
              <li><Link href="/shop?type=original" className="link-underline">Originals</Link></li>
              <li><Link href="/shop?type=print" className="link-underline">Limited editions</Link></li>
              <li><Link href="/about" className="link-underline">About the artist</Link></li>
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4">Care</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/about#shipping" className="link-underline">Shipping & returns</Link></li>
              <li><Link href="/about#authenticity" className="link-underline">Authenticity</Link></li>
              <li><a href="mailto:studio@atelierdai.com" className="link-underline">studio@atelierdai.com</a></li>
            </ul>
          </div>
        </div>
        <div className="text-muted mt-14 flex flex-col gap-2 border-t border-line pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Atelier Dai. All works © the artist.</p>
          <p>Secure checkout by Stripe.</p>
        </div>
      </div>
    </footer>
  );
}
