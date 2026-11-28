export type ProductCategory = "refill" | "new_container" | "new_with_water" | "addon";

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  is_active: boolean;
  category: ProductCategory;
  container_style: "slim" | "round" | null;
  unlocks_addons: boolean;
  image_url: string | null;
  sort_order: number;
};