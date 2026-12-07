import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button-styles";

export type ButtonState = "idle" | "loading" | "success";

type StateButtonProps = {
  state: ButtonState;
  labels: Record<ButtonState, string>;
  idleIcon?: React.ReactNode;
  /** Put the idle icon after the label (e.g. an arrow). */
  iconAfter?: boolean;
  variant?: "primary" | "secondary" | "destructive";
  /** Width follows the label and animates when it changes. */
  fit?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  className?: string;
};

const ICON_SPRING = { type: "spring", stiffness: 600, damping: 28 } as const;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const FIT_TRANSITION =
  "background-color 150ms ease, box-shadow 150ms ease, scale 150ms cubic-bezier(0.23, 1, 0.32, 1), width 300ms cubic-bezier(0.23, 1, 0.32, 1)";
// px-4 on both sides + 1px border on both sides (from buttonClass).
const CHROME = 34;

export function StateButton({
  state,
  labels,
  idleIcon,
  iconAfter = false,
  variant = "primary",
  fit = false,
  type = "button",
  onClick,
  className,
}: StateButtonProps) {
  const reduce = useReducedMotion();
  const busy = state !== "idle";
  const contentRef = React.useRef<HTMLSpanElement>(null);
  const [width, setWidth] = React.useState<number | null>(null);

  React.useLayoutEffect(() => {
    if (!fit || !contentRef.current) return;
    const el = contentRef.current;
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth + CHROME));
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);

  // Icon and label glide with the button width instead of jumping.
  const LAYOUT = { layout: "position" as const, transition: { duration: reduce ? 0 : 0.3, ease: EASE_OUT } };

  const icons: Record<ButtonState, React.ReactNode> = {
    idle: idleIcon,
    loading: <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />,
    success: <Check className="size-4" strokeWidth={2.25} />,
  };
  // Only the idle icon can sit on the right; spinner and check are always on the left.
  const after = iconAfter && state === "idle";
  const showIcon = state !== "idle" || Boolean(idleIcon);

  const icon = showIcon && (
    <motion.span {...LAYOUT} className="relative grid size-4 shrink-0 place-items-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={state}
          className="absolute inset-0 grid place-items-center"
          initial={{ scale: reduce ? 1 : 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: reduce ? 1 : 0.5, opacity: 0 }}
          transition={reduce ? { duration: 0.15 } : ICON_SPRING}
        >
          {icons[state]}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );

  return (
    <button
      type={type}
      data-state={state}
      aria-disabled={busy || undefined}
      onClick={(e) => {
        if (busy) {
          e.preventDefault();
          return;
        }
        onClick?.();
      }}
      // When the width follows the label it animates too, a bit slower than the press.
      style={fit && width ? { width, transition: FIT_TRANSITION } : undefined}
      className={buttonClass({
        variant,
        interactive: !busy,
        className: cn(fit ? "w-auto overflow-hidden" : "w-full", className),
      })}
    >
      <span ref={contentRef} className="relative flex shrink-0 items-center gap-2 overflow-hidden whitespace-nowrap">
        {!after && icon}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={state} {...LAYOUT}>
            <motion.span
              className="block"
              initial={{ opacity: 0, y: reduce ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -8, transition: { duration: 0.15, ease: EASE_OUT } }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
            >
              {labels[state]}
            </motion.span>
          </motion.span>
        </AnimatePresence>
        {after && icon}
      </span>
      <span className="sr-only" aria-live="polite">
        {state === "success" ? labels.success : ""}
      </span>
    </button>
  );
}
