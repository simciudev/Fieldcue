import * as React from "react";
import { ArrowRight } from "lucide-react";
import { AnimatedField } from "@/components/ui/animated-field";
import { OtpField, type OtpStatus } from "@/components/ui/otp-field";
import { DEFAULT_REQUIREMENTS, PasswordField } from "@/components/ui/password-field";
import { StateButton, type ButtonState } from "@/components/ui/state-button";
import { buttonClass } from "@/components/ui/button-styles";
import { AuthCard, AuthLink, TextButton, useCardTransition } from "@/components/blocks/auth-card";

type Step = "email" | "code" | "password" | "done";

type PasswordResetCardProps = {
  /** Send a reset code to this email. Resolve to null when sent, or to a message for the email field. */
  onRequestCode: (email: string) => Promise<string | null>;
  /** Check the code. Resolve to null when it's right, or to a message shown under the cells. */
  onVerifyCode: (email: string, code: string) => Promise<string | null>;
  /** Save the new password. Resolve to null when saved, or to a message for the password field. */
  onResetPassword: (values: { email: string; code: string; password: string }) => Promise<string | null>;
  /** Send the code again. Without it, the resend button is hidden. */
  onResendCode?: (email: string) => Promise<void>;
  signInHref?: string;
  codeLength?: number;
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

export function PasswordResetCard({
  onRequestCode,
  onVerifyCode,
  onResetPassword,
  onResendCode,
  signInHref,
  codeLength = 6,
  className,
}: PasswordResetCardProps) {
  const [step, setStep] = React.useState<Step>("email");
  const { cardRef, capture } = useCardTransition(step);
  const goTo = (next: Step) => {
    capture();
    setStep(next);
  };

  // Step 1: email
  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | null>(null);
  const [emailState, setEmailState] = React.useState<ButtonState>("idle");
  const [submitted, setSubmitted] = React.useState(false);

  // Step 2: code
  const [code, setCode] = React.useState("");
  const [codeStatus, setCodeStatus] = React.useState<OtpStatus>("idle");
  const [codeMessage, setCodeMessage] = React.useState<string | null>(null);
  const [resend, setResend] = React.useState<"idle" | "sending" | "sent">("idle");

  // Step 3: new password
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [confirmError, setConfirmError] = React.useState<string | null>(null);
  const [showMissing, setShowMissing] = React.useState(false);
  const [saveState, setSaveState] = React.useState<ButtonState>("idle");

  const [attempt, setAttempt] = React.useState(0);
  const fail = () => setAttempt((n) => n + 1);

  async function requestCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (emailState !== "idle") return;
    const error = validateEmail(email);
    setSubmitted(true);
    setEmailError(error);
    if (error) return fail();

    setEmailState("loading");
    const serverError = await onRequestCode(email.trim()).catch(() => "Something went wrong on our side. Try again.");
    if (serverError) {
      setEmailState("idle");
      setEmailError(serverError);
      return fail();
    }
    setEmailState("success");
    await wait(700);
    setCode("");
    setCodeStatus("idle");
    setCodeMessage(null);
    goTo("code");
  }

  async function verifyCode(value: string) {
    setCodeStatus("checking");
    setCodeMessage(null);
    const error = await onVerifyCode(email.trim(), value).catch(() => "We couldn't check the code. Try again.");
    if (error) {
      setCodeStatus("error");
      setCodeMessage(error);
      return fail();
    }
    setCodeStatus("success");
    setCodeMessage("Code verified");
    await wait(800);
    goTo("password");
  }

  async function resendCode() {
    if (!onResendCode || resend !== "idle") return;
    setResend("sending");
    await onResendCode(email.trim()).catch(() => {});
    setResend("sent");
    await wait(3000);
    setResend("idle");
  }

  async function savePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saveState !== "idle") return;
    const rulesMet = DEFAULT_REQUIREMENTS.every((r) => r.test(password));
    const mismatch = confirm !== password ? "The passwords don't match." : null;
    setShowMissing(true);
    setConfirmError(confirm ? mismatch : "Type the new password again.");
    if (!rulesMet || !confirm || mismatch) return fail();

    setSaveState("loading");
    const error = await onResetPassword({ email: email.trim(), code, password }).catch(
      () => "Something went wrong on our side. Try again.",
    );
    if (error) {
      setSaveState("idle");
      setPasswordError(error);
      return fail();
    }
    setSaveState("success");
    await wait(800);
    goTo("done");
  }

  const footer = signInHref && step !== "done" && (
    <>
      Remembered it? <AuthLink href={signInHref}>Sign in</AuthLink>
    </>
  );

  if (step === "email") {
    return (
      <AuthCard
        key="email"
        ref={cardRef}
        className={className}
        title="Reset your password"
        description="Enter the email you signed up with and we'll send you a code."
        footer={footer}
      >
        <form noValidate onSubmit={requestCode}>
          <AnimatedField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            readOnly={emailState !== "idle"}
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
              state={emailState}
              labels={{ idle: "Send reset code", loading: "Sending code", success: "Code sent" }}
              idleIcon={ARROW}
              iconAfter
            />
          </div>
        </form>
      </AuthCard>
    );
  }

  if (step === "code") {
    return (
      <AuthCard
        key="code"
        ref={cardRef}
        className={className}
        title="Check your email"
        description={
          <>
            We sent a {codeLength}&#8209;digit code to <span className="text-foreground">{email.trim()}</span>. It works for 10
            minutes.
          </>
        }
        footer={footer}
      >
        <OtpField
          label="Reset code"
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
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
          {onResendCode ? (
            <span>
              No email?{" "}
              <TextButton onClick={resendCode} disabled={resend !== "idle"} aria-live="polite">
                {resend === "idle" ? "Send it again" : resend === "sending" ? "Sending" : "Sent again"}
              </TextButton>
            </span>
          ) : (
            <span />
          )}
          <TextButton
            onClick={() => {
              setEmailState("idle");
              goTo("email");
            }}
          >
            Use a different email
          </TextButton>
        </div>
      </AuthCard>
    );
  }

  if (step === "password") {
    return (
      <AuthCard
        key="password"
        ref={cardRef}
        className={className}
        title="Choose a new password"
        description="Use something you don't use anywhere else."
        footer={footer}
      >
        <form noValidate onSubmit={savePassword}>
          <div className="flex flex-col gap-4">
            <PasswordField
              label="New password"
              name="password"
              autoFocus
              value={password}
              readOnly={saveState !== "idle"}
              onChange={(next) => {
                setPassword(next);
                if (passwordError) setPasswordError(null);
                if (confirmError && confirm === next) setConfirmError(null);
              }}
              error={passwordError}
              showMissing={showMissing}
              shakeKey={attempt}
            />
            <PasswordField
              label="Confirm password"
              name="confirm"
              requirements={[]}
              value={confirm}
              readOnly={saveState !== "idle"}
              onChange={(next) => {
                setConfirm(next);
                if (confirmError && next === password) setConfirmError(null);
              }}
              error={confirmError}
              shakeKey={confirmError ? attempt : 0}
            />
          </div>
          <div className="mt-6">
            <StateButton
              type="submit"
              state={saveState}
              labels={{ idle: "Update password", loading: "Updating", success: "Password updated" }}
              idleIcon={ARROW}
              iconAfter
            />
          </div>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      key="done"
      ref={cardRef}
      className={className}
      title="Password updated"
      description="You're all set. Sign in with your new password."
    >
      {signInHref && (
        <a href={signInHref} className={buttonClass({ className: "w-full" })}>
          Back to sign in
          {ARROW}
        </a>
      )}
    </AuthCard>
  );
}
