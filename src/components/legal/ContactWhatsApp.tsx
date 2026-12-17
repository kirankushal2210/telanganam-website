"use client";

import React from "react";
import { useCart } from "@/context/CartContext";
import { MessageIcon } from "@/components/brand/Icons";
import { Button } from "@/components/ui/Button";

// WhatsApp button for the Contact page (opens WhatsApp, or a preview of the
// message while the business number is not set)
export function ContactWhatsApp() {
  const { dispatchWhatsApp } = useCart();
  return (
    // WhatsApp is the main action on the Contact page, so the solid style
    <Button
      variant="whatsappSolid"
      size="md"
      icon={<MessageIcon className="w-5 h-5" />}
      onClick={() => dispatchWhatsApp("Namaste Telangaanam. I have a question:")}
    >
      Message us on WhatsApp
    </Button>
  );
}
