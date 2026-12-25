import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const FestivePopupSchema = new Schema(
  {
    enabled: { type: Boolean, default: false },
    badge: { type: String, default: "FESTIVE SALE" },
    title: { type: String, default: "Festive Drop Is Live" },
    subtitle: {
      type: String,
      default: "Limited-time festive offers across the store. Grab your fit before the timer hits zero.",
    },
    couponCode: { type: String, default: "" },
    ctaLabel: { type: String, default: "Shop the sale" },
    ctaHref: { type: String, default: "/shop" },
    endAt: { type: String, default: "" },
    bgColor: { type: String, default: "#17160f" },
    textColor: { type: String, default: "#ffffff" },
    accentColor: { type: String, default: "#d6ff4b" },
    imageUrl: { type: String, default: "" },
    delaySeconds: { type: Number, default: 2 },
  },
  { _id: false },
);

const SiteSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    freeShippingThreshold: { type: Number, default: 1000 },
    shippingFee: { type: Number, default: 99 },
    codFee: { type: Number, default: 49 },
    codEnabled: { type: Boolean, default: true },
    emiEnabled: { type: Boolean, default: false },
    /** Off by default: orders & addresses go to Qikink; enable to use Shiprocket */
    shiprocketEnabled: { type: Boolean, default: false },
    pickupLocationName: { type: String, default: "Primary" },
    /** Customizable storefront text color (hex) */
    textColor: { type: String, default: "#2a291e" },
    /** Admin-designed festive sale countdown popup */
    festivePopup: { type: FestivePopupSchema, default: () => ({}) },
  },
  { timestamps: true },
);

export type SiteSettingsDoc = InferSchemaType<typeof SiteSettingsSchema> & {
  _id: mongoose.Types.ObjectId;
};

if (mongoose.models.SiteSettings) {
  delete mongoose.models.SiteSettings;
}

const SiteSettings: Model<SiteSettingsDoc> = mongoose.model<SiteSettingsDoc>(
  "SiteSettings",
  SiteSettingsSchema,
);

export default SiteSettings;
