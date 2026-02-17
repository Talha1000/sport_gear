import Link from "next/link";
import Image from "next/image";

type DemoProduct = {
  id: number;
  slug: string;
  title: string;
  season: string;
  price: number;
  badge?: string;
  primary: string;
  secondary?: string;
  tags: string[]; // categories
};

const DEMO: DemoProduct[] = [
  {
    id: 1,
    slug: "argentina-home-jersey-2024",
    title: "Argentina Home Jersey 2024",
    season: "2024",
    price: 2990,
    badge: "New Drop",
    primary: "/demo/argentina-front.jpg",
    secondary: "/demo/argentina-back.jpg",
    tags: ["Home Kits", "International"],
  },
  {
    id: 2,
    slug: "barcelona-away-2024-25",
    title: "Barcelona Away Jersey 2024/25",
    season: "2024/25",
    price: 3290,
    badge: "Away",
    primary: "/demo/barca-front.jpg",
    secondary: "/demo/barca-back.jpg",
    tags: ["Away Kits", "Club Kits"],
  },
  {
    id: 3,
    slug: "real-madrid-home-2024-25",
    title: "Real Madrid Home Jersey 2024/25",
    season: "2024/25",
    price: 3490,
    badge: "Best Seller",
    primary: "/demo/madrid-front.jpg",
    secondary: "/demo/madrid-back.jpg",
    tags: ["Home Kits", "Club Kits"],
  },
  {
    id: 4,
    slug: "argentina-world-cup-2026",
    title: "Argentina World Cup Home Kit 2026",
    season: "2026",
    price: 900,
    badge: "Retro",
    primary: "/demo/worldcup-front.jpg",
    secondary: "/demo/worldcup-back.jpg",
    tags: ["Retro Editions", "International"],
  },
];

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

export default function ShopPage() {
  // This page is “show only” for now. We’ll connect real API later.
  // The structure is built to be production-ready once API comes in.

  return (
    <main className="bg-white">
      {/* Top nav bar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b">
        <div className="wrap h-16 flex items-center justify-between">
          <Link href="/" className="text-lg font-extrabold tracking-tight">
            <span className="text-red-600">SPORTS</span>{" "}
            <span className="text-gray-900">GEAR</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
            <Link href="/shop" className="hover:text-red-600 transition">
              Shop
            </Link>
            <Link href="/shop" className="hover:text-red-600 transition">
              New Drops
            </Link>
            <Link href="/" className="hover:text-red-600 transition">
              Home
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/" className="btn btn-ghost hidden sm:inline-flex">
              Back
            </Link>
            <Link href="/shop" className="btn btn-primary">
              Jerseys
            </Link>
          </div>
        </div>
      </header>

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

      {/* Sticky filter / search bar (premium) */}
      <section className="sticky top-16 z-40 bg-white/95 backdrop-blur border-y">
        <div className="wrap py-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="card p-3 flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl border flex items-center justify-center font-extrabold text-red-600">
                S
              </div>
              <input
                className="w-full outline-none bg-transparent text-sm"
                placeholder="Search jerseys (club, country, season)..."
              />
            </div>
          </div>

          {/* Sort */}
          <div className="flex gap-3">
            <div className="card p-3">
              <select className="text-sm font-semibold outline-none bg-transparent">
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn btn-ghost">Filters</button>
          </div>
        </div>

        {/* Filter pills */}
        <div className="wrap pb-4">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {FILTERS.map((f) => (
              <button
                key={f}
                className="chip whitespace-nowrap hover:border-red-300 transition"
                type="button"
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product grid */}
      <section className="wrap section">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="kicker">CURATED</p>
            <h2 className="h2 mt-2">Featured picks</h2>
            <p className="lead mt-2">
              This is demo data — we will connect API later without changing
              design.
            </p>
          </div>

          <p className="text-sm font-semibold text-gray-600">
            {DEMO.length} items
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {DEMO.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.slug}`}
              className="card card-hover p-4 prod-card block"
            >
              <div className="swap-media h-320px relative">
                <Image
                  src={p.primary}
                  alt={p.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover swap-img primary"
                />
                {p.secondary ? (
                  <Image
                    src={p.secondary}
                    alt={`${p.title} alternate`}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover swap-img secondary"
                  />
                ) : null}

                <div className="prod-overlay" />

                {/* Badge */}
                {p.badge ? (
                  <div className="absolute left-3 top-3">
                    <span className="chip border-white/40 text-white bg-black/40">
                      {p.badge}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="mt-4">
                <p className="text-sm font-semibold leading-snug line-clamp-2">
                  {p.title}
                </p>
                <p className="text-xs text-gray-500 mt-1">{p.season}</p>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="price">৳ {p.price}.00</p>
                  <span className="text-xs font-semibold text-red-600">
                    View →
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {p.tags.slice(0, 2).map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 card p-10 text-center">
          <p className="kicker">NEXT</p>
          <p className="text-2xl md:text-3xl font-extrabold tracking-tight mt-2">
            More sections coming:
            <span className="block text-red-600">
              Accessories • Boots • Training Wear
            </span>
          </p>
          <p className="text-sm text-gray-600 mt-3">
            We’ll build these after checkout flow is done.
          </p>
          <div className="mt-6 flex justify-center gap-3 flex-wrap">
            <Link href="/" className="btn btn-ghost">
              Back to Home
            </Link>
            <Link href="/shop" className="btn btn-primary">
              Keep Browsing
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
