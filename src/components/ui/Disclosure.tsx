"use client";

import React, { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ChevronDownIcon } from "@/components/brand/Icons";

/* Disclosure (spec §12, P17): a quiet `Button` with aria-expanded and
   aria-controls; the chevron turns over --dur-fast (off under reduced
   motion) and the panel is not animated in height. Pass `headingLevel` for
   the FAQ accordion: the button sits inside an h3 so questions stay in the
   heading outline. Control it with `open` + `onOpenChange` when script opens
   it (e.g. on an error); otherwise `defaultOpen`.
   For a script-free expander (checkout summary on phones) use native
   <details className="ui-details"><summary>..<ChevronDownIcon
   className="ui-disclosure-chevron" /></summary>..</details> instead. */

export function Disclosure({
  summary,
  children,
  headingLevel,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  className = "",
  panelClassName = "",
}: {
  summary: React.ReactNode;
  children: React.ReactNode;
  headingLevel?: "h2" | "h3" | "h4";
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  panelClassName?: string;
}) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const panelId = useId();
  const toggle = () => {
    setInner(!open);
    onOpenChange?.(!open);
  };
  const button = (
    <Button
      variant="quiet"
      size="md"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={toggle}
      iconAfter={<ChevronDownIcon className="ui-disclosure-chevron w-5 h-5 shrink-0" />}
      className="w-full justify-between whitespace-normal px-0 text-left no-underline"
    >
      {summary}
    </Button>
  );
  const Heading = headingLevel;
  return (
    <div className={className}>
      {Heading ? <Heading className="font-sans text-base font-semibold">{button}</Heading> : button}
      <div id={panelId} hidden={!open} className={panelClassName}>
        {children}
      </div>
    </div>
  );
}
