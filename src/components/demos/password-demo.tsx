import * as React from "react";
import { ArrowRight } from "lucide-react";
import { DEFAULT_REQUIREMENTS, PasswordField } from "@/components/ui/password-field";
import { StateButton, type ButtonState } from "@/components/ui/state-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function PasswordDemo() {
  const [password, setPassword] = React.useState("");
  const [showMissing, setShowMissing] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);
  const [state, setState] = React.useState<ButtonState>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state !== "idle") return;
    if (!DEFAULT_REQUIREMENTS.every((r) => r.test(password))) {
      setShowMissing(true);
      setAttempt((n) => n + 1);
      return;
    }
    setState("loading");
    await wait(1200); // Replace with your request.
    setState("success");
    await wait(2000);
    setState("idle");
    setPassword("");
    setShowMissing(false);
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex w-full max-w-[22rem] flex-col">
      <PasswordField
        label="New password"
        name="password"
        value={password}
        onChange={setPassword}
        readOnly={state !== "idle"}
        showMissing={showMissing}
        shakeKey={attempt}
      />
      <div className="mt-6">
        <StateButton
          type="submit"
          state={state}
          labels={{ idle: "Save password", loading: "Saving", success: "Password saved" }}
          idleIcon={<ArrowRight className="size-4 transition-transform duration-200 ease-fluid group-hover:translate-x-0.5" strokeWidth={2} />}
          iconAfter
        />
      </div>
    </form>
  );
}
