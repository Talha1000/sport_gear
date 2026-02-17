"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ShopProduct } from "./page";

const FILTERS = [
  "All",
  "Home Kits",
  "Away Kits",
  "Retro Editions",
  "Club Kits",
  "International",
  "Training",
] as const;

const SORTS = [
  { label: "Featured", value: "featured" },
  { label: "Price: Low → High", value: "low" },
  { label: "Price: High → Low", value: "high" },
  { label: "Newest", value: "new" },
] as const;

type Filter = (typeof FILTERS)[number];
type Sort = (typeof SORTS)[number]["value"];

function money(value: string | null | undefined): string {
  if (!value) return "";
  return `৳ ${value}`;
}

function badgeFor(p: ShopProduct): string | null {
  if (p.discount_price) return "Sale";
  const kt = (p.kit_type ?? "").toLowerCase();
  if (kt === "home") return "Home";
  if (kt === "away") return "Away";
  if (kt === "retro") return "Retro";
  if (kt === "training") return "Training";
  return null;
}

function imageSrc(p: ShopProduct): string | null {
  // Backend already returns absolute thumbnail for your example
  if (p.thumbnail && p.thumbnail.trim()) return p.thumbnail.trim();
  return null;
}

function priceNow(p: ShopProduct): string {
  return p.discount_price ?? p.price ?? "";
}

function toNumber(x: string | null | undefined): number {
  const n = Number(x ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function matchesFilter(p: ShopProduct, filter: Filter): boolean {
  if (filter === "All") return true;

  const kit = (p.kit_type ?? "").toLowerCase();
  const teamType = (p.team?.team_type ?? "").toLowerCase();

  if (filter === "Home Kits") return kit === "home";
  if (filter === "Away Kits") return kit === "away";
  if (filter === "Retro Editions") return kit === "retro";
  if (filter === "Training") return kit === "training";
  if (filter === "Club Kits") return teamType === "club";
  if (filter === "International") return teamType === "country";

  return true;
}

export default function ShopClient({
  initialProducts,
}: {
  initialProducts: ShopProduct[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [sort, setSort] = useState<Sort>("featured");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    let list = initialProducts.slice();

    // Search
    if (q) {
      list = list.filter((p) => (p.title ?? "").toLowerCase().includes(q));
    }

    // Filter
    list = list.filter((p) => matchesFilter(p, filter));

    // Sort
    if (sort === "low") {
      list.sort((a, b) => toNumber(priceNow(a)) - toNumber(priceNow(b)));
    } else if (sort === "high") {
      list.sort((a, b) => toNumber(priceNow(b)) - toNumber(priceNow(a)));
    } else if (sort === "new") {
      // if you don't have created_at in API, this is a solid dev default
      list.sort((a, b) => b.id - a.id);
    } else {
      // featured: keep backend order (already newest if your ordering works)
      // no-op
    }

    return list;
  }, [initialProducts, query, filter, sort]);

  return (
    <main className="bg-white">
      {/* Hero strip */}
      <section className="wrap pt-10 pb-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="kicker">SHOP</p>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-2">
              Football Jerseys
            </h1>
            <p className="lead mt-3 max-w-2xl">
              Clean. Aggressive. Premium. Built for the matchday mindset.
            </p>
          </div>

          <div className="card p-4 flex items-center gap-4">
            <div className="text-sm">
              <p className="font-extrabold">Delivery Ready</p>
              <p className="text-gray-600">Bangladesh (Dev mode)</p>
            </div>
            <span className="chip">COD Later</span>
          </div>
        </div>
      </section>

      {/* Sticky premium filter */}
      {/* NOTE: top-16 keeps it below your Navbar. z-30 avoids weird overlay issues. */}
      <section className="sticky top-16 z-30 bg-white/80 backdrop-blur-xl border-y shadow-sm">
        <div className="wrap py-2 flex flex-col md:flex-row md:items-center gap-2">
          {/* Search */}
          <div className="flex-1">
            <div className="card px-3 py-2 flex items-center gap-2 rounded-xl">
              <div className="h-7 w-7 rounded-lg border flex items-center justify-center text-xs font-bold text-red-600">
                S
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full outline-none bg-transparent text-sm placeholder:text-gray-400"
                placeholder="Search jerseys..."
              />
            </div>
          </div>

          {/* Sort + “Filters” button */}
          <div className="flex gap-2">
            <div className="card px-2 py-2 rounded-xl">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="text-sm font-medium outline-none bg-transparent"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn btn-ghost px-3 py-2 text-sm rounded-xl"
              onClick={() => {
                // optional later: open a real filter drawer
                // for now: cycle quickly
                const idx = FILTERS.indexOf(filter);
                const next = FILTERS[(idx + 1) % FILTERS.length];
                setFilter(next);
              }}
            >
              Filters
            </button>
          </div>
        </div>

        {/* Filter pills */}
        <div className="wrap pb-2">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {FILTERS.map((f) => {
              const active = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={[
                    "chip text-xs px-3 py-1 whitespace-nowrap transition rounded-full",
                    active
                      ? "border-red-500 text-red-600"
                      : "hover:border-red-300",
                  ].join(" ")}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product grid */}
      <section className="wrap section">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="kicker">CATALOG</p>
            <h2 className="h2 mt-2">Browse jerseys</h2>
            <p className="lead mt-2">
              Live data from Django API — same premium layout.
            </p>
          </div>

          <p className="text-sm font-semibold text-gray-600">
            {items.length} items
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map((p) => {
            const href = `/product/${p.slug}`;
            const img = imageSrc(p);
            const badge = badgeFor(p);

            return (
              <Link
                key={p.id}
                href={href}
                className="card card-hover p-4 prod-card block"
              >
                <div className="swap-media h-320px relative">
                  {img ? (
                    <Image
                      src={img}
                      alt={p.title}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover swap-img primary"
                      priority={p.id <= 4}
                    />
                  ) : (
                    <div className="h-full w-full grid place-items-center text-sm text-gray-500">
                      No image yet
                    </div>
                  )}

                  <div className="prod-overlay" />

                  {badge ? (
                    <div className="absolute left-3 top-3">
                      <span className="chip border-white/40 text-white bg-black/40">
                        {badge}
                      </span>
                    </div>
                  ) : null}
                </div>

                <div className="mt-4">
                  <p className="text-sm font-semibold leading-snug line-clamp-2">
                    {p.title}
                  </p>

                  <p className="text-xs text-gray-500 mt-1">
                    {p.season ?? ""}
                    {p.team?.name ? ` • ${p.team.name}` : ""}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="price">{money(priceNow(p))}</p>
                    <span className="text-xs font-semibold text-red-600">
                      View →
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {p.kit_type ? (
                      <span className="chip">{p.kit_type}</span>
                    ) : null}
                    {p.team?.team_type ? (
                      <span className="chip">
                        {p.team.team_type === "club" ? "Club" : "International"}
                      </span>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 card p-10 text-center">
          <p className="kicker">NEXT</p>
          <p className="text-2xl md:text-3xl font-extrabold tracking-tight mt-2">
            Next upgrades:
            <span className="block text-red-600">
              real filters • pagination • category pages
            </span>
          </p>
          <p className="text-sm text-gray-600 mt-3">
            Your design stays the same — only the data layer improves.
          </p>
          <div className="mt-6 flex justify-center gap-3 flex-wrap">
            <Link href="/" className="btn btn-ghost">
              Back to Home
            </Link>
            <Link href="/shop" className="btn btn-primary">
              Refresh Shop
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
