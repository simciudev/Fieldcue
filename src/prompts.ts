import { REGISTRY_BASE, SITE, registryItem } from "./site";

const SITE_URL = (SITE.url || "http://localhost:4321").replace(/\/$/, "");

export const AGENT_SETUP_PROMPT = `Set up Fieldcue (${SITE_URL}) in this project and add the component(s) I choose.

1. Check prerequisites first
- Verify the project uses React (19 recommended) and Tailwind CSS v4. If not, stop and tell me what is missing.
- Inspect package.json, the lockfile (to use the project's existing package manager), tsconfig.json (import alias, e.g. @/), components.json (if present), the main CSS file, and how dark mode is configured (.dark class vs prefers-color-scheme: dark).

2. Ask me what to add before making changes
Ask which Fieldcue item(s) I want to add, where in the app to use/wire them, and (if components.json is missing) whether to initialize shadcn or copy files manually. Offer these options from the registry (${registryItem("registry")}):
- Everything: fieldcue (${registryItem("fieldcue")})
- Auth & form blocks:
  - login-card (${registryItem("login-card")}) — Sign-in card
  - signup-card (${registryItem("signup-card")}) — Sign-up card
  - magic-link-card (${registryItem("magic-link-card")}) — Magic link sign-in
  - password-reset-card (${registryItem("password-reset-card")}) — Password reset flow
- UI primitives:
  - animated-field (${registryItem("animated-field")}) — Text/email field with error + shake
  - password-field (${registryItem("password-field")}) — Password field with live requirements
  - otp-field (${registryItem("otp-field")}) — Verification code (OTP) input
  - state-button (${registryItem("state-button")}) — Submit button with idle/loading/success states
  - button (${registryItem("button")}) — Button with all variants, sizes and loading
  - button-styles (${registryItem("button-styles")}) — buttonClass() tactile button helper
  - checkbox (${registryItem("checkbox")}) — Checkbox with drawn check
  - field-message (${registryItem("field-message")}) — Animated error/hint message + useShake
Wait for my answer before installing or editing files.

3. Full installation & configuration
- Using shadcn CLI (preferred when components.json exists or after \`npx shadcn@latest init\`):
  - Optionally register the namespace: \`npx shadcn@latest registry add @fieldcue=${REGISTRY_BASE}/{name}.json\`
  - Add the chosen item(s) by URL, e.g. \`npx shadcn@latest add ${registryItem("<name>")}\`.
- Manual setup (if not using shadcn CLI):
  - Read the chosen item JSON(s) from ${REGISTRY_BASE}/<name>.json and follow their \`registryDependencies\` (${registryItem("fieldcue-theme")}, ${registryItem("utils")}, etc.).
  - Install only missing npm packages (motion, lucide-react, clsx, tailwind-merge) with the project's package manager.
  - Ensure the \`cn\` helper (lib/utils.ts) exists and copy the component files, updating \`@/\` imports if this project uses a different alias.
- Theme & dark mode:
  - Ensure Fieldcue's CSS variables, shadows, easing curves, and keyframes from ${registryItem("fieldcue-theme")} are imported right after \`@import "tailwindcss";\`. Keep any existing shadcn/ui color tokens and add only the missing ones.
  - The registry puts dark tokens under \`.dark\`. If this project uses \`prefers-color-scheme: dark\` without a \`.dark\` class, move the dark token block under \`@media (prefers-color-scheme: dark) { :root { ... } }\`.

4. Wire & verify
- Place and wire the added component(s) where I asked. Keep Fieldcue's callback contract: async handlers resolve to \`null\` on success or a user-facing error message string (do not throw for expected failures).
- Verify all imports resolve, Tailwind v4 tokens apply properly (buttons are styled, not transparent), and typecheck/build passes.`;
