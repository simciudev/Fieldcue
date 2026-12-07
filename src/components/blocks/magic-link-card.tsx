import * as React from "react";
import { ArrowRight, Mail } from "lucide-react";
import { AnimatedField } from "@/components/ui/animated-field";
import { OtpField, type OtpStatus } from "@/components/ui/otp-field";
import { StateButton, type ButtonState } from "@/components/ui/state-button";
import { buttonClass } from "@/components/ui/button-styles";
import {
  AuthCard,
  AuthLink,
  OrDivider,
  SocialButtons,
  TextButton,
  useCardTransition,
  type SocialProvider,
} from "@/components/blocks/auth-card";

type Step = "email" | "sent" | "code";

type MagicLinkCardProps = {
  /** Email a sign-in link (and code) to this address. Resolve to null when sent, or to a message for the email field. */
  onSendLink: (email: string) => Promise<string | null>;
  /**
   * Check the code from the same email. Resolve to null when it's right, or to a message shown
   * under the cells. Without it, the "Enter the code instead" option is hidden.
   */
  onVerifyCode?: (email: string, code: string) => Promise<string | null>;
  /** Called after a correct code. Redirect here. (A clicked link signs in on your server.) */
  onSuccess?: () => void;
  /** "Continue with" buttons above the form. Leave empty to hide them and the divider. */
  providers?: SocialProvider[];
  /** Seconds before the link can be sent again. */
  resendAfter?: number;
  codeLength?: number;
  signUpHref?: string;
  className?: string;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const ARROW = (
  <ArrowRight className="size-4 transition-transform duration-200 ease-fluid group-hover:translate-x-0.5" strokeWidth={2} />
);

function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "That doesn't look like a valid email.";
  return null;
}

// A shortcut to the inbox for the big providers. Other domains get no button.
const INBOXES: Record<string, { label: string; href: string }> = {
  "gmail.com": { label: "Open Gmail", href: "https://mail.google.com/mail/u/0/#search/in%3Aanywhere+newer_than%3A1h" },
  "googlemail.com": { label: "Open Gmail", href: "https://mail.google.com/mail/u/0/#search/in%3Aanywhere+newer_than%3A1h" },
  "outlook.com": { label: "Open Outlook", href: "https://outlook.live.com/mail/0/" },
  "hotmail.com": { label: "Open Outlook", href: "https://outlook.live.com/mail/0/" },
  "live.com": { label: "Open Outlook", href: "https://outlook.live.com/mail/0/" },
  "yahoo.com": { label: "Open Yahoo Mail", href: "https://mail.yahoo.com/" },
  "icloud.com": { label: "Open iCloud Mail", href: "https://www.icloud.com/mail" },
  "me.com": { label: "Open iCloud Mail", href: "https://www.icloud.com/mail" },
  "proton.me": { label: "Open Proton Mail", href: "https://mail.proton.me/" },
  "protonmail.com": { label: "Open Proton Mail", href: "https://mail.proton.me/" },
};
const inboxFor = (email: string) => INBOXES[email.trim().split("@")[1]?.toLowerCase() ?? ""];

/** Counts down once per second from `seconds` after each `restart()`. */
function useCooldown(seconds: number) {
  const [left, setLeft] = React.useState(0);
  React.useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, () => setLeft(seconds)] as const;
}

