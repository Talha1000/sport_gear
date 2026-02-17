"use client";

import Link from "next/link";
import { useEffect } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

const QUICK = [
  { label: "Shop All", href: "/shop" },
  { label: "New Drops", href: "/shop" },
  { label: "Home Kits", href: "/shop" },
  { label: "Away Kits", href: "/shop" },
  { label: "Retro Editions", href: "/shop" },
  { label: "International", href: "/shop" },
];

export default function MobileNav({ open, onClose }: Props) {
  // lock scroll when open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-92">
      {/* Backdrop */}
      <button
        aria-label="Close menu"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Drawer */}
      <aside className="mobile-drawer">
        <div className="mobile-top">
          <div className="text-lg font-extrabold tracking-tight">
            <span className="text-red-600">SPORTS</span>{" "}
            <span className="text-white">GEAR</span>
          </div>
          <button className="btn-mini" onClick={onClose} type="button">
            Close
          </button>
        </div>

        <div className="mobile-body">
          <p className="kicker text-white/60">NAVIGATION</p>

          <div className="mt-4 grid gap-2">
            {[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: "Cart", href: "/cart" },
              { label: "Checkout", href: "/checkout" },
            ].map((x) => (
              <Link
                key={x.label}
                href={x.href}
                onClick={onClose}
                className="mobile-link"
              >
                {x.label}
              </Link>
            ))}
          </div>

          <div className="mt-8">
            <p className="kicker text-white/60">QUICK PICKS</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {QUICK.map((x) => (
                <Link
                  key={x.label}
                  href={x.href}
                  onClick={onClose}
                  className="mobile-chip"
                >
                  {x.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-10 card bg-white/5 border-white/10 p-5">
            <p className="text-white font-extrabold tracking-tight">
              Premium football jerseys.
            </p>
            <p className="text-white/70 text-sm mt-2">
              White & red brand. Built for matchday.
            </p>
            <Link
              href="/shop"
              onClick={onClose}
              className="btn btn-primary w-full mt-4"
            >
              Shop Now
            </Link>
          </div>
        </div>

        <div className="mobile-bottom">
          <p className="text-white/60 text-xs">
            © {new Date().getFullYear()} Sports Gear
          </p>
        </div>
      </aside>
    </div>
  );
}
