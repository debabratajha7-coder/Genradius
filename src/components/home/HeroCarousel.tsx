"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import type { HeroSlideLean } from "@/lib/hero-defaults";

const ease = [0.16, 1, 0.3, 1] as const;
const AUTOPLAY_MS = 6800;

function SplitWords({
  text,
  className,
  delay = 0,
  reduce,
}: {
  text: string;
  className: string;
  delay?: number;
  reduce: boolean | null;
}) {
  const words = text.trim().split(/\s+/);
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          className="inline-block overflow-hidden pb-[0.06em] align-bottom"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={reduce ? false : { y: "110%", rotate: 3 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{
              duration: 0.9,
              delay: delay + i * 0.07,
              ease,
            }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? "\u00A0" : null}
        </span>
      ))}
    </span>
  );
}

/** Desktop / tablet overlay copy — big cinematic type */
function HeroCopy({
  slide,
  index,
  reduce,
}: {
  slide: HeroSlideLean;
  index: number;
  reduce: boolean | null;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={`copy-${slide._id}-${index}`}
        className="flex flex-col items-start gap-3 sm:gap-4"
        exit={{ opacity: 0, y: -10, transition: { duration: 0.3 } }}
      >
        {slide.eyebrow ? (
          <motion.span
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[9px] font-extrabold tracking-[0.22em] uppercase backdrop-blur-md sm:text-[10px]"
          >
            <span className="h-1 w-1 rounded-full bg-[var(--pop)]" />
            {slide.eyebrow}
          </motion.span>
        ) : null}

        <h1 className="font-[family-name:var(--font-heavy)] text-[clamp(2.6rem,12vw,4.2rem)] leading-[0.9] tracking-[0.005em] uppercase sm:text-[clamp(3.4rem,8.5vw,7.4rem)]">
          <SplitWords
            text={slide.title}
            className="block text-white"
            delay={0.05}
            reduce={reduce}
          />
          {slide.highlight ? (
            <SplitWords
              text={slide.highlight}
              className="block text-[var(--pop)]"
              delay={0.18}
              reduce={reduce}
            />
          ) : null}
        </h1>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease }}
          className="mt-2 flex flex-wrap items-center gap-3"
        >
          <Link
            href={slide.href || "/shop"}
            className="btn-accent hero-cta px-7 py-3.5 text-xs"
          >
            {slide.ctaLabel || "Shop now"}
            <span className="btn-arrow" aria-hidden>
              →
            </span>
          </Link>
          <Link href="/shop" className="btn-light hero-cta px-6 py-3.5 text-xs">
            Explore all
          </Link>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

const PHONE_BLURBS: Record<string, string> = {
  ATELIER: "Season edit — oversized cuts, limited restocks.",
  DROP: "Fresh from the radius range. Shop while it’s live.",
  MEMBERS: "Member pricing on select tees. Stack and save.",
};

