import React from "react";
import { EVENT_PAGES } from "@/data/sections";
import { CollectionCards, type CollectionItem } from "@/components/home/CollectionCards";

/* The three Events pages as photo cards: Catering, Festivals, Book an
   artist. A thin wrapper over the general collection card (P5); for any
   other list use `CollectionCards` directly. */
const EVENT_ITEMS: CollectionItem[] = EVENT_PAGES.map((p) => ({
  href: p.href,
  image: p.image,
  focus: p.focus,
  title: p.label,
  line: p.line,
  cue: p.id === "artists" ? "See the artists" : `Explore ${p.label.toLowerCase()}`,
}));

export function EventTiles({
  headingLevel = "h3",
  tone = "light",
  firstOnScreen = false,
}: {
  headingLevel?: "h2" | "h3";
  tone?: "light" | "dark";
  // True where the first tile is on screen when the page opens (the Events
  // page): it is then the largest thing on a phone, so it loads first
  firstOnScreen?: boolean;
}) {
  return (
    <CollectionCards
      items={EVENT_ITEMS}
      ratio="4/3"
      columns={3}
      headingLevel={headingLevel}
      tone={tone}
      firstOnScreen={firstOnScreen}
    />
  );
}
