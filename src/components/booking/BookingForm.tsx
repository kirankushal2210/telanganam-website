"use client";

import React, { useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { BOOKING_SERVICES, CATERING_DISHES } from "@/data/services";
import { buildBookingWhatsAppMessage } from "@/lib/whatsapp";
import { MessageIcon } from "@/components/brand/Icons";
import { saveEnquiry } from "@/lib/store/enquiries";
import { istDate } from "@/lib/store/dates";
import { checkEnquiry, sendEnquiry, type EnquiryDraft, type EnquiryField } from "@/lib/enquiry-rules";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";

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
  // Field errors from the shared rules (lib/enquiry-rules), shown under each
  // field; the server sends the same messages if it finds a problem
  const [errors, setErrors] = useState<Partial<Record<EnquiryField, string>>>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const [submittedRef, setSubmittedRef] = useState("");
  const [savedOnDeviceOnly, setSavedOnDeviceOnly] = useState(false);
  const [whatsAppMessage, setWhatsAppMessage] = useState("");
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

  const serviceInvalid = Boolean(errors.service);
  const nameInvalid = Boolean(errors.name);
  const phoneInvalid = Boolean(errors.phone);

  const draft = (): EnquiryDraft => ({
    service,
    date,
    guests,
    area,
    servingStyle: servingStyle || "",
    dishes: selectedDishes,
    name,
    phone,
    notes,
    marketingOptIn: offers,
  });

  // Re-check one field when the visitor leaves it
  const recheck = (field: EnquiryField) => {
    const r = checkEnquiry(draft());
    setErrors((e) => ({ ...e, [field]: r.ok ? undefined : r.errors[field] }));
  };
  const clearError = (field: EnquiryField) =>
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sendingRef.current) return;
    setFormError("");
    const local = checkEnquiry(draft());
    if (!local.ok) {
      setErrors(local.errors);
      return;
    }
    if (website) return;
    sendingRef.current = true;
    setSending(true);
    try {
      // The server checks it again, gives the reference and records it
      const res = await sendEnquiry({ ...local.value, website });
      if (res && !res.ok) {
        setErrors(res.errors);
        setFormError(res.error ?? "Please check the highlighted fields.");
        return;
      }
      const v = local.value;
      // Saved for Admin > Enquiries on this device as well
      const enquiry = saveEnquiry(
        {
          service: v.service,
          date: v.date,
          guests: v.guests,
          area: v.area,
          servingStyle: v.servingStyle,
          dishes: v.dishes,
          name: v.name,
          phone: v.phone,
          notes: v.notes,
          marketingOptIn: v.marketingOptIn,
          recordedOnServer: Boolean(res),
        },
        res?.ok ? res.ref : undefined,
      );
      setErrors({});
      setSavedOnDeviceOnly(!res);
      setSubmittedRef(enquiry.ref);
      setWhatsAppMessage(
        `${buildBookingWhatsAppMessage({
          service: v.service,
          date: v.date,
          guests: v.guests,
          area: v.area,
          servingStyle: v.servingStyle || undefined,
          selectedDishes: v.dishes,
          name: v.name,
          phone: v.phone,
          notes: v.notes,
        })}
Reference: ${enquiry.ref}`,
      );
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative overflow-hidden rounded-[var(--radius-card)] surface-card p-5 sm:p-8 grid gap-4"
    >
      <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
        Service required *
        <select
          name="service"
          value={service}
          onChange={(e) => {
            setService(e.target.value);
            clearError("service");
          }}
          aria-invalid={serviceInvalid}
          className="ui-field"
        >
          <option value="">Choose a service</option>
          {BOOKING_SERVICES.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        {serviceInvalid ? (
          <FieldError>
            {errors.service}
          </FieldError>
        ) : null}
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
          Event date
          <input
            type="date"
            name="date"
            value={date}
            // Earliest date is today, set when the field is opened (not while
            // the page is built, which has no "today")
            onFocus={(e) => {
              e.currentTarget.min = istDate();
            }}
            onChange={(e) => {
              setDate(e.target.value);
              clearError("date");
            }}
            onBlur={() => recheck("date")}
            aria-invalid={Boolean(errors.date)}
            className="ui-field"
          />
          {errors.date ? (
            <FieldError>{errors.date}</FieldError>
          ) : null}
        </label>
        <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
          Estimated guests
          <input
            type="number"
            name="guests"
            min={1}
            inputMode="numeric"
            placeholder="e.g. 150"
            value={guests}
            max={5000}
            onChange={(e) => {
              setGuests(e.target.value);
              clearError("guests");
            }}
            onBlur={() => recheck("guests")}
            aria-invalid={Boolean(errors.guests)}
            className="ui-field tabular-nums"
          />
          {errors.guests ? (
            <FieldError>{errors.guests}</FieldError>
          ) : null}
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
          Area / Venue
          <input
            type="text"
            name="area"
            placeholder="e.g. Kompally, Hyderabad"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="ui-field"
          />
        </label>
        <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
          Serving style
          <select
            name="servingStyle"
            value={servingStyle}
            onChange={(e) => setServingStyle(e.target.value)}
            className="ui-field"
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
                <Button key={dish.name} variant="chip" onClick={() => toggleDish(dish.name)} aria-pressed={selected}>
                  {dish.name}
                </Button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
          Your name *
          <input
            type="text"
            name="name"
            autoComplete="name"
            required
            placeholder="Full name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError("name");
            }}
            onBlur={() => recheck("name")}
            aria-invalid={nameInvalid}
            className="ui-field"
          />
          {nameInvalid ? (
            <FieldError>
              {errors.name}
            </FieldError>
          ) : null}
        </label>
        <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
          Phone / WhatsApp *
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            required
            placeholder="10-digit mobile"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearError("phone");
            }}
            onBlur={() => recheck("phone")}
            aria-invalid={phoneInvalid}
            className="ui-field"
          />
          {phoneInvalid ? (
            <FieldError>
              {errors.phone}
            </FieldError>
          ) : null}
        </label>
      </div>

      <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
        Additional notes
        <textarea
          name="notes"
          rows={3}
          placeholder="Veg / non-veg preferences, dappu or Neera station add-ons…"
          value={notes}
          maxLength={1000}
          onChange={(e) => {
            setNotes(e.target.value);
            clearError("notes");
          }}
          className="ui-field"
        />
        {errors.notes ? (
          <FieldError>{errors.notes}</FieldError>
        ) : null}
      </label>
      {errors.dishes || errors.area || errors.servingStyle ? (
        <p>
          <FieldError>{errors.dishes ?? errors.area ?? errors.servingStyle}</FieldError>
        </p>
      ) : null}

      {/* The whole row is the tap target (at least 44px), not just the box */}
      <label className="flex min-h-11 items-center gap-3 text-[15px] font-normal text-[var(--text-primary)] cursor-pointer">
        <input type="checkbox" name="offers" checked={offers} onChange={(e) => setOffers(e.target.checked)} className="h-5 w-5 shrink-0 accent-[var(--ink)]" />
        <span>Send me offers and festival updates on WhatsApp or email. You can stop any time.</span>
      </label>
      <p className="-mt-2 text-sm text-[var(--text-muted)]">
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

      {formError ? (
        <p role="alert">
          <FieldError>{formError}</FieldError>
        </p>
      ) : null}

      {submittedRef ? (
        <div role="status" className="grid gap-3 text-[15px] text-[var(--semantic-positive)] bg-[var(--semantic-positive-tint)] rounded-[var(--radius-card)] px-4 py-3">
          <p className="font-medium">
            Enquiry received. Your reference is <span className="font-mono whitespace-nowrap">{submittedRef}</span>. Our team will call
            you on the number you gave to plan the details.
          </p>
          {savedOnDeviceOnly ? (
            <p className="text-[var(--text-secondary)]">
              Our server could not be reached, so this enquiry is saved on this device only. Please also send it on
              WhatsApp below so it reaches us.
            </p>
          ) : null}
          <Button
            variant="whatsapp"
            size="md"
            onClick={() => dispatchWhatsApp(whatsAppMessage)}
            icon={<MessageIcon className="w-5 h-5" />}
            className="justify-self-start"
          >
            Also send it on WhatsApp
          </Button>
        </div>
      ) : null}

      {/* The form sends to our team (not WhatsApp), so the main button is
          the brand primary, with no chat glyph */}
      <Button type="submit" variant="primary" size="lg" full loading={sending} loadingLabel="Sending your enquiry…">
        {submittedRef ? "Send another enquiry" : "Send enquiry"}
      </Button>
    </form>
  );
}
