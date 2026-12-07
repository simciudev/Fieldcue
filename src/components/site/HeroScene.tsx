import * as React from "react";
import { cn } from "@/lib/utils";
import { OtpField, type OtpStatus } from "@/components/ui/otp-field";
import { PasswordField } from "@/components/ui/password-field";
import { StateButton, type ButtonState } from "@/components/ui/state-button";

const CODE = "482915";
const PASSWORD = "Sunset-2026";
const SCENES = ["code", "password", "button"] as const;
type Scene = (typeof SCENES)[number];

class Stopped extends Error {}

/**
 * The hero's live scene: three real components taking turns, each playing its own moment.
 * Small on purpose. Pauses off screen, shows a still frame with reduced motion,
 * and is inert, so it never takes focus or clicks.
 */
export default function HeroScene() {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [scene, setScene] = React.useState<Scene>("code");
  const [shown, setShown] = React.useState(true);

  const [code, setCode] = React.useState("");
  const [codeStatus, setCodeStatus] = React.useState<OtpStatus>("idle");
  const [password, setPassword] = React.useState("");
  const [typing, setTyping] = React.useState(false);
  const [button, setButton] = React.useState<ButtonState>("idle");

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setScene("password");
      setPassword(PASSWORD);
      return;
    }

    let run = 0;
    const sleep = (ms: number, id: number) =>
      new Promise<void>((resolve, reject) => setTimeout(() => (id === run ? resolve() : reject(new Stopped())), ms));
    const jitter = (min: number, max: number) => min + Math.random() * (max - min);

    async function show(next: Scene, id: number) {
      setShown(false);
      await sleep(260, id);
      setScene(next);
      setShown(true);
      await sleep(350, id);
    }

    async function loop(id: number) {
      while (true) {
        // A code arrives digit by digit, gets checked, and confirms from left to right.
        setCode("");
        setCodeStatus("idle");
        await show("code", id);
        for (let i = 1; i <= CODE.length; i++) {
          setCode(CODE.slice(0, i));
          await sleep(jitter(150, 240), id);
        }
        setCodeStatus("checking");
        await sleep(700, id);
        setCodeStatus("success");
        await sleep(1800, id);

        // A password ticks its rules off as it's typed.
        setPassword("");
        await show("password", id);
        setTyping(true);
        for (let i = 1; i <= PASSWORD.length; i++) {
          setPassword(PASSWORD.slice(0, i));
          await sleep(jitter(110, 180), id);
        }
        setTyping(false);
        await sleep(1500, id);

        // A button goes through its states.
        setButton("idle");
        await show("button", id);
        await sleep(700, id);
        setButton("loading");
        await sleep(1200, id);
        setButton("success");
        await sleep(1800, id);
      }
    }

    const startOrStop = (visible: boolean) => {
      run++;
      if (visible) loop(run).catch(() => {});
    };
    const io = new IntersectionObserver(([entry]) => startOrStop(entry.isIntersecting && !document.hidden));
    io.observe(root);
    const onVisibility = () => startOrStop(!document.hidden && root.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      run++;
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div ref={rootRef} inert aria-hidden className="hero-scene w-[304px]" data-focus={typing ? "password" : undefined}>
      <div
        className={cn(
          "flex h-[210px] items-center transition-[opacity,translate,filter] ease-fluid",
          shown ? "translate-y-0 opacity-100 blur-none duration-350" : "translate-y-1.5 opacity-0 blur-[3px] duration-250",
        )}
      >
        {scene === "code" && (
          <OtpField label="Verification code" value={code} onChange={() => {}} status={codeStatus} message={codeStatus === "success" ? "Code verified" : null} />
        )}
        {scene === "password" && (
          <PasswordField label="New password" name="password" value={password} onChange={() => {}} readOnly />
        )}
        {scene === "button" && (
          <div className="flex w-full justify-center">
            <StateButton
              fit
              state={button}
              labels={{ idle: "Create account", loading: "Creating account", success: "Account created" }}
            />
          </div>
        )}
      </div>

      {/* Which moment is playing. */}
      <div className="mt-2 flex gap-1.5">
        {SCENES.map((s) => (
          <span
            key={s}
            className={cn(
              "h-0.5 rounded-full transition-[width,background-color] duration-300 ease-fluid",
              s === scene ? "w-6 bg-foreground/70" : "w-3 bg-foreground/15",
            )}
          />
        ))}
      </div>
    </div>
  );
}