export function MagicLinkCard({
  onSendLink,
  onVerifyCode,
  onSuccess,
  providers = [],
  resendAfter = 30,
  codeLength = 6,
  signUpHref,
  className,
}: MagicLinkCardProps) {
  const [step, setStep] = React.useState<Step>("email");
  const { cardRef, capture } = useCardTransition(step);
  const goTo = (next: Step) => {
    capture();
    setStep(next);
  };

  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | null>(null);
  const [sendState, setSendState] = React.useState<ButtonState>("idle");
  const [submitted, setSubmitted] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);
  const fail = () => setAttempt((n) => n + 1);

  const [cooldown, restartCooldown] = useCooldown(resendAfter);
  const [resend, setResend] = React.useState<"idle" | "sending" | "sent">("idle");

  const [code, setCode] = React.useState("");
  const [codeStatus, setCodeStatus] = React.useState<OtpStatus>("idle");
  const [codeMessage, setCodeMessage] = React.useState<string | null>(null);

  async function sendLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sendState !== "idle") return;
    const error = validateEmail(email);
    setSubmitted(true);
    setEmailError(error);
    if (error) return fail();

    setSendState("loading");
    const serverError = await onSendLink(email.trim()).catch(() => "Something went wrong on our side. Try again.");
    if (serverError) {
      setSendState("idle");
      setEmailError(serverError);
      return fail();
    }
    setSendState("success");
    await wait(700);
    restartCooldown();
    goTo("sent");
  }

  async function resendLink() {
    if (cooldown > 0 || resend !== "idle") return;
    setResend("sending");
    await onSendLink(email.trim()).catch(() => null);
    setResend("sent");
    restartCooldown();
    await wait(2000);
    setResend("idle");
  }

  async function verifyCode(value: string) {
    if (!onVerifyCode) return;
    setCodeStatus("checking");
    setCodeMessage(null);
    const error = await onVerifyCode(email.trim(), value).catch(() => "We couldn't check the code. Try again.");
    if (error) {
      setCodeStatus("error");
      setCodeMessage(error);
      return fail();
    }
    setCodeStatus("success");
    setCodeMessage("You're signed in");
    await wait(700);
    onSuccess?.();
  }

  function changeEmail() {
    setSendState("idle");
    goTo("email");
  }

  const footer = signUpHref && (
    <>
      New here? <AuthLink href={signUpHref}>Create an account</AuthLink>
    </>
  );

  if (step === "email") {
    return (
      <AuthCard
        key="email"
        ref={cardRef}
        className={className}
        title="Sign in"
        description="No password needed. We'll email you a link that signs you in."
        footer={footer}
      >
        {providers.length > 0 && (
          <>
            <SocialButtons providers={providers} disabled={sendState !== "idle"} />
            <OrDivider />
          </>
        )}
        <form noValidate onSubmit={sendLink}>
          <AnimatedField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            readOnly={sendState !== "idle"}
            onChange={(e) => {
              setEmail(e.target.value);
              if (submitted) setEmailError(validateEmail(e.target.value));
            }}
            error={emailError}
            shakeKey={emailError ? attempt : 0}
          />
          <div className="mt-6">
            <StateButton
              type="submit"
              state={sendState}
              labels={{ idle: "Email me a link", loading: "Sending link", success: "Link sent" }}
              idleIcon={ARROW}
              iconAfter
            />
          </div>
        </form>
      </AuthCard>
    );
  }

  const resendLabel =
    resend === "sending" ? "Sending" : resend === "sent" ? "Sent again" : cooldown > 0 ? `Send again in ${cooldown}s` : "Send it again";

  const resendRow = (
    <p className="text-[13px] text-muted-foreground">
      No email? Check spam, or{" "}
      <TextButton onClick={resendLink} disabled={cooldown > 0 || resend !== "idle"} className="tabular-nums">
        {resendLabel.charAt(0).toLowerCase() + resendLabel.slice(1)}
      </TextButton>
    </p>
  );

  if (step === "sent") {
    const inbox = inboxFor(email);
    return (
      <AuthCard
        key="sent"
        ref={cardRef}
        className={className}
        title="Check your inbox"
        description={
          <>
            We sent a sign-in link to <span className="text-foreground">{email.trim()}</span>. It works once, for the next
            15 minutes.
          </>
        }
        footer={footer}
      >
        <div className="flex flex-col gap-3">
          {inbox && (
            <a href={inbox.href} target="_blank" rel="noreferrer" className={buttonClass({ className: "w-full" })}>
              <Mail className="size-4" strokeWidth={2} aria-hidden />
              {inbox.label}
            </a>
          )}
          {onVerifyCode && (
            <button
              type="button"
              onClick={() => {
                setCode("");
                setCodeStatus("idle");
                setCodeMessage(null);
                goTo("code");
              }}
              className={buttonClass({ variant: inbox ? "secondary" : "primary", className: "w-full" })}
            >
              Enter the code instead
            </button>
          )}
        </div>
        <div className="mt-5 flex flex-col gap-2">
          {resendRow}
          <p className="text-[13px] text-muted-foreground">
            Wrong address? <TextButton onClick={changeEmail}>Use a different email</TextButton>
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      key="code"
      ref={cardRef}
      className={className}
      title="Enter the code"
      description={
        <>
          The email to <span className="text-foreground">{email.trim()}</span> also has a {codeLength}&#8209;digit code. Handy
          when the link opens on another device.
        </>
      }
      footer={footer}
    >
      <OtpField
        label="Sign-in code"
        length={codeLength}
        value={code}
        onChange={(next) => {
          setCode(next);
          if (codeStatus === "error") {
            setCodeStatus("idle");
            setCodeMessage(null);
          }
        }}
        onComplete={verifyCode}
        status={codeStatus}
        message={codeMessage}
        shakeKey={codeStatus === "error" ? attempt : 0}
        autoFocus
      />
      <div className="mt-5 flex flex-col gap-2">
        {resendRow}
        <p className="text-[13px] text-muted-foreground">
          <TextButton onClick={() => goTo("sent")}>Back</TextButton>
          <span aria-hidden className="mx-2 text-field-border">
            ·
          </span>
          <TextButton onClick={changeEmail}>Use a different email</TextButton>
        </p>
      </div>
    </AuthCard>
  );
}
