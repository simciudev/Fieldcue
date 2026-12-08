import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, type ButtonSize, type ButtonVariant } from "@/components/ui/button-styles";

export type { ButtonSize, ButtonVariant };

export type ButtonProps = React.ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner over the label and blocks clicks. The width stays the same. */
  loading?: boolean;
};

/** One button for every type. An icon-only button (size="icon") needs an aria-label. */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  type = "button",
  className,
  onClick,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      // aria-disabled instead of disabled, so the button keeps focus while it works.
      aria-disabled={loading || props["aria-disabled"]}
      aria-busy={loading || undefined}
      onClick={(e) => {
        if (loading) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      className={buttonClass({ variant, size, interactive: !loading, className })}
    >
      <span
        className={cn(
          "inline-flex items-center gap-[inherit] transition-opacity duration-150 ease-fluid",
          loading && "opacity-0",
        )}
      >
        {children}
      </span>
      {loading && (
        <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />
        </span>
      )}
    </button>
  );
}
