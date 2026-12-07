import * as React from "react";
import { OtpField, type OtpStatus } from "@/components/ui/otp-field";

const DEMO_CODE = "424242";

export default function OtpDemo() {
  const [value, setValue] = React.useState("");
  const [status, setStatus] = React.useState<OtpStatus>("idle");
  const [message, setMessage] = React.useState<string | null>(null);
  const [attempt, setAttempt] = React.useState(0);
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function verify(code: string) {
    setStatus("checking");
    setMessage(null);
    timers.current.push(
      window.setTimeout(() => {
        if (code !== DEMO_CODE) {
          setStatus("error");
          setMessage("That code didn't work. Check it and try again.");
          setAttempt((n) => n + 1);
          return;
        }
        setStatus("success");
        setMessage("Code verified");
        timers.current.push(
          window.setTimeout(() => {
            setStatus("idle");
            setMessage(null);
            setValue("");
          }, 2400),
        );
      }, 900),
    );
  }

  return (
    <div className="flex flex-col">
      <OtpField
        label="Verification code"
        value={value}
        onChange={(next) => {
          setValue(next);
          if (status === "error") {
            setStatus("idle");
            setMessage(null);
          }
        }}
        onComplete={verify}
        status={status}
        message={message}
        shakeKey={attempt}
      />
      <p className="mt-3 text-[13px] text-muted-foreground">
        Demo code: <span className="tabular-nums text-foreground">{DEMO_CODE}</span>
      </p>
    </div>
  );
}
