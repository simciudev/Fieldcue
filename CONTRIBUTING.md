# Contributing to Fieldcue

Thanks for helping. Bug reports, component ideas and pull requests are all welcome.

## Before you start

- **Bugs:** open an issue with the browser, the steps and what you expected. A screen recording helps a lot with motion bugs.
- **New components:** open an issue first and describe the state change the component explains. Fieldcue only adds motion where it tells the user something (an error, a request in progress, a step that worked).
- **Small fixes** (typos, a11y, a wrong token): send a pull request directly.

## Setup

Requires Node.js 22 or newer.

```sh
npm install
npm run dev
```

The site runs at http://localhost:4321. Run `npm run build` before opening a pull request to check that the registry and the site build.

## Rules for components

These are the same rules the components already follow. A pull request that breaks one needs a good reason in its description.

1. **Motion explains a state change.** No entrance animations, hover bounces or effects on every keystroke.
2. **One real form control.** Custom UI (OTP cells, password toggle, checkbox) sits over a real `<input>`, so paste, autofill, password managers and screen readers keep working.
3. **Reduced motion.** Every animation has a `prefers-reduced-motion` fallback: things fade, nothing slides or shakes.
4. **Accessibility.** Keep `aria-live`, `aria-invalid` and `aria-describedby` wired. Everything works with the keyboard alone.
5. **Hover only with a fine pointer** (`pointer-fine:` / `@media (hover: hover)`).
6. **Tailwind classes only.** No per-component stylesheets. New colors, shadows, easing or keyframes go into `src/styles/fieldcue.css` as tokens.
7. **16px inputs on touch devices** (`text-base pointer-fine:text-sm`) so iOS does not zoom.
8. **Messages say what to do next** ("Enter your email address."), not error codes.
9. **Async callbacks resolve to `null` or a message.** Don't throw for expected failures.

## Adding a component

1. Put the component in `src/components/ui` (a single control) or `src/components/blocks` (a card built from controls).
2. Add a demo with fake requests in `src/components/demos` and show it on the site in `src/pages/index.astro`.
3. Add the item to the list in `scripts/build-registry.ts` and run `npm run registry`.
4. Update the table in `README.md` and, if the component has a callback contract, `skills/fieldcue/SKILL.md`.
5. Check it in light and dark mode, with reduced motion on, at phone width and with the keyboard only.

## Pull requests

- Keep one change per pull request.
- Describe what changed and how you checked it. Attach a short recording for anything that moves.
- Don't commit `dist/`, `.astro/` or `node_modules/`.

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
