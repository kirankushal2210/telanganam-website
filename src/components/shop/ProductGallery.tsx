"use client";

import React, { useState } from "react";
import Image from "next/image";

/* Product photos: the main photo, plus thumbnails to switch between them
   once a product has more than one (Product.gallery in the catalogue).
   With a single photo it shows just that photo, as before. */

export function ProductGallery({
  photos,
  alt,
  textile,
}: {
  photos: string[];
  alt: string;
  textile: boolean;
}) {
  const [current, setCurrent] = useState(0);
  const shown = photos[current] ?? photos[0];
  const frame = textile ? "aspect-[4/5] max-w-[640px]" : "aspect-square max-w-[720px]";

  return (
    <div>
      <div
        className={`relative ${frame} mx-auto overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-subtle)]`}
      >
        <Image
          key={shown}
          src={shown}
          alt={photos.length > 1 ? `${alt}, photo ${current + 1} of ${photos.length}` : alt}
          fill
          preload={current === 0}
          sizes="(max-width: 1023px) 100vw, 58vw"
          className="object-cover"
        />
      </div>

      {photos.length > 1 ? (
        <ul
          className={`mt-3 ${textile ? "max-w-[640px]" : "max-w-[720px]"} mx-auto flex gap-2 overflow-x-auto pb-1`}
          aria-label="Product photos"
        >
          {photos.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Show photo ${i + 1} of ${photos.length}`}
                aria-current={i === current ? "true" : undefined}
                className={`relative block h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-lg border-2 bg-[var(--surface-subtle)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  i === current ? "border-[var(--accent)]" : "border-transparent hover:border-[var(--border)]"
                }`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

