import * as React from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { AnimatedField } from "@/components/ui/animated-field";
import { DEFAULT_REQUIREMENTS, PasswordField } from "@/components/ui/password-field";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldMessage, useShake } from "@/components/ui/field-message";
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

export type SignUpValues = { name: string; email: string; password: string };
/** What went wrong on the server, and which field it belongs to. */
export type SignUpError = { field: "name" | "email" | "password"; message: string };

type SignupCardProps = {
  /** Create the account. Resolve to null when it worked, or to an error for one of the fields. */
  onSignUp: (values: SignUpValues) => Promise<SignUpError | null>;
  /** Send the confirmation email again. Without it, the resend button is hidden. */
  onResend?: (email: string) => Promise<void>;
  /** "Continue with" buttons above the form. Leave empty to hide them and the divider. */
  providers?: SocialProvider[];
  signInHref?: string;
  termsHref?: string;
  privacyHref?: string;
  className?: string;
};

type Errors = Partial<Record<"name" | "email" | "terms", string | null>> & { password?: string | null };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "That doesn't look like a valid email.";
  return null;
}
const validateName = (v: string) => (v.trim() ? null : "Enter your name.");

export function SignupCard({
  onSignUp,
  onResend,
  providers = [],
  signInHref,
  termsHref = "#",
  privacyHref = "#",
  className,
}: SignupCardProps) {
  const [view, setView] = React.useState<"form" | "sent">("form");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [terms, setTerms] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors>({});
  const [submitted, setSubmitted] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);
  const [state, setState] = React.useState<ButtonState>("idle");
  const [resend, setResend] = React.useState<"idle" | "sending" | "sent">("idle");
  const busy = state !== "idle";
  const termsRef = useShake<HTMLDivElement>(errors.terms ? attempt : 0, Boolean(errors.terms));

  // Switching views: the card glides to the new height and the new content fades in.
  const { cardRef, capture } = useCardTransition(view);
  function goTo(next: "form" | "sent") {
    capture();
    setView(next);
  }

  function validate(): Errors {
    return {
      name: validateName(name),
      email: validateEmail(email),
      terms: terms ? null : "Accept the terms to continue.",
    };
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const next = validate();
    const passwordOk = DEFAULT_REQUIREMENTS.every((r) => r.test(password));
    setSubmitted(true);
    setErrors(next);
    if (next.name || next.email || next.terms || !passwordOk) {
      setAttempt((n) => n + 1);
      return;
    }

    setState("loading");
    const error = await onSignUp({ name: name.trim(), email: email.trim(), password }).catch(
      (): SignUpError => ({ field: "email", message: "Something went wrong on our side. Try again." }),
    );
    if (error) {
      setState("idle");
      setErrors({ [error.field]: error.message });
      setAttempt((n) => n + 1);
      return;
    }
    setState("success");
    await wait(900);
    goTo("sent");
  }

  async function handleResend() {
    if (!onResend || resend !== "idle") return;
    setResend("sending");
    await onResend(email.trim()).catch(() => {});
    setResend("sent");
    await wait(3000);
    setResend("idle");
  }

  if (view === "sent") {
    return (
      <AuthCard
        key="sent"
        ref={cardRef}
        className={className}
        title="Check your inbox"
        description={
          <>
            We sent a link to <span className="text-foreground">{email.trim()}</span>. Open it to finish creating your
            account.
          </>
        }
      >
        <div className="flex flex-col gap-3">
          {onResend && (
            <button
              type="button"
              onClick={handleResend}
              aria-disabled={resend !== "idle" || undefined}
              className={buttonClass({
                variant: "secondary",
                interactive: resend === "idle",
                className: resend === "idle" ? undefined : "text-muted-foreground",
              })}
            >
              {resend === "sending" && <LoaderCircle className="size-4 animate-spin" strokeWidth={2} aria-hidden />}
              <span aria-live="polite">
                {resend === "idle" ? "Resend email" : resend === "sending" ? "Sending" : "Sent again"}
              </span>
            </button>
          )}
          <p className="text-center text-[13px] text-muted-foreground">
            Wrong address?{" "}
            <TextButton
              onClick={() => {
                setState("idle");
                setPassword("");
                setSubmitted(false);
                goTo("form");
              }}
            >
              Use a different email
            </TextButton>
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      key="form"
      ref={cardRef}
      className={className}
      title="Create your account"
      description="It takes a minute. You can change everything later in settings."
      footer={
        signInHref && (
          <>
            Already have an account? <AuthLink href={signInHref}>Sign in</AuthLink>
          </>
        )
      }
    >
      {providers.length > 0 && (
        <>
          <SocialButtons providers={providers} disabled={busy} />
          <OrDivider />
        </>
      )}
      <form noValidate onSubmit={onSubmit}>
        <div className="flex flex-col gap-4">
          <AnimatedField
            label="Full name"
            name="name"
            autoComplete="name"
            placeholder="Alex Morgan"
            value={name}
            readOnly={busy}
            onChange={(e) => {
              setName(e.target.value);
              if (submitted) setErrors((er) => ({ ...er, name: validateName(e.target.value) }));
            }}
            error={errors.name}
            shakeKey={errors.name ? attempt : 0}
          />
          <AnimatedField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            readOnly={busy}
            onChange={(e) => {
              setEmail(e.target.value);
              if (submitted) setErrors((er) => ({ ...er, email: validateEmail(e.target.value) }));
            }}
            error={errors.email}
            shakeKey={errors.email ? attempt : 0}
          />
          <PasswordField
            label="Password"
            name="password"
            value={password}
            readOnly={busy}
            onChange={(next) => {
              setPassword(next);
              if (errors.password) setErrors((er) => ({ ...er, password: null }));
            }}
            error={errors.password}
            showMissing={submitted}
            shakeKey={attempt}
          />
        </div>

        <div ref={termsRef} className="mt-5">
          <Checkbox
            name="terms"
            checked={terms}
            invalid={Boolean(errors.terms)}
            aria-describedby={errors.terms ? "signup-terms-error" : undefined}
            onChange={(e) => {
              setTerms(e.target.checked);
              if (e.target.checked) setErrors((er) => ({ ...er, terms: null }));
            }}
            label={
              <>
                I agree to the{" "}
                <AuthLink href={termsHref} className="text-sm">
                  Terms
                </AuthLink>{" "}
                and{" "}
                <AuthLink href={privacyHref} className="text-sm">
                  Privacy Policy
                </AuthLink>
              </>
            }
          />
          <FieldMessage id="signup-terms-error">{errors.terms}</FieldMessage>
        </div>

        <div className="mt-6">
          <StateButton
            type="submit"
            state={state}
            labels={{ idle: "Create account", loading: "Creating account", success: "Account created" }}
            idleIcon={
              <ArrowRight
                className="size-4 transition-transform duration-200 ease-fluid group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            }
            iconAfter
          />
        </div>
      </form>
    </AuthCard>
  );
}
