import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductClient from "./product-client";
import { apiFetch } from "@/lib/api";
import { Product } from "@/types/products";

type ProductWithImages = Product & {
  image?: string | null;
  thumbnail?: string | null;
  photo?: string | null;
  cover?: string | null;

  hover_image?: string | null;
  secondary_image?: string | null;
  image2?: string | null;

  images?: string[] | null;

  // These may NOT exist in your backend serializer yet
  stock?: number | null;
  is_active?: boolean | null;
};

type ProductsResponse = {
  results: ProductWithImages[];
};

function apiBase(): string {
  return process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";
}

/** always returns absolute URL if possible */
function fullImageUrl(path?: string | null): string | null {
  if (!path) return null;
  const p = String(path).trim();
  if (!p) return null;
  if (p.startsWith("http://") || p.startsWith("https://")) return p;
  if (p.startsWith("/")) return `${apiBase()}${p}`;
  return `${apiBase()}/${p}`;
}

function primaryImage(p: ProductWithImages): string | null {
  return (
    fullImageUrl(p.image) ??
    fullImageUrl(p.thumbnail) ??
    fullImageUrl(p.photo) ??
    fullImageUrl(p.cover) ??
    null
  );
}

function secondaryImage(p: ProductWithImages): string | null {
  return (
    fullImageUrl(p.hover_image) ??
    fullImageUrl(p.secondary_image) ??
    fullImageUrl(p.image2) ??
    null
  );
}

function money(value?: string | number | null): string {
  if (value === null || value === undefined) return "";
  return `৳ ${value}`;
}

function buildGallery(product: ProductWithImages): string[] {
  const img1 = primaryImage(product);
  const img2 = secondaryImage(product);

  const gallery: string[] = [];
  if (img1) gallery.push(img1);
  if (img2 && img2 !== img1) gallery.push(img2);

  if (Array.isArray(product.images)) {
    for (const u of product.images) {
      const full = fullImageUrl(u);
      if (full && !gallery.includes(full)) gallery.push(full);
    }
  }
  return gallery;
}

async function getProduct(slug: string): Promise<ProductWithImages | null> {
  // 1) Try detail endpoint
  try {
    const p = await apiFetch<ProductWithImages>(`/api/products/${slug}/`);
    if (p?.slug) return p;
  } catch {}

  // 2) Fallback list search
  try {
    const res = await apiFetch<ProductsResponse | ProductWithImages[]>(
      `/api/products/?page_size=200&ordering=-created_at`,
    );
    const list = Array.isArray(res) ? res : res.results;
    return list.find((x) => x.slug === slug) ?? null;
  } catch {
    return null;
  }
}

async function getRelated(
  product: ProductWithImages,
): Promise<ProductWithImages[]> {
  try {
    const res = await apiFetch<ProductsResponse | ProductWithImages[]>(
      `/api/products/?page_size=12&ordering=-created_at`,
    );
    const list = Array.isArray(res) ? res : res.results;
    return list.filter((p) => p.slug !== product.slug).slice(0, 4);
  } catch {
    return [];
  }
}

