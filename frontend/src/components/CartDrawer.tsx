"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCartUI } from "@/context/CartContext";

type CartItem = {
  id: number;
  product_id: number;
  title: string;
  price: number;
  quantity: number;
  image?: string | null;
};

type CartResponse = {
  items: CartItem[];
  subtotal: number;
};

function apiBase(): string {
  return process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";
}

function money(n: number): string {
  return `৳ ${n.toFixed(2)}`;
}

function normalizeCart(data: unknown): CartResponse {
  if (!data || typeof data !== "object") return { items: [], subtotal: 0 };
  const obj = data as Record<string, unknown>;

  const itemsRaw =
    (obj.items as unknown[]) ||
    (obj.results as unknown[]) ||
    (obj.cart_items as unknown[]) ||
    [];

  const items: CartItem[] = Array.isArray(itemsRaw)
    ? (itemsRaw
        .map((x) => {
          if (!x || typeof x !== "object") return null;
          const it = x as Record<string, unknown>;

          const qty = Number(it.quantity ?? 1);
          const price = Number(it.price ?? it.unit_price ?? 0);

          return {
            id: Number(it.id ?? it.item_id ?? 0),
            product_id: Number(it.product_id ?? (it.product as number) ?? 0),
            title: String(it.title ?? it.product_title ?? it.name ?? "Item"),
            price: Number.isFinite(price) ? price : 0,
            quantity: Number.isFinite(qty) ? qty : 1,
            image: (it.image as string) ?? null,
          };
        })
        .filter(Boolean) as CartItem[])
    : [];

  const subtotal =
    Number(obj.subtotal ?? obj.total ?? obj.total_price ?? 0) || 0;

  return { items, subtotal };
}

async function fetchCart(): Promise<CartResponse> {
  const res = await fetch(`${apiBase()}/api/cart/`, {
    method: "GET",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Cart fetch failed: ${res.status}`);
  const data: unknown = await res.json();
  return normalizeCart(data);
}

export default function CartDrawer() {
  const { isCartOpen, closeCart } = useCartUI();

  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState<CartResponse>({ items: [], subtotal: 0 });
  const [error, setError] = useState<string | null>(null);

  // Load cart ONLY when opening
  useEffect(() => {
    if (!isCartOpen) return;

    let cancelled = false;

    // ✅ avoid the dev warning by batching updates into one microtask
    queueMicrotask(() => {
      if (cancelled) return;
      setLoading(true);
      setError(null);
    });

    fetchCart()
      .then((data) => {
        if (cancelled) return;
        setCart(data);
        setError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Cart is unavailable (dev). Start backend or fix API_BASE.");
        setCart({ items: [], subtotal: 0 });
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isCartOpen]);

  const count = useMemo(
    () => cart.items.reduce((s, x) => s + x.quantity, 0),
    [cart.items],
  );

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-90">
      <button
        aria-label="Close cart"
        onClick={closeCart}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
      />

      <aside className="fixed right-0 top-0 h-full w-[min(92vw,420px)] bg-white shadow-2xl border-l">
        <div className="h-16 px-5 flex items-center justify-between border-b">
          <p className="text-base font-extrabold tracking-tight">
            Cart <span className="text-gray-500">({count})</span>
          </p>
          <button type="button" onClick={closeCart} className="btn-mini">
            Close
          </button>
        </div>

        <div className="p-5 h-[calc(100vh-64px)] overflow-auto">
          {loading ? (
            <p className="text-sm text-gray-600">Loading cart…</p>
          ) : error ? (
            <div className="card p-4">
              <p className="text-sm font-bold text-gray-900">{error}</p>
              <p className="text-xs text-gray-500 mt-2">
                Backend expected at{" "}
                <b>
                  {process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000"}
                </b>
              </p>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="card p-4">
              <p className="text-sm font-bold">Your cart is empty.</p>
              <p className="text-sm text-gray-600 mt-1">
                Add a kit to see it here.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="btn btn-primary w-full mt-4"
              >
                Shop Jerseys
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cart.items.map((it) => (
                  <div key={it.id} className="card p-4">
                    <p className="font-extrabold text-sm line-clamp-1">
                      {it.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Qty {it.quantity} • {money(it.price)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 card p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-extrabold">Subtotal</p>
                  <p className="text-sm font-extrabold text-red-600">
                    {money(cart.subtotal)}
                  </p>
                </div>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn btn-primary w-full mt-4"
                >
                  Checkout
                </Link>
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="btn btn-ghost w-full mt-3"
                >
                  View Cart
                </Link>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
