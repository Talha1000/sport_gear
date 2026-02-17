"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCartUI } from "@/context/CartContext";
import MegaMenu from "./MegaMenu";
import SearchOverlay from "./SearchOverlay";
import MobileNav from "./MobileNav";

export default function Navbar() {
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { openCart } = useCartUI();

  // Keyboard shortcut: Ctrl+K / Cmd+K opens search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isK = e.key.toLowerCase() === "k";
      if ((e.ctrlKey || e.metaKey) && isK) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-70 bg-white/85 backdrop-blur border-b">
        <div className="wrap h-16 flex items-center justify-between">
          {/* Left: Logo + Mobile menu */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="btn-mini md:hidden"
              aria-label="Open menu"
            >
              ☰
            </button>

            <Link href="/" className="text-lg font-extrabold tracking-tight">
              <span className="text-red-600">SPORTS</span>{" "}
              <span className="text-gray-900">GEAR</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
            <button
              type="button"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
              onClick={() => setMegaOpen((s) => !s)}
              className="hover:text-red-600 transition"
            >
              Shop
            </button>

            <Link href="/shop" className="hover:text-red-600 transition">
              New Drops
            </Link>
            <Link href="/shop" className="hover:text-red-600 transition">
              Retro
            </Link>
            <Link href="/shop" className="hover:text-red-600 transition">
              International
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="btn-mini"
              aria-label="Search"
              title="Search (Ctrl+K)"
            >
              ⌕
            </button>

            <button
              type="button"
              onClick={openCart}
              className="btn-mini"
              aria-label="Cart"
              title="Cart"
            >
              🛒
            </button>

            <Link
              href="/shop"
              className="btn btn-primary hidden sm:inline-flex"
            >
              Shop
            </Link>
          </div>
        </div>

        {/* Mega Menu */}
        <div
          className="hidden md:block"
          onMouseEnter={() => setMegaOpen(true)}
          onMouseLeave={() => setMegaOpen(false)}
        >
          {megaOpen && <MegaMenu />}
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Search Overlay */}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </>
  );
}
