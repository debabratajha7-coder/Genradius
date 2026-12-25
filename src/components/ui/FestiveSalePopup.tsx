"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { FestivePopupSettings } from "@/lib/site-settings";

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

function computeTimeLeft(endAt: string): TimeLeft | null {
  if (!endAt) return null;
  const target = Date.parse(endAt);
  if (Number.isNaN(target)) return null;
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, expired: false };
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function FestiveSalePopup({
  popup,
}: {
  popup?: FestivePopupSettings | null;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() =>
    popup?.endAt ? computeTimeLeft(popup.endAt) : null,
  );

  const storageKey = popup
    ? `gr_festive_dismissed_${popup.title}_${popup.endAt}`
    : "";

  useEffect(() => {
    if (!popup?.enabled) return;
    const initial = popup.endAt ? computeTimeLeft(popup.endAt) : null;
    setTimeLeft(initial);
    if (initial?.expired) return;

    try {
      if (sessionStorage.getItem(storageKey) === "1") return;
    } catch {
      // Ignore storage failures in private browsing.
    }

    const delayMs = Math.max(0, Number(popup.delaySeconds ?? 2)) * 1000;
    const timer = window.setTimeout(() => setOpen(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [popup, storageKey]);

  useEffect(() => {
    if (!popup?.enabled || !popup.endAt) return;
    const id = window.setInterval(() => {
      const next = computeTimeLeft(popup.endAt);
      setTimeLeft(next);
      if (next?.expired) {
        setOpen(false);
        window.clearInterval(id);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [popup?.enabled, popup?.endAt]);

  function dismiss() {
    setOpen(false);
    try {
      if (storageKey) sessionStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage failures.
    }
  }

  async function copyCoupon() {
    if (!popup?.couponCode) return;
    try {
      await navigator.clipboard.writeText(popup.couponCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored.
    }
  }

  if (!popup?.enabled) return null;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={dismiss}
          role="dialog"
          aria-modal="true"
          aria-label={popup.title}
        >
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-[26px] shadow-2xl"
            style={{
              backgroundColor: popup.bgColor || "#17160f",
              color: popup.textColor || "#ffffff",
            }}
          >
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close festive popup"
              className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-sm font-bold text-white backdrop-blur transition hover:bg-black/60"
            >
              ✕
            </button>

            {popup.imageUrl ? (
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={popup.imageUrl}
                  alt={popup.title}
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                  style={{
                    background: `linear-gradient(to top, ${popup.bgColor || "#17160f"}, transparent)`,
                  }}
                />
              </div>
            ) : null}

            <div className="p-6 text-center sm:p-7">
              {popup.badge ? (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold tracking-[0.22em] uppercase"
                  style={{
                    backgroundColor: popup.accentColor || "#d6ff4b",
                    color: "#17160f",
                  }}
                >
                  {popup.badge}
                </span>
              ) : null}

              <h2 className="mt-3 font-[family-name:var(--font-heavy)] text-3xl leading-[0.95] tracking-tight uppercase sm:text-4xl">
                {popup.title}
              </h2>

              {popup.subtitle ? (
                <p className="mx-auto mt-2.5 max-w-xs text-sm leading-relaxed opacity-80">
                  {popup.subtitle}
                </p>
              ) : null}

              {timeLeft && !timeLeft.expired ? (
                <div className="mt-5 grid grid-cols-4 gap-2">
                  {[
                    { label: "Days", value: pad2(timeLeft.days) },
                    { label: "Hrs", value: pad2(timeLeft.hours) },
                    { label: "Min", value: pad2(timeLeft.minutes) },
                    { label: "Sec", value: pad2(timeLeft.seconds) },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="rounded-2xl bg-white/10 px-2 py-2.5 backdrop-blur-sm"
                    >
                      <span
                        className="block font-[family-name:var(--font-heavy)] text-2xl leading-none tabular-nums sm:text-3xl"
                        style={{ color: popup.accentColor || "#d6ff4b" }}
                      >
                        {unit.value}
                      </span>
                      <span className="mt-1 block text-[9px] font-bold tracking-[0.18em] uppercase opacity-70">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              {popup.couponCode ? (
                <button
                  type="button"
                  onClick={() => void copyCoupon()}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-dashed border-current/35 px-4 py-2 text-xs font-extrabold tracking-[0.18em] uppercase transition hover:bg-white/10"
                >
                  <span>Code: {popup.couponCode}</span>
                  <span className="text-[10px] opacity-75">
                    {copied ? "Copied!" : "Tap to copy"}
                  </span>
                </button>
              ) : null}

              <div className="mt-5 flex flex-col gap-2">
                <Link
                  href={popup.ctaHref || "/shop"}
                  onClick={dismiss}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 font-[family-name:var(--font-display)] text-xs font-extrabold tracking-[0.16em] uppercase transition hover:opacity-90"
                  style={{
                    backgroundColor: popup.accentColor || "#d6ff4b",
                    color: "#17160f",
                  }}
                >
                  {popup.ctaLabel || "Shop the sale"} →
                </Link>
                <button
                  type="button"
                  onClick={dismiss}
                  className="py-1.5 text-[11px] font-semibold opacity-65 transition hover:opacity-100"
                >
                  Maybe later
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
