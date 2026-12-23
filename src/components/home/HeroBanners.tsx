"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { preload } from "react-dom";
import { buttonClasses } from "@/components/ui/Button";
import { PauseIcon, PlayIcon } from "@/components/brand/Icons";

/* Home banner: one wide picture at a time, each a link to its section. The
   pictures cross-fade on their own in a loop (owner decision 4), with no
   dots or arrows on screen. A sideways swipe or the arrow keys change the
   picture, and the timer then starts again.
   Pause / play (P10, WCAG 2.2.2): a small ink button in the bottom right
   corner, inside the printed border, only with 2+ pictures. Its name says
   what the next press does (HB-1 / HB-2); nothing is announced (HB-4). The
   loop also holds while a mouse is over the banner or focus is inside it,
   and it starts paused when the visitor asks for reduced motion (audit #1,
   #2). A finger never pauses it: phones do not always report the end of a
   touch, so a touch pause could stick.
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
  // The 9:16 picture for a phone held upright (home slider only). `ctaY` is
  // where the middle of the button sits, in % of its height, always centred.
  tall?: { src: string; ctaY: number };
}

const INTERVAL_MS = 5000;

// A phone held upright. globals.css .hero-frame and .banner-cta--tall use the
// same query: change them together.
const UPRIGHT_PHONE = "(max-width: 639px) and (orientation: portrait)";

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const readReducedMotion = () => window.matchMedia(REDUCED).matches;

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
function BannerPicture({
  banner,
  first,
  clipBorder = false,
  tall = false,
}: {
  banner: HeroBanner;
  first: boolean;
  clipBorder?: boolean;
  tall?: boolean;
}) {
  const common = { src: banner.src, alt: banner.alt, fill: true, sizes: "100vw" } as const;
  const phone = getImageProps({ ...common, quality: 75 }).props;
  const { srcSet: wideSrcSet, ...img } = getImageProps({ ...common, quality: 90 }).props;
  const upright = tall && banner.tall ? getImageProps({ ...common, src: banner.tall.src, quality: 75 }).props : null;
  // A preload in <head>, one per screen size, so the first picture starts
  // downloading before the page's scripts (React 19 hoists these)
  if (first) {
    if (upright) {
      preload(upright.src, { as: "image", imageSrcSet: upright.srcSet, imageSizes: "100vw", media: UPRIGHT_PHONE, fetchPriority: "high" });
    }
    preload(phone.src, {
      as: "image",
      imageSrcSet: phone.srcSet,
      imageSizes: "100vw",
      media: upright ? "(max-width: 639px) and (orientation: landscape)" : "(max-width: 639px)",
      fetchPriority: "high",
    });
    preload(img.src, { as: "image", imageSrcSet: wideSrcSet, imageSizes: "100vw", media: "(min-width: 640px)", fetchPriority: "high" });
  }
  const focus = banner.focus === "left" ? "object-left" : banner.focus === "center" ? "object-center" : "object-right";
  return (
    <picture>
      {upright ? <source media={UPRIGHT_PHONE} srcSet={upright.srcSet} sizes="100vw" /> : null}
      <source media="(max-width: 639px)" srcSet={phone.srcSet} sizes="100vw" />
      <source media="(min-width: 640px)" srcSet={wideSrcSet} sizes="100vw" />
      <img
        {...img}
        alt={banner.alt}
        // The first picture is the largest thing on screen: fetch it first
        fetchPriority={first ? "high" : "low"}
        loading={first ? "eager" : "lazy"}
        className={`object-cover sm:object-center ${focus} ${
          clipBorder
            ? "lg:[clip-path:inset(4.4%_2.3%)] lg:[mask-image:linear-gradient(to_right,transparent_0%,black_12%,black_88%,transparent_100%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_12%,black_88%,transparent_100%)]"
            : ""
        }`}
      />
    </picture>
  );
}

export function HeroBanners({ banners }: { banners: HeroBanner[] }) {
  const [index, setIndex] = useState(0);
  // Paused by the person (the button). Until they press it, the banner
  // follows reduced motion: it starts paused when the visitor asks for less
  const [chosen, setChosen] = useState<boolean | null>(null);
  const reduced = useSyncExternalStore(subscribeReducedMotion, readReducedMotion, () => false);
  const paused = chosen ?? reduced;
  // Held while a mouse is over the banner or focus is inside it
  const [hovered, setHovered] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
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
  const holding = paused || hovered || focusInside;
  useEffect(() => {
    if (count < 2 || !restReady || holding) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => clearTimeout(t);
  }, [count, index, restReady, holding]);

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
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onFocus={() => setFocusInside(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false);
      }}
      data-hero-banners
    >
      {/* Slides stacked on top of each other; the current one fades in.
          The fade stays on with reduced motion: it is a gentle change of
          opacity, with nothing moving across the screen. */}
      {/* Plain divs: a list item may not take role="group", and the slide
          role is what screen readers need here (WAI-ARIA carousel pattern) */}
      {/* Full width at every size. A phone held upright gets the 9:16 pictures
          (.hero-frame); wider screens the 2:1 ones, so the whole picture and
          its border show */}
      {/* `@container` (inline-size) lets the pause button sit in from the
          printed border by a share of the banner's width (globals .hero-pause) */}
      <div
        className="@container relative w-full overflow-hidden hero-frame lg:aspect-auto lg:h-[calc(100svh-var(--header-h,106px)-36px)] lg:min-h-[420px]"
        style={{
          background:
            "linear-gradient(90deg, #f3dec0 0%, #faefd9 18%, #fdf5e4 50%, #faefd9 82%, #f3dec0 100%)",
        }}
        aria-live="off"
      >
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
              className="block absolute inset-0 overflow-hidden lg:inset-[16px] lg:flex lg:items-center lg:justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
            >
              {/* True un-stretched 2:1 center frame sized so its baked-in outer
                  border (4.4% top/bottom) tucks neatly behind the 18px real ikat
                  border on all 4 sides, while all 5 CTA buttons stay pixel-locked */}
              <div className="relative h-full w-full lg:h-[109.6%] lg:w-auto lg:max-w-none lg:shrink-0 lg:aspect-[2/1]">
                {(i === 0 || restReady) && <BannerPicture banner={b} first={i === 0} clipBorder tall />}
                {b.cta ? (
                  <span
                    aria-hidden="true"
                    style={{ ...ctaStyle(b.cta.at, b.cta.atPhone ?? b.cta.at), "--cta-y-tall": `${b.tall?.ctaY ?? 50}%` } as React.CSSProperties}
                    className={`banner-cta ${b.tall ? "banner-cta--tall" : ""} absolute ${buttonClasses({ variant: "primary", size: "md" })}`}
                  >
                    {b.cta.label}
                  </span>
                ) : null}
              </div>
            </Link>
          </div>
        ))}

        {/* Continuous real extracted ikat diamond border around all 4 sides on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[3] hidden h-[18px] lg:block"
          style={{
            backgroundImage: "url('/images/ikat-border-h.png')",
            backgroundRepeat: "repeat-x",
            backgroundSize: "auto 100%",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] hidden h-[18px] -scale-y-100 lg:block"
          style={{
            backgroundImage: "url('/images/ikat-border-h.png')",
            backgroundRepeat: "repeat-x",
            backgroundSize: "auto 100%",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-[3] hidden w-[18px] -scale-x-100 lg:block"
          style={{
            backgroundImage: "url('/images/ikat-border-v.png')",
            backgroundRepeat: "repeat-y",
            backgroundSize: "100% auto",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-[3] hidden w-[18px] lg:block"
          style={{
            backgroundImage: "url('/images/ikat-border-v.png')",
            backgroundRepeat: "repeat-y",
            backgroundSize: "100% auto",
          }}
        />
        {/* Clean corner caps joining the 4 real border strips */}
        <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-[3] hidden size-[18px] border border-[#E6B85C]/70 bg-[#89090B] lg:block" />
        <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 z-[3] hidden size-[18px] border border-[#E6B85C]/70 bg-[#89090B] lg:block" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 z-[3] hidden size-[18px] border border-[#E6B85C]/70 bg-[#89090B] lg:block" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 z-[3] hidden size-[18px] border border-[#E6B85C]/70 bg-[#89090B] lg:block" />
        {count > 1 ? (
          <button
            type="button"
            className="hero-pause"
            aria-label={paused ? "Play the banner slideshow" : "Pause the banner slideshow"}
            onClick={() => setChosen(!paused)}
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </button>
        ) : null}
      </div>
    </section>
  );
}

/* One still banner picture with its own button (section pages, owner's
   choice P21, default): no autoplay, so no pause button and no carousel
   roles. Sits below the products at container width, in the picture's own
   2:1 shape so the printed border and the button spot stay right. */
export function StillBanner({ banner, label }: { banner: HeroBanner; label: string }) {
  return (
    <section aria-label={label} data-hero-banners className="relative overflow-hidden bg-[var(--surface-subtle)]">
      <div className="relative w-full aspect-[2/1]">
        <Link
          href={banner.href}
          className="block absolute inset-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
        >
          <BannerPicture banner={banner} first={false} />
          {banner.cta ? (
            <span
              aria-hidden="true"
              style={ctaStyle(banner.cta.at, banner.cta.atPhone ?? banner.cta.at)}
              className={`banner-cta absolute ${buttonClasses({ variant: "primary", size: "md" })}`}
            >
              {banner.cta.label}
            </span>
          ) : null}
        </Link>
      </div>
    </section>
  );
}
