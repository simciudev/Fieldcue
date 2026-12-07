import * as React from "react";
import { LoginCard, type SignInValues } from "@/components/blocks/login-card";
import { GitHubIcon, GoogleIcon } from "@/components/blocks/provider-icons";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Replace with your auth call. Return null on success, or a message for the user.
async function signIn({ password }: SignInValues): Promise<string | null> {
  await wait(1100);
  return password === "demo1234" ? null : "That email and password don't match. Try again or reset your password.";
}

const providers = [
  { id: "google", label: "Google", icon: <GoogleIcon />, onClick: () => {} },
  { id: "github", label: "GitHub", icon: <GitHubIcon />, onClick: () => {} },
];

export default function LoginDemo() {
  // The demo starts over after a successful sign-in. In your app, redirect in onSuccess.
  const [run, setRun] = React.useState(0);

  return (
    <div className="flex w-full flex-col items-center">
      <LoginCard
        key={run}
        onSignIn={signIn}
        onSuccess={() => setTimeout(() => setRun((n) => n + 1), 1200)}
        providers={providers}
        forgotPasswordHref="#forgot"
        signUpHref="#sign-up"
      />
      <p className="mt-5 text-[13px] text-muted-foreground">
        Demo password: <span className="tabular-nums text-foreground">demo1234</span>
      </p>
    </div>
  );
}
