export type ProductCategory = "refill" | "new_with_water" | "new_container" | "addon";
export type ContainerStyle = "slim" | "round";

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