/** Phone copy under the image — editorial, calm, conversion-clear */
function PhoneHeroCopy({
  slide,
  index,
  slideCount,
  reduce,
}: {
  slide: HeroSlideLean;
  index: number;
  slideCount: number;
  reduce: boolean | null;
}) {
  const n = String(index + 1).padStart(2, "0");
  const total = String(slideCount).padStart(2, "0");
  const blurb =
    PHONE_BLURBS[(slide.eyebrow || "").toUpperCase()] ||
    "Limited cuts. No filler. Built for the outer ring.";

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={`phone-copy-${slide._id}-${index}`}
        className="flex flex-col"
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6, transition: { duration: 0.22 } }}
        transition={{ duration: 0.5, ease }}
      >
        {/* Meta row */}
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.26em] text-white/50 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--pop)] shadow-[0_0_10px_var(--pop)]" />
            {slide.eyebrow || "Drop"}
          </span>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          {slideCount > 1 ? (
            <span className="text-[10px] font-semibold tracking-[0.18em] text-white/35 tabular-nums">
              {n}
              <span className="text-white/20"> / </span>
              {total}
            </span>
          ) : null}
        </div>

        {/* Headline — title quieter, highlight as the brand hit */}
        <h1 className="mt-4">
          <span className="block font-[family-name:var(--font-body)] text-[13px] font-medium tracking-[0.04em] text-white/65">
            {slide.title}
          </span>
          {slide.highlight ? (
            <span className="mt-1 block font-[family-name:var(--font-heavy)] text-[3.15rem] leading-[0.86] tracking-[-0.01em] text-white uppercase">
              {slide.highlight}
              <span
                aria-hidden
                className="ml-1 inline-block h-2 w-2 translate-y-[-0.35em] rounded-full bg-[var(--pop)] align-middle"
              />
            </span>
          ) : (
            <span className="mt-1 block font-[family-name:var(--font-heavy)] text-[3.15rem] leading-[0.86] tracking-[-0.01em] text-white uppercase">
              {slide.title}
            </span>
          )}
        </h1>

        <p className="mt-3.5 max-w-[32ch] text-[13px] leading-[1.45] text-white/50">
          {blurb}
        </p>

        {/* Actions */}
        <div className="mt-6 grid grid-cols-[1fr_auto] gap-2.5">
          <Link
            href={slide.href || "/shop"}
            className="btn-accent hero-cta h-[3.15rem] justify-center px-5 text-[11px] tracking-[0.16em]"
          >
            {slide.ctaLabel || "Shop now"}
            <span className="btn-arrow" aria-hidden>
              →
            </span>
          </Link>
          <Link
            href="/shop"
            className="inline-flex h-[3.15rem] items-center justify-center rounded-full border border-white/15 px-5 text-[11px] font-bold tracking-[0.16em] text-white/80 uppercase transition active:scale-[0.98] active:bg-white/5"
          >
            Browse
          </Link>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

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
  const reduce = useReducedMotion();
  const list = slides.length > 0 ? slides : [];

  const go = useCallback(
    (next: number) => {
      if (!list.length) return;
      setIndex(((next % list.length) + list.length) % list.length);
      setCycle((c) => c + 1);
    },
    [list.length],
  );

  useEffect(() => {
    if (list.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % list.length);
      setCycle((c) => c + 1);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [list.length, cycle]);

  useEffect(() => {
    if (index >= list.length) setIndex(0);
  }, [list.length, index]);

  if (!list.length) return null;

  const slide = list[index] ?? list[0];
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section className="relative isolate w-full bg-[var(--ink-deep)] text-white">
      {/* ── Phone: stacked editorial card — full image + calm copy ── */}
      <div className="mx-2.5 mt-2 overflow-hidden rounded-[24px] ring-1 ring-white/10 sm:hidden">
        <div className="relative overflow-hidden bg-[var(--ink-deep)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.image + slide._id}
              className="relative"
              initial={reduce ? false : { opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.image}
                alt=""
                draggable={false}
                className="block h-auto w-full select-none"
              />
            </motion.div>
          </AnimatePresence>

          {/* Soft edge into the copy band */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--ink-deep)] via-[var(--ink-deep)]/40 to-transparent" />

          {/* Live chip */}
          <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[9px] font-bold tracking-[0.2em] text-white/90 uppercase backdrop-blur-md">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--pop)] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--pop)]" />
            </span>
            Live
          </div>

          {list.length > 1 ? (
            <div className="absolute right-3 bottom-3 z-10 rounded-full bg-black/45 px-2.5 py-1.5 backdrop-blur-md">
              <SlideDots list={list} index={index} go={go} />
            </div>
          ) : null}

          {/* Autoplay progress */}
          {list.length > 1 && !reduce ? (
            <div className="absolute inset-x-0 bottom-0 z-10 h-[2px] bg-white/10">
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

        <div className="relative bg-[var(--ink-deep)] px-5 pt-5 pb-6">
          <PhoneHeroCopy
            slide={slide}
            index={index}
            slideCount={list.length}
            reduce={reduce}
          />
        </div>
      </div>

      {/* ── Tablet / desktop: cinematic cover overlay ── */}
      <div className="relative mx-4 mt-2 hidden aspect-[16/10] overflow-hidden rounded-[22px] bg-[var(--ink-deep)] sm:block lg:mx-0 lg:mt-0 lg:aspect-auto lg:h-[min(88vh,860px)] lg:rounded-none">
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={slide.image + slide._id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease }}
          >
            <motion.img
              src={slide.image}
              alt=""
              draggable={false}
              className="h-full w-full select-none object-cover object-center"
              initial={reduce ? false : { scale: 1.14 }}
              animate={{ scale: 1 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : {
                      duration: AUTOPLAY_MS / 1000 + 1.5,
                      ease: "linear",
                    }
              }
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[rgba(23,22,15,0.92)] via-[rgba(23,22,15,0.35)] to-[rgba(23,22,15,0.05)]" />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[rgba(23,22,15,0.7)] via-transparent to-transparent" />
        <div className="bg-grid-dark fade-mask-y pointer-events-none absolute inset-0 z-[1] opacity-70" />

        <div
          aria-hidden
          className="pointer-events-none absolute -right-4 top-2 z-[1] select-none font-[family-name:var(--font-heavy)] text-[18vw] leading-none tracking-tight text-outline-light opacity-[0.16] lg:right-6 lg:text-[15vw]"
        >
          RADIUS
        </div>

        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-8 pt-6 text-[10px] font-extrabold tracking-[0.24em] uppercase text-white/70 lg:px-14">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--pop)] shadow-[0_0_14px_var(--pop)]" />
            New season · Live
          </span>
          <span>Own your radius</span>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-start px-8 pb-10 lg:px-14 lg:pb-16">
          <HeroCopy slide={slide} index={index} reduce={reduce} />
        </div>

        {list.length > 1 ? (
          <div className="absolute right-8 bottom-10 z-20 flex flex-col items-end gap-4 lg:right-14 lg:bottom-16">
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
                    animation: reduce
                      ? "none"
                      : `progress ${AUTOPLAY_MS}ms linear forwards`,
                  }}
                />
              </span>
              <span>{pad(list.length)}</span>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
