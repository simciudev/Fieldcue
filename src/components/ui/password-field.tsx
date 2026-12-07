import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { FieldMessage, useShake } from "@/components/ui/field-message";

export type PasswordRequirement = {
  id: string;
  label: string;
  test: (value: string) => boolean;
};

export const DEFAULT_REQUIREMENTS: PasswordRequirement[] = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "case", label: "Upper and lowercase letters", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { id: "number", label: "A number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "A symbol, like ! or #", test: (v) => /[^A-Za-z0-9\s]/.test(v) },
];

type PasswordFieldProps = Omit<React.ComponentProps<"input">, "type" | "value" | "onChange" | "className"> & {
  label: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  /** Rules shown under the field. Pass [] for a sign-in field. */
  requirements?: PasswordRequirement[];
  /** Error under the field, e.g. "Wrong email or password." */
  error?: string | null;
  /** Mark unmet requirements as errors. Turn it on after a failed submit. */
  showMissing?: boolean;
  /** Change this (e.g. a submit counter) to shake the field when something is wrong. */
  shakeKey?: number;
  className?: string;
};

const iconClass =
  "absolute size-[18px] transition-[opacity,scale,filter] duration-200 ease-fluid motion-reduce:transition-opacity";

export function PasswordField({
  label,
  value,
  onChange,
  requirements = DEFAULT_REQUIREMENTS,
  error,
  showMissing = false,
  shakeKey = 0,
  className,
  id: idProp,
  autoComplete = "new-password",
  ...props
}: PasswordFieldProps) {
  const autoId = React.useId();
  const id = idProp ?? autoId;
  const listId = `${id}-requirements`;
  const errorId = `${id}-error`;
  const [visible, setVisible] = React.useState(false);

  const results = requirements.map((r) => ({ ...r, met: r.test(value) }));
  const invalid = Boolean(error) || (showMissing && results.some((r) => !r.met));
  const ref = useShake<HTMLDivElement>(shakeKey, invalid);
  const describedBy = [error ? errorId : null, results.length ? listId : null].filter(Boolean).join(" ");

  return (
    <div className={cn("flex w-full flex-col", className)}>
      <label htmlFor={id} className="mb-2 text-[13px] text-muted-foreground">
        {label}
      </label>
      <div
        ref={ref}
        data-invalid={invalid || undefined}
        className={cn(
          "flex items-center rounded-[10px] border border-field-border bg-field",
          "inset-shadow-[0_1px_0_var(--field-highlight)] transition-[border-color,box-shadow] duration-150",
          "hover:not-has-[input:focus-visible]:not-data-invalid:border-field-border-hover",
          "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/22",
          "data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/12",
          "data-invalid:has-[input:focus-visible]:ring-destructive/24",
        )}
      >
        <input
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy || undefined}
          className="h-10 min-w-0 flex-1 bg-transparent pl-3 text-base text-foreground outline-none pointer-fine:text-sm"
        />
        <button
          type="button"
          aria-label="Show password"
          aria-pressed={visible}
          aria-controls={id}
          // Keep focus (and the caret) in the input when clicking with a mouse.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setVisible((v) => !v)}
          className={cn(
            "relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-[9px] text-muted-foreground",
            "transition-[color,scale] duration-150 ease-fluid hover:text-foreground active:scale-[0.94]",
            "focus-visible:outline-2 focus-visible:-outline-offset-[5px] focus-visible:outline-ring",
          )}
        >
          <Eye
            aria-hidden
            strokeWidth={1.75}
            className={cn(iconClass, visible ? "scale-60 opacity-0 blur-[2px]" : "scale-100 opacity-100 blur-none")}
          />
          <EyeOff
            aria-hidden
            strokeWidth={1.75}
            className={cn(iconClass, visible ? "scale-100 opacity-100 blur-none" : "scale-60 opacity-0 blur-[2px]")}
          />
        </button>
      </div>

      <FieldMessage id={errorId}>{error}</FieldMessage>

      {results.length > 0 && (
        <ul id={listId} aria-label="Password requirements" className="mt-3 grid gap-1.5">
          {results.map((r) => {
            const missed = showMissing && !r.met;
            return (
              <li
                key={r.id}
                className={cn(
                  "flex items-center gap-2 text-[13px] leading-[1.35] transition-colors duration-150",
                  r.met ? "text-foreground" : missed ? "text-destructive-foreground" : "text-muted-foreground",
                )}
              >
                {/* A dot that turns into a check, drawn with stroke-dashoffset. */}
                <span aria-hidden className="relative grid size-3 shrink-0 place-items-center">
                  <span
                    className={cn(
                      "size-1 rounded-full bg-current transition-[opacity,scale] duration-150 ease-fluid motion-reduce:transition-none",
                      r.met && "scale-50 opacity-0",
                    )}
                  />
                  <svg
                    viewBox="0 0 12 12"
                    className={cn(
                      "absolute inset-0 size-3 fill-none stroke-positive [stroke-dasharray:1] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.75]",
                      "transition-[stroke-dashoffset] ease-fluid motion-reduce:transition-none",
                      r.met ? "[stroke-dashoffset:0] duration-250" : "[stroke-dashoffset:1] duration-150",
                    )}
                  >
                    <path d="M2.5 6.5 5 9l4.5-5.5" pathLength={1} />
                  </svg>
                </span>
                {r.label}
                <span className="sr-only">{r.met ? ", done" : ", not done yet"}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
