import type { Product, ProductCategory } from "@/lib/types";

// The product types live in src/lib/types.ts. They are re-exported here for the inventory pages.
export type { ProductCategory };
export type ContainerStyle = NonNullable<Product["container_style"]>;

export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  refill: "Refill",
  new_with_water: "New container with water",
  new_container: "Empty new container",
  addon: "Add-on",
};

export const STYLE_LABEL: Record<ContainerStyle, string> = {
  slim: "Slim",
  round: "Round",
};