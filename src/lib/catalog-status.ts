/**
 * Storefront display status flags.
 * Flip these back when drops restock or categories launch.
 */

const COMING_SOON_SLUGS = new Set([
  "baggy-jeans",
  "polos",
  "polo",
  "polo-shirts",
  "shirts",
  "shirt",
  "cargos",
  "cargoes",
  "joggers",
]);

export function isComingSoonCategory(slug?: string, name?: string): boolean {
  const s = (slug || "").trim().toLowerCase();
  if (COMING_SOON_SLUGS.has(s)) return true;
  const n = (name || "").trim().toLowerCase();
  return (
    n.includes("baggy jean") ||
    n.includes("polo") ||
    n === "shirts" ||
    n === "shirt" ||
    n.includes("cargo") ||
    n.includes("jogger")
  );
}

/** Products that are live and in-stock even while older catalog items are marked sold out. */
const IN_STOCK_PRODUCT_SLUGS = new Set(["doomsday-tee"]);

/** Marks all currently listed products as sold out on storefront cards & PDPs. */
export const ALL_PRODUCTS_SOLD_OUT = true;

export function isProductForcedSoldOut(slug?: string): boolean {
  if (!ALL_PRODUCTS_SOLD_OUT) return false;
  const s = (slug || "").trim().toLowerCase();
  return !IN_STOCK_PRODUCT_SLUGS.has(s);
}

/**
 * Effective sold-out status for a product.
 * Explicit per-product `soldOut` boolean from admin overrides the default fallback.
 */
export function isProductSoldOut(product: {
  slug?: string;
  soldOut?: boolean | null;
}): boolean {
  if (typeof product.soldOut === "boolean") return product.soldOut;
  return isProductForcedSoldOut(product.slug);
}
