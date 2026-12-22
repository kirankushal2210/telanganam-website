"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, m } from "motion/react";

const SLIDES = [
  {
    id: "ikat-cotton-saree",
    href: "/admin/products/ikat-cotton-saree",
    name: "Pochampally Ikat Cotton Saree",
    image: "/images/ikat-cotton-saree.jpg",
    sold: 112,
    caption: "Pochampally Ikat Cotton Saree - 112 sold this month",
  },
  {
    id: "ariselu",
    href: "/admin/products/ariselu",
    name: "Ariselu Gift Box",
    image: "/images/ariselu.jpg",
    sold: 84,
    caption: "Ariselu Gift Box - 84 sold this month",
  },
  {
    id: "telangana-masala-combo",
    href: "/admin/products/telangana-masala-combo",
    name: "Dawath Traditional Box",
    image: "/images/mutton-masala.jpg",
    sold: 68,
    caption: "Dawath Traditional Box - 68 sold this month",
  },
];

export function CongratulationsCarousel() {
  const [index, setIndex] = useState(0);

  const prev = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % SLIDES.length);

  const current = SLIDES[index];
  const behind1 = SLIDES[(index + 1) % SLIDES.length];
  const behind2 = SLIDES[(index + 2) % SLIDES.length];

  return (
    <section className="adm-card flex h-full flex-col justify-between p-4">
      <div>
        <h2 className="text-[14px] font-semibold tracking-tight text-[#09090B]">
          Congratulations! 🎉
        </h2>
        <p className="mt-0.5 text-[11.5px] leading-snug text-[#71717A]">
          Your traditional foods &amp; handlooms lead this season
        </p>
      </div>

      {/* Overlapping Product Card Stack */}
      <div className="relative mx-auto my-2 h-[142px] w-full max-w-[210px]">
        {/* Back Card 2 */}
        <div
          aria-hidden="true"
          className="absolute inset-x-5 top-0 h-[124px] overflow-hidden rounded-lg border border-[#E4E4E7] bg-white opacity-60"
          style={{ transform: "rotate(7deg) translate(14px, 6px)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={behind2.image} alt="" className="size-full object-cover" />
        </div>

        {/* Back Card 1 */}
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-1 h-[126px] overflow-hidden rounded-lg border border-[#E4E4E7] bg-white opacity-85"
          style={{ transform: "rotate(-5deg) translate(-10px, 4px)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={behind1.image} alt="" className="size-full object-cover" />
        </div>

        {/* Active Front Card */}
        <AnimatePresence mode="wait">
          <m.div
            key={current.id}
            initial={{ opacity: 0, scale: 0.94, x: 18 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.94, x: -18 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="absolute inset-x-1 top-2 h-[130px] overflow-hidden rounded-lg border border-[#E4E4E7] bg-white shadow-sm"
          >
            <Link href={current.href} className="block size-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.image}
                alt={current.name}
                className="size-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </Link>
          </m.div>
        </AnimatePresence>
      </div>

      {/* Caption + Left/Right Controls */}
      <div className="space-y-2 border-t border-[#E4E4E7] pt-2.5">
        <AnimatePresence mode="wait">
          <m.p
            key={current.id}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.14 }}
            className="truncate text-center text-[11.5px] font-medium text-[#09090B] tabular-nums"
          >
            {current.caption}
          </m.p>
        </AnimatePresence>

        <div className="flex items-center justify-between">
          <m.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={prev}
            aria-label="Previous best seller"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
          >
            <ChevronLeft className="size-3.5" />
          </m.button>

          <div className="flex items-center gap-1.5">
            {SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Show ${s.name}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  i === index ? "w-5 bg-[#09090B]" : "w-1.5 bg-[#D4D4D8] hover:bg-[#A1A1AA]"
                }`}
              />
            ))}
          </div>

          <m.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={next}
            aria-label="Next best seller"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
          >
            <ChevronRight className="size-3.5" />
          </m.button>
        </div>
      </div>
    </section>
  );
}
