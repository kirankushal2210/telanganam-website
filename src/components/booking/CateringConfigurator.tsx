"use client";

import React, { useState } from "react";
import { CATERING_DISHES, CATERING_TIERS } from "@/data/services";
import { BookingForm } from "@/components/booking/BookingForm";
import { CheckIcon, PlusIcon } from "@/components/brand/Icons";
import { Button } from "@/components/ui/Button";

export function CateringConfigurator() {
  const [dietFilter, setDietFilter] = useState<"All" | "Veg" | "Non-Veg">(
    "All",
  );
  const [selectedDishes, setSelectedDishes] = useState<string[]>([
    "Bagara annam",
    "Mutton curry",
    "Natukodi pulusu",
    "Mutton dalcha",
  ]);
  const [selectedService, setSelectedService] = useState("Telangana catering");
  const [servingStyle, setServingStyle] = useState(
    "Traditional istharaku floor seating",
  );
  const [guests, setGuests] = useState("150");
  const [selectedTierId, setSelectedTierId] = useState<string | null>(null);

  const visibleDishes = CATERING_DISHES.filter((d) =>
    dietFilter === "All" ? true : d.dietary === dietFilter,
  );

  const toggleDish = (name: string) => {
    setSelectedDishes((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    );
  };

  return (
    <div className="space-y-16">
      {/* Catering Formats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CATERING_TIERS.map((tier) => {
          // Stays selected while the guest count or style is fine-tuned;
          // only switching to a different service clears it.
          const active =
            selectedTierId === tier.id &&
            selectedService === tier.serviceOption;
          return (
            <article
              key={tier.id}
              className={`border-t-2 pt-6 flex flex-col transition-colors duration-150 ${
                active
                  ? "border-[var(--ink)]"
                  : "border-[var(--border)]"
              }`}
            >
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h3 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                {tier.name}
              </h3>
              </div>
              <p className="mt-1 text-sm font-medium text-[var(--text-muted)] tabular-nums">
                {tier.guestsRange}
              </p>
              <p className="mt-3 text-[15px] text-[var(--text-secondary)] leading-relaxed">
                {tier.summary}
              </p>
              <ul className="mt-4 space-y-2 text-[15px] text-[var(--text-secondary)] list-disc pl-4 flex-1">
                {tier.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              {/* A choice, not a send: secondary until chosen, then it shows
                  the chosen state (ink, with a check) */}
              <Button
                variant="chip"
                size="md"
                full
                aria-pressed={active}
                icon={active ? <CheckIcon className="w-5 h-5" /> : undefined}
                className="mt-6"
                onClick={() => {
                  setSelectedTierId(tier.id);
                  setSelectedService(tier.serviceOption);
                  if (tier.id === "dawath-home") {
                    setGuests("40");
                    setServingStyle("Traditional istharaku floor seating");
                  } else if (tier.id === "family-function") {
                    setGuests("250");
                    setServingStyle("Traditional istharaku floor seating");
                  } else {
                    setGuests("100");
                    setServingStyle("Packed corporate or home thalis");
                  }
                  const reduceMotion = window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches;
                  document
                    .getElementById("catering-quote-form")
                    ?.scrollIntoView({
                      behavior: reduceMotion ? "auto" : "smooth",
                    });
                }}
              >
                {active ? "Chosen" : "Choose this package"}
              </Button>
            </article>
          );
        })}
      </div>

      {/* Dish Shortlist + Quote Form */}
      <div
        id="catering-quote-form"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
      >
        <div className="lg:col-span-5 rounded-[var(--radius-card)] surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            Shortlist your menu
          </h2>
          </div>
          <p className="mt-2 text-[15px] text-[var(--text-secondary)]">
            Select any signature dish to include it in your catering quote.
          </p>

          <div role="group" aria-label="Show dishes" className="mt-4 flex flex-wrap gap-2">
            {(["All", "Non-Veg", "Veg"] as const).map((tab) => (
              <Button key={tab} variant="chip" aria-pressed={dietFilter === tab} onClick={() => setDietFilter(tab)}>
                {tab === "Non-Veg" ? "Non-veg" : tab}
              </Button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {visibleDishes.map((dish) => {
              const selected = selectedDishes.includes(dish.name);
              return (
                <button
                  key={dish.name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleDish(dish.name)}
                  className={`flex min-h-12 items-center justify-between rounded-[var(--radius-button)] px-4 py-2.5 text-left border cursor-pointer transition-colors duration-150 ${
                    selected
                      ? "bg-[var(--surface)] border-[var(--ink)] shadow-[inset_0_0_0_1px_var(--ink)]"
                      : "bg-[var(--bg)] border-[var(--border-strong)] hover:border-[var(--ink)]"
                  }`}
                >
                  <div>
                    <span className="block text-base font-medium text-[var(--text-primary)]">
                      {dish.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm text-[var(--text-muted)]">
                      {dish.dietary}
                    </span>
                    <span
                      className={
                        selected
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-muted)]"
                      }
                    >
                      {selected ? (
                        <CheckIcon className="w-5 h-5" />
                      ) : (
                        <PlusIcon className="w-5 h-5" />
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <BookingForm
            serviceValue={selectedService}
            onServiceChange={setSelectedService}
            guestsValue={guests}
            onGuestsChange={setGuests}
            servingStyleValue={servingStyle}
            onServingStyleChange={setServingStyle}
            selectedDishesValue={selectedDishes}
            onToggleDish={toggleDish}
            showDishPicker
          />
        </div>
      </div>
    </div>
  );
}
