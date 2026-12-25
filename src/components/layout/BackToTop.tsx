"use client";

import React, { useEffect, useState } from "react";

/* Back to top: appears after two screens, while the visitor scrolls back up,
   so it never covers what they are reading on the way down. Over the footer
   it stays away: the chat button is in the same corner. */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const footer = document.querySelector(".site-footer")?.getBoundingClientRect().top ?? Infinity;
      if (y < window.innerHeight * 2 || footer < window.innerHeight) setShow(false);
      else if (y < last - 4) setShow(true);
      else if (y > last + 4) setShow(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      type="button"
      className="to-top"
      data-show={show}
      aria-label="Back to top"
      onClick={() => {
        window.scrollTo({ top: 0 });
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </button>
  );
}
