import * as React from "react";
import { cn } from "@/lib/utils";
import { FieldMessage, useShake } from "@/components/ui/field-message";

export type OtpStatus = "idle" | "checking" | "error" | "success";

type OtpFieldProps = {
  label: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  /** Called once the last digit is in (typed, pasted or autofilled). */
  onComplete?: (value: string) => void;
  length?: number;
  status?: OtpStatus;
  /** Message under the cells: an error or a confirmation. */
  message?: string | null;
  /** Change this (e.g. an attempt counter) to shake the cells on error. */
  shakeKey?: number;
  autoFocus?: boolean;
  className?: string;
};

/**
 * One real <input> stretched over the cells, so paste, SMS autofill
 * (autocomplete="one-time-code") and screen readers work like in any field.
 * The cells are only a view of its value.
 */
export function OtpField({
  label,
  value,
  onChange,
  onComplete,
  length = 6,
  status = "idle",
  message,
  shakeKey = 0,
  autoFocus,
  className,
}: OtpFieldProps) {
  const id = React.useId();
  const messageId = `${id}-message`;
  const [focused, setFocused] = React.useState(false);
  const ref = useShake<HTMLDivElement>(shakeKey, status === "error");
  const locked = status === "checking" || status === "success";

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value.replace(/\D/g, "").slice(0, length);
    if (next === value) return;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  }

  // Editing always happens at the end: the caret never lands mid-code.
  function pinCaret(e: React.SyntheticEvent<HTMLInputElement>) {
    const el = e.currentTarget;
    const end = el.value.length;
    if (el.selectionStart !== end || el.selectionEnd !== end) el.setSelectionRange(end, end);
  }

  const active = Math.min(value.length, length - 1);

  return (
    <div className={cn("flex w-full max-w-76 flex-col", className)}>
      <label htmlFor={id} className="mb-2 text-[13px] text-muted-foreground">
        {label}
      </label>
      <div ref={ref} className="group relative flex gap-2">
        <input
          id={id}
          value={value}
          onChange={handleChange}
          onSelect={pinCaret}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d*"
          maxLength={length}
          spellCheck={false}
          autoFocus={autoFocus}
          readOnly={locked}
          aria-invalid={status === "error" || undefined}
          aria-describedby={message ? messageId : undefined}
          // 16px so iOS doesn't zoom. Text and caret are invisible; the cells draw them.
          className="absolute inset-0 z-10 size-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent read-only:cursor-default"
        />
        {Array.from({ length }, (_, i) => {
          const char = value[i];
          const isActive = focused && !locked && i === active;
          return (
            <div
              key={i}
              aria-hidden
              style={{ "--i": i } as React.CSSProperties}
              className={cn(
                "grid h-13 w-11 min-w-0 place-items-center rounded-[10px] border border-field-border bg-field text-xl tabular-nums",
                "inset-shadow-[0_1px_0_var(--field-highlight)] transition-[border-color,box-shadow,color] duration-150",
                status === "idle" && !isActive && "group-hover:border-field-border-hover",
                isActive && "border-ring ring-3 ring-ring/22",
                status === "checking" && "text-muted-foreground",
                status === "error" && "border-destructive",
                status === "error" && isActive && "ring-destructive/24",
                // Success runs across the cells from the left.
                status === "success" && "border-positive delay-[calc(var(--i)*35ms)] motion-reduce:delay-0",
              )}
            >
              {char ? (
                <span key={char} className="animate-digit-in motion-reduce:animate-none">
                  {char}
                </span>
              ) : isActive ? (
                <span className="h-[22px] w-[1.5px] animate-caret-blink bg-foreground motion-reduce:animate-none" />
              ) : null}
            </div>
          );
        })}
      </div>
      <FieldMessage id={messageId} tone={status === "success" ? "success" : "error"}>
        {message}
      </FieldMessage>
    </div>
  );
}
