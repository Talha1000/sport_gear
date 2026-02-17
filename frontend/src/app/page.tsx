import Link from "next/link";
import Image from "next/image";
import HomeClient from "./HomeClient";
import { apiFetch } from "@/lib/api";
import { Product } from "@/types/products";

type ProductWithImages = Product & {
  image?: string;
  thumbnail?: string;
  photo?: string;
  cover?: string;
};

type ProductsResponse = {
  results: ProductWithImages[];
};

async function getDrops(): Promise<ProductsResponse> {
  try {
    return await apiFetch<ProductsResponse>(
      "/api/products/?page_size=12&ordering=-created_at",
    );
  } catch {
    return { results: [] };
  }
}

function money(value?: string | number | null): string {
  if (value === null || value === undefined) return "";
  return `৳ ${value}`;
}

function productImage(p: ProductWithImages): string | null {
  return p.image ?? p.thumbnail ?? p.photo ?? p.cover ?? null;
}

export default async function HomePage() {
  const dropsRes = await getDrops();
  const drops = dropsRes.results;

  const featured = drops[0];
  const featuredImg = featured ? productImage(featured) : null;

  return (
    <main className="bg-white">
      {/* HERO (Video BG) */}
      <section className="hero-surface">
        <div className="hero-video">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/video/hero.jpg"
          >
            <source src="/video/hero.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="hero-tint" />
        <div className="hero-sweep" />

        <div className="hero-content">
          <div className="wrap section">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* COPY */}
              <div className="lg:col-span-6">
                <p className="kicker text-white/70">
                  FOOTBALL JERSEYS • MATCHDAY DROP • 2026
                </p>

                <h1 className="h1 mt-4 text-white">
                  MATCHDAY
                  <span className="block text-red-400">STARTS HERE.</span>
                </h1>

                <p className="lead mt-6 max-w-xl text-white/75">
                  Premium retro & latest kits — clean stitching, sharp print,
                  and an athletic fit. Built to feel like a global sports brand
                  store.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/shop" className="btn btn-primary">
                    Explore Jerseys
                  </Link>
                  <Link href="/shop" className="btn btn-ghost">
                    Shop New Drops
                  </Link>
                </div>

                <div className="mt-10 flex flex-wrap gap-2">
                  <span className="chip">Home</span>
                  <span className="chip">Away</span>
                  <span className="chip">Retro</span>
                  <span className="chip">Club</span>
                  <span className="chip">Country</span>
                  <span className="chip">Player / Fan</span>
                </div>
              </div>

              {/* FEATURED */}
              <div className="lg:col-span-6">
                <div className="glass p-6 card-hover">
                  <div className="flex items-center justify-between">
                    <p className="kicker">FEATURED DROP</p>
                    <span className="chip">Limited Stock</span>
                  </div>

                  <div className="mt-5 prod-media h-440px relative">
                    {featured && featuredImg ? (
                      <>
                        <Image
                          src={featuredImg}
                          alt={featured.title}
                          fill
                          priority
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover"
                        />
                        <div className="prod-overlay" />
                        <div className="overlay-actions">
                          <Link
                            href={`/product/${featured.slug}`}
                            className="btn-mini flex-1 text-center"
                          >
                            View Kit
                          </Link>
                          <Link href="/shop" className="btn-mini">
                            Shop
                          </Link>
                        </div>
                      </>
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-sm text-gray-500">
                        No featured image
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold line-clamp-1">
                      {featured?.title ?? "Premium Football Jerseys"}
                    </p>
                    <p className="price shrink-0">
                      {featured
                        ? money(featured.discount_price ?? featured.price)
                        : ""}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* MARQUEE */}
            <div className="mt-12 marquee-shell">
              <div className="marquee-track text-sm font-extrabold tracking-tight">
                <div className="marquee-group">
                  <span>HOME KITS</span>
                  <span className="text-red-600">•</span>
                  <span>AWAY KITS</span>
                  <span className="text-red-600">•</span>
                  <span>RETRO EDITIONS</span>
                  <span className="text-red-600">•</span>
                  <span>MATCHDAY</span>
                  <span className="text-red-600">•</span>
                  <span>INTERNATIONAL</span>
                  <span className="text-red-600">•</span>
                  <span>TRAINING</span>
                  <span className="text-red-600">•</span>
                </div>
                <div className="marquee-group" aria-hidden>
                  <span>HOME KITS</span>
                  <span className="text-red-600">•</span>
                  <span>AWAY KITS</span>
                  <span className="text-red-600">•</span>
                  <span>RETRO EDITIONS</span>
                  <span className="text-red-600">•</span>
                  <span>MATCHDAY</span>
                  <span className="text-red-600">•</span>
                  <span>INTERNATIONAL</span>
                  <span className="text-red-600">•</span>
                  <span>TRAINING</span>
                  <span className="text-red-600">•</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Client sections: reveal + hover swap + quick add */}
      <HomeClient drops={drops} />
    </main>
  );
}
