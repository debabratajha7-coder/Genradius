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

/** Marks all currently listed products as sold out on storefront cards & PDPs. */
export const ALL_PRODUCTS_SOLD_OUT = true;
