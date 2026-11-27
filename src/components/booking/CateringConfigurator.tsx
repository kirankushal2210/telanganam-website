"use client";

import React, { useState } from "react";
import { CATERING_DISHES, CATERING_TIERS } from "@/data/services";
import { BookingForm } from "@/components/booking/BookingForm";
import { CheckIcon, PlusIcon } from "@/components/brand/Icons";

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
              className={`border-t pt-6 flex flex-col control-transition ${
                active
                  ? "border-[var(--accent)]"
                  : "border-[var(--border-strong)]"
              }`}
            >
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h3 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                {tier.name}
              </h3>
                <span lang="te" className="font-telugu text-sm text-[var(--text-muted)]">
                  {tier.te}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[var(--text-muted)] tabular-nums">
                {tier.guestsRange}
              </p>
              <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                {tier.summary}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-4 flex-1">
                {tier.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <button
                type="button"
                aria-pressed={active}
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
                className={`control-transition mt-6 w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer border ${
                  active
                    ? "bg-[var(--accent-tint)] text-[var(--accent-text)] border-[var(--accent)]"
                    : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                }`}
              >
                {active ? (
                  <>
                    <CheckIcon className="w-4 h-4" />
                    <span>Selected</span>
                  </>
                ) : (
                  "Select format"
                )}
              </button>
            </article>
          );
        })}
      </div>

      {/* Dish Shortlist + Quote Form */}
      <div
        id="catering-quote-form"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
      >
        <div className="lg:col-span-5 rounded-xl surface-card p-6">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            Shortlist your menu
          </h2>
            <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
              వంటకాలు ఎంచుకోండి
            </span>
          </div>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Select any signature dish to include it in your catering quote.
          </p>

          <div className="mt-4 inline-flex gap-1 rounded-lg bg-[var(--surface-subtle)] p-1 border border-[var(--border)]">
            {(["All", "Non-Veg", "Veg"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setDietFilter(tab)}
                className={`control-transition rounded px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  dietFilter === tab
                    ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {visibleDishes.map((dish) => {
              const selected = selectedDishes.includes(dish.name);
              return (
                <button
                  key={dish.name}
                  type="button"
                  onClick={() => toggleDish(dish.name)}
                  className={`control-transition flex items-center justify-between rounded-lg px-4 py-3 text-left border cursor-pointer ${
                    selected
                      ? "bg-[var(--accent-tint)] border-[var(--accent)]"
                      : "bg-[var(--bg)] border-[var(--border)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div>
                    <span className="block text-sm font-medium text-[var(--text-primary)]">
                      {dish.name}
                    </span>
                    <span className="block font-telugu text-xs text-[var(--text-muted)]">
                      {dish.te}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-[var(--text-muted)]">
                      {dish.dietary}
                    </span>
                    <span
                      className={
                        selected
                          ? "text-[var(--accent-text)]"
                          : "text-[var(--text-muted)]"
                      }
                    >
                      {selected ? (
                        <CheckIcon className="w-4 h-4" />
                      ) : (
                        <PlusIcon className="w-4 h-4" />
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