/** stock: if backend didn't send stock, return null (unknown) */
function safeStock(product: ProductWithImages): number | null {
  if (typeof product.stock === "number") return product.stock;
  if (product.stock === null || product.stock === undefined) return null;
  const n = Number(product.stock);
  return Number.isFinite(n) ? n : null;
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await getProduct(slug);
  if (!product) notFound();

  const gallery = buildGallery(product);
  const related = await getRelated(product);

  const stock = safeStock(product); // ✅ null if not provided
  const isActive =
    typeof product.is_active === "boolean" ? product.is_active : true;

  const priceNow = product.discount_price ?? product.price;

  return (
    <main className="bg-white pdp-safe-bottom">
      {/* Breadcrumb */}
      <div className="wrap pt-8">
        <div className="flex items-center gap-2 text-sm">
          <Link
            href="/"
            className="text-gray-600 hover:text-red-600 transition"
          >
            Home
          </Link>
          <span className="text-gray-400">/</span>
          <Link
            href="/shop"
            className="text-gray-600 hover:text-red-600 transition"
          >
            Shop
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900 font-semibold line-clamp-1">
            {product.title}
          </span>
        </div>
      </div>

      {/* PDP */}
      <section className="wrap section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT */}
          <div className="lg:col-span-7">
            <ProductClient
              mode="gallery"
              product={{
                id: product.id,
                slug: product.slug,
                title: product.title,
                season: product.season ?? "",
                price: Number(product.price ?? 0),
                discount_price:
                  product.discount_price !== null &&
                  product.discount_price !== undefined
                    ? Number(product.discount_price)
                    : null,
                stock: stock ?? 0, // ProductClient expects a number
                is_active: isActive,
                images: gallery,
              }}
            />
          </div>

          {/* RIGHT */}
          <div className="lg:col-span-5">
            <div className="card p-6 md:p-7 sticky top-24">
              <p className="kicker">SPORTS GEAR • FOOTBALL</p>

              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-3">
                {product.title}
              </h1>

              <div className="mt-3 flex items-end justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <p className="text-2xl font-extrabold text-red-600">
                    {money(priceNow)}
                  </p>
                  {product.discount_price ? (
                    <p className="text-sm text-gray-500 line-through">
                      {money(product.price)}
                    </p>
                  ) : null}
                </div>

                {/* ✅ Stock badge that doesn't lie */}
                <span className="chip">
                  {stock === null
                    ? "Stock: Not set"
                    : stock > 0
                      ? "In Stock"
                      : "Out of Stock"}
                </span>
              </div>

              {!isActive ? (
                <p className="mt-3 text-sm text-red-600 font-semibold">
                  This product is inactive (admin disabled).
                </p>
              ) : (
                <p className="mt-3 text-sm text-gray-600">
                  Premium finish • Matchday ready • Clean stitching
                </p>
              )}

              <div className="mt-6">
                <ProductClient
                  mode="buy"
                  product={{
                    id: product.id,
                    slug: product.slug,
                    title: product.title,
                    season: product.season ?? "",
                    price: Number(product.price ?? 0),
                    discount_price:
                      product.discount_price !== null &&
                      product.discount_price !== undefined
                        ? Number(product.discount_price)
                        : null,
                    stock: stock ?? 0,
                    is_active: isActive,
                    images: gallery,
                  }}
                />
              </div>
            </div>

            {/* Brand shot */}
            {gallery.length > 0 ? (
              <div className="mt-6 card p-6">
                <p className="kicker">BRAND SHOT</p>

                {/* ✅ guaranteed height even if your tailwind class is missing */}
                <div
                  className="mt-4 relative overflow-hidden rounded-3xl border"
                  style={{ height: 240 }}
                >
                  <Image
                    src={gallery[0]}
                    alt={product.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover"
                    priority
                    unoptimized
                  />
                  <div className="prod-overlay" />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="wrap section border-t">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="kicker">STYLE</p>
            <h2 className="h2 mt-2">Complete the look</h2>
            <p className="lead mt-2">
              Pair it with other matchday favorites — clean, premium, ready.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-red-600 hover:text-red-700 transition"
          >
            Browse more →
          </Link>
        </div>

        <div className="mt-8 related-rail">
          {related.map((p) => {
            const img = primaryImage(p);
            const href = `/product/${p.slug}`;
            const now = p.discount_price ?? p.price;

            return (
              <div key={p.id} className="card card-hover p-4 prod-card">
                <Link href={href} className="block">
                  <div
                    className="relative overflow-hidden rounded-3xl border"
                    style={{ height: 260 }}
                  >
                    {img ? (
                      <>
                        <Image
                          src={img}
                          alt={p.title}
                          fill
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover"
                          unoptimized
                        />
                        <div className="prod-overlay" />
                      </>
                    ) : (
                      <div className="h-full w-full grid place-items-center text-sm text-gray-500">
                        No image
                      </div>
                    )}
                  </div>
                </Link>

                <Link href={href} className="block mt-3">
                  <p className="text-sm font-semibold leading-snug line-clamp-2">
                    {p.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{p.season ?? ""}</p>
                </Link>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="price">{money(now)}</p>
                  <Link
                    href={href}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 transition"
                  >
                    View →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="h-12" />
    </main>
  );
}
