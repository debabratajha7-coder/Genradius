import {
  HOMEPAGE_PLACEMENTS,
  placementsFromProduct,
  type PlacementId,
} from "@/lib/storefront-placements";
import type {
  ProductHighlight,
  ProductReview,
  ProductSpec,
} from "@/types/catalog";

export type ColorVariantFormValue = {
  name: string;
  images: string[];
  /** Comma-separated "Size:SKU" pairs, same format as qikinkSkus */
  qikinkSkus: string;
};

export type ProductFormValues = {
  title: string;
  slug: string;
  description: string;
  images: string[];
  baseColor: string;
  colorVariants: ColorVariantFormValue[];
  price: string;
  compareAtPrice: string;
  bestPrice: string;
  badges: string;
  categorySlug: string;
  extraCollectionTags: string;
  sizes: string;
  qikinkSkus: string;
  featured: boolean;
  active: boolean;
  soldOut: boolean;
  placements: PlacementId[];
  rating: string;
  reviewCount: string;
  offerTitle: string;
  offerDetail: string;
  offerPrice: string;
  socialProof: string;
  sizeGuideImage: string;
  careFit: string;
  highlights: ProductHighlight[];
  specs: ProductSpec[];
  reviews: ProductReview[];
};

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  title: "",
  slug: "",
  description: "",
  images: [],
  baseColor: "",
  colorVariants: [],
  price: "",
  compareAtPrice: "",
  bestPrice: "",
  badges: "",
  categorySlug: "",
  extraCollectionTags: "",
  sizes: "XS,S,M,L,XL,XXL",
  qikinkSkus: "",
  featured: false,
  active: true,
  soldOut: false,
  placements: [],
  rating: "4.5",
  reviewCount: "0",
  offerTitle: "",
  offerDetail: "",
  offerPrice: "",
  socialProof: "",
  sizeGuideImage: "",
  careFit: "",
  highlights: [],
  specs: [],
  reviews: [],
};

export function productToFormValues(
  p: {
    title: string;
    slug: string;
    description: string;
    images: string[];
    baseColor?: string | null;
    colorVariants?: {
      name: string;
      images?: string[];
      qikinkSkuBySize?: Map<string, string> | Record<string, string> | null;
    }[];
    price: number;
    compareAtPrice: number;
    bestPrice?: number | null;
    badges?: string[];
    categorySlugs?: string[];
    collectionTags?: string[];
    sizes?: string[];
    qikinkSkuBySize?: Map<string, string> | Record<string, string> | null;
    featured?: boolean;
    active?: boolean;
    soldOut?: boolean | null;
    rating?: number;
    reviewCount?: number;
    offerTitle?: string | null;
    offerDetail?: string | null;
    offerPrice?: number | null;
    socialProof?: string | null;
    sizeGuideImage?: string | null;
    careFit?: string | null;
    highlights?: ProductHighlight[] | null;
    specs?: ProductSpec[] | null;
    reviews?: ProductReview[] | null;
  },
  categories: { slug: string }[],
): ProductFormValues {
  const placementIds = placementsFromProduct(p);
  const placementTagSet = new Set(
    HOMEPAGE_PLACEMENTS.map((x) => x.collectionTag).filter(Boolean),
  );
  const extra = (p.collectionTags ?? []).filter((t) => !placementTagSet.has(t));

  const skuEntries =
    p.qikinkSkuBySize instanceof Map
      ? Array.from(p.qikinkSkuBySize.entries())
      : Object.entries(p.qikinkSkuBySize || {});
  const qikinkSkus = skuEntries
    .filter(([k, v]) => k && v)
    .map(([k, v]) => `${k}:${v}`)
    .join(", ");

  const colorVariants: ColorVariantFormValue[] = (p.colorVariants ?? []).map(
    (v) => {
      const entries =
        v.qikinkSkuBySize instanceof Map
          ? Array.from(v.qikinkSkuBySize.entries())
          : Object.entries(v.qikinkSkuBySize || {});
      return {
        name: v.name || "",
        images: v.images ?? [],
        qikinkSkus: entries
          .filter(([k, s]) => k && s)
          .map(([k, s]) => `${k}:${s}`)
          .join(", "),
      };
    },
  );

  return {
    title: p.title,
    slug: p.slug,
    description: p.description,
    images: p.images ?? [],
    baseColor: p.baseColor ?? "",
    colorVariants,
    price: String(p.price),
    compareAtPrice: String(p.compareAtPrice),
    bestPrice: p.bestPrice != null ? String(p.bestPrice) : "",
    badges: (p.badges ?? []).join(", "),
    categorySlug: p.categorySlugs?.[0] ?? categories[0]?.slug ?? "",
    extraCollectionTags: extra.join(", "),
    sizes: (p.sizes ?? []).join(", "),
    qikinkSkus,
    featured: Boolean(p.featured),
    active: p.active !== false,
    soldOut: Boolean(p.soldOut),
    placements: placementIds,
    rating: String(p.rating ?? 4.5),
    reviewCount: String(p.reviewCount ?? 0),
    offerTitle: p.offerTitle ?? "",
    offerDetail: p.offerDetail ?? "",
    offerPrice: p.offerPrice != null ? String(p.offerPrice) : "",
    socialProof: p.socialProof ?? "",
    sizeGuideImage: p.sizeGuideImage ?? "",
    careFit: p.careFit ?? "",
    highlights: (p.highlights ?? []).map((h) => ({
      title: h.title || "",
      image: h.image || "",
    })),
    specs: (p.specs ?? []).map((s) => ({
      label: s.label || "",
      value: s.value || "",
    })),
    reviews: (p.reviews ?? []).map((r) => ({
      name: r.name || "",
      rating: Number(r.rating) || 5,
      date: r.date || "",
      body: r.body || "",
      verified: r.verified !== false,
    })),
  };
}

