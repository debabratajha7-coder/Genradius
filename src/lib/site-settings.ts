import { connectDB, useMemoryCatalog } from "@/lib/db";
import { isTwilioConfigured } from "@/lib/twilio";
import SiteSettings from "@/models/SiteSettings";

export type FestivePopupSettings = {
  enabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
  couponCode: string;
  ctaLabel: string;
  ctaHref: string;
  endAt: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  imageUrl: string;
  delaySeconds: number;
};

export type CheckoutSettings = {
  freeShippingThreshold: number;
  shippingFee: number;
  codFee: number;
  codEnabled: boolean;
  emiEnabled: boolean;
  /** Off by default: Qikink handles fulfillment; on: Shiprocket handles fulfillment */
  shiprocketEnabled: boolean;
  pickupLocationName: string;
  /** Customizable storefront text color */
  textColor: string;
  /** Admin-designed festive sale countdown popup */
  festivePopup: FestivePopupSettings;
  /** True when Twilio/SMS is configured — COD OTP required */
  codOtpRequired: boolean;
};

export const DEFAULT_FESTIVE_POPUP: FestivePopupSettings = {
  enabled: false,
  badge: "FESTIVE SALE",
  title: "Festive Drop Is Live",
  subtitle:
    "Limited-time festive offers across the store. Grab your fit before the timer hits zero.",
  couponCode: "",
  ctaLabel: "Shop the sale",
  ctaHref: "/shop",
  endAt: "",
  bgColor: "#17160f",
  textColor: "#ffffff",
  accentColor: "#d6ff4b",
  imageUrl: "",
  delaySeconds: 2,
};

function sanitizeHexColor(input: unknown, fallback: string): string {
  const s = String(input ?? "").trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s)) return s;
  return fallback;
}

function normalizeFestivePopup(raw: unknown): FestivePopupSettings {
  const p = (raw && typeof raw === "object"
    ? raw
    : {}) as Partial<FestivePopupSettings>;
  return {
    enabled: Boolean(p.enabled),
    badge: String(p.badge ?? DEFAULT_FESTIVE_POPUP.badge).trim() || DEFAULT_FESTIVE_POPUP.badge,
    title: String(p.title ?? DEFAULT_FESTIVE_POPUP.title).trim() || DEFAULT_FESTIVE_POPUP.title,
    subtitle: String(p.subtitle ?? DEFAULT_FESTIVE_POPUP.subtitle).trim(),
    couponCode: String(p.couponCode ?? "").trim().toUpperCase(),
    ctaLabel: String(p.ctaLabel ?? DEFAULT_FESTIVE_POPUP.ctaLabel).trim() || DEFAULT_FESTIVE_POPUP.ctaLabel,
    ctaHref: String(p.ctaHref ?? DEFAULT_FESTIVE_POPUP.ctaHref).trim() || "/shop",
    endAt: String(p.endAt ?? "").trim(),
    bgColor: sanitizeHexColor(p.bgColor, DEFAULT_FESTIVE_POPUP.bgColor),
    textColor: sanitizeHexColor(p.textColor, DEFAULT_FESTIVE_POPUP.textColor),
    accentColor: sanitizeHexColor(p.accentColor, DEFAULT_FESTIVE_POPUP.accentColor),
    imageUrl: String(p.imageUrl ?? "").trim(),
    delaySeconds: Math.min(30, Math.max(0, Number(p.delaySeconds ?? 2) || 0)),
  };
}

const DEFAULTS: Omit<CheckoutSettings, "codOtpRequired"> = {
  freeShippingThreshold: 1000,
  shippingFee: 99,
  codFee: 49,
  codEnabled: true,
  emiEnabled: false,
  shiprocketEnabled: false,
  pickupLocationName: "Primary",
  textColor: "#2a291e",
  festivePopup: DEFAULT_FESTIVE_POPUP,
};

declare global {
  // eslint-disable-next-line no-var
  var __genradiusSiteSettings: CheckoutSettings | undefined;
}

function withOtp(
  row: Omit<CheckoutSettings, "codOtpRequired">,
): CheckoutSettings {
  return { ...row, codOtpRequired: isTwilioConfigured() };
}

