<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.png">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/banner-light.png">
    <img alt="Fieldcue — Form components that show what just happened" src=".github/assets/banner-light.png" width="100%">
  </picture>
</p>

# Fieldcue

Animated form components for React. Each animation shows what just happened: a wrong value, a request in progress, a step that worked.

Plain React components styled with Tailwind CSS v4 classes, animated with [Motion](https://motion.dev) where it helps. There is no npm package: you copy the source into your project and own it, the same way [shadcn/ui](https://ui.shadcn.com) works.

## Principles

- Motion explains a state change. No decoration, nothing on every keystroke.
- One real form control under every custom UI: paste, autofill, password managers and screen readers keep working.
- Every animation has a `prefers-reduced-motion` fallback (opacity only).
- Hover effects only on devices with a fine pointer.
- No stylesheet per component: Tailwind classes only. Colors, easing and two keyframes live in `src/styles/fieldcue.css` as theme values.

## Components

| Component | Status |
| :-- | :-- |
| Sign-in card (social, email, password, remember me) | Done |
| Sign-up card (rules, terms, server errors, check-your-inbox step) | Done |
| Password reset (email, code, new password) | Done |
| Magic link sign-in (inbox shortcut, resend countdown, code fallback) | Done |
| Password with live requirements | Done |
| Verification code (OTP) | Done |
| Waitlist field (validation, shake, submit states) | Done |
| Button with idle, loading and success states | Done |
| Button with all variants and sizes | Done |
| Checkbox with a drawn check | Done |
| Character counter for textarea | Planned |
| Multi-step form with progress | Planned |
| Inline field save (edit, saving, saved) | Planned |
| File drop zone with upload progress | Planned |
| Switch with state feedback | Planned |

## Requirements

- React 19
- Tailwind CSS v4
- TypeScript with an `@/` import alias (or rewrite the imports)

## Installation

### With the shadcn CLI

Every component is published as a [shadcn registry](https://ui.shadcn.com/docs/registry) item. The CLI copies the files, installs the npm dependencies and adds the theme tokens to your CSS:

```sh
npx shadcn@latest add https://fieldcue.vercel.app/r/login-card.json
```

The docs site is at [fieldcue.vercel.app](https://fieldcue.vercel.app). Item names: `login-card`, `signup-card`, `magic-link-card`, `password-reset-card`, `password-field`, `otp-field`, `animated-field`, `field-message`, `state-button`, `button`, `button-styles`, `checkbox`, `fieldcue-theme`.

### By hand

1. `npm install motion lucide-react clsx tailwind-merge`
2. Copy `src/styles/fieldcue.css` and import it right after Tailwind:
   ```css
   @import "tailwindcss";
   @import "./fieldcue.css";
   ```
   Token names follow shadcn/ui. If you already define `--background`, `--foreground`, `--border` and so on, keep your values and add only the missing tokens.
3. Copy `src/lib/utils.ts` (the `cn` helper from shadcn/ui) if you don't have it.
4. Copy the component files from `src/components/ui` and `src/components/blocks`. The matching file in `src/components/demos` shows how to connect it to your API.

The docs site shows the same files under **Code** on each component, with a copy button.

## Connecting to your backend

Every card takes async callbacks with one contract: **resolve to `null` on success, or to a message the user should read.** Don't throw for expected failures such as a wrong password; a thrown error becomes a generic message.

```tsx
<LoginCard
  onSignIn={async ({ email, password, remember }) => {
    const res = await fetch("/api/sign-in", {
      method: "POST",
      body: JSON.stringify({ email, password, remember }),
    });
    return res.ok ? null : "That email and password don't match. Try again or reset your password.";
  }}
  onSuccess={() => router.push("/app")}
  forgotPasswordHref="/reset"
  signUpHref="/sign-up"
/>
```

## Using with AI coding agents

[`skills/fieldcue/SKILL.md`](skills/fieldcue/SKILL.md) is an agent skill that explains which files to copy for each component, the callback contracts and the rules to keep when editing. Add it to your agent (for Claude Code, copy the folder into `.claude/skills/`) and ask for a sign-in screen.

## Development

The repository is the docs site, built with [Astro](https://astro.build).

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # registry + static site in dist/
```

| Path | What it is |
| :-- | :-- |
| `src/components/ui` | Components: fields, buttons, checkbox |
| `src/components/blocks` | Cards built from them: sign-in, sign-up, reset, magic link |
| `src/components/demos` | Demos with fake requests, used on the site |
| `src/styles/fieldcue.css` | Theme tokens, easing and keyframes |
| `src/pages` | Docs site |
| `src/site.ts` | Site name, GitHub link and public URL |
| `scripts/build-registry.ts` | Generates `registry.json` and `public/r/*.json` |

### Publishing the registry

Registry items point to each other by full URL. They use `url` from `src/site.ts` (now `https://fieldcue.vercel.app`); if the domain changes, update it there and run `npm run registry`. With an empty `url` the items point to `http://localhost:4321`.

## Contributing

Bug reports, component ideas and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## License

[MIT](LICENSE). Use the components in personal and commercial projects, no attribution required.
