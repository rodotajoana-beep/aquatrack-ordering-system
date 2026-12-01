import {
  CATEGORY_LABEL,
  STYLE_LABEL,
  type ContainerStyle,
  type ProductCategory,
} from "@/lib/inventory";

const CATEGORIES = Object.keys(CATEGORY_LABEL) as ProductCategory[];
const STYLES = Object.keys(STYLE_LABEL) as ContainerStyle[];

const MAX_NAME = 120;
const MAX_DESCRIPTION = 500;
const MAX_PRICE = 100000;
const MAX_STOCK = 100000;
const MAX_SORT = 10000;

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function parseName(v: unknown): Parsed<string> {
  const message = `Name must be 1 to ${MAX_NAME} characters.`;
  if (typeof v !== "string") return fail(message);
  const name = v.trim();
  if (name.length < 1 || name.length > MAX_NAME) return fail(message);
  return { ok: true, value: name };
}

function parseDescription(v: unknown): Parsed<string | null> {
  if (v === undefined || v === null) return { ok: true, value: null };
  if (typeof v !== "string") return fail("Description must be text.");
  const text = v.trim();
  if (text.length > MAX_DESCRIPTION) {
    return fail(`Description must be at most ${MAX_DESCRIPTION} characters.`);
  }
  return { ok: true, value: text === "" ? null : text };
}

function parseWhole(v: unknown, label: string, max: number): Parsed<number> {
  if (typeof v !== "number" || !Number.isInteger(v)) {
    return fail(`${label} must be a whole number.`);
  }
  if (v < 0 || v > max) return fail(`${label} must be between 0 and ${max}.`);
  return { ok: true, value: v };
}

// What the database gets when a product is added. Names match the table columns.
export type NewProduct = {
  name: string;
  description: string | null;
  category: ProductCategory;
  container_style: ContainerStyle | null;
  price: number;
  stock: number;
  sort_order: number;
  unlocks_addons: boolean;
};

export function parseNewProduct(body: unknown): Parsed<NewProduct> {
  if (!isRecord(body)) return fail("Request body must be a JSON object.");

  const name = parseName(body.name);
  if (!name.ok) return name;
  const description = parseDescription(body.description);
  if (!description.ok) return description;

  if (typeof body.category !== "string" || !CATEGORIES.includes(body.category as ProductCategory)) {
    return fail("Choose a valid category.");
  }
  const category = body.category as ProductCategory;

  let containerStyle: ContainerStyle | null = null;
  const style = body.containerStyle;
  if (style !== undefined && style !== null && style !== "") {
    if (typeof style !== "string" || !STYLES.includes(style as ContainerStyle)) {
      return fail("Style must be slim or round.");
    }
    containerStyle = style as ContainerStyle;
  }

  const price = parseWhole(body.price, "Price", MAX_PRICE);
  if (!price.ok) return price;
  const stock = parseWhole(body.stock, "Stock", MAX_STOCK);
  if (!stock.ok) return stock;
  const sortOrder = parseWhole(body.sortOrder, "Sort order", MAX_SORT);
  if (!sortOrder.ok) return sortOrder;

  return {
    ok: true,
    value: {
      name: name.value,
      description: description.value,
      category,
      container_style: containerStyle,
      price: price.value,
      stock: stock.value,
      sort_order: sortOrder.value,
      // Matches the existing products: only refills and containers with water unlock add-ons.
      unlocks_addons: category === "refill" || category === "new_with_water",
    },
  };
}

// What the database gets when a product is edited. Category and style cannot be changed.
export type ProductChanges = {
  name?: string;
  description?: string | null;
  price?: number;
  stock?: number;
  sort_order?: number;
  is_active?: boolean;
};

const EDITABLE = ["name", "description", "price", "stock", "sortOrder", "isActive"];

export function parseProductUpdate(body: unknown): Parsed<ProductChanges> {
  if (!isRecord(body)) return fail("Request body must be a JSON object.");

  for (const key of Object.keys(body)) {
    if (!EDITABLE.includes(key)) return fail(`"${key}" cannot be changed.`);
  }

  const changes: ProductChanges = {};

  if (body.name !== undefined) {
    const r = parseName(body.name);
    if (!r.ok) return r;
    changes.name = r.value;
  }
  if (body.description !== undefined) {
    const r = parseDescription(body.description);
    if (!r.ok) return r;
    changes.description = r.value;
  }
  if (body.price !== undefined) {
    const r = parseWhole(body.price, "Price", MAX_PRICE);
    if (!r.ok) return r;
    changes.price = r.value;
  }
  if (body.stock !== undefined) {
    const r = parseWhole(body.stock, "Stock", MAX_STOCK);
    if (!r.ok) return r;
    changes.stock = r.value;
  }
  if (body.sortOrder !== undefined) {
    const r = parseWhole(body.sortOrder, "Sort order", MAX_SORT);
    if (!r.ok) return r;
    changes.sort_order = r.value;
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") return fail("Active must be true or false.");
    changes.is_active = body.isActive;
  }

  if (Object.keys(changes).length === 0) return fail("Nothing to update.");
  return { ok: true, value: changes };
}