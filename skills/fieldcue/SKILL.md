---
name: fieldcue
description: Add Fieldcue form components (sign-in, sign-up, magic link, password reset, password with live rules, verification code, waitlist field, state button, animated checkbox) to a React + Tailwind CSS v4 project and wire them to a real backend. Use when the user asks for an auth screen, a login/sign-up/reset/OTP form, a submit button with loading and success states, or mentions Fieldcue.
---

# Fieldcue

Copy-in React components for forms that show what just happened: a wrong value, a request in progress, a step that worked. There is no npm package. You copy source files into the project and own them.

Requirements: React 19, Tailwind CSS v4, TypeScript, an `@/` import alias (or rewrite the imports).

## 0. Fastest: the shadcn registry

If the project has (or can get) a `components.json`, install with the shadcn CLI instead of steps 1-2. It adds the files, npm packages, the `cn` helper and the missing theme tokens:

```sh
npx shadcn@latest add <site>/r/login-card.json      # or signup-card, magic-link-card, password-reset-card,
                                                    # password-field, otp-field, animated-field, state-button, button, checkbox
npx shadcn@latest add <site>/r/fieldcue.json        # everything
```

With `npx shadcn@latest registry add @fieldcue=<site>/r/{name}.json` you can use `@fieldcue/login-card`. The registry puts dark tokens under `.dark`; if the project has no class-based dark mode, move that block under `@media (prefers-color-scheme: dark) { :root { … } }`. Then go to step 3.

## 1. Install once per project

1. `npm install motion lucide-react clsx tailwind-merge`
2. Copy `styles/fieldcue.css` and import it right after Tailwind in the main stylesheet:
   ```css
   @import "tailwindcss";
   @import "./fieldcue.css";
   ```
   Token names follow shadcn/ui. If the project already defines `--background`, `--foreground`, `--border`, `--ring` etc., keep its values and add only the missing tokens (`--field*`, `--action*`, `--danger*`, `--success*`, `--warning*`, `--info*`, `--soft*`, `--button-*`, `--positive`, `--card-shadow`, the `@theme` block with `--ease-fluid`, `--ease-drawer`, `caret-blink`, `digit-in`).
   Dark mode follows `prefers-color-scheme`. If the project toggles a `.dark` class, move the dark block under `.dark`.
3. Copy `lib/utils.ts` (the shadcn `cn` helper) unless it already exists.

## 2. Pick the component and copy its files

Copy every file listed into `src/components/` keeping the folder (`ui/`, `blocks/`). Shared files only need to be copied once.

| Need | Main file | Also copy |
| :-- | :-- | :-- |
| Sign-in (email + password, remember me, forgot link, social) | `blocks/login-card.tsx` | `blocks/auth-card.tsx`, `blocks/provider-icons.tsx`, `ui/animated-field.tsx`, `ui/password-field.tsx`, `ui/checkbox.tsx`, `ui/state-button.tsx`, `ui/button-styles.ts`, `ui/field-message.tsx` |
| Sign-up (name, email, password rules, terms, check-your-inbox step) | `blocks/signup-card.tsx` | same as sign-in |
| Magic link (email only, inbox shortcut, resend countdown, code fallback) | `blocks/magic-link-card.tsx` | `blocks/auth-card.tsx`, `blocks/provider-icons.tsx`, `ui/animated-field.tsx`, `ui/otp-field.tsx`, `ui/state-button.tsx`, `ui/button-styles.ts`, `ui/field-message.tsx` |
| Password reset (email -> code -> new password -> done) | `blocks/password-reset-card.tsx` | `blocks/auth-card.tsx`, `ui/animated-field.tsx`, `ui/otp-field.tsx`, `ui/password-field.tsx`, `ui/state-button.tsx`, `ui/button-styles.ts`, `ui/field-message.tsx` |
| Password field with live requirements | `ui/password-field.tsx` | `ui/field-message.tsx` |
| Verification code (OTP) | `ui/otp-field.tsx` | `ui/field-message.tsx` |
| Text/email field with error + shake | `ui/animated-field.tsx` | `ui/field-message.tsx` |
| Submit button with idle / loading / success | `ui/state-button.tsx` | `ui/button-styles.ts` |
| Button with variants (primary, secondary, outline, ghost, link, success, warning, info, destructive), sizes and loading | `ui/button.tsx` | `ui/button-styles.ts` |
| Plain tactile button or link styled as one | `ui/button-styles.ts` (`buttonClass()`) | — |
| Checkbox with a drawn check | `ui/checkbox.tsx` | — |

