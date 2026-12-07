import * as React from "react";
import { AnimatedField } from "@/components/ui/animated-field";
import { ArrowRight } from "lucide-react";
import { StateButton, type ButtonState } from "@/components/ui/state-button";

function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "That doesn't look like a valid email.";
  return null;
}

export default function WaitlistDemo() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);
  const [state, setState] = React.useState<ButtonState>("idle");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state !== "idle") return;
    const next = validateEmail(email);
    setSubmitted(true);
    setError(next);
    if (next) {
      setAttempt((n) => n + 1);
      return;
    }
    setState("loading");
    // Replace the timeouts with your request.
    window.setTimeout(() => setState("success"), 1400);
    window.setTimeout(() => {
      setState("idle");
      setSubmitted(false);
      setEmail("");
    }, 3400);
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex w-full max-w-[22rem] flex-col">
      <h3 className="text-[20px] font-medium tracking-tight text-balance">Join the waitlist</h3>
      <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground text-pretty">
        We'll send one email when early access opens.
      </p>
      <AnimatedField
        className="mt-6"
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        value={email}
        readOnly={state !== "idle"}
        onChange={(e) => {
          setEmail(e.target.value);
          if (submitted) setError(validateEmail(e.target.value));
        }}
        error={error}
        shakeKey={attempt}
      />
      <div className="mt-4">
        <StateButton
          type="submit"
          state={state}
          labels={{ idle: "Join the waitlist", loading: "Joining", success: "You're on the list" }}
          idleIcon={<ArrowRight className="size-4 transition-transform duration-200 ease-fluid group-hover:translate-x-0.5" strokeWidth={2} />}
        />
      </div>
    </form>
  );
}
