"use client";

import React from "react";
import { useCart } from "@/context/CartContext";
import { MessageIcon } from "@/components/brand/Icons";

// WhatsApp button for the Contact page (opens WhatsApp, or a preview of the
// message while the business number is not set)
export function ContactWhatsApp() {
  const { dispatchWhatsApp } = useCart();
  return (
    <button
      type="button"
      onClick={() => dispatchWhatsApp("Namaste Telanganam. I have a question:")}
      className="inline-flex items-center gap-2 h-12 rounded-[var(--radius-button)] bg-[var(--forest)] px-6 text-sm font-semibold text-[var(--on-forest)] hover:bg-[var(--forest-hover)] cursor-pointer"
    >
      <MessageIcon className="w-4 h-4" />
      Message us on WhatsApp
    </button>
  );
}
