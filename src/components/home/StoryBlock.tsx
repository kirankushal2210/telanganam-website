import React from "react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";

/* Editorial two-up (spec §5, P6): a photo and a short text with one quiet
   link. Default: photo 7 / text 5 columns from 1024px, photo first on
   phones. `variant="hero"` is the page-hero two-up (events pages): text 7 /
   photo 5, text first, the title is the page h1 at `.type-editorial-xl`, with
   an optional fact line and the page's actions (one primary at most).
   Replaces the inline two-ups on home, about and the events pages. Put
   `.ikat-rule` between stacked blocks and wrap the image side in `Reveal`
   yourself if the block sits below the fold. */

const RATIO = { "4/5": "aspect-[4/5]", "3/2": "aspect-[3/2]", "4/3": "aspect-[4/3]" } as const;

export function StoryBlock({
  image,
  alt = "",
  eyebrow,
  title,
  body,
  link,
  actions,
  fact,
  side = "left",
  variant = "default",
  ratio,
  headingLevel,
  titleSize = "m",
  priority = false,
  className = "",
}: {
  image: string;
  /** Describes the photo; "" when it only decorates */
  alt?: string;
  eyebrow?: string;
  title: string;
  /** Two or three sentences (or any node, e.g. two paragraphs) */
  body: React.ReactNode;
  /** The one quiet link, to a route that exists */
  link?: { href: string; label: string };
  /** Hero variant: the page's buttons (ButtonLink primary md, then at most one secondary) */
  actions?: React.ReactNode;
  /** Hero variant: a short fact line under the body */
  fact?: string;
  /** Default variant: which side the photo is on from 1024px */
  side?: "left" | "right";
  variant?: "default" | "hero";
  /** Default 4/5 (handlooms) for the default variant, 4/3 for hero */
  ratio?: keyof typeof RATIO;
  /** Default h2 (h1 for hero) */
  headingLevel?: "h1" | "h2" | "h3";
  /** Default variant title size: m (28-36px) or l (32-48px) */
  titleSize?: "m" | "l";
  /** True where the photo is on screen when the page opens */
  priority?: boolean;
  className?: string;
}) {
  const hero = variant === "hero";
  const Heading = headingLevel ?? (hero ? "h1" : "h2");
  const r = RATIO[ratio ?? (hero ? "4/3" : "4/5")];
  const titleClass = hero ? "type-editorial-xl" : titleSize === "l" ? "type-editorial-l" : "type-editorial-m";

  const media = (
    <div
      className={`card-media relative ${r} rounded-[var(--radius-editorial)] ${
        hero ? "lg:col-span-5 lg:order-2" : `lg:col-span-7 ${side === "right" ? "lg:order-2" : ""}`
      }`}
    >
      <Image
        src={image}
        alt={alt}
        fill
        sizes={hero ? "(max-width: 1023px) 100vw, 40vw" : "(max-width: 1023px) 100vw, 55vw"}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className="object-cover"
      />
    </div>
  );
  const text = (
    <div className={`min-w-0 ${hero ? "lg:col-span-7 lg:order-1" : `lg:col-span-5 ${side === "right" ? "lg:order-1" : ""}`}`}>
      {eyebrow ? <p className="type-eyebrow mb-3">{eyebrow}</p> : null}
      <Heading className={titleClass}>{title}</Heading>
      <div className={`mt-4 text-[17px] leading-[1.6] text-[var(--text-muted)] ${hero ? "max-w-[var(--measure)]" : "max-w-[46ch]"} [&>p+p]:mt-3`}>
        {typeof body === "string" ? <p>{body}</p> : body}
      </div>
      {fact ? <p className="mt-4 text-sm font-medium text-[var(--text-muted)]">{fact}</p> : null}
      {actions ? <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">{actions}</div> : null}
      {link ? (
        <div className="mt-3">
          <ButtonLink href={link.href} variant="quiet" className="-ml-1">
            {link.label}
          </ButtonLink>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className={`grid items-center gap-6 lg:grid-cols-12 lg:gap-12 ${className}`}>
      {/* DOM order: photo first on phones, text first for the hero */}
      {hero ? (
        <>
          {text}
          {media}
        </>
      ) : (
        <>
          {media}
          {text}
        </>
      )}
    </div>
  );
}