The matching `demos/*-demo.tsx` file shows how to connect each one. Use it as the reference, then replace the fake calls.

## 3. Wire it to the backend

Every card takes async callbacks with one contract: **resolve to `null` on success, or to a message string the user should read.** Never throw for expected failures (wrong password, email taken); a thrown error becomes a generic "Something went wrong" message.

```tsx
<LoginCard
  onSignIn={async ({ email, password, remember }) => {
    const res = await fetch("/api/sign-in", { method: "POST", body: JSON.stringify({ email, password, remember }) });
    if (res.ok) return null;
    return "That email and password don't match. Try again or reset your password.";
  }}
  onSuccess={() => router.push("/app")} // runs after the success state has been visible
  providers={[{ id: "google", label: "Google", icon: <GoogleIcon />, onClick: signInWithGoogle }]}
  forgotPasswordHref="/reset"
  signUpHref="/sign-up"
/>
```

Callback contracts:

- `LoginCard`: `onSignIn(values) -> string | null`, `onSuccess()`.
- `SignupCard`: `onSignUp(values) -> { field: "name" | "email" | "password", message } | null` (the error lands on that field), optional `onResend(email)`; `termsHref`, `privacyHref`, `signInHref`.
- `MagicLinkCard`: `onSendLink(email) -> string | null`, optional `onVerifyCode(email, code) -> string | null` (omit it to hide the code option), `onSuccess()`, `resendAfter` seconds (default 30), `codeLength` (default 6).
- `PasswordResetCard`: `onRequestCode(email)`, `onVerifyCode(email, code)`, `onResetPassword({ email, code, password })`, all `-> string | null`; optional `onResendCode(email)`; `signInHref`.
- `providers` empty or omitted hides the social buttons and the "or" divider.

Using the parts directly:

- **StateButton** is controlled. You own `state: "idle" | "loading" | "success"` and set it around the request; give `labels` for all three. It blocks clicks while busy. `fit` makes the width follow the label; `iconAfter` puts the idle icon on the right.
- **Shake** happens when `shakeKey` changes while the field has an error. Keep an `attempt` counter, increment it on every failed submit, pass `shakeKey={error ? attempt : 0}`. Never change it on keystrokes.
- **Errors**: pass `error={null}` to hide. Validate on submit first; after the first submit you may re-validate on change (that is what the cards do).
- **PasswordField**: `requirements={[]}` for a sign-in field (no rules list). For a new password keep `DEFAULT_REQUIREMENTS` or pass your own `{ id, label, test }[]`, and set `showMissing` after a failed submit so unmet rules turn red. Use `DEFAULT_REQUIREMENTS.every(r => r.test(pw))` to block submit.
- **OtpField** is controlled (`value`, `onChange`). `onComplete(code)` fires once the last digit is in; set `status` to `"checking"`, then `"error"` (with `message` and a new `shakeKey`) or `"success"`. Reset to `"idle"` when the user edits after an error.
- **Multi-step cards** (your own): render `<AuthCard ref={cardRef} key={step}>` and call `capture()` from `useCardTransition(step)` right before changing `step`. The card glides to the new height.

## 4. Rules to keep when you change things

- Motion only explains a state change: error, loading, success, step change. Do not add entrance animations, hover bounces or per-keystroke effects to these components.
- Keep the one real `<input>` under custom UI (OTP cells, password toggle). Paste, autofill, password managers and screen readers depend on it.
- Keep the `aria-live`, `aria-invalid` and `aria-describedby` wiring and the `motion-reduce:` / `prefers-reduced-motion` fallbacks when editing.
- Restyle through the CSS tokens in `fieldcue.css` (e.g. `--action` for the primary color), not by editing classes in each file.
- Write user-facing messages that say what to do next ("Enter your email address."), not error codes.
- Keep inputs at 16px on touch devices (`text-base pointer-fine:text-sm`) so iOS does not zoom.

## 5. Check before you finish

- Fieldcue tokens resolve: a button rendered with `buttonClass()` has a lime-green fill, not a transparent one. If it is transparent, `fieldcue.css` is not imported after Tailwind.
- No import fails: all files from the table are copied and the `@/` alias resolves.
- Submit empty: errors appear and the field shakes once. Submit valid: loading -> success -> `onSuccess`.
- With reduced motion turned on, nothing slides or shakes, things only fade.
