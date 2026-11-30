"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { BOOKING_SERVICES, CATERING_DISHES } from "@/data/services";
import { buildBookingWhatsAppMessage } from "@/lib/whatsapp";
import { MessageIcon } from "@/components/brand/Icons";
import { saveEnquiry } from "@/lib/store/enquiries";

interface BookingFormProps {
  defaultService?: string;
  defaultGuests?: string;
  defaultServingStyle?: string;
  defaultDishes?: string[];
  defaultNotes?: string;
  serviceValue?: string;
  onServiceChange?: (val: string) => void;
  guestsValue?: string;
  onGuestsChange?: (val: string) => void;
  servingStyleValue?: string;
  onServingStyleChange?: (val: string) => void;
  selectedDishesValue?: string[];
  onToggleDish?: (dishName: string) => void;
  showDishPicker?: boolean;
}

export function BookingForm({
  defaultService = "",
  defaultGuests = "",
  defaultServingStyle = "",
  defaultDishes = [],
  defaultNotes = "",
  serviceValue,
  onServiceChange,
  guestsValue,
  onGuestsChange,
  servingStyleValue,
  onServingStyleChange,
  selectedDishesValue,
  onToggleDish,
  showDishPicker = false,
}: BookingFormProps) {
  const { dispatchWhatsApp } = useCart();

  const [internalService, setInternalService] = useState(defaultService);
  const [date, setDate] = useState("");
  const [internalGuests, setInternalGuests] = useState(defaultGuests);
  const [area, setArea] = useState("");
  const [internalServingStyle, setInternalServingStyle] =
    useState(defaultServingStyle);
  const [internalDishes, setInternalDishes] = useState<string[]>(defaultDishes);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState(defaultNotes);
  const [touched, setTouched] = useState<{
    service?: boolean;
    name?: boolean;
    phone?: boolean;
  }>({});
  const [submittedRef, setSubmittedRef] = useState("");
  // Hidden field only bots fill in; such submissions are dropped quietly
  const [website, setWebsite] = useState("");
  // Marketing is opt-in only: unticked until the visitor ticks it
  const [offers, setOffers] = useState(false);

  const service = serviceValue ?? internalService;
  const setService = onServiceChange ?? setInternalService;

  const guests = guestsValue ?? internalGuests;
  const setGuests = onGuestsChange ?? setInternalGuests;

  const servingStyle = servingStyleValue ?? internalServingStyle;
  const setServingStyle = onServingStyleChange ?? setInternalServingStyle;

  const selectedDishes = selectedDishesValue ?? internalDishes;
  const toggleDish =
    onToggleDish ??
    ((dishName: string) => {
      setInternalDishes((prev) =>
        prev.includes(dishName)
          ? prev.filter((d) => d !== dishName)
          : [...prev, dishName],
      );
    });

  const serviceInvalid = Boolean(touched.service && !service.trim());
  const nameInvalid = Boolean(touched.name && !name.trim());
  const phoneInvalid = Boolean(
    touched.phone && phone.replace(/\D/g, "").length < 7,
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ service: true, name: true, phone: true });
    if (
      !service.trim() ||
      !name.trim() ||
      phone.replace(/\D/g, "").length < 7
    ) {
      return;
    }

    const message = buildBookingWhatsAppMessage({
      service,
      date,
      guests,
      area,
      servingStyle: servingStyle || undefined,
      selectedDishes,
      name: name.trim(),
      phone: phone.trim(),
      notes,
    });
    if (website) return;
    // Saved for the staff admin first, then sent on WhatsApp with its reference
    const enquiry = saveEnquiry({
      service,
      date,
      guests,
      area,
      servingStyle: servingStyle || "",
      dishes: selectedDishes,
      name: name.trim(),
      phone: phone.trim(),
      notes,
      marketingOptIn: offers,
    });
    setSubmittedRef(enquiry.ref);
    dispatchWhatsApp(`${message}
Reference: ${enquiry.ref}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative overflow-hidden rounded-xl surface-card p-6 sm:p-8 grid gap-4"
    >
      <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
        Service required *
        <select
          name="service"
          value={service}
          onChange={(e) => {
            setService(e.target.value);
            setTouched((t) => ({ ...t, service: true }));
          }}
          onBlur={() => setTouched((t) => ({ ...t, service: true }))}
          aria-invalid={serviceInvalid}
          className={`h-11 rounded-lg border bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] ${
            serviceInvalid
              ? "border-[var(--accent)]"
              : "border-[var(--border-strong)]"
          }`}
        >
          <option value="">Choose a service</option>
          {BOOKING_SERVICES.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        {serviceInvalid ? (
          <span className="text-xs font-medium text-[var(--accent-text)]">
            Please select a service.
          </span>
        ) : null}
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
          Event date
          <input
            type="date"
            name="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
          Estimated guests
          <input
            type="number"
            name="guests"
            min={1}
            inputMode="numeric"
            placeholder="e.g. 150"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] tabular-nums focus:outline-none focus:border-[var(--accent)]"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
          Area / Venue
          <input
            type="text"
            name="area"
            placeholder="e.g. Kompally, Hyderabad"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
          Serving style
          <select
            name="servingStyle"
            value={servingStyle}
            onChange={(e) => setServingStyle(e.target.value)}
            className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="">Decide together on call</option>
            <option value="Traditional istharaku floor seating">
              Traditional istharaku floor seating
            </option>
            <option value="Buffet setup">Buffet setup</option>
            <option value="Packed corporate or home thalis">
              Packed corporate or home thalis
            </option>
            <option value="Live station or artists only">
              Live station or artists only
            </option>
          </select>
        </label>
      </div>

      {showDishPicker ? (
        <div className="grid gap-2">
          <span className="text-sm font-medium text-[var(--text-primary)]">
            Shortlisted dishes
          </span>
          <div className="flex flex-wrap gap-2">
            {CATERING_DISHES.map((dish) => {
              const selected = selectedDishes.includes(dish.name);
              return (
                <button
                  key={dish.name}
                  type="button"
                  onClick={() => toggleDish(dish.name)}
                  aria-pressed={selected}
                  className={`control-transition rounded-[var(--radius-button)] min-h-11 px-3 py-1.5 text-sm font-medium cursor-pointer border ${
                    selected
                      ? "bg-[var(--accent-tint)] text-[var(--accent-text)] border-[var(--accent)]"
                      : "bg-[var(--bg)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {dish.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
          Your name *
          <input
            type="text"
            name="name"
            autoComplete="name"
            required
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            aria-invalid={nameInvalid}
            className={`h-11 rounded-lg border bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] ${
              nameInvalid
                ? "border-[var(--accent)]"
                : "border-[var(--border-strong)]"
            }`}
          />
          {nameInvalid ? (
            <span className="text-xs font-medium text-[var(--accent-text)]">
              Enter your name.
            </span>
          ) : null}
        </label>
        <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
          Phone / WhatsApp *
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            required
            placeholder="+91 98..."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
            aria-invalid={phoneInvalid}
            className={`h-11 rounded-lg border bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] ${
              phoneInvalid
                ? "border-[var(--accent)]"
                : "border-[var(--border-strong)]"
            }`}
          />
          {phoneInvalid ? (
            <span className="text-xs font-medium text-[var(--accent-text)]">
              Enter a valid phone number.
            </span>
          ) : null}
        </label>
      </div>

      <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
        Additional notes
        <textarea
          name="notes"
          rows={3}
          placeholder="Veg / non-veg preferences, dappu or Neera station add-ons…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-3 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
        />
      </label>

      <label className="flex items-start gap-3 text-sm font-normal text-[var(--text-primary)] cursor-pointer">
        <input type="checkbox" name="offers" checked={offers} onChange={(e) => setOffers(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
        <span>Send me offers and festival updates on WhatsApp or email. You can stop any time.</span>
      </label>
      <p className="-mt-2 text-xs text-[var(--text-muted)]">
        We use your details to reply to this enquiry. See our{" "}
        <a href="/privacy" className="underline underline-offset-2 hover:text-[var(--accent-text)]">privacy policy</a>.
      </p>

      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {submittedRef ? (
        <p role="status" className="text-sm font-medium text-[var(--semantic-positive)] bg-[var(--semantic-positive-tint)] rounded-lg px-3.5 py-2.5">
          Enquiry received. Your reference is <span className="font-mono">{submittedRef}</span>. We call back the same day.
        </p>
      ) : null}

      <button
        type="submit"
        className="control-transition inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--semantic-positive)] px-6 py-3.5 text-base font-medium text-white hover:bg-[var(--semantic-positive-hover)] cursor-pointer"
      >
        <MessageIcon className="w-4 h-4" />
        <span>Send enquiry on WhatsApp</span>
      </button>
    </form>
  );
}
