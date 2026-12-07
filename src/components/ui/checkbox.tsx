import * as React from "react";
import { cn } from "@/lib/utils";

type CheckboxProps = Omit<React.ComponentProps<"input">, "type" | "className"> & {
  label: React.ReactNode;
  invalid?: boolean;
  className?: string;
};

/** A native checkbox with a label. The check draws itself in and erases faster on the way out. */
export function Checkbox({ label, invalid, className, ...props }: CheckboxProps) {
  return (
    <label
      className={cn(
        "group inline-flex min-h-6 cursor-pointer items-center gap-2.5 text-sm text-foreground select-none [-webkit-tap-highlight-color:transparent]",
        className,
      )}
    >
      <span className="relative grid size-[18px] shrink-0 place-items-center transition-[scale] duration-150 ease-fluid group-active:scale-90 motion-reduce:group-active:scale-100">
        <input
          {...props}
          type="checkbox"
          aria-invalid={invalid || undefined}
          className={cn(
            "peer absolute inset-0 m-0 cursor-pointer appearance-none rounded-[5px] border border-field-border bg-field",
            "transition-[background-color,border-color] duration-150",
            "group-hover:not-checked:border-field-border-hover",
            "checked:border-foreground checked:bg-foreground",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            "disabled:cursor-default disabled:opacity-50",
            invalid && "not-checked:border-destructive group-hover:not-checked:border-destructive",
          )}
        />
        <svg
          viewBox="0 0 12 12"
          aria-hidden
          className={cn(
            "pointer-events-none relative size-3 fill-none stroke-background stroke-2 [stroke-dasharray:1] [stroke-dashoffset:1] [stroke-linecap:round] [stroke-linejoin:round]",
            "transition-[stroke-dashoffset] duration-100 ease-fluid peer-checked:[stroke-dashoffset:0] peer-checked:duration-200 motion-reduce:transition-none",
          )}
        >
          <path d="M2.5 6.5 5 9l4.5-5.5" pathLength={1} />
        </svg>
      </span>
      <span className="leading-[1.35]">{label}</span>
    </label>
  );
}
