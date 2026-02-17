"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

/* =======================
   TYPES
======================= */

export type CartItem = {
  id: number;
  product_title: string;
  price: number;
  quantity: number;
};

export type CartData = {
  items: CartItem[];
};

type CartContextType = {
  cart: CartData | null;
  setCart: (cart: CartData | null) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

/* =======================
   CONTEXT
======================= */

const CartContext = createContext<CartContextType | undefined>(undefined);

/* =======================
   PROVIDER
======================= */

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartData | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  function openCart() {
    setIsCartOpen(true);
  }

  function closeCart() {
    setIsCartOpen(false);
  }

  function clearCart() {
    setCart(null);
  }

  // Load cart from backend
  useEffect(() => {
    async function loadCart() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE}/api/cart/`,
          {
            credentials: "include",
          },
        );

        if (!res.ok) return;

        const data: CartData = await res.json();
        setCart(data);
      } catch {
        // silently fail in dev
      }
    }

    loadCart();
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        setCart,
        clearCart,
        isCartOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

/* =======================
   HOOKS
======================= */

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}

/* Backward compatibility for UI-only */
export function useCartUI() {
  const { isCartOpen, openCart, closeCart } = useCart();
  return { isCartOpen, openCart, closeCart };
}
