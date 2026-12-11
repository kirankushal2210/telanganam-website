"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { useCart } from "@/context/CartContext";
import { TRANSITION_MODAL } from "@/lib/motion";
import { CloseIcon, MessageIcon } from "@/components/brand/Icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { SITE_CONFIG } from "@/data/config";

/* Shown only when WhatsApp can't open (the number isn't set yet, Q1): the
   message to copy, plus the routes that work without WhatsApp (WA-6).
   Once SITE_CONFIG.whatsapp is set, wa.me opens instead and this never shows. */
export function WhatsAppPreviewModal() {
  const { whatsappPreviewMessage, closeWhatsAppPreview, items } = useCart();
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const copyButtonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const numberBlank = !SITE_CONFIG.whatsapp;

  const isOpen = Boolean(whatsappPreviewMessage);

  useEffect(() => {
    if (!isOpen) return;
    const returnFocusTo = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    copyButtonRef.current?.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Close only this dialog, not a product sheet or bag underneath it
        e.stopImmediatePropagation();
        closeWhatsAppPreview();
        return;
      }
      // Keep Tab inside the dialog while it is open (like the bag drawer)
      if (e.key === "Tab" && panelRef.current) {
        // Stop the bag drawer underneath from trapping Tab into itself
        e.stopImmediatePropagation();
        const list = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex='-1'])"),
        );
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (!panelRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    // Capture phase so this runs before the other dialogs' key handlers
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      setCopyFailed(false);
      returnFocusTo?.focus?.({ preventScroll: true });
    };
  }, [isOpen, closeWhatsAppPreview]);

  const handleCopy = async () => {
    if (!whatsappPreviewMessage) return;
    try {
      await navigator.clipboard.writeText(whatsappPreviewMessage);
      setCopyFailed(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // WA-4: say so, and leave the message selectable
      setCopyFailed(true);
    }
  };

  return (
    <AnimatePresence>
      {whatsappPreviewMessage ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-preview-title"
        >
          <m.button
            type="button"
            tabIndex={-1}
            onClick={closeWhatsAppPreview}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITION_MODAL}
            className="fixed inset-0 bg-[var(--scrim)] cursor-pointer"
            aria-label="Close"
          />
          {/* No shadow: the scrim and the hairline separate it (drift A14) */}
          <m.div
            ref={panelRef}
            data-page-theme="light"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={TRANSITION_MODAL}
            className="relative z-10 w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[var(--radius-editorial)] bg-[var(--surface)] text-[var(--text-primary)] p-5 sm:p-6 border border-[var(--border)]"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-[var(--radius-card)] bg-[var(--whatsapp)] text-[var(--surface)] grid place-items-center shrink-0">
                  <MessageIcon className="w-5 h-5" />
                </span>
                <div>
                  <h2 id="wa-preview-title" className="type-sub text-[var(--text-primary)]">
                    Your message is ready
                  </h2>
                  {numberBlank ? (
                    <p className="text-sm text-[var(--text-muted)] mt-1">
                      Copy this message to keep it. Our WhatsApp number isn&apos;t on the site yet, so use one of these
                      instead:
                    </p>
                  ) : null}
                  {/* The config hint is for the site owner only */}
                  {process.env.NODE_ENV === "development" ? (
                    <p className="text-sm text-[var(--text-muted)] mt-1">
                      Add your WhatsApp number in{" "}
                      <code className="bg-[var(--surface-subtle)] px-1 py-0.5 rounded">src/data/config.ts</code> to open{" "}
                      <code className="bg-[var(--surface-subtle)] px-1 py-0.5 rounded">wa.me</code> directly
                    </p>
                  ) : null}
                </div>
              </div>
              <Button variant="icon" onClick={closeWhatsAppPreview} aria-label="Close" className="-mr-2 -mt-2">
                <CloseIcon className="w-6 h-6" />
              </Button>
            </div>

            {/* WA-6: routes that work today without WhatsApp */}
            {numberBlank ? (
              <ul className="mb-4 grid gap-1">
                <li>
                  <ButtonLink href="/track" variant="quiet" onClick={closeWhatsAppPreview}>
                    Track your order
                  </ButtonLink>
                </li>
                <li>
                  <ButtonLink href="/book" variant="quiet" onClick={closeWhatsAppPreview} aria-describedby="wa-enquiry-note">
                    Send an enquiry
                  </ButtonLink>
                  <p id="wa-enquiry-note" className="text-sm text-[var(--text-muted)]">
                    For events, bulk orders or a price question; our team calls you on the number you give.
                  </p>
                </li>
                {items.length > 0 ? (
                  <li>
                    <ButtonLink href="/checkout" variant="quiet" onClick={closeWhatsAppPreview}>
                      Go to checkout
                    </ButtonLink>
                  </li>
                ) : null}
              </ul>
            ) : null}

            <pre className="whitespace-pre-wrap select-text rounded-[var(--radius-card)] bg-[var(--surface)] p-4 text-[15px] text-[var(--text-primary)] border border-[var(--border)] max-h-72 overflow-y-auto font-sans leading-relaxed">
              {whatsappPreviewMessage}
            </pre>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <Button ref={copyButtonRef} variant="secondary" size="md" onClick={handleCopy} success={copied} successLabel="Copied">
                Copy message
              </Button>
              <Button variant="secondary" size="md" onClick={closeWhatsAppPreview}>
                Close
              </Button>
            </div>
            <div role="alert" className="mt-3 empty:mt-0">
              {copyFailed ? <FieldError>Couldn&apos;t copy. Select the message and copy it yourself.</FieldError> : null}
            </div>
          </m.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