export async function getCheckoutSettings(): Promise<CheckoutSettings> {
  if (useMemoryCatalog()) {
    return withOtp({ ...DEFAULTS });
  }
  try {
    await connectDB();
    let doc = await SiteSettings.findOne({ key: "default" });
    if (!doc) {
      doc = await SiteSettings.create({ key: "default", ...DEFAULTS });
    }
    return withOtp({
      freeShippingThreshold: Number(doc.freeShippingThreshold) || 1000,
      shippingFee: Math.max(0, Number(doc.shippingFee) || 0),
      codFee: Math.max(0, Number(doc.codFee) || 0),
      codEnabled: doc.codEnabled !== false,
      emiEnabled: Boolean(doc.emiEnabled),
      shiprocketEnabled: Boolean(doc.shiprocketEnabled),
      pickupLocationName:
        String(doc.pickupLocationName || "").trim() || "Primary",
      textColor: sanitizeHexColor(doc.textColor, DEFAULTS.textColor),
      festivePopup: normalizeFestivePopup(doc.festivePopup),
    });
  } catch (err) {
    console.error("[site-settings] query failed:", err instanceof Error ? err.message : err);
    return withOtp({ ...DEFAULTS });
  }
}

export async function updateCheckoutSettings(
  patch: Partial<Omit<CheckoutSettings, "codOtpRequired">>,
): Promise<CheckoutSettings> {
  if (useMemoryCatalog()) {
    throw new Error("Settings need MongoDB (USE_MEMORY_CATALOG=false).");
  }
  await connectDB();
  const update: Record<string, unknown> = {};
  if (patch.freeShippingThreshold != null)
    update.freeShippingThreshold = Math.max(
      0,
      Number(patch.freeShippingThreshold),
    );
  if (patch.shippingFee != null)
    update.shippingFee = Math.max(0, Number(patch.shippingFee));
  if (patch.codFee != null) update.codFee = Math.max(0, Number(patch.codFee));
  if (patch.codEnabled != null) update.codEnabled = Boolean(patch.codEnabled);
  if (patch.emiEnabled != null) update.emiEnabled = Boolean(patch.emiEnabled);
  if (patch.shiprocketEnabled != null)
    update.shiprocketEnabled = Boolean(patch.shiprocketEnabled);
  if (patch.pickupLocationName != null)
    update.pickupLocationName =
      String(patch.pickupLocationName).trim() || "Primary";
  if (patch.textColor != null)
    update.textColor = sanitizeHexColor(patch.textColor, DEFAULTS.textColor);
  if (patch.festivePopup != null)
    update.festivePopup = normalizeFestivePopup(patch.festivePopup);

  const doc = await SiteSettings.findOneAndUpdate(
    { key: "default" },
    { $set: update, $setOnInsert: { key: "default" } },
    { upsert: true, new: true },
  );
  return withOtp({
    freeShippingThreshold: Number(doc.freeShippingThreshold) || 1000,
    shippingFee: Math.max(0, Number(doc.shippingFee) || 0),
    codFee: Math.max(0, Number(doc.codFee) || 0),
    codEnabled: doc.codEnabled !== false,
    emiEnabled: Boolean(doc.emiEnabled),
    shiprocketEnabled: Boolean(doc.shiprocketEnabled),
    pickupLocationName:
      String(doc.pickupLocationName || "").trim() || "Primary",
    textColor: sanitizeHexColor(doc.textColor, DEFAULTS.textColor),
    festivePopup: normalizeFestivePopup(doc.festivePopup),
  });
}

/** Server-side fee math — never trust the client. */
export function computeCheckoutTotals(
  subtotal: number,
  paymentMethod: "prepaid" | "cod",
  settings: CheckoutSettings,
): { shippingFee: number; codFee: number; total: number } {
  const shippingFee =
    subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const codFee =
    paymentMethod === "cod" && settings.codEnabled ? settings.codFee : 0;
  return {
    shippingFee,
    codFee,
    total: subtotal + shippingFee + codFee,
  };
}
