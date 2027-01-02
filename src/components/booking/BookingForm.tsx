"use client";

import React, { useId, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { BOOKING_SERVICES, CATERING_DISHES, FOOD_SERVICES, FOOD_SERVICE_CHOICES, servingStylesFor } from "@/data/services";
import { buildBookingWhatsAppMessage } from "@/lib/whatsapp";
import { MessageIcon } from "@/components/brand/Icons";
import { saveEnquiry } from "@/lib/store/enquiries";
import { istDate } from "@/lib/store/dates";
import { normalisePhone } from "@/lib/validate";
import { checkEnquiry, sendEnquiry, type EnquiryDraft, type EnquiryField } from "@/lib/enquiry-rules";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Notice } from "@/components/ui/Notice";

/* The enquiry form on /book and /events/catering (spec §10; copy BK-4 to
   BK-20). Every field error sits under its field, linked by
   aria-describedby; a failed send moves focus to the first problem.
   Sent to our team: the form is replaced by the confirmation (decision 9)
   and "Start a new enquiry" clears it. Server not reached: the form stays
   filled, says the enquiry isn't with us yet, and offers to try again or
   send it on WhatsApp (BK-18 to BK-20). */

// Form order, for "focus the first problem"
const FIELD_ORDER: EnquiryField[] = ["service", "date", "time", "guests", "area", "vegGuests", "nonVegGuests", "foodService", "servingStyle", "dishes", "name", "phone", "notes"];

const LABEL = "text-[15px] font-medium text-[var(--text-primary)]";
const FIELD = "grid min-w-0 content-start gap-2";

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
  /** "chips": the form's own dish picker (/book). "summary": a read-only
      list of the dishes picked elsewhere on the page (/events/catering,
      owner decision 13: the dishes show once). */
  dishMode?: "chips" | "summary";
  /** Called by "Start a new enquiry", so a page that holds some of the
      values (catering) can clear them too */
  onReset?: () => void;
}

