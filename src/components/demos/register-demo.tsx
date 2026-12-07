import * as React from "react";
import { SignupCard, type SignUpError, type SignUpValues } from "@/components/blocks/signup-card";
import { GitHubIcon, GoogleIcon } from "@/components/blocks/provider-icons";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Replace with your API. Return null on success, or the field the error belongs to.
async function signUp({ email }: SignUpValues): Promise<SignUpError | null> {
  await wait(1200);
  if (email.toLowerCase() === "taken@example.com") {
    return { field: "email", message: "There's already an account with this email. Sign in instead?" };
  }
  return null;
}

async function resend() {
  await wait(900);
}

const providers = [
  { id: "google", label: "Google", icon: <GoogleIcon />, onClick: () => {} },
  { id: "github", label: "GitHub", icon: <GitHubIcon />, onClick: () => {} },
];

export default function RegisterDemo() {
  return (
    <div className="flex w-full flex-col items-center">
      <SignupCard onSignUp={signUp} onResend={resend} providers={providers} signInHref="#sign-in" />
      <p className="mt-5 text-center text-[13px] text-muted-foreground text-pretty">
        Try <span className="text-foreground">taken@example.com</span> to see an error from the server.
      </p>
    </div>
  );
}
