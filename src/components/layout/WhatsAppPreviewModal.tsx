"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/context/CartContext";
import { TRANSITION_MODAL } from "@/lib/motion";
import { CloseIcon, MessageIcon } from "@/components/brand/Icons";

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
          <motion.button
            type="button"
            onClick={closeWhatsAppPreview}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITION_MODAL}
            className="fixed inset-0 bg-[rgba(20,18,16,0.45)] cursor-pointer"
            aria-label="Close WhatsApp preview"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={TRANSITION_MODAL}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-[var(--bg)] p-6 border border-[var(--border)] shadow-[var(--shadow-sheet)]"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-[var(--semantic-positive)] text-white grid place-items-center shrink-0">
                  <MessageIcon className="w-4 h-4" />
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
              <button
                type="button"
                onClick={closeWhatsAppPreview}
                className="control-transition w-8 h-8 rounded-lg grid place-items-center text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                aria-label="Close"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <pre className="whitespace-pre-wrap rounded-xl bg-[var(--surface)] p-4 text-sm text-[var(--text-primary)] border border-[var(--border)] max-h-72 overflow-y-auto font-sans leading-relaxed">
              {whatsappPreviewMessage}
            </pre>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                ref={copyButtonRef}
                type="button"
                onClick={handleCopy}
                className="control-transition h-9 rounded-lg border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                {copied ? "Copied" : "Copy message"}
              </button>
              <button
                type="button"
                onClick={closeWhatsAppPreview}
                className="control-transition h-9 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
