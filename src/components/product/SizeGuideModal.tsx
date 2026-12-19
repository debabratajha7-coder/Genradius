"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const OVERSIZED_SIZE_CHART = [
  { size: "XS", chest: 40, length: 26.5, shoulder: 19.5, sleeve: 8 },
  { size: "S", chest: 42, length: 27.5, shoulder: 20.5, sleeve: 8.5 },
  { size: "M", chest: 44, length: 28.5, shoulder: 21.5, sleeve: 9 },
  { size: "L", chest: 46, length: 29.5, shoulder: 22.5, sleeve: 9.5 },
  { size: "XL", chest: 48, length: 30.5, shoulder: 23.5, sleeve: 10 },
  { size: "XXL", chest: 50, length: 31.5, shoulder: 24.5, sleeve: 10.5 },
];

export function SizeGuideModal({ imageUrl }: { imageUrl?: string }) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [unit, setUnit] = useState<"in" | "cm">("in");

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const fmt = (inches: number) =>
    unit === "in" ? `${inches}"` : `${Math.round(inches * 2.54)}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="section-link text-[10px]"
      >
        Size guide
        <span className="btn-arrow" aria-hidden>
          ↗
        </span>
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[var(--ink-deep)]/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="relative max-h-[90dvh] w-full max-w-lg overflow-auto rounded-[24px] bg-[var(--background)] p-4"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 24, scale: 0.98, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 16, scale: 0.98, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3
                  id={titleId}
                  className="font-[family-name:var(--font-heavy)] text-xl leading-none tracking-tight uppercase"
                >
                  Size guide
                </h3>
                <button
                  type="button"
                  className="icon-chip h-9 w-9 text-base"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                >
                  ×
                </button>
              </div>
              {imageUrl ? (
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[18px] bg-white">
                  <Image
                    src={imageUrl}
                    alt="Size guide"
                    fill
                    className="object-contain"
                    sizes="512px"
                  />
                </div>
              ) : (
                <div className="rounded-[18px] border border-[var(--border)] bg-white p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--muted)]">
                      Unisex Oversized Tee · Garment measurements
                    </p>
                    <div className="inline-flex rounded-full border border-[var(--border)] p-0.5 text-[10px] font-extrabold uppercase">
                      <button
                        type="button"
                        onClick={() => setUnit("in")}
                        className={`rounded-full px-2.5 py-1 transition ${
                          unit === "in"
                            ? "bg-[var(--ink)] text-white"
                            : "text-[var(--muted)]"
                        }`}
                      >
                        in
                      </button>
                      <button
                        type="button"
                        onClick={() => setUnit("cm")}
                        className={`rounded-full px-2.5 py-1 transition ${
                          unit === "cm"
                            ? "bg-[var(--ink)] text-white"
                            : "text-[var(--muted)]"
                        }`}
                      >
                        cm
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border)] text-[10px] font-extrabold tracking-wider text-[var(--muted)] uppercase">
                          <th className="py-2 pr-3">Size</th>
                          <th className="px-2 py-2">Chest</th>
                          <th className="px-2 py-2">Length</th>
                          <th className="px-2 py-2">Shoulder</th>
                          <th className="py-2 pl-2">Sleeve</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]/60">
                        {OVERSIZED_SIZE_CHART.map((row) => (
                          <tr key={row.size}>
                            <td className="py-2.5 pr-3 font-extrabold">
                              {row.size}
                            </td>
                            <td className="px-2 py-2.5 tabular-nums">
                              {fmt(row.chest)}
                            </td>
                            <td className="px-2 py-2.5 tabular-nums">
                              {fmt(row.length)}
                            </td>
                            <td className="px-2 py-2.5 tabular-nums">
                              {fmt(row.shoulder)}
                            </td>
                            <td className="py-2.5 pl-2 tabular-nums">
                              {fmt(row.sleeve)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-[11px] text-[var(--muted)]">
                    Relaxed drop-shoulder oversized fit. Tolerance ±0.5 in (±1.2
                    cm). Size down for a closer fit.
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
