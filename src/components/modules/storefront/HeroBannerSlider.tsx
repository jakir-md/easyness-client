"use client";

import { Banner } from "@/types";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface HeroBannerSliderProps {
  banners: Banner[];
}

const DEFAULT_SLIDE: Banner = {
  id: "default-hero",
  title: "Clothing That Defines Your Everyday Look",
  subtitle:
    "Discover curated clothing, footwear, leather belts, and everyday essentials from independent fashion studios.",
  imageUrl:
    "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1800&q=85",
  linkUrl: "/products",
  ctaLabel: "Shop Now",
  position: "HERO",
  sortOrder: 0,
  isActive: true,
  createdAt: "",
};

export default function HeroBannerSlider({ banners }: HeroBannerSliderProps) {
  const slides = banners.length > 0 ? banners : [DEFAULT_SLIDE];
  const [activeIndex, setActiveIndex] = useState(0);

  const current = slides[activeIndex % slides.length] || DEFAULT_SLIDE;
  const href = current.linkUrl || "/products";
  const isExternal = href.startsWith("http");

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8">
      <div className="relative min-h-[340px] w-full overflow-hidden rounded-2xl bg-primary-soft shadow-sm sm:min-h-[430px] sm:rounded-3xl lg:min-h-[500px]">
        <img
          key={current.id}
          src={current.imageUrl}
          alt={current.title}
          className="animate-in fade-in-0 duration-500 absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Lighter, cleaner directional scrim so photography stays bright & vibrant */}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/80 via-dark-surface/45 to-dark-surface/15 sm:bg-gradient-to-r sm:from-dark-surface/72 sm:via-dark-surface/35 sm:to-transparent" />

        {/* Clickable full-banner link overlay behind controls */}
        {isExternal ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={current.title}
            className="absolute inset-0 z-10"
          />
        ) : (
          <Link
            href={href}
            aria-label={current.title}
            className="absolute inset-0 z-10"
          />
        )}

        <div
          className={`pointer-events-none relative z-20 flex min-h-[340px] flex-col justify-center px-5 pt-8 sm:min-h-[430px] sm:px-10 sm:py-12 lg:min-h-[500px] lg:px-12 ${
            slides.length > 1 ? "pb-20 sm:pb-14" : "pb-10 sm:pb-12"
          }`}
        >
          <div className="max-w-xl">
            <span className="mb-2.5 inline-block rounded-full bg-primary px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground shadow-sm sm:mb-3 sm:px-3.5 sm:text-[11px]">
              Wearables &amp; Fashion Mall
            </span>
            <h1 className="font-editorial text-2xl font-bold leading-[1.12] tracking-tight text-dark-surface-foreground sm:text-4xl lg:text-5xl">
              {current.title}
            </h1>
            {current.subtitle && (
              <p className="mt-2.5 max-w-md text-xs leading-relaxed text-dark-surface-foreground/90 sm:mt-3.5 sm:text-sm">
                {current.subtitle}
              </p>
            )}
            <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
              {isExternal ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-semibold uppercase tracking-wider text-primary-foreground shadow-md transition hover:bg-primary-hover sm:h-11 sm:px-7"
                >
                  {current.ctaLabel || "Shop Now"}
                </a>
              ) : (
                <Link
                  href={href}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-semibold uppercase tracking-wider text-primary-foreground shadow-md transition hover:bg-primary-hover sm:h-11 sm:px-7"
                >
                  {current.ctaLabel || "Shop Now"}
                </Link>
              )}
              <Link
                href="/shop"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-card/95 px-4 text-xs font-semibold uppercase tracking-wider text-foreground shadow-sm transition hover:bg-card sm:h-11 sm:px-6"
              >
                Explore Shops
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom-right slider controls matching the reference image */}
        {slides.length > 1 && (
          <div className="absolute right-4 bottom-4 z-30 flex items-center gap-2 sm:right-8 sm:bottom-6 lg:right-10">
            <div className="mr-2 flex items-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to banner ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "w-6 bg-dark-surface-foreground"
                      : "w-2 bg-white/45 hover:bg-white/75"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous banner"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-dark-surface/75 text-dark-surface-foreground backdrop-blur-sm transition hover:bg-dark-surface cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next banner"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-dark-surface/75 text-dark-surface-foreground backdrop-blur-sm transition hover:bg-dark-surface cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
