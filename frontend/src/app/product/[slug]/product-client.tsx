"use client";

import { useState } from "react";
import Image from "next/image";
import { useCartUI } from "@/context/CartContext";

type ClientProduct = {
  id: number;
  slug: string;
  title: string;
  season: string;
  price: number;
  discount_price: number | null;
  stock: number;
  is_active: boolean;
  images: string[];
};

export default function ProductClient({
  product,
  mode,
}: {
  product: ClientProduct;
  mode: "gallery" | "buy";
}) {
  const [active, setActive] = useState(0);
  const { openCart } = useCartUI();

  if (mode === "gallery") {
    return (
      <div>
        <div className="relative w-full h-520px rounded-2xl overflow-hidden bg-gray-100">
          {product.images[active] ? (
            <Image
              src={product.images[active]}
              alt={product.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No image
            </div>
          )}
        </div>

        {product.images.length > 1 && (
          <div className="mt-4 flex gap-3">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`relative w-20 h-20 rounded-lg overflow-hidden border ${
                  i === active ? "border-red-500" : "border-gray-200"
                }`}
              >
                <Image src={img} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (mode === "buy") {
    return (
      <div className="space-y-4">
        <button
          disabled={product.stock <= 0}
          className="btn btn-primary w-full"
          onClick={openCart}
        >
          {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    );
  }

  return null;
}
