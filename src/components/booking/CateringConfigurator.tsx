"use client";

import React, { useRef, useState } from "react";
import { CATERING_DISHES, CATERING_TIERS } from "@/data/services";
import { BookingForm } from "@/components/booking/BookingForm";
import { CheckIcon, PlusIcon } from "@/components/brand/Icons";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/ui/Reveal";

/* /events/catering: the three packages, the dish shortlist and the
   enquiry form (spec §10, §14). Picking a package sets the service and
   fills the guest count and serving style only when they are still empty
   (owner decisions 9 and 13). The dishes are picked once, in the shortlist
   panel; the form only lists them. */

const PRESET_DISHES = ["Bagara annam", "Mutton curry", "Natukodi pulusu", "Mutton dalcha"];

// What a package fills in when those fields are still empty
const TIER_DEFAULTS: Record<string, { guests: string; style: string }> = {
  "dawath-home": { guests: "40", style: "Traditional istharaku floor seating" },
  "family-function": { guests: "250", style: "Traditional istharaku floor seating" },
  "corporate-thali": { guests: "100", style: "Packed corporate or home thalis" },
};

export function CateringConfigurator() {
  const [dietFilter, setDietFilter] = useState<"All" | "Veg" | "Non-Veg">("All");
  const [selectedDishes, setSelectedDishes] = useState<string[]>(PRESET_DISHES);
  const [selectedService, setSelectedService] = useState("Telangana catering");
  const [servingStyle, setServingStyle] = useState("");
  const [guests, setGuests] = useState("");
  const [selectedTierId, setSelectedTierId] = useState<string | null>(null);
  const [chosenNote, setChosenNote] = useState("");
  const noteRef = useRef<HTMLDivElement>(null);

  const visibleDishes = CATERING_DISHES.filter((d) => (dietFilter === "All" ? true : d.dietary === dietFilter));

  const toggleDish = (name: string) => {
    setSelectedDishes((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
  };

  const choose = (tierId: string) => {
    const tier = CATERING_TIERS.find((t) => t.id === tierId);
    if (!tier) return;
    const fill = TIER_DEFAULTS[tier.id] ?? { guests: "", style: tier.servingStyle };
    setSelectedTierId(tier.id);
    setSelectedService(tier.serviceOption);
    // A typed guest count and a chosen serving style stay (decisions 9, 13)
    if (!guests.trim()) setGuests(fill.guests);
    if (!servingStyle) setServingStyle(fill.style);
    // EV-2: explains the jump to the form; focus moves to it
    setChosenNote(`${tier.name} chosen. It’s added to the enquiry form below.`);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.requestAnimationFrame(() => {
      document.getElementById("catering-quote-form")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      noteRef.current?.focus({ preventScroll: true });
    });
  };

  const reset = () => {
    setSelectedTierId(null);
    setChosenNote("");
    setSelectedDishes([]);
    setSelectedService("");
    setGuests("");
    setServingStyle("");
  };

  return (
    <>
      <section aria-label="Catering packages" className="container-page section-y">
        <Reveal as="ul" className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-6">
          {CATERING_TIERS.map((tier) => {
            // Stays chosen while the guest count or style is fine-tuned;
            // only switching to a different service clears it.
            const active = selectedTierId === tier.id && selectedService === tier.serviceOption;
            return (
              <li
                key={tier.id}
                className={`surface-card flex min-w-0 flex-col rounded-[var(--radius-card)] p-5 transition-[border-color,box-shadow] duration-[var(--dur-fast)] ${
                  active ? "is-chosen" : ""
                }`}
              >
                <h2 className="type-panel">{tier.name}</h2>
                <p className="mt-1 text-sm font-medium tabular-nums text-[var(--text-muted)]">{tier.guestsRange}</p>
                <p className="mt-3 text-[15px] leading-normal text-[var(--text-muted)]">{tier.summary}</p>
                <ul className="mt-4 grid flex-1 content-start gap-2 text-[15px] leading-normal text-[var(--text-muted)]">
                  {tier.highlights.map((h) => (
                    <li key={h} className="flex gap-2.5">
                      <CheckIcon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[var(--ink)]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                {/* EV-1: the visible text is the name and says the state, so
                    no aria-pressed and no aria-label (like PD-6) */}
                <Button
                  variant="secondary"
                  size="md"
                  full
                  icon={active ? <CheckIcon className="w-5 h-5" /> : undefined}
                  className="mt-6 whitespace-normal"
                  onClick={() => choose(tier.id)}
                >
                  {active ? `${tier.name} chosen` : `Choose ${tier.name}`}
                </Button>
              </li>
            );
          })}
        </Reveal>
      </section>

      <section
        id="catering-quote-form"
        aria-label="Your menu and enquiry"
        className="container-page scroll-mt-[calc(var(--header-h)+16px)] pb-[var(--section-y)]"
      >
        {chosenNote ? (
          <div ref={noteRef} tabIndex={-1} className="mb-4 max-w-[var(--measure)] rounded-[var(--radius-card)]">
            <Notice>{chosenNote}</Notice>
          </div>
        ) : null}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="surface-card min-w-0 rounded-[var(--radius-card)] p-5 sm:p-6 lg:col-span-5">
            <h2 className="type-panel">Shortlist your menu</h2>
            <p className="mt-2 text-[15px] text-[var(--text-muted)]">Tap dishes to add them to your enquiry.</p>

            <div role="group" aria-label="Show dishes" className="mt-4 flex flex-wrap gap-2">
              {(["All", "Non-Veg", "Veg"] as const).map((tab) => (
                <Button key={tab} variant="chip" aria-pressed={dietFilter === tab} onClick={() => setDietFilter(tab)}>
                  {tab === "Non-Veg" ? "Non-veg" : tab}
                </Button>
              ))}
            </div>

            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {visibleDishes.map((dish) => {
                const selected = selectedDishes.includes(dish.name);
                return (
                  <li key={dish.name} className="min-w-0">
                    <Button
                      variant="chip"
                      size="md"
                      full
                      aria-pressed={selected}
                      onClick={() => toggleDish(dish.name)}
                      className="!rounded-[var(--radius-card)] justify-between whitespace-normal px-4 text-left text-base"
                    >
                      <span>{dish.name}</span>
                      <span className="inline-flex shrink-0 items-center gap-2.5 text-sm font-normal text-[var(--text-muted)]">
                        {dish.dietary}
                        {selected ? (
                          <CheckIcon className="w-5 h-5 text-[var(--text-primary)]" />
                        ) : (
                          <PlusIcon className="w-5 h-5 text-[var(--text-primary)]" />
                        )}
                      </span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <BookingForm
              serviceValue={selectedService}
              onServiceChange={setSelectedService}
              guestsValue={guests}
              onGuestsChange={setGuests}
              servingStyleValue={servingStyle}
              onServingStyleChange={setServingStyle}
              selectedDishesValue={selectedDishes}
              onToggleDish={toggleDish}
              dishMode="summary"
              onReset={reset}
            />
          </div>
        </div>
      </section>
    </>
  );
}
