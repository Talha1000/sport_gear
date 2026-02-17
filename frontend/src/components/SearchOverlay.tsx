"use client";

import { useEffect } from "react";

type Props = {
  onClose: () => void;
};

export default function SearchOverlay({ onClose }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-90 bg-black/70 backdrop-blur-sm flex justify-center pt-24">
      <div className="card w-full max-w-2xl p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-extrabold">Search</p>
          <button onClick={onClose} className="btn-mini">
            Close
          </button>
        </div>

        <div className="mt-4 card p-4">
          <input
            autoFocus
            placeholder="Search jerseys, clubs, countries..."
            className="w-full outline-none bg-transparent text-sm"
          />
        </div>

        <p className="text-xs text-gray-500 mt-4">
          Press <strong>ESC</strong> to close
        </p>
      </div>
    </div>
  );
}
