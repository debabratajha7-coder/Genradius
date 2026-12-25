"use client";

import { useEffect, useState } from "react";
import { ImageUploader } from "@/components/admin/ImageUploader";

type FestivePopup = {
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

type Settings = {
  freeShippingThreshold: number;
  shippingFee: number;
  codFee: number;
  codEnabled: boolean;
  emiEnabled: boolean;
  shiprocketEnabled: boolean;
  pickupLocationName: string;
  textColor: string;
  festivePopup: FestivePopup;
  codOtpRequired: boolean;
};

const DEFAULT_FESTIVE: FestivePopup = {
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

const TEXT_COLOR_PRESETS = [
  { label: "Charcoal", hex: "#2a291e" },
  { label: "Pure Black", hex: "#111111" },
  { label: "Slate", hex: "#334155" },
  { label: "Forest", hex: "#1f3a2e" },
  { label: "Espresso", hex: "#3b281c" },
  { label: "Navy", hex: "#162447" },
];

function toDatetimeLocal(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocal(val: string): string {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString();
}

export function SettingsManager() {
  const [form, setForm] = useState<Settings | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d: Settings) =>
        setForm({
          ...d,
          textColor: d.textColor || "#2a291e",
          festivePopup: { ...DEFAULT_FESTIVE, ...(d.festivePopup || {}) },
        }),
      )
      .catch(() => setStatus("Failed to load settings"));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setForm({
        ...data,
        textColor: data.textColor || "#2a291e",
        festivePopup: { ...DEFAULT_FESTIVE, ...(data.festivePopup || {}) },
      });
      setStatus("Saved");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  if (!form) {
    return <p className="text-sm text-[var(--moss)]">Loading settings…</p>;
  }

  const field =
    "w-full rounded-md border-2 border-[var(--ink)] bg-white px-3 py-2 text-sm shadow-[2px_2px_0_0_var(--ink)]";

  const popup = form.festivePopup;
  const patchPopup = (patch: Partial<FestivePopup>) =>
    setForm({ ...form, festivePopup: { ...popup, ...patch } });

  return (
    <form onSubmit={save} className="space-y-8">
      {/* ── Checkout & fulfillment ── */}
      <section className="max-w-xl space-y-4">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold uppercase">
          Checkout &amp; shipping
        </h2>
        <label className="block space-y-1 text-xs font-extrabold uppercase">
          Free shipping threshold (₹)
          <input
            type="number"
            className={field}
            value={form.freeShippingThreshold}
            onChange={(e) =>
              setForm({
                ...form,
                freeShippingThreshold: Number(e.target.value),
              })
            }
          />
        </label>
        <label className="block space-y-1 text-xs font-extrabold uppercase">
          Shipping fee below threshold (₹)
          <input
            type="number"
            className={field}
            value={form.shippingFee}
            onChange={(e) =>
              setForm({ ...form, shippingFee: Number(e.target.value) })
            }
          />
        </label>
        <label className="block space-y-1 text-xs font-extrabold uppercase">
          COD fee (₹)
          <input
            type="number"
            className={field}
            value={form.codFee}
            onChange={(e) =>
              setForm({ ...form, codFee: Number(e.target.value) })
            }
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input
            type="checkbox"
            checked={form.codEnabled}
            onChange={(e) =>
              setForm({ ...form, codEnabled: e.target.checked })
            }
          />
          Enable cash on delivery
        </label>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input
            type="checkbox"
            checked={form.emiEnabled}
            onChange={(e) =>
              setForm({ ...form, emiEnabled: e.target.checked })
            }
          />
          Show approximate EMI on PDP (display only)
        </label>
        <label className="flex items-start gap-2 rounded-md border-2 border-[var(--ink)] bg-white p-3 text-sm font-bold">
          <input
            type="checkbox"
            className="mt-1"
            checked={Boolean(form.shiprocketEnabled)}
            onChange={(e) =>
              setForm({ ...form, shiprocketEnabled: e.target.checked })
            }
          />
          <span>
            Enable Shiprocket fulfillment
            <span className="mt-0.5 block text-[11px] font-normal text-[var(--moss)]">
              Off by default: orders and customer addresses go to Qikink only.
              Turn on to route fulfillment through Shiprocket instead.
            </span>
          </span>
        </label>
        <label className="block space-y-1 text-xs font-extrabold uppercase">
          Shiprocket pickup location name
          <input
            className={field}
            value={form.pickupLocationName}
            onChange={(e) =>
              setForm({ ...form, pickupLocationName: e.target.value })
            }
          />
          <span className="text-[11px] font-normal normal-case text-[var(--moss)]">
            Must match the pickup location name in Shiprocket exactly. COD OTP
            required: {form.codOtpRequired ? "yes (Twilio on)" : "no"}.
          </span>
        </label>
      </section>

      {/* ── Storefront text color ── */}
      <section className="max-w-xl space-y-4 rounded-md border-2 border-[var(--ink)] bg-white p-4">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold uppercase">
            Site text color
          </h2>
          <p className="mt-1 text-xs text-[var(--moss)]">
            Changes the primary text color across the entire storefront.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="color"
            aria-label="Pick storefront text color"
            value={
              /^#[0-9a-fA-F]{6}$/.test(form.textColor)
                ? form.textColor
                : "#2a291e"
            }
            onChange={(e) => setForm({ ...form, textColor: e.target.value })}
            className="h-11 w-14 cursor-pointer rounded-md border-2 border-[var(--ink)] bg-white p-1"
          />
          <input
            type="text"
            aria-label="Storefront text color hex"
            value={form.textColor}
            onChange={(e) => setForm({ ...form, textColor: e.target.value })}
            placeholder="#2a291e"
            className={`${field} max-w-[10rem] font-mono`}
          />
          <button
            type="button"
            onClick={() => setForm({ ...form, textColor: "#2a291e" })}
            className="rounded-md border-2 border-[var(--ink)] bg-white px-3 py-2 text-xs font-extrabold uppercase hover:bg-[var(--accent-soft)]"
          >
            Reset default
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {TEXT_COLOR_PRESETS.map((p) => (
            <button
              key={p.hex}
              type="button"
              onClick={() => setForm({ ...form, textColor: p.hex })}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--ink)]/25 bg-white px-3 py-1 text-xs font-bold hover:border-[var(--ink)]"
            >
              <span
                className="h-3.5 w-3.5 rounded-full border border-black/20"
                style={{ backgroundColor: p.hex }}
              />
              {p.label}
            </button>
          ))}
        </div>

        <div
          className="rounded-md border border-black/10 bg-white p-3"
          style={{ color: form.textColor }}
        >
          <p className="font-[family-name:var(--font-heavy)] text-2xl uppercase">
            Preview — Own Your Radius
          </p>
          <p className="mt-1 text-sm">
            This is how headings and body copy will look on the white storefront.
          </p>
        </div>
      </section>

      {/* ── Festive sale countdown popup designer ── */}
      <section className="space-y-4 rounded-md border-2 border-[var(--ink)] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold uppercase">
              Festive sale countdown popup
            </h2>
            <p className="mt-1 text-xs text-[var(--moss)]">
              Design and schedule a live countdown popup for Diwali, Holi, New Year, or flash drops.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[var(--ink)] bg-[var(--accent-soft)] px-4 py-1.5 text-xs font-extrabold uppercase">
            <input
              type="checkbox"
              checked={popup.enabled}
              onChange={(e) => patchPopup({ enabled: e.target.checked })}
            />
            {popup.enabled ? "Popup ON" : "Popup OFF"}
          </label>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-extrabold uppercase">
                Badge text
                <input
                  className={field}
                  value={popup.badge}
                  onChange={(e) => patchPopup({ badge: e.target.value })}
                  placeholder="DIWALI MEGA SALE"
                />
              </label>
              <label className="block space-y-1 text-xs font-extrabold uppercase">
                Coupon code (optional)
                <input
                  className={field}
                  value={popup.couponCode}
                  onChange={(e) =>
                    patchPopup({ couponCode: e.target.value.toUpperCase() })
                  }
                  placeholder="FESTIVE20"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs font-extrabold uppercase">
              Popup headline
              <input
                className={field}
                value={popup.title}
                onChange={(e) => patchPopup({ title: e.target.value })}
                placeholder="Festive Drop Is Live"
              />
            </label>

            <label className="block space-y-1 text-xs font-extrabold uppercase">
              Subtitle / offer copy
              <textarea
                rows={2}
                className={field}
                value={popup.subtitle}
                onChange={(e) => patchPopup({ subtitle: e.target.value })}
                placeholder="Flat 25% OFF sitewide + Free shipping"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-extrabold uppercase">
                Button label
                <input
                  className={field}
                  value={popup.ctaLabel}
                  onChange={(e) => patchPopup({ ctaLabel: e.target.value })}
                  placeholder="Shop the sale"
                />
              </label>
              <label className="block space-y-1 text-xs font-extrabold uppercase">
                Button link
                <input
                  className={field}
                  value={popup.ctaHref}
                  onChange={(e) => patchPopup({ ctaHref: e.target.value })}
                  placeholder="/shop"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-extrabold uppercase">
                Countdown ends at
                <input
                  type="datetime-local"
                  className={field}
                  value={toDatetimeLocal(popup.endAt)}
                  onChange={(e) =>
                    patchPopup({ endAt: fromDatetimeLocal(e.target.value) })
                  }
                />
              </label>
              <label className="block space-y-1 text-xs font-extrabold uppercase">
                Show delay (seconds)
                <input
                  type="number"
                  min={0}
                  max={30}
                  className={field}
                  value={popup.delaySeconds}
                  onChange={(e) =>
                    patchPopup({ delaySeconds: Number(e.target.value) || 0 })
                  }
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1 text-[11px] font-extrabold uppercase">
                Background
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={popup.bgColor}
                    onChange={(e) => patchPopup({ bgColor: e.target.value })}
                    className="h-9 w-10 cursor-pointer rounded border border-[var(--ink)]"
                  />
                  <span className="font-mono text-[11px]">{popup.bgColor}</span>
                </div>
              </label>
              <label className="block space-y-1 text-[11px] font-extrabold uppercase">
                Text
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={popup.textColor}
                    onChange={(e) => patchPopup({ textColor: e.target.value })}
                    className="h-9 w-10 cursor-pointer rounded border border-[var(--ink)]"
                  />
                  <span className="font-mono text-[11px]">
                    {popup.textColor}
                  </span>
                </div>
              </label>
              <label className="block space-y-1 text-[11px] font-extrabold uppercase">
                Accent
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={popup.accentColor}
                    onChange={(e) =>
                      patchPopup({ accentColor: e.target.value })
                    }
                    className="h-9 w-10 cursor-pointer rounded border border-[var(--ink)]"
                  />
                  <span className="font-mono text-[11px]">
                    {popup.accentColor}
                  </span>
                </div>
              </label>
            </div>

            <div>
              <ImageUploader
                label="Popup banner image (optional)"
                folder="genradius/popups"
                max={1}
                replaceOnUpload
                enableCrop={false}
                images={popup.imageUrl ? [popup.imageUrl] : []}
                onChange={(urls) => patchPopup({ imageUrl: urls[0] || "" })}
              />
            </div>
          </div>

          {/* Live preview */}
          <div className="flex flex-col items-center justify-center rounded-xl bg-black/5 p-4">
            <p className="mb-3 text-[10px] font-extrabold tracking-[0.2em] text-[var(--moss)] uppercase">
              Live popup preview
            </p>
            <div
              className="w-full max-w-sm overflow-hidden rounded-[22px] shadow-xl"
              style={{
                backgroundColor: popup.bgColor,
                color: popup.textColor,
              }}
            >
              {popup.imageUrl ? (
                <div className="aspect-[16/9] w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={popup.imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
              <div className="p-5 text-center">
                {popup.badge ? (
                  <span
                    className="inline-block rounded-full px-3 py-1 text-[9px] font-extrabold tracking-[0.2em] uppercase"
                    style={{
                      backgroundColor: popup.accentColor,
                      color: "#17160f",
                    }}
                  >
                    {popup.badge}
                  </span>
                ) : null}
                <p className="mt-2.5 font-[family-name:var(--font-heavy)] text-2xl leading-none uppercase">
                  {popup.title || "Festive Drop Is Live"}
                </p>
                {popup.subtitle ? (
                  <p className="mt-2 text-xs opacity-80">{popup.subtitle}</p>
                ) : null}
                <div className="mt-4 grid grid-cols-4 gap-1.5">
                  {[
                    ["02", "Days"],
                    ["14", "Hrs"],
                    ["36", "Min"],
                    ["49", "Sec"],
                  ].map(([v, l]) => (
                    <div key={l} className="rounded-xl bg-white/10 py-2">
                      <span
                        className="block font-[family-name:var(--font-heavy)] text-xl leading-none"
                        style={{ color: popup.accentColor }}
                      >
                        {v}
                      </span>
                      <span className="mt-0.5 block text-[8px] font-bold uppercase opacity-70">
                        {l}
                      </span>
                    </div>
                  ))}
                </div>
                {popup.couponCode ? (
                  <div className="mt-3 inline-block rounded-full border border-dashed border-current/40 px-3 py-1 text-[10px] font-extrabold tracking-[0.16em] uppercase">
                    Code: {popup.couponCode}
                  </div>
                ) : null}
                <div
                  className="mt-4 rounded-full py-2.5 text-[11px] font-extrabold tracking-[0.16em] uppercase"
                  style={{
                    backgroundColor: popup.accentColor,
                    color: "#17160f",
                  }}
                >
                  {popup.ctaLabel || "Shop the sale"} →
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={busy}
          className="btn-accent px-6 py-3 text-sm"
        >
          {busy ? "Saving…" : "Save all settings"}
        </button>
        {status ? <p className="text-sm font-semibold">{status}</p> : null}
      </div>
    </form>
  );
}
