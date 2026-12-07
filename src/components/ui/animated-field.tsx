import * as React from "react";
import { cn } from "@/lib/utils";
import { FieldMessage, useShake } from "@/components/ui/field-message";

type AnimatedFieldProps = Omit<React.ComponentProps<"input">, "className"> & {
  label: React.ReactNode;
  /** Error text. Pass null to hide it. */
  error?: string | null;
  /** Change this (e.g. a submit counter) to shake the field when it has an error. */
  shakeKey?: number;
  className?: string;
};

export function AnimatedField({ label, error, shakeKey = 0, className, id: idProp, ...props }: AnimatedFieldProps) {
  const autoId = React.useId();
  const id = idProp ?? autoId;
  const messageId = `${id}-message`;
  const invalid = Boolean(error);
  const ref = useShake<HTMLInputElement>(shakeKey, invalid);

  return (
    <div className={cn("flex w-full flex-col", className)}>
      <label htmlFor={id} className="mb-2 text-[13px] text-muted-foreground">
        {label}
      </label>
      <input
        {...props}
        ref={ref}
        id={id}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? messageId : undefined}
        className={cn(
          "h-10 w-full rounded-[10px] border border-field-border bg-field px-3 text-base text-foreground outline-none",
          "inset-shadow-[0_1px_0_var(--field-highlight)] transition-[border-color,box-shadow] duration-150",
          "placeholder:text-muted-foreground/75 pointer-fine:text-sm",
          "hover:not-focus-visible:not-aria-[invalid=true]:border-field-border-hover",
          "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/22",
          "aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-3 aria-[invalid=true]:ring-destructive/12",
          "aria-[invalid=true]:focus-visible:ring-destructive/24",
        )}
      />
      <FieldMessage id={messageId}>{error}</FieldMessage>
    </div>
  );
}