export function normalizeQikinkSkuMap(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw) return out;
  if (typeof raw === "string") {
    for (const pair of raw.split(",")) {
      const idx = pair.indexOf(":");
      if (idx <= 0) continue;
      const size = pair.slice(0, idx).trim();
      const sku = pair
        .slice(idx + 1)
        .trim()
        .replace(/[^a-zA-Z0-9._-]/g, "")
        .slice(0, 64);
      if (size && sku) out[size] = sku;
    }
    return out;
  }
  if (typeof raw === "object") {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      const size = String(k || "").trim();
      const sku = String(v || "")
        .trim()
        .replace(/[^a-zA-Z0-9._-]/g, "")
        .slice(0, 64);
      if (size && sku) out[size] = sku;
    }
  }
  return out;
}

/** Normalize colour variants from admin form / API body. */
export function normalizeColorVariants(raw: unknown): {
  name: string;
  images: string[];
  qikinkSkuBySize: Record<string, string>;
}[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((v) => {
      const row = v as {
        name?: unknown;
        images?: unknown;
        qikinkSkus?: unknown;
        qikinkSkuBySize?: unknown;
      };
      return {
        name: String(row.name || "").trim().slice(0, 40),
        images: Array.isArray(row.images)
          ? row.images.map(String).filter(Boolean)
          : [],
        qikinkSkuBySize: normalizeQikinkSkuMap(
          row.qikinkSkus ?? row.qikinkSkuBySize,
        ),
      };
    })
    .filter((v) => v.name && v.images.length > 0);
}

/** Normalize list payloads from admin form / API body. */
export function normalizeHighlights(raw: unknown): ProductHighlight[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((h) => {
      const row = h as Partial<ProductHighlight>;
      return {
        title: String(row.title || "").trim(),
        image: String(row.image || "").trim(),
      };
    })
    .filter((h) => h.title);
}

export function normalizeSpecs(raw: unknown): ProductSpec[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((s) => {
      const row = s as Partial<ProductSpec>;
      return {
        label: String(row.label || "").trim(),
        value: String(row.value || "").trim(),
      };
    })
    .filter((s) => s.label && s.value);
}

export function normalizeReviews(raw: unknown): ProductReview[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((r) => {
      const row = r as Partial<ProductReview>;
      return {
        name: String(row.name || "").trim(),
        rating: Math.min(5, Math.max(1, Number(row.rating) || 5)),
        date: String(row.date || "").trim(),
        body: String(row.body || "").trim(),
        verified: row.verified !== false,
      };
    })
    .filter((r) => r.name);
}
