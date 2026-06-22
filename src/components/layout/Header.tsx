"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?type=original", label: "Originals" },
  { href: "/shop?type=print", label: "Editions" },
  { href: "/about", label: "About" },
];

export function Header() {
  const { count, open } = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  const isHome = pathname === "/";
  const solid = scrolled || !isHome || menuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        solid
          ? "border-b border-line bg-paper/90 backdrop-blur"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <button
          className="flex flex-col gap-1.5 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Menu"
        >
          <span className="h-px w-6 bg-current" />
          <span className="h-px w-6 bg-current" />
        </button>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="link-underline text-sm tracking-wide"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/"
          className="font-display absolute left-1/2 -translate-x-1/2 text-2xl tracking-tight"
        >
          Atelier Dai
        </Link>

        <button
          onClick={open}
          className="group flex items-center gap-2 text-sm"
          aria-label="Open cart"
        >
          <span className="hidden link-underline sm:inline">Cart</span>
          <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-current/30 transition-colors group-hover:border-current">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 7h12l-1 13H7L6 7zM9 7a3 3 0 0 1 6 0"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-medium text-paper">
                {count}
              </span>
            )}
          </span>
        </button>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-line bg-paper px-6 py-4 md:hidden">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="py-2 text-sm tracking-wide"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