type Sent = { ref: string; phone: string; whatsAppMessage: string };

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
  dishMode = "chips",
  onReset,
}: BookingFormProps) {
  const { dispatchWhatsApp } = useCart();
  const uid = useId();
  const fid = (k: string) => `${uid}-${k}`;

  const [internalService, setInternalService] = useState(defaultService);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [vegGuests, setVegGuests] = useState("");
  const [nonVegGuests, setNonVegGuests] = useState("");
  const [foodService, setFoodService] = useState("");
  const [internalGuests, setInternalGuests] = useState(defaultGuests);
  const [area, setArea] = useState("");
  const [internalServingStyle, setInternalServingStyle] = useState(defaultServingStyle);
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
  // Sent to our team: the confirmation replaces the form
  const [sent, setSent] = useState<Sent | null>(null);
  // Server not reached: saved on this device only, the form stays filled
  const [deviceOnly, setDeviceOnly] = useState<Sent | null>(null);
  // Hidden field only bots fill in; such submissions are dropped quietly
  const [website, setWebsite] = useState("");
  // Marketing is opt-in only: unticked until the visitor ticks it
  const [offers, setOffers] = useState(false);

  const sentHeadingRef = useRef<HTMLHeadingElement>(null);
  const deviceHeadingRef = useRef<HTMLHeadingElement>(null);

  const service = serviceValue ?? internalService;
  const setService = onServiceChange ?? setInternalService;
  const guests = guestsValue ?? internalGuests;
  const setGuests = onGuestsChange ?? setInternalGuests;
  const pickedStyle = servingStyleValue ?? internalServingStyle;
  const setServingStyle = onServingStyleChange ?? setInternalServingStyle;
  const asksFood = FOOD_SERVICES.includes(service);
  const styles = servingStylesFor(asksFood ? foodService : "");
  // A style that doesn't fit the choice of delivery or full service (e.g.
  // filled in by a package) is neither shown nor sent
  const servingStyle = styles.includes(pickedStyle) ? pickedStyle : "";
  const selectedDishes = selectedDishesValue ?? internalDishes;
  const toggleDish =
    onToggleDish ??
    ((dishName: string) => {
      setInternalDishes((prev) => (prev.includes(dishName) ? prev.filter((d) => d !== dishName) : [...prev, dishName]));
    });

  const draft = (): EnquiryDraft => ({
    service,
    date,
    time,
    guests,
    vegGuests: asksFood ? vegGuests : "",
    nonVegGuests: asksFood ? nonVegGuests : "",
    foodService: asksFood ? foodService : "",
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
  const clearError = (field: EnquiryField) => setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));

  // aria-invalid + aria-describedby for a field (its hint, then its error)
  const describe = (field: EnquiryField, hintId?: string) => {
    const ids = [hintId, errors[field] ? fid(`${field}-error`) : undefined].filter(Boolean).join(" ");
    return {
      id: fid(field),
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": ids || undefined,
    } as const;
  };
  const errorFor = (field: EnquiryField) => (errors[field] ? <FieldError id={fid(`${field}-error`)}>{errors[field]}</FieldError> : null);

  // On a failed send, focus goes to the first field that needs fixing
  const focusFirstError = (found: Partial<Record<EnquiryField, string>>) => {
    const first = FIELD_ORDER.find((f) => found[f]);
    if (!first) return;
    window.requestAnimationFrame(() => {
      const el = document.getElementById(fid(first));
      if (!el) return;
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "center", behavior: "auto" });
    });
  };

  const focusLater = (ref: React.RefObject<HTMLElement | null>) =>
    window.requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "center", behavior: "auto" });
    });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sendingRef.current) return;
    setFormError("");
    const local = checkEnquiry(draft());
    if (!local.ok) {
      setErrors(local.errors);
      focusFirstError(local.errors);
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
        focusFirstError(res.errors);
        return;
      }
      const v = local.value;
      // Saved for Admin > Enquiries on this device as well
      const enquiry = saveEnquiry(
        {
          service: v.service,
          date: v.date,
          time: v.time,
          guests: v.guests,
          vegGuests: v.vegGuests,
          nonVegGuests: v.nonVegGuests,
          foodService: v.foodService,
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
      const result: Sent = {
        ref: enquiry.ref,
        phone: normalisePhone(v.phone) || v.phone,
        whatsAppMessage: `${buildBookingWhatsAppMessage({
          service: v.service,
          date: v.date,
          time: v.time,
          guests: v.guests,
          vegGuests: v.vegGuests,
          nonVegGuests: v.nonVegGuests,
          foodService: v.foodService,
          area: v.area,
          servingStyle: v.servingStyle || undefined,
          selectedDishes: v.dishes,
          name: v.name,
          phone: v.phone,
          notes: v.notes,
        })}
Reference: ${enquiry.ref}`,
      };
      if (res) {
        setDeviceOnly(null);
        setSent(result);
        focusLater(sentHeadingRef);
      } else {
        setDeviceOnly(result);
        focusLater(deviceHeadingRef);
      }
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  // BK-16: clears everything, so the same enquiry can't be sent twice
  const startNew = () => {
    setInternalService("");
    setDate("");
    setTime("");
    setVegGuests("");
    setNonVegGuests("");
    setFoodService("");
    setInternalGuests("");
    setArea("");
    setInternalServingStyle("");
    setInternalDishes([]);
    setName("");
    setPhone("");
    setNotes("");
    setOffers(false);
    setErrors({});
    setFormError("");
    setDeviceOnly(null);
    setSent(null);
    if (onServiceChange) onServiceChange("");
    if (onGuestsChange) onGuestsChange("");
    if (onServingStyleChange) onServingStyleChange("");
    onReset?.();
    window.requestAnimationFrame(() => document.getElementById(fid("service"))?.focus());
  };

  const whatsAppButton = (message: string) => (
    <Button variant="whatsapp" size="md" onClick={() => dispatchWhatsApp(message)} icon={<MessageIcon className="w-5 h-5" />} className="whitespace-normal">
      Also send it on WhatsApp
    </Button>
  );

  if (sent) {
    return (
      <div className="surface-card grid gap-4 rounded-[var(--radius-card)] p-5 sm:p-8">
        {/* Focus moves to the heading, so the box has no role (P17) */}
        <Notice tone="success">
          <h2 ref={sentHeadingRef} tabIndex={-1} className="text-[17px] font-semibold leading-snug">
            Enquiry sent
          </h2>
          <p className="mt-1">
            Your reference is <span className="font-mono whitespace-nowrap">{sent.ref}</span>. Our team will call you on{" "}
            <span className="whitespace-nowrap tabular-nums">{sent.phone}</span> to plan the details.
          </p>
        </Notice>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {whatsAppButton(sent.whatsAppMessage)}
          <Button variant="quiet" onClick={startNew}>
            Start a new enquiry
          </Button>
        </div>
      </div>
    );
  }

  const labelFor = (field: EnquiryField, text: string) => (
    <label htmlFor={fid(field)} className={LABEL}>
      {text}
    </label>
  );

  const countField = (field: "vegGuests" | "nonVegGuests", label: string, value: string, set: (v: string) => void) => (
    <div className={FIELD}>
      {labelFor(field, label)}
      <input
        type="number"
        name={field}
        min={0}
        max={5000}
        inputMode="numeric"
        placeholder="e.g. 50"
        value={value}
        onChange={(e) => {
          set(e.target.value);
          // The two are checked together against the guest count
          clearError("vegGuests");
          clearError("nonVegGuests");
        }}
        onBlur={() => recheck(field)}
        {...describe(field)}
        className="ui-field tabular-nums"
      />
      {errorFor(field)}
    </div>
  );

  // Tapping the chosen one again clears it
  const chooseFood = (choice: string) => {
    const next = foodService === choice ? "" : choice;
    setFoodService(next);
    clearError("foodService");
    if (!servingStylesFor(next).includes(servingStyle)) setServingStyle("");
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="surface-card relative grid gap-4 overflow-hidden rounded-[var(--radius-card)] p-5 sm:p-8">
      <div className={FIELD}>
        {labelFor("service", "What do you need? *")}
        <select
          name="service"
          value={service}
          onChange={(e) => {
            setService(e.target.value);
            clearError("service");
          }}
          required
          {...describe("service")}
          className="ui-field"
        >
          <option value="">Choose a service</option>
          {BOOKING_SERVICES.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        {errorFor("service")}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={FIELD}>
          {labelFor("date", "Event date (if you know it)")}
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
            {...describe("date")}
            className="ui-field"
          />
          {errorFor("date")}
        </div>
        <div className={FIELD}>
          {labelFor("time", "Start time (if you know it)")}
          <input
            type="time"
            name="time"
            value={time}
            onChange={(e) => {
              setTime(e.target.value);
              clearError("time");
            }}
            {...describe("time")}
            className="ui-field"
          />
          {errorFor("time")}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={FIELD}>
          {labelFor("guests", "Number of guests (roughly)")}
          <input
            type="number"
            name="guests"
            min={1}
            max={5000}
            inputMode="numeric"
            placeholder="e.g. 150"
            value={guests}
            onChange={(e) => {
              setGuests(e.target.value);
              clearError("guests");
              clearError("nonVegGuests");
            }}
            onBlur={() => recheck("guests")}
            {...describe("guests")}
            className="ui-field tabular-nums"
          />
          {errorFor("guests")}
        </div>
        <div className={FIELD}>
          {labelFor("area", "Area or venue")}
          <input
            type="text"
            name="area"
            placeholder="e.g. Kompally, Hyderabad"
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              clearError("area");
            }}
            {...describe("area")}
            className="ui-field"
          />
          {errorFor("area")}
        </div>
      </div>

      {asksFood ? (
        <>
          <div className="grid grid-cols-2 gap-4">
            {countField("vegGuests", "Veg guests", vegGuests, setVegGuests)}
            {countField("nonVegGuests", "Non-veg guests", nonVegGuests, setNonVegGuests)}
          </div>

          <div role="group" aria-labelledby={fid("food-label")} aria-describedby={fid("food-hint")} id={fid("foodService")} tabIndex={-1} className={`${FIELD} focus:outline-none`}>
            <p id={fid("food-label")} className={LABEL}>
              How should we bring the food?
            </p>
            <div className="flex flex-wrap gap-2">
              {FOOD_SERVICE_CHOICES.map((choice) => (
                <Button key={choice} variant="chip" onClick={() => chooseFood(choice)} aria-pressed={foodService === choice}>
                  {choice}
                </Button>
              ))}
            </div>
            <p id={fid("food-hint")} className="text-sm text-[var(--text-muted)]">
              {foodService === "Delivery only"
                ? "We bring the food hot or packed, and you serve it."
                : foodService
                  ? "Our crew sets up and serves your guests."
                  : "Not sure? Leave it, and we’ll decide on the call."}
            </p>
            {errorFor("foodService")}
          </div>
        </>
      ) : null}

      <div className={FIELD}>
        {labelFor("servingStyle", "Serving style")}
        <select
          name="servingStyle"
          value={servingStyle}
          onChange={(e) => {
            setServingStyle(e.target.value);
            clearError("servingStyle");
          }}
          {...describe("servingStyle")}
          className="ui-field"
        >
          <option value="">Not sure yet: decide on the call</option>
          {styles.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {errorFor("servingStyle")}
      </div>

      {dishMode === "chips" ? (
        <div
          role="group"
          aria-labelledby={fid("dishes-label")}
          aria-describedby={errors.dishes ? fid("dishes-error") : undefined}
          id={fid("dishes")}
          tabIndex={-1}
          className={`${FIELD} focus:outline-none`}
        >
          <p id={fid("dishes-label")} className={LABEL}>
            Dishes you&apos;d like (optional)
          </p>
          <div className="flex flex-wrap gap-2">
            {CATERING_DISHES.map((dish) => (
              <Button key={dish.name} variant="chip" onClick={() => toggleDish(dish.name)} aria-pressed={selectedDishes.includes(dish.name)}>
                {dish.name}
              </Button>
            ))}
          </div>
          {errorFor("dishes")}
        </div>
      ) : (
        // Catering: the dishes are picked in the shortlist panel; here they
        // are only listed (owner decision 13)
        <div id={fid("dishes")} tabIndex={-1} className={`${FIELD} focus:outline-none`}>
          <p id={fid("dishes-label")} className={LABEL}>
            Dishes you&apos;d like (optional)
          </p>
          <Notice icon={null}>
            {selectedDishes.length > 0 ? (
              <ul aria-labelledby={fid("dishes-label")} className="flex flex-wrap gap-y-1">
                {selectedDishes.map((d, i) => (
                  <li key={d}>
                    {d}
                    {i < selectedDishes.length - 1 ? (
                      <span aria-hidden="true" className="mx-2 text-[var(--text-muted)]">
                        ·
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">Tap dishes to add them to your enquiry.</p>
            )}
          </Notice>
          {errorFor("dishes")}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={FIELD}>
          {labelFor("name", "Your name *")}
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
            {...describe("name")}
            className="ui-field"
          />
          {errorFor("name")}
        </div>
        <div className={FIELD}>
          {labelFor("phone", "Mobile number (WhatsApp) *")}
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
            {...describe("phone")}
            className="ui-field"
          />
          {errorFor("phone")}
        </div>
      </div>

      <div className={FIELD}>
        {labelFor("notes", "Anything else? (optional)")}
        <textarea
          name="notes"
          rows={3}
          placeholder="Allergies, family customs, dappu or Neera station add-ons…"
          value={notes}
          maxLength={1000}
          onChange={(e) => {
            setNotes(e.target.value);
            clearError("notes");
          }}
          {...describe("notes")}
          className="ui-field"
        />
        {errorFor("notes")}
      </div>

      {/* The whole row is the tap target (at least 44px), not just the box */}
      <label className="check-row">
        <input type="checkbox" name="offers" checked={offers} onChange={(e) => setOffers(e.target.checked)} />
        <span>Send me offers and festival updates on WhatsApp or email. You can stop any time.</span>
      </label>
      <p className="-mt-2 text-sm text-[var(--text-muted)]">
        We use your details to reply to this enquiry. See our{" "}
        <a href="/privacy" className="text-link">
          privacy policy
        </a>
        .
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

      {formError ? <Notice tone="error">{formError}</Notice> : null}

      {deviceOnly ? (
        // BK-18, BK-19: our team doesn't have it yet, so no "we'll call you"
        <Notice tone="info">
          <h2 ref={deviceHeadingRef} tabIndex={-1} className="text-[17px] font-semibold leading-snug">
            Enquiry not sent yet
          </h2>
          <p className="mt-1">
            Our server could not be reached, so we haven&apos;t received it yet. It&apos;s saved on this device as{" "}
            <span className="font-mono whitespace-nowrap">{deviceOnly.ref}</span>. Try sending it again.
          </p>
          <div className="mt-3">{whatsAppButton(deviceOnly.whatsAppMessage)}</div>
        </Notice>
      ) : null}

      {/* The form sends to our team (not WhatsApp), so the main button is
          the brand primary, with no chat glyph */}
      <Button type="submit" variant="primary" size="lg" full loading={sending} loadingLabel="Sending your enquiry…">
        {deviceOnly ? "Try sending again" : "Send enquiry"}
      </Button>
    </form>
  );
}
