import * as React from "react";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button-styles";

/*
 * Shared pieces of the sign-in and sign-up cards: the card itself, social buttons,
 * the "or" divider and links. Use them to build other auth screens in the same style.
 */

type AuthCardProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Shown in a tinted band at the bottom, e.g. "No account yet? Create one". */
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
};

export function AuthCard({ title, description, footer, children, className, ref }: AuthCardProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "w-full max-w-[400px] overflow-hidden rounded-[20px] border border-border bg-card shadow-card",
        className,
      )}
    >
      <div className="px-6 pt-7 pb-7 sm:px-8 sm:pt-8 sm:pb-8">
        <h2 className="text-xl font-medium tracking-[-0.02em] text-balance">{title}</h2>
        {description && <p className="mt-1.5 text-sm leading-normal text-muted-foreground text-pretty">{description}</p>}
        <div className="mt-6">{children}</div>
      </div>
      {footer && (
        <div className="border-t border-border bg-muted/50 px-6 py-4 text-center text-[13px] text-muted-foreground sm:px-8">
          {footer}
        </div>
      )}
    </div>
  );
}

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_PANEL = "cubic-bezier(0.32, 0.72, 0, 1)";

/**
 * Animates a card between steps (e.g. form -> "check your inbox"). Call `capture()` right
 * before changing `step`; the card then glides from its old height to the new one and the
 * new content fades in with a small lift. Pass `cardRef` to <AuthCard ref>.
 */
export function useCardTransition(step: unknown) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const fromHeight = React.useRef<number | null>(null);
  const capture = React.useCallback(() => {
    fromHeight.current = cardRef.current?.getBoundingClientRect().height ?? null;
  }, []);

  React.useLayoutEffect(() => {
    const card = cardRef.current;
    const from = fromHeight.current;
    fromHeight.current = null;
    if (!card || from == null) return;
    const parts = Array.from(card.children) as HTMLElement[];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      parts.forEach((p) => p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 }));
      return;
    }
    const to = card.getBoundingClientRect().height;
    card.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 320, easing: EASE_PANEL });
    parts.forEach((p) =>
      p.animate(
        [
          { opacity: 0, transform: "translateY(6px)", filter: "blur(3px)" },
          { opacity: 1, transform: "none", filter: "none" },
        ],
        { duration: 260, delay: 60, easing: EASE_OUT, fill: "backwards" },
      ),
    );
  }, [step]);

  return { cardRef, capture };
}

/** A text-style button that reads like a link, for secondary actions inside a card. */
export function TextButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "cursor-pointer rounded-[4px] text-[13px] text-foreground underline decoration-field-border underline-offset-4",
        "transition-[text-decoration-color,color] duration-150 hover:decoration-current",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring",
        "disabled:cursor-default disabled:text-muted-foreground disabled:no-underline",
        className,
      )}
    />
  );
}

export type SocialProvider = {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
};

export function SocialButtons({ providers, disabled }: { providers: SocialProvider[]; disabled?: boolean }) {
  if (!providers.length) return null;
  return (
    <div className={cn("grid gap-2", providers.length > 1 && "grid-cols-2")}>
      {providers.map((p) => (
        <button
          key={p.id}
          type="button"
          disabled={disabled}
          onClick={p.onClick}
          className={buttonClass({ variant: "secondary", className: "px-3" })}
        >
          {p.icon}
          {p.label}
        </button>
      ))}
    </div>
  );
}

export function OrDivider({ label = "or" }: { label?: string }) {
  return (
    <div className="my-5 flex items-center gap-3 text-[12px] text-muted-foreground" role="separator">
      <span className="h-px flex-1 bg-border" />
      {label}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function AuthLink({ className, ...props }: React.ComponentProps<"a">) {
  return (
    <a
      {...props}
      className={cn(
        "rounded-[4px] text-[13px] text-foreground underline decoration-field-border underline-offset-4",
        "transition-[text-decoration-color] duration-150 hover:decoration-current",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring",
        className,
      )}
    />
  );
}
