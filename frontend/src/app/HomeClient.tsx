"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Product } from "@/types/products";
import { useCartUI } from "@/context/CartContext";

type ProductWithImages = Product & {
  image?: string;
  thumbnail?: string;
  photo?: string;
  cover?: string;

  hover_image?: string;
  secondary_image?: string;
  image2?: string;
};

type Props = {
  drops: ProductWithImages[];
};

function money(value?: string | number | null): string {
  if (value === null || value === undefined) return "";
  return `৳ ${value}`;
}

function primaryImage(p: ProductWithImages): string | null {
  return p.image ?? p.thumbnail ?? p.photo ?? p.cover ?? null;
}

function secondaryImage(p: ProductWithImages): string | null {
  return p.hover_image ?? p.secondary_image ?? p.image2 ?? null;
}

function getApiBase(): string {
  return process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";
}

async function addToCart(productId: number, qty = 1): Promise<boolean> {
  try {
    const res = await fetch(`${getApiBase()}/api/cart/add/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ product_id: productId, quantity: qty }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const CATEGORIES = [
  { title: "Home Kits", desc: "Classic matchday look.", href: "/shop" },
  { title: "Away Kits", desc: "Bold contrast + details.", href: "/shop" },
  { title: "Retro Editions", desc: "Iconic seasons.", href: "/shop" },
  { title: "International", desc: "Country kits.", href: "/shop" },
  { title: "Player Version", desc: "Performance fit.", href: "/shop" },
  { title: "Fan Version", desc: "Everyday comfort.", href: "/shop" },
  { title: "New Season", desc: "Latest drops.", href: "/shop" },
  { title: "Training Wear", desc: "Pre-match & training.", href: "/shop" },
];

const CLUBS = [
  "Real Madrid",
  "Barcelona",
  "Manchester United",
  "Liverpool",
  "PSG",
  "Inter Miami",
];
const COUNTRIES = [
  "Argentina",
  "Brazil",
  "France",
  "Portugal",
  "Germany",
  "England",
];

export default function HomeClient({ drops }: Props) {
  const router = useRouter();
  const { openCart } = useCartUI(); // ✅ use it

  // Scroll reveal
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" },
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const [adding, setAdding] = useState<Record<number, boolean>>({});
  const [added, setAdded] = useState<Record<number, boolean>>({});

  const safeDrops = useMemo(() => drops.slice(0, 12), [drops]);

  async function handleAdd(productId: number) {
    if (adding[productId]) return;

    setAdding((s) => ({ ...s, [productId]: true }));
    const ok = await addToCart(productId, 1);
    setAdding((s) => ({ ...s, [productId]: false }));

    if (!ok) {
      alert(
        "Add to cart failed. Make sure backend is running and cart endpoint works.",
      );
      return;
    }

    // ✅ success feedback + open drawer
    setAdded((s) => ({ ...s, [productId]: true }));
    openCart();

    window.setTimeout(() => {
      setAdded((s) => ({ ...s, [productId]: false }));
    }, 1200);
  }

  return (
    <>
      {/* QUICK ACTIONS */}
      <section className="border-b">
        <div className="wrap section">
          <div className="flex items-end justify-between gap-6 reveal">
            <div>
              <p className="kicker">FAST ACCESS</p>
              <h2 className="h2 mt-2">Pick a route</h2>
              <p className="lead mt-2">More choices. Still clean.</p>
            </div>
            <Link
              href="/shop"
              className="text-sm font-semibold text-red-600 hover:text-red-700 transition"
            >
              Open shop →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-6">
            {[
              { t: "Shop All", d: "Everything in one place.", href: "/shop" },
              {
                t: "New Drops",
                d: "Latest uploads & arrivals.",
                href: "/shop",
              },
              { t: "Retro Only", d: "Iconic seasons.", href: "/shop" },
              { t: "Club Kits", d: "Europe & more.", href: "/shop" },
              { t: "Country Kits", d: "Tournament-ready.", href: "/shop" },
              { t: "Player vs Fan", d: "Fit & feel choice.", href: "/shop" },
            ].map((x, i) => (
              <Link
                key={x.t}
                href={x.href}
                className={`card card-hover p-7 md:col-span-4 reveal ${
                  i % 3 === 0
                    ? "reveal-delay-1"
                    : i % 3 === 1
                      ? "reveal-delay-2"
                      : "reveal-delay-3"
                }`}
              >
                <p className="kicker">OPTION</p>
                <p className="mt-3 text-lg font-extrabold tracking-tight">
                  {x.t}
                </p>
                <p className="mt-2 text-sm text-gray-600">{x.d}</p>
                <p className="mt-6 text-sm font-semibold text-red-600">
                  Open →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="wrap section">
        <div className="reveal">
          <p className="kicker">SHOP BY</p>
          <h2 className="h2 mt-2">Jersey Type</h2>
          <p className="lead mt-2">Fast paths customers actually use.</p>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {CATEGORIES.map((c, idx) => (
            <Link
              key={c.title}
              href={c.href}
              className={`card card-hover p-6 reveal ${
                idx % 4 === 0
                  ? "reveal-delay-1"
                  : idx % 4 === 1
                    ? "reveal-delay-2"
                    : "reveal-delay-3"
              }`}
            >
              <p className="kicker">CATEGORY</p>
              <p className="mt-3 font-extrabold tracking-tight">{c.title}</p>
              <p className="mt-2 text-sm text-gray-600">{c.desc}</p>
              <div className="mt-5 flex gap-2">
                <span className="chip">Premium</span>
                <span className="chip">2026</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CLUBS */}
      <section className="border-t bg-white">
        <div className="wrap section">
          <div className="flex items-end justify-between gap-6 reveal">
            <div>
              <p className="kicker">CLUBS</p>
              <h2 className="h2 mt-2">Shop by club</h2>
              <p className="lead mt-2">Instant entry points.</p>
            </div>
            <Link
              href="/shop"
              className="text-sm font-semibold text-red-600 hover:text-red-700 transition"
            >
              Browse clubs →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 md:grid-cols-6 gap-4">
            {CLUBS.map((name, i) => (
              <Link
                key={name}
                href="/shop"
                className={`card card-hover p-5 text-center reveal ${
                  i % 3 === 0
                    ? "reveal-delay-1"
                    : i % 3 === 1
                      ? "reveal-delay-2"
                      : "reveal-delay-3"
                }`}
              >
                <p className="kicker">CLUB</p>
                <p className="mt-2 font-extrabold tracking-tight">{name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* COUNTRIES */}
      <section className="border-t">
        <div className="wrap section">
          <div className="flex items-end justify-between gap-6 reveal">
            <div>
              <p className="kicker">INTERNATIONAL</p>
              <h2 className="h2 mt-2">Shop by country</h2>
              <p className="lead mt-2">Tournament kits, icons, legends.</p>
            </div>
            <Link
              href="/shop"
              className="text-sm font-semibold text-red-600 hover:text-red-700 transition"
            >
              Browse countries →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 md:grid-cols-6 gap-4">
            {COUNTRIES.map((name, i) => (
              <Link
                key={name}
                href="/shop"
                className={`card card-hover p-5 text-center reveal ${
                  i % 3 === 0
                    ? "reveal-delay-1"
                    : i % 3 === 1
                      ? "reveal-delay-2"
                      : "reveal-delay-3"
                }`}
              >
                <p className="kicker">COUNTRY</p>
                <p className="mt-2 font-extrabold tracking-tight">{name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* LATEST ARRIVALS */}
      <section className="border-t">
        <div className="wrap section">
          <div className="flex items-end justify-between gap-6 reveal">
            <div>
              <p className="kicker">NEW DROPS</p>
              <h2 className="h2 mt-2">Latest arrivals</h2>
              <p className="lead mt-2">Hover the kit. Add instantly.</p>
            </div>
            <Link
              href="/shop"
              className="text-sm font-semibold text-red-600 hover:text-red-700 transition"
            >
              View all →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-6">
            {safeDrops.map((p, i) => {
              const img1 = primaryImage(p);
              const img2 = secondaryImage(p);
              const productUrl = `/product/${p.slug}`;

              return (
                <div
                  key={p.id}
                  className={`card card-hover p-4 prod-card reveal ${
                    i % 4 === 0
                      ? "reveal-delay-1"
                      : i % 4 === 1
                        ? "reveal-delay-2"
                        : "reveal-delay-3"
                  }`}
                >
                  {/* MEDIA LINK */}
                  <Link href={productUrl} className="block">
                    <div className="swap-media h-320px relative">
                      {img1 ? (
                        <>
                          <Image
                            src={img1}
                            alt={p.title}
                            fill
                            sizes="(max-width: 768px) 50vw, 25vw"
                            className="object-cover swap-img primary"
                          />
                          {img2 ? (
                            <Image
                              src={img2}
                              alt={`${p.title} (alternate)`}
                              fill
                              sizes="(max-width: 768px) 50vw, 25vw"
                              className="object-cover swap-img secondary"
                            />
                          ) : null}
                          <div className="prod-overlay" />
                        </>
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-sm text-gray-500">
                          No image
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* ACTION BAR */}
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAdd(p.id)}
                      className="btn-mini flex-1"
                    >
                      {adding[p.id]
                        ? "Adding..."
                        : added[p.id]
                          ? "Added ✓"
                          : "Quick Add"}
                    </button>

                    <button
                      type="button"
                      onClick={() => router.push(productUrl)}
                      className="btn-mini"
                    >
                      Details
                    </button>
                  </div>

                  {/* INFO LINK */}
                  <Link href={productUrl} className="block mt-3">
                    <p className="text-sm font-semibold leading-snug line-clamp-2">
                      {p.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {p.season ?? ""}
                    </p>
                  </Link>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="price">
                      {money(p.discount_price ?? p.price)}
                    </p>
                    <Link
                      href="/cart"
                      className="text-xs font-semibold text-red-600 hover:text-red-700 transition"
                    >
                      Go to cart →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap gap-3 reveal">
            <Link href="/shop" className="btn btn-primary">
              Explore the Shop
            </Link>
            <Link href="/shop" className="btn btn-ghost">
              Shop Retro
            </Link>
            <Link href="/shop" className="btn btn-ghost">
              Shop International
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
