import * as React from "react";
import type { ButtonState } from "@/components/ui/state-button";

/** Fakes an action: loading -> success -> back to idle. */
export function useFakeAction(loadingMs = 1400, successMs = 2000) {
  const [state, setState] = React.useState<ButtonState>("idle");
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = React.useCallback(
    (onDone?: () => void) => {
      setState("loading");
      timers.current.push(
        window.setTimeout(() => setState("success"), loadingMs),
        window.setTimeout(() => {
          setState("idle");
          onDone?.();
        }, loadingMs + successMs),
      );
    },
    [loadingMs, successMs],
  );
  return [state, run] as const;
}
