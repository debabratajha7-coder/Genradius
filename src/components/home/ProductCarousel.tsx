"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useRef, type ReactNode } from "react";
import type { ProductLean } from "@/types/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ComingSoonPopup } from "@/components/ui/ComingSoonPopup";

const ease = [0.16, 1, 0.3, 1] as const;

export function ProductCarousel({
  title,
  heading,
  index,
  subtitle,
  products,
  ctaLabel,
  ctaHref,
}: {
  /** Plain title (used for empty-state label + fallback) */
  title: string;
  /** Rich heading — may contain <em> for outline word */
  heading?: ReactNode;
  index?: string;
  subtitle?: ReactNode;
  products: ProductLean[];
  ctaLabel?: string;
  ctaHref?: string;
  /** Kept for backwards compatibility */
  phoneLimit?: number;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const empty = products.length === 0;

  const scroll = (dir: -1 | 1) => {
    const el = scroller.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.75));
    el.scrollBy({
      left: dir * step,
      behavior: "smooth",
    });
  };

  return (
    <section className="mx-auto max-w-[1400px] px-3 py-8 sm:px-6 sm:py-16">
      <Reveal>
        <SectionHeading
          index={index}
          title={heading ?? title}
          subtitle={subtitle}
          href={!empty ? ctaHref : undefined}
          linkLabel={ctaLabel}
          actions={
            !empty ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => scroll(-1)}
                  className="icon-chip h-10 w-10 text-sm sm:h-11 sm:w-11 sm:text-base"
                  aria-label="Scroll left"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => scroll(1)}
                  className="icon-chip h-10 w-10 text-sm sm:h-11 sm:w-11 sm:text-base"
                  aria-label="Scroll right"
                >
                  →
                </button>
              </div>
            ) : null
          }
        />
      </Reveal>

      {empty ? <ComingSoonPopup label={title} /> : null}

      {/* Horizontally scrollable cards on all viewports with swipe-up animation */}
      {!empty ? (
        <div className="relative">
          <div
            ref={scroller}
            className="snap-x-mandatory -mx-3 flex gap-3.5 overflow-x-auto px-3 pb-4 pt-2 scrollbar-none sm:-mx-2 sm:gap-5 sm:px-2"
            style={{ scrollbarWidth: "none" }}
          >
            {products.map((p, i) => (
              <motion.div
                key={p._id}
                className="snap-start w-[68vw] max-w-[260px] shrink-0 sm:w-[250px] lg:w-[276px] xl:w-[300px]"
                initial={reduce ? false : { opacity: 0, y: 48, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.65,
                  delay: Math.min(i, 5) * 0.06,
                  ease,
                }}
              >
                <ProductCard product={p} />
              </motion.div>
            ))}
          </div>
        </div>
      ) : null}

      {!empty && ctaLabel && ctaHref ? (
        <div className="mt-6 flex justify-center lg:hidden">
          <Link href={ctaHref} className="btn-ghost w-full px-8 py-3 text-[11px]">
            {ctaLabel}
            <span className="btn-arrow" aria-hidden>
              →
            </span>
          </Link>
        </div>
      ) : null}
    </section>
  );
}
