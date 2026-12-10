"use client";

import React, { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { preload } from "react-dom";
import { buttonClasses } from "@/components/ui/Button";

/* Home and shop banners: one wide picture at a time, each a link to its
   section. The pictures cross-fade on their own in an endless loop (as on
   vellankifoods.com), with no dots or arrows on screen. Nothing pauses the
   loop: an earlier pause while a finger was down could stick on phones,
   which do not always report the end of a touch. A sideways swipe or the
   arrow keys still change the picture, and the timer then starts again.
   The words on the pictures are repeated in their alt text, so screen
   readers get them too. */

type CtaSpot = { x: number; y: number; align: "left" | "center" };

export interface HeroBanner {
  src: string;
  alt: string;
  href: string;
  // Where the printed words are: phones show that part of the picture
  focus?: "left" | "center" | "right";
  // A button drawn on the picture (see src/data/banners.ts)
  cta?: { label: string; at: CtaSpot; atPhone?: CtaSpot };
}

const INTERVAL_MS = 5000;

// Position of the button on a picture, as CSS variables (globals.css
// .banner-cta switches from the phone spot to the wide one at 640px)
const ctaStyle = (wide: CtaSpot, phone: CtaSpot) =>
  ({
    "--cta-x": `${wide.x}%`,
    "--cta-y": `${wide.y}%`,
    "--cta-shift": wide.align === "center" ? "-50%" : "0%",
    "--cta-x-phone": `${phone.x}%`,
    "--cta-y-phone": `${phone.y}%`,
    "--cta-shift-phone": phone.align === "center" ? "-50%" : "0%",
  }) as React.CSSProperties;

/* One banner picture. Phones get a lighter file (quality 75), wider screens
   keep quality 90 so the printed words stay sharp. Both are in `qualities`
   in next.config.ts. */
function BannerPicture({ banner, first }: { banner: HeroBanner; first: boolean }) {
  const common = { src: banner.src, alt: banner.alt, fill: true, sizes: "100vw" } as const;
  const phone = getImageProps({ ...common, quality: 75 }).props;
  const { srcSet: wideSrcSet, ...img } = getImageProps({ ...common, quality: 90 }).props;
  // A preload in <head>, one per screen size, so the first picture starts
  // downloading before the page's scripts (React 19 hoists these)
  if (first) {
    preload(phone.src, { as: "image", imageSrcSet: phone.srcSet, imageSizes: "100vw", media: "(max-width: 639px)", fetchPriority: "high" });
    preload(img.src, { as: "image", imageSrcSet: wideSrcSet, imageSizes: "100vw", media: "(min-width: 640px)", fetchPriority: "high" });
  }
  const focus = banner.focus === "left" ? "object-left" : banner.focus === "center" ? "object-center" : "object-right";
  return (
    <picture>
      <source media="(max-width: 639px)" srcSet={phone.srcSet} sizes="100vw" />
      <source media="(min-width: 640px)" srcSet={wideSrcSet} sizes="100vw" />
      <img
        {...img}
        alt={banner.alt}
        // The first picture is the largest thing on screen: fetch it first
        fetchPriority={first ? "high" : "low"}
        loading={first ? "eager" : "lazy"}
        className={`object-cover sm:object-center ${focus}`}
      />
    </picture>
  );
}

export function HeroBanners({ banners }: { banners: HeroBanner[] }) {
  const [index, setIndex] = useState(0);
  // The other pictures are added only after the page has loaded, so on a
  // phone they do not compete with the first picture for the connection
  const [restReady, setRestReady] = useState(false);
  const count = banners.length;
  const go = (n: number) => restReady && setIndex(((n % count) + count) % count);

  useEffect(() => {
    if (count < 2) return;
    const ready = () => {
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
      idle(() => setRestReady(true));
    };
    if (document.readyState === "complete") ready();
    else window.addEventListener("load", ready, { once: true });
    return () => window.removeEventListener("load", ready);
  }, [count]);

  // `index` is a dependency, so a swipe gives the new picture a full interval.
  // The loop starts once the other pictures are on their way.
  useEffect(() => {
    if (count < 2 || !restReady) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => clearTimeout(t);
  }, [count, index, restReady]);

  // Swipe: a sideways drag of 40px or more changes the picture
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") touch.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      go(index + (e.key === "ArrowRight" ? 1 : -1));
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative overflow-hidden bg-[var(--surface-subtle)] touch-pan-y"
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (touch.current = null)}
      data-hero-banners
    >
      {/* Slides stacked on top of each other; the current one fades in.
          The fade stays on with reduced motion: it is a gentle change of
          opacity, with nothing moving across the screen. */}
      {/* Plain divs: a list item may not take role="group", and the slide
          role is what screen readers need here (WAI-ARIA carousel pattern) */}
      {/* Full width at every size, in the pictures' own 2:1 shape, so the
          whole picture and its border show (on a laptop the bottom may sit
          just below the first screen) */}
      <div className="relative w-full aspect-[2/1]" aria-live="off">
        {banners.map((b, i) => (
          <div
            key={b.src}
            data-banner-slide
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            className={`banner-fade absolute inset-0 transition-opacity duration-1000 ease-in-out ${i === index ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          >
            <Link
              href={b.href}
              tabIndex={i === index ? 0 : -1}
              className="block absolute inset-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
            >
              {(i === 0 || restReady) && <BannerPicture banner={b} first={i === 0} />}
              {/* The slide is already the link, so the button is a span that
                  looks like one; it scales with the picture */}
              {b.cta ? (
                <span
                  aria-hidden="true"
                  style={ctaStyle(b.cta.at, b.cta.atPhone ?? b.cta.at)}
                  className={`banner-cta absolute ${buttonClasses({ variant: "primary", size: "md" })}`}
                >
                  {b.cta.label}
                </span>
              ) : null}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
