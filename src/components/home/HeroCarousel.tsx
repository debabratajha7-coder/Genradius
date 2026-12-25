"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { HeroSlideLean } from "@/lib/hero-defaults";

const ease = [0.16, 1, 0.3, 1] as const;
const AUTOPLAY_MS = 6800;

function SlideDots({
  list,
  index,
  go,
}: {
  list: HeroSlideLean[];
  index: number;
  go: (n: number) => void;
}) {
  if (list.length <= 1) return null;
  return (
    <div className="flex gap-1.5">
      {list.map((s, i) => (
        <button
          key={s._id}
          type="button"
          onClick={() => go(i)}
          className={`h-1 rounded-full transition-all duration-500 ${
            i === index ? "w-7 bg-[var(--pop)]" : "w-1.5 bg-white/40"
          }`}
          aria-label={`Go to slide ${i + 1}`}
        />
      ))}
    </div>
  );
}

export function HeroCarousel({ slides }: { slides: HeroSlideLean[] }) {
  const [index, setIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const list = slides.length > 0 ? slides : [];

  const go = useCallback(
    (next: number) => {
      if (!list.length) return;
      const target = ((next % list.length) + list.length) % list.length;
      setIndex(target);
      setCycle((c) => c + 1);
      const el = trackRef.current;
      if (el) {
        el.scrollTo({
          left: target * el.clientWidth,
          behavior: reduce ? "auto" : "smooth",
        });
      }
    },
    [list.length, reduce],
  );

  const handleScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el || !el.clientWidth || !list.length) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(list.length - 1, nextIdx));
    if (clamped !== index) {
      setIndex(clamped);
      setCycle((c) => c + 1);
    }
  }, [index, list.length]);

  useEffect(() => {
    if (list.length <= 1 || paused) return;
    const id = window.setInterval(() => {
      go(index + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [list.length, paused, index, go]);

  if (!list.length) return null;

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      className="relative isolate w-full bg-[var(--ink-deep)] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      {/* Horizontally scrollable snap hero panel (works on mobile, tablet & desktop) */}
      <div className="relative mx-0 overflow-hidden bg-[var(--ink-deep)] sm:mx-4 sm:mt-2 sm:rounded-[22px] lg:mx-0 lg:mt-0 lg:rounded-none">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="snap-x-mandatory flex w-full overflow-x-auto scrollbar-none"
          style={{ scrollbarWidth: "none" }}
          aria-label="Hero showcase"
        >
          {list.map((slide, i) => {
            const active = i === index;
            return (
              <div
                key={slide._id}
                className="snap-start relative h-[min(76svh,600px)] min-h-[480px] w-full shrink-0 overflow-hidden sm:h-auto sm:min-h-0 sm:aspect-[16/10] lg:aspect-auto lg:h-[min(88vh,860px)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <motion.img
                  src={slide.image}
                  alt={slide.title}
                  draggable={false}
                  className="h-full w-full select-none object-cover object-[50%_20%] sm:object-center"
                  initial={reduce ? false : { scale: 1.08 }}
                  animate={active ? { scale: 1 } : { scale: 1.05 }}
                  transition={{ duration: 1.1, ease }}
                />

                {/* Contrast scrims */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-24 bg-gradient-to-b from-black/50 to-transparent" />
                <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[rgba(15,15,11,0.94)] via-[rgba(15,15,11,0.42)] via-40% to-transparent" />
                <div className="pointer-events-none absolute inset-0 z-[1] hidden bg-gradient-to-r from-[rgba(23,22,15,0.68)] via-transparent to-transparent sm:block" />

                {/* Swipe-up animated copy */}
                <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-8 sm:px-8 sm:pb-10 lg:px-14 lg:pb-16">
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 44 }}
                    animate={
                      active || reduce
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0.35, y: 24 }
                    }
                    transition={{ duration: 0.65, ease }}
                    className="flex flex-col items-start gap-3 sm:gap-4"
                  >
                    {slide.eyebrow ? (
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3 py-1.5 text-[9px] font-extrabold tracking-[0.22em] text-white/95 uppercase backdrop-blur-md sm:text-[10px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--pop)]" />
                        {slide.eyebrow}
                      </span>
                    ) : null}

                    <h1 className="font-[family-name:var(--font-heavy)] text-[clamp(2.4rem,11vw,3.5rem)] leading-[0.88] tracking-[0.005em] uppercase sm:text-[clamp(3.4rem,8.5vw,7.2rem)]">
                      <span className="block text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
                        {slide.title}
                      </span>
                      {slide.highlight ? (
                        <span className="block text-[var(--pop)] drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
                          {slide.highlight}
                        </span>
                      ) : null}
                    </h1>

                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 24 }}
                      animate={
                        active || reduce
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0.25, y: 16 }
                      }
                      transition={{ duration: 0.65, delay: 0.1, ease }}
                      className="mt-1 flex w-full flex-wrap items-center gap-2.5 sm:mt-2 sm:w-auto sm:gap-3"
                    >
                      <Link
                        href={slide.href || "/shop"}
                        className="btn-accent hero-cta flex-1 justify-center px-6 py-3.5 text-[11px] sm:flex-none sm:px-7 sm:text-xs"
                      >
                        {slide.ctaLabel || "Shop now"}
                        <span className="btn-arrow" aria-hidden>
                          →
                        </span>
                      </Link>
                      <Link
                        href="/shop"
                        className="btn-light hero-cta px-5 py-3.5 text-[11px] sm:px-6 sm:text-xs"
                      >
                        Explore all
                      </Link>
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Top bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-3.5 sm:px-8 sm:pt-6 lg:px-14">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[9px] font-bold tracking-[0.2em] text-white/90 uppercase backdrop-blur-md sm:text-[10px]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--pop)] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--pop)]" />
            </span>
            Live · Swipe
          </div>

          {list.length > 1 ? (
            <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-2.5 py-1.5 backdrop-blur-md sm:hidden">
              <SlideDots list={list} index={index} go={go} />
            </div>
          ) : null}

          <span className="hidden text-[10px] font-extrabold tracking-[0.24em] text-white/75 uppercase sm:inline">
            Own your radius
          </span>
        </div>

        {/* Desktop / tablet controls */}
        {list.length > 1 ? (
          <div className="absolute right-8 bottom-10 z-20 hidden flex-col items-end gap-4 sm:flex lg:right-14 lg:bottom-16">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(index - 1)}
                className="icon-chip h-11 w-11 border-white/25 bg-white/10 text-white hover:bg-white hover:text-[var(--ink)]"
                aria-label="Previous slide"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                className="icon-chip h-11 w-11 border-white/25 bg-white/10 text-white hover:bg-white hover:text-[var(--ink)]"
                aria-label="Next slide"
              >
                →
              </button>
            </div>
            <div className="flex items-center gap-3 font-[family-name:var(--font-display)] text-xs font-extrabold tracking-[0.2em] text-white/80">
              <span className="text-[var(--pop)]">{pad(index + 1)}</span>
              <span className="relative h-px w-24 overflow-hidden bg-white/25">
                <span
                  key={`${index}-${cycle}`}
                  className="absolute inset-0 origin-left bg-[var(--pop)]"
                  style={{
                    animation:
                      reduce || paused
                        ? "none"
                        : `progress ${AUTOPLAY_MS}ms linear forwards`,
                  }}
                />
              </span>
              <span>{pad(list.length)}</span>
            </div>
          </div>
        ) : null}

        {/* Mobile autoplay progress bar */}
        {list.length > 1 && !reduce && !paused ? (
          <div className="absolute inset-x-0 bottom-0 z-20 h-[2px] bg-white/10 sm:hidden">
            <span
              key={`prog-${index}-${cycle}`}
              className="block h-full origin-left bg-[var(--pop)]"
              style={{
                animation: `progress ${AUTOPLAY_MS}ms linear forwards`,
              }}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
