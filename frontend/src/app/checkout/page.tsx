"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import type { CartItem, CartData } from "@/context/CartContext";

type FormState = {
  full_name: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
};

type OrderCreateResponse = {
  order_id?: string | number;
  id?: string | number;
  number?: string | number;
  uuid?: string | number;
  detail?: string;
  error?: string;
};

function apiBase(): string {
  return process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";
}

function money(n: number): string {
  return `৳ ${n.toFixed(2)}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, setCart, clearCart } = useCart();

  const [form, setForm] = useState<FormState>({
    full_name: "",
    phone: "",
    city: "",
    address: "",
    notes: "",
  });

  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ Stable items array (no hooks warning)
  const items = useMemo<CartItem[]>(() => cart?.items ?? [], [cart]);

  const total = useMemo(() => {
    return items.reduce((acc, it) => acc + it.price * it.quantity, 0);
  }, [items]);

  useEffect(() => {
    if (!items.length) router.push("/shop");
  }, [items.length, router]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function refreshCart() {
    try {
      const res = await fetch(`${apiBase()}/api/cart/`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;

      const data = (await res.json()) as CartData;
      setCart(data);
    } catch {
      // ignore in dev
    }
  }

  async function placeCODOrder(): Promise<string> {
    const res = await fetch(`${apiBase()}/api/orders/create-cod/`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: form.full_name,
        phone: form.phone,
        city: form.city,
        address: form.address,
        notes: form.notes,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as OrderCreateResponse;

    if (!res.ok) {
      const msg =
        data.detail ||
        data.error ||
        "Order failed. Please try again (backend rejected the request).";
      throw new Error(msg);
    }

    const orderId = data.order_id ?? data.id ?? data.number ?? data.uuid ?? "";
    return String(orderId);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.full_name || !form.phone || !form.city || !form.address) {
      setError("Fill all required fields.");
      return;
    }

    setPlacing(true);

    try {
      await refreshCart();
      const orderId = await placeCODOrder();
      clearCart();
      router.push(`/checkout/success?order=${encodeURIComponent(orderId)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <main className="wrap section">
      <div className="flex items-end justify-between gap-6 mb-8">
        <div>
          <p className="kicker">CHECKOUT</p>
          <h1 className="h2 mt-2">Cash on Delivery</h1>
          <p className="lead mt-2">
            Bangladesh-ready checkout. Clean. Fast. No nonsense.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* LEFT — FORM */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 card p-7 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Full Name *</label>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                className="form-input"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="form-label">Phone *</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="form-input"
                placeholder="01XXXXXXXXX"
              />
            </div>
          </div>

          <div>
            <label className="form-label">City *</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              className="form-input"
              placeholder="Dhaka / Chattogram / Sylhet..."
            />
          </div>

          <div>
            <label className="form-label">Full Address *</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              className="form-input min-h-27.5"
              placeholder="House, Road, Area..."
            />
          </div>

          <div>
            <label className="form-label">Order Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              className="form-input min-h-22.5"
              placeholder="Size preference / delivery note..."
            />
          </div>

          <div className="card bg-gray-50 border p-4">
            <p className="font-extrabold">Payment Method</p>
            <p className="text-sm text-gray-600 mt-1">Cash on Delivery (COD)</p>
          </div>

          {error ? (
            <p className="text-red-600 text-sm font-semibold">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={placing}
            className="btn btn-primary w-full mt-2"
          >
            {placing ? "Placing order..." : "Place Order"}
          </button>

          <p className="text-xs text-gray-500">
            By placing an order, you agree to our policies (dev placeholder).
          </p>
        </form>

        {/* RIGHT — SUMMARY */}
        <div className="lg:col-span-5">
          <div className="card p-7 sticky top-24">
            <p className="font-extrabold text-lg tracking-tight">
              Order Summary
            </p>

            <div className="mt-6 space-y-4">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="flex items-start justify-between gap-4 text-sm"
                >
                  <p className="line-clamp-2">
                    {it.product_title}{" "}
                    <span className="text-gray-500">× {it.quantity}</span>
                  </p>
                  <p className="font-extrabold shrink-0">
                    {money(it.price * it.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t mt-6 pt-6 flex items-center justify-between">
              <p className="font-extrabold">Total</p>
              <p className="font-extrabold text-red-600 text-lg">
                {money(total)}
              </p>
            </div>

            <div className="mt-4 text-xs text-gray-500">
              Shipping cost can be added later (Dhaka vs outside Dhaka).
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
