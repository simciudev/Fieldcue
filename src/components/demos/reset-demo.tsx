import { PasswordResetCard } from "@/components/blocks/password-reset-card";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Replace these with your API. Each returns null when it worked, or a message for the user.
async function requestCode(email: string) {
  await wait(1000);
  return email.toLowerCase() === "nobody@example.com" ? "We couldn't find an account with that email." : null;
}

async function verifyCode(_email: string, code: string) {
  await wait(700);
  return code === "123456" ? null : "That code didn't work. Check the email and try again.";
}

async function resetPassword() {
  await wait(1100);
  return null;
}

async function resendCode() {
  await wait(900);
}

export default function ResetDemo() {
  return (
    <div className="flex w-full flex-col items-center">
      <PasswordResetCard
        onRequestCode={requestCode}
        onVerifyCode={verifyCode}
        onResetPassword={resetPassword}
        onResendCode={resendCode}
        signInHref="#sign-in"
      />
      <p className="mt-5 text-center text-[13px] text-muted-foreground text-pretty">
        Demo code: <span className="tabular-nums text-foreground">123456</span>
      </p>
    </div>
  );
}
