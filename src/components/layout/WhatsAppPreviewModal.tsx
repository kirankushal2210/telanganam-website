"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { useCart } from "@/context/CartContext";
import { TRANSITION_MODAL } from "@/lib/motion";
import { CloseIcon, MessageIcon } from "@/components/brand/Icons";
import { Button } from "@/components/ui/Button";

export function WhatsAppPreviewModal() {
  const { whatsappPreviewMessage, closeWhatsAppPreview } = useCart();
  const [copied, setCopied] = useState(false);
  const copyButtonRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = Boolean(whatsappPreviewMessage);

  useEffect(() => {
    if (!isOpen) return;
    const returnFocusTo = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    copyButtonRef.current?.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Close only this dialog, not a product sheet or bag underneath it
      e.stopImmediatePropagation();
      closeWhatsAppPreview();
    };
    // Capture phase so this runs before the other dialogs' Escape handlers
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      returnFocusTo?.focus?.({ preventScroll: true });
    };
  }, [isOpen, closeWhatsAppPreview]);

  const handleCopy = async () => {
    if (!whatsappPreviewMessage) return;
    try {
      await navigator.clipboard.writeText(whatsappPreviewMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <AnimatePresence>
      {whatsappPreviewMessage ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="WhatsApp message preview"
        >
          <m.button
            type="button"
            onClick={closeWhatsAppPreview}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITION_MODAL}
            className="fixed inset-0 bg-[rgba(20,18,16,0.45)] cursor-pointer"
            aria-label="Close WhatsApp preview"
          />
          <m.div
            initial={{ opacity: 0, scale: 0.98, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={TRANSITION_MODAL}
            className="relative z-10 w-full max-w-lg rounded-[var(--radius-editorial)] bg-[var(--bg)] p-6 border border-[var(--border)] shadow-[var(--shadow-sheet)]"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-[var(--radius-card)] bg-[var(--whatsapp)] text-white grid place-items-center shrink-0">
                  <MessageIcon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-medium text-[var(--text-primary)]">
                    WhatsApp message ready
                  </h3>
                  {/* The config hint is for the site owner only; visitors
                      see a plain instruction. */}
                  {process.env.NODE_ENV === "development" ? (
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      Add your WhatsApp number in{" "}
                      <code className="bg-[var(--surface-subtle)] px-1 py-0.5 rounded">
                        src/data/config.ts
                      </code>{" "}
                      to open{" "}
                      <code className="bg-[var(--surface-subtle)] px-1 py-0.5 rounded">
                        wa.me
                      </code>{" "}
                      directly
                    </p>
                  ) : (
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      Copy this message and send it to us on WhatsApp
                    </p>
                  )}
                </div>
              </div>
              <Button variant="icon" onClick={closeWhatsAppPreview} aria-label="Close" className="-mr-2 -mt-2">
                <CloseIcon className="w-6 h-6" />
              </Button>
            </div>

            <pre className="whitespace-pre-wrap rounded-[var(--radius-card)] bg-[var(--surface)] p-4 text-[15px] text-[var(--text-primary)] border border-[var(--border)] max-h-72 overflow-y-auto font-sans leading-relaxed">
              {whatsappPreviewMessage}
            </pre>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <Button ref={copyButtonRef} variant="secondary" size="md" onClick={handleCopy} success={copied} successLabel="Copied">
                Copy message
              </Button>
              <Button variant="secondary" size="md" onClick={closeWhatsAppPreview}>
                Done
              </Button>
            </div>
          </m.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
