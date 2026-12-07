import * as React from "react";
import { MagicLinkCard } from "@/components/blocks/magic-link-card";
import { GitHubIcon, GoogleIcon } from "@/components/blocks/provider-icons";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Replace these with your API. Each returns null when it worked, or a message for the user.
async function sendLink(email: string) {
  await wait(1000);
  return email.toLowerCase() === "blocked@example.com" ? "This address can't sign in. Contact your admin." : null;
}

async function verifyCode(_email: string, code: string) {
  await wait(700);
  return code === "123456" ? null : "That code didn't work. Check the email and try again.";
}

const providers = [
  { id: "google", label: "Google", icon: <GoogleIcon />, onClick: () => {} },
  { id: "github", label: "GitHub", icon: <GitHubIcon />, onClick: () => {} },
];

export default function MagicLinkDemo() {
  // The demo starts over after signing in. In your app, redirect in onSuccess.
  const [run, setRun] = React.useState(0);

  return (
    <div className="flex w-full flex-col items-center">
      <MagicLinkCard
        key={run}
        onSendLink={sendLink}
        onVerifyCode={verifyCode}
        onSuccess={() => setTimeout(() => setRun((n) => n + 1), 1200)}
        providers={providers}
        signUpHref="#sign-up"
      />
      <p className="mt-5 text-center text-[13px] text-muted-foreground text-pretty">
        Try a <span className="text-foreground">@gmail.com</span> address. Demo code:{" "}
        <span className="tabular-nums text-foreground">123456</span>
      </p>
    </div>
  );
}
