import * as React from "react";
import { cn } from "@/lib/utils";

// Short, damped shake. Only on a failed submit, never on every keystroke.
const SHAKE: Keyframe[] = [
  { transform: "translateX(0)" },
  { transform: "translateX(-4px)" },
  { transform: "translateX(4px)" },
  { transform: "translateX(-2px)" },
  { transform: "translateX(1px)" },
  { transform: "translateX(0)" },
];

/** Shakes the element whenever `key` changes while `active` is true. Skipped with reduced motion. */
export function useShake<T extends HTMLElement>(key: number, active: boolean) {
  const ref = React.useRef<T>(null);
  React.useEffect(() => {
    if (!key || !active) return;
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.getAnimations().forEach((a) => a.cancel());
    // WAAPI can't read CSS variables, so the curve is written out here.
    el.animate(SHAKE, { duration: 280, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return ref;
}

const tones = {
  error: "text-destructive-foreground",
  success: "text-positive",
  muted: "text-muted-foreground",
};

type FieldMessageProps = {
  id?: string;
  children?: React.ReactNode;
  tone?: keyof typeof tones;
  className?: string;
};

/**
 * A message under a field. The row opens to the text's height (grid 0fr -> 1fr, no measuring)
 * and the text fades in from the field's side. Closing is a little faster than opening.
 */
export function FieldMessage({ id, children, tone = "error", className }: FieldMessageProps) {
  const show = children != null && children !== false && children !== "";
  // Keep the last text and tone while the row closes, so it doesn't go blank first.
  const last = React.useRef({ children, tone });
  if (show) last.current = { children, tone };

  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows] ease-fluid motion-reduce:transition-none",
        show ? "grid-rows-[1fr] duration-200" : "grid-rows-[0fr] duration-150",
        className,
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <p
          id={id}
          aria-live="polite"
          className={cn(
            "pt-2 text-[13px] leading-[1.35] transition-[opacity,translate] ease-fluid motion-reduce:translate-y-0",
            show ? "translate-y-0 opacity-100 duration-200" : "-translate-y-1 opacity-0 duration-150",
            tones[last.current.tone],
          )}
        >
          {last.current.children}
        </p>
      </div>
    </div>
  );
}
