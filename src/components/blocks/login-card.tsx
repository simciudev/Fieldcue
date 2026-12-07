import * as React from "react";
import { ArrowRight } from "lucide-react";
import { AnimatedField } from "@/components/ui/animated-field";
import { PasswordField } from "@/components/ui/password-field";
import { Checkbox } from "@/components/ui/checkbox";
import { StateButton, type ButtonState } from "@/components/ui/state-button";
import { AuthCard, AuthLink, OrDivider, SocialButtons, type SocialProvider } from "@/components/blocks/auth-card";

export type SignInValues = { email: string; password: string; remember: boolean };

type LoginCardProps = {
  /** Sign the user in. Resolve to null when it worked, or to a message shown under the password. */
  onSignIn: (values: SignInValues) => Promise<string | null>;
  /** Runs after the success state has been on screen for a moment, e.g. to redirect. */
  onSuccess?: () => void;
  /** "Continue with" buttons above the form. Leave empty to hide them and the divider. */
  providers?: SocialProvider[];
  forgotPasswordHref?: string;
  signUpHref?: string;
  title?: string;
  description?: string;
  className?: string;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "That doesn't look like a valid email.";
  return null;
}

export function LoginCard({
  onSignIn,
  onSuccess,
  providers = [],
  forgotPasswordHref,
  signUpHref,
  title = "Sign in",
  description = "Welcome back. Use the account you signed up with.",
  className,
}: LoginCardProps) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [emailError, setEmailError] = React.useState<string | null>(null);
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);
  const [state, setState] = React.useState<ButtonState>("idle");
  const busy = state !== "idle";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const nextEmailError = validateEmail(email);
    const nextPasswordError = password ? null : "Enter your password.";
    setSubmitted(true);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) {
      setAttempt((n) => n + 1);
      return;
    }

    setState("loading");
    const error = await onSignIn({ email: email.trim(), password, remember }).catch(
      () => "Something went wrong on our side. Try again.",
    );
    if (error) {
      setState("idle");
      setPasswordError(error);
      setAttempt((n) => n + 1);
      return;
    }
    setState("success");
    await wait(1200);
    onSuccess?.();
  }

  return (
    <AuthCard
      title={title}
      description={description}
      className={className}
      footer={
        signUpHref && (
          <>
            No account yet? <AuthLink href={signUpHref}>Create one</AuthLink>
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
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            readOnly={busy}
            onChange={(e) => {
              setEmail(e.target.value);
              if (submitted) setEmailError(validateEmail(e.target.value));
            }}
            error={emailError}
            shakeKey={emailError ? attempt : 0}
          />
          <PasswordField
            label="Password"
            name="password"
            autoComplete="current-password"
            requirements={[]}
            value={password}
            readOnly={busy}
            onChange={(next) => {
              setPassword(next);
              if (passwordError) setPasswordError(null);
            }}
            error={passwordError}
            shakeKey={passwordError ? attempt : 0}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <Checkbox
            label="Remember me"
            name="remember"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          {forgotPasswordHref && <AuthLink href={forgotPasswordHref}>Forgot password?</AuthLink>}
        </div>

        <div className="mt-6">
          <StateButton
            type="submit"
            state={state}
            labels={{ idle: "Sign in", loading: "Signing in", success: "Signed in" }}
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
