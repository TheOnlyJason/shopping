import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin } from "@/lib/admin-guard";
import { logout } from "./actions";

export const metadata: Metadata = {
  title: "Studio Admin",
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/admin", label: "Orders" },
  { href: "/admin/products", label: "Works" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authed = await isAdmin();

  if (!authed) {
    // Login screen renders without admin chrome.
    return <div className="bg-canvas">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <Link href="/admin" className="font-display text-xl">
              Atelier Dai · Studio
            </Link>
            <nav className="flex gap-6">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="link-underline text-sm"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-5 text-sm">
            <Link href="/" className="text-muted hover:text-ink" target="_blank">
              View store ↗
            </Link>
            <form action={logout}>
              <button className="text-muted hover:text-ink">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-6 py-10">{children}</div>
    </div>
  );
}
