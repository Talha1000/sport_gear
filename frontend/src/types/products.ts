export interface Product {
  id: number;
  title: string;
  slug: string;
  price: string;
  discount_price?: string;
  thumbnail?: string;
  season?: string;
  kit_type?: string;
  stock?: number;
  is_active?: boolean;
}
