import React from "react";
import Link from "next/link";

/* The one button system (DESIGN.md "Buttons"; styles in globals.css under
   .ui-btn). Three ways in:
     <Button>       a <button>
     <ButtonLink>   a next/link <Link> that looks like a button
     buttonClasses  the class string, for the odd element that is neither
                    (a <span> inside a tile that is itself the link)
   No hooks, so server and client components can both use it. */

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "quiet"
  | "icon"
  | "whatsapp"
  | "whatsappSolid"
  | "danger"
  | "chip"
  | "inverse";

export type ButtonSize = "lg" | "md" | "sm" | "icon";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "ui-btn--primary",
  secondary: "ui-btn--secondary",
  quiet: "ui-btn--quiet",
  icon: "ui-btn--icon",
  whatsapp: "ui-btn--whatsapp",
  whatsappSolid: "ui-btn--whatsapp-solid",
  danger: "ui-btn--danger",
  chip: "ui-btn--chip",
  inverse: "ui-btn--inverse",
};

const defaultSize = (variant: ButtonVariant): ButtonSize =>
  variant === "icon" ? "icon" : variant === "chip" || variant === "quiet" || variant === "danger" ? "sm" : "md";

export function buttonClasses({
  variant = "primary",
  size,
  full = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  className?: string;
} = {}): string {
  const s = size ?? defaultSize(variant);
  return ["ui-btn", VARIANT_CLASS[variant], `ui-btn--${s}`, full ? "ui-btn--full" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
}

export function Spinner() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-spinner" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

interface LabelProps {
  /** Icon before the label (20px, 8px gap) */
  icon?: React.ReactNode;
  /** Icon after the label */
  iconAfter?: React.ReactNode;
  /** Shows a spinner and `loadingLabel`, marks the button busy and ignores taps */
  loading?: boolean;
  /** The "-ing" label while loading ("Placing order…") */
  loadingLabel?: React.ReactNode;
  /** Shows a check and `successLabel` (the caller turns it off after ~1.5 s) */
  success?: boolean;
  successLabel?: React.ReactNode;
}

function Label({ icon, iconAfter, loading, loadingLabel, success, successLabel, children }: LabelProps & { children?: React.ReactNode }) {
  const idle = (
    <>
      {icon}
      {children}
      {iconAfter}
    </>
  );
  // Without alternative labels there is nothing to keep in step
  if (loadingLabel === undefined && successLabel === undefined) {
    return loading ? (
      <>
        <Spinner />
        {children}
        {iconAfter}
      </>
    ) : (
      idle
    );
  }
  const state = loading ? "loading" : success ? "success" : "idle";
  // All labels share one grid cell, so the width is that of the widest
  return (
    <span className="ui-btn__stack">
      <span data-on={state === "idle"}>{idle}</span>
      {loadingLabel !== undefined ? (
        <span data-on={state === "loading"}>
          <Spinner />
          {loadingLabel}
        </span>
      ) : null}
      {successLabel !== undefined ? (
        <span data-on={state === "success"}>
          <Check />
          {successLabel}
        </span>
      ) : null}
    </span>
  );
}

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full width (phones, forms, sheets) */
  full?: boolean;
};

export type ButtonProps = Common & LabelProps & React.ComponentProps<"button">;

/* A disabled button keeps its focus (aria-disabled, not the disabled
   attribute) so keyboard and screen-reader users can still find it and the
   reason shown beside it; taps on it, or on a busy one, do nothing. */
export function Button({
  variant = "primary",
  size,
  full,
  className,
  icon,
  iconAfter,
  loading = false,
  loadingLabel,
  success = false,
  successLabel,
  disabled,
  onClick,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const inert = Boolean(disabled) || loading;
  return (
    <button
      {...rest}
      type={type}
      aria-disabled={disabled ? true : undefined}
      aria-busy={loading ? true : undefined}
      onClick={(e) => {
        if (inert) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      className={buttonClasses({ variant, size, full, className })}
    >
      <Label icon={icon} iconAfter={iconAfter} loading={loading} loadingLabel={loadingLabel} success={success} successLabel={successLabel}>
        {children}
      </Label>
    </button>
  );
}

export type ButtonLinkProps = Common &
  Pick<LabelProps, "icon" | "iconAfter"> &
  React.ComponentProps<typeof Link>;

// Navigation that looks like a button: a real link, so it opens in a new
// tab, shows its address and works before the page's script has loaded
export function ButtonLink({ variant = "primary", size, full, className, icon, iconAfter, children, ...rest }: ButtonLinkProps) {
  return (
    <Link {...rest} className={buttonClasses({ variant, size, full, className })}>
      {icon}
      {children}
      {iconAfter}
    </Link>
  );
}
