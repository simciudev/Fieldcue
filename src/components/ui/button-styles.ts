import { cn } from "@/lib/utils";

/*
 * Tactile buttons: light along the top edge, a darker lip along the bottom, a faint 4px halo
 * and a two-step shadow underneath. Pressing sinks the button: the shade moves inside and it
 * scales to 0.97. Shared by every button in Fieldcue; use it on <button> or <a>.
 */

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "link"
  | "success"
  | "warning"
  | "info"
  | "destructive";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const variants: Record<ButtonVariant, string> = {
  primary: "border-action-edge bg-action text-on-action focus-visible:outline-ring",
  secondary: "border-field-border-hover bg-soft text-foreground/85 focus-visible:outline-ring",
  // No fill and no depth: just the border, for a quiet second action.
  outline: "border-field-border-hover bg-background text-foreground shadow-none focus-visible:outline-ring",
  ghost: "border-transparent bg-transparent text-foreground shadow-none focus-visible:outline-ring",
  link: "border-transparent bg-transparent text-foreground underline decoration-muted-foreground/40 underline-offset-4 shadow-none focus-visible:outline-ring",
  success: "border-success-edge bg-success text-on-success focus-visible:outline-success",
  warning: "border-warning-edge bg-warning text-on-warning focus-visible:outline-warning-edge",
  info: "border-info-edge bg-info text-on-info focus-visible:outline-info",
  destructive: "border-danger-edge bg-danger text-on-danger focus-visible:outline-danger",
};

const hovers: Record<ButtonVariant, string> = {
  primary: "hover:bg-action-hover",
  secondary: "hover:bg-soft-hover hover:text-foreground",
  outline: "hover:border-muted-foreground/40 hover:bg-soft",
  ghost: "hover:bg-soft-hover",
  link: "hover:decoration-foreground",
  success: "hover:bg-success-hover",
  warning: "hover:bg-warning-hover",
  info: "hover:bg-info-hover",
  destructive: "hover:bg-danger-hover",
};

// No depth to press into, so these only scale.
const flat: ButtonVariant[] = ["outline", "ghost", "link"];

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 rounded-lg px-3 text-[13px]",
  md: "h-10 rounded-[10px] px-4 text-sm",
  lg: "h-12 gap-3 rounded-xl px-[18px] text-sm tracking-[-0.01em]",
  icon: "size-10 rounded-[10px] text-sm",
};

type ButtonClassOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** False while the button is busy: no hover or press feedback. */
  interactive?: boolean;
  className?: string;
};

export function buttonClass({ variant = "primary", size = "md", interactive = true, className }: ButtonClassOptions = {}) {
  return cn(
    "group relative inline-flex items-center justify-center gap-2 border font-medium whitespace-nowrap shadow-button select-none",
    "transition-[background-color,border-color,color,box-shadow,scale] duration-150 ease-fluid [-webkit-tap-highlight-color:transparent]",
    "focus-visible:outline-2 focus-visible:outline-offset-4",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    interactive
      ? cn(
          "cursor-pointer active:scale-[0.97] motion-reduce:active:scale-100",
          hovers[variant],
          !flat.includes(variant) && "active:shadow-button-pressed",
        )
      : "cursor-default",
    className,
  );
}
