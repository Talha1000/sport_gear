"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

type Props = {
  title: string;
  images: string[];
  fallbackLabel: string;
};

export default function ProductGallery({
  title,
  images,
  fallbackLabel,
}: Props) {
  const list = useMemo(() => images.filter(Boolean), [images]);
  const [active, setActive] = useState(0);

  const main = list[active];

  return (
    <div className="card p-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* thumbs */}
        <div className="md:col-span-2 order-2 md:order-1">
          <div className="grid grid-cols-6 md:grid-cols-1 gap-3">
            {list.length ? (
              list.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActive(idx)}
                  className={`relative aspect-square rounded-xl overflow-hidden border transition ${
                    idx === active
                      ? "border-red-600"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  aria-label={`View image ${idx + 1}`}
                >
                  <Image
                    src={src}
                    alt={`${title} thumbnail ${idx + 1}`}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))
            ) : (
              <div className="text-xs text-gray-500">{fallbackLabel}</div>
            )}
          </div>
        </div>

        {/* main */}
        <div className="md:col-span-10 order-1 md:order-2">
          <div className="relative aspect-4/5 rounded-2xl overflow-hidden bg-gray-100">
            {main ? (
              <Image
                src={main}
                alt={title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 60vw"
                className="object-cover"
              />
            ) : (
              <div className="h-full w-full grid place-items-center text-sm text-gray-500">
                {fallbackLabel}
              </div>
            )}

            {/* subtle overlay to keep it premium */}
            <div className="absolute inset-0 pointer-events-none bg-linear-to-t from-black/10 via-transparent to-transparent" />
          </div>
        </div>
      </div>
    </div>
  );
}
