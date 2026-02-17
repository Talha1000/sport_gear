// src/app/shop/page.tsx
import ShopClient from "./ShopClient";
import { apiFetch } from "@/lib/api";

type Team = {
  id: number;
  name: string;
  slug: string;
  team_type: "club" | "country";
};

type Category = { id: number; name: string; slug: string };
type Brand = { id: number; name: string; slug: string };

export type ShopProduct = {
  id: number;
  title: string;
  slug: string;
  price: string; // backend sends string
  discount_price: string | null;
  thumbnail: string | null;
  season: string | null;
  kit_type: "home" | "away" | "retro" | "training" | string | null;
  category: Category | null;
  brand: Brand | null;
  team: Team | null;
};

type ProductsResponse =
  | {
      count: number;
      next: string | null;
      previous: string | null;
      results: ShopProduct[];
    }
  | ShopProduct[];

async function getProducts(): Promise<ShopProduct[]> {
  try {
    const res = await apiFetch<ProductsResponse>(
      "/api/products/?page_size=200&ordering=-created_at",
    );
    return Array.isArray(res) ? res : res.results;
  } catch {
    return [];
  }
}

export default async function ShopPage() {
  const products = await getProducts();

  return <ShopClient initialProducts={products} />;
}
