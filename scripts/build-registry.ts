/**
 * Generates registry.json (the shadcn registry catalog) from the component list below
 * and from src/styles/fieldcue.css, then runs `shadcn build` into public/r.
 *
 *   npm run registry   (also runs before `npm run build`)
 *
 * Items point to each other by full URL, so set SITE.url in src/site.ts to the deployed site
 * first. Empty means the local dev server, http://localhost:4321.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { REGISTRY_BASE, SITE, registryItem as ref } from "../src/site.ts";

const BASE = REGISTRY_BASE.replace(/\/r$/, "");

/* ---------- Theme: read straight from fieldcue.css so there is one source of truth ---------- */

const css = readFileSync("src/styles/fieldcue.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** Returns the body of the first `{ … }` block after `start`, with nested braces balanced. */
function block(source: string, start: number): string {
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}" && --depth === 0) return source.slice(open + 1, i);
  }
  throw new Error(`Unclosed block at ${start}`);
}

function vars(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  // Only top-level declarations: drop nested blocks such as @keyframes first.
  const flat = body.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  for (const m of flat.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim().replace(/\s+/g, " ");
  return out;
}

function find(pattern: string, from = 0) {
  const i = css.indexOf(pattern, from);
  if (i < 0) throw new Error(`fieldcue.css: "${pattern}" not found`);
  return i;
}

const light = vars(block(css, find(":root")));
const darkMedia = find("@media (prefers-color-scheme: dark)");
const dark = vars(block(block(css, darkMedia), 0));
const themeInline = vars(block(css, find("@theme inline")));
const themeBody = block(css, find("@theme {"));
const theme = { ...themeInline, ...vars(themeBody) };

/* shadcn maps every light/dark var into @theme inline: colors as --color-x, anything else as a
   circular --x: var(--x). So only colors go through cssVars; shadows and the rest go in plain css. */
const isColor = (name: string) => `color-${name}` in theme;
const split = (src: Record<string, string>) => {
  const colors: Record<string, string> = {};
  const other: Record<string, string> = {};
  for (const [k, v] of Object.entries(src)) {
    if (k === "ease-out") continue; // site-only alias of --ease-fluid
    (isColor(k) ? colors : other)[k] = v;
  }
  return { colors, other };
};
const lightSplit = split(light);
const darkSplit = split(dark);
const prefixed = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [`--${k}`, v]));
// Mappings shadcn would write itself.
for (const k of Object.keys(theme)) if (k.startsWith("color-") && theme[k] === `var(--${k.slice(6)})`) delete theme[k];

const keyframes: Record<string, Record<string, Record<string, string>>> = {};
for (const m of themeBody.matchAll(/@keyframes\s+([\w-]+)/g)) {
  const steps: Record<string, Record<string, string>> = {};
  const body = block(themeBody, m.index!);
  for (const s of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decls: Record<string, string> = {};
    for (const d of s[2].matchAll(/([\w-]+)\s*:\s*([^;]+);/g)) decls[d[1]] = d[2].trim();
    steps[s[1].trim()] = decls;
  }
  keyframes[`@keyframes ${m[1]}`] = steps;
}

/* ---------- Components ---------- */

type Item = {
  name: string;
  title: string;
  description: string;
  type: "registry:ui" | "registry:block";
  files: string[];
  dependencies?: string[];
  /** Other Fieldcue items. The theme and the `utils` (cn) helper are added to every item. */
  uses?: string[];
  categories?: string[];
};

const items: Item[] = [
  {
    name: "field-message",
    title: "Field message",
    description: "Error or hint line under a field that grows in and out, plus the useShake hook.",
    type: "registry:ui",
    files: ["ui/field-message.tsx"],
  },
  {
    name: "animated-field",
    title: "Animated field",
    description: "Text or email input with a label, an animated error message and a shake on a failed submit.",
    type: "registry:ui",
    files: ["ui/animated-field.tsx"],
    uses: ["field-message"],
  },
  {
    name: "password-field",
    title: "Password field",
    description: "Password input with show and hide and a live list of requirements.",
    type: "registry:ui",
    files: ["ui/password-field.tsx"],
    dependencies: ["lucide-react"],
    uses: ["field-message"],
  },
  {
    name: "otp-field",
    title: "Verification code",
    description: "One-time code cells over a single real input: paste, autofill and checking, error and success states.",
    type: "registry:ui",
    files: ["ui/otp-field.tsx"],
    uses: ["field-message"],
  },
  {
    name: "checkbox",
    title: "Checkbox",
    description: "Native checkbox with a check that draws itself in.",
    type: "registry:ui",
    files: ["ui/checkbox.tsx"],
  },
  {
    name: "button-styles",
    title: "Button styles",
    description: "buttonClass() for tactile buttons and links styled as buttons.",
    type: "registry:ui",
    files: ["ui/button-styles.ts"],
  },
  {
    name: "button",
    title: "Button",
    description: "One button component: nine variants, four sizes, loading and disabled states.",
    type: "registry:ui",
    files: ["ui/button.tsx"],
    dependencies: ["lucide-react"],
    uses: ["button-styles"],
  },
  {
    name: "state-button",
    title: "State button",
    description: "Submit button with idle, loading and success states that blocks clicks while busy.",
    type: "registry:ui",
    files: ["ui/state-button.tsx"],
    dependencies: ["motion", "lucide-react"],
    uses: ["button-styles"],
  },
  {
    name: "auth-card",
    title: "Auth card",
    description: "Card shell shared by the auth blocks: height transition between steps, social buttons, divider, links, provider icons.",
    type: "registry:block",
    files: ["blocks/auth-card.tsx", "blocks/provider-icons.tsx"],
    uses: ["button-styles"],
    categories: ["authentication"],
  },
  {
    name: "login-card",
    title: "Sign-in card",
    description: "Social buttons, email, password with show and hide, remember me and a forgot link.",
    type: "registry:block",
    files: ["blocks/login-card.tsx"],
    dependencies: ["lucide-react"],
    uses: ["auth-card", "animated-field", "password-field", "checkbox", "state-button"],
    categories: ["authentication", "login"],
  },
  {
    name: "signup-card",
    title: "Sign-up card",
    description: "Name, email, password rules, terms, server errors on the right field and a check-your-inbox step.",
    type: "registry:block",
    files: ["blocks/signup-card.tsx"],
    dependencies: ["lucide-react"],
    uses: ["auth-card", "animated-field", "password-field", "checkbox", "field-message", "state-button"],
    categories: ["authentication", "signup"],
  },
  {
    name: "magic-link-card",
    title: "Magic link sign-in",
    description: "Email only, an inbox shortcut, a resend countdown and an optional code fallback.",
    type: "registry:block",
    files: ["blocks/magic-link-card.tsx"],
    dependencies: ["lucide-react"],
    uses: ["auth-card", "animated-field", "otp-field", "state-button"],
    categories: ["authentication", "login"],
  },
  {
    name: "password-reset-card",
    title: "Password reset",
    description: "Email, then a code, then a new password, then done, in one card that glides between steps.",
    type: "registry:block",
    files: ["blocks/password-reset-card.tsx"],
    dependencies: ["lucide-react"],
    uses: ["auth-card", "animated-field", "otp-field", "password-field", "state-button"],
    categories: ["authentication"],
  },
];

// Fail early if an item forgets a Fieldcue file it imports.
const owner = new Map(items.flatMap((it) => it.files.map((f) => [f.replace(/\.tsx?$/, ""), it.name] as const)));
for (const it of items) {
  const reachable = new Set<string>();
  const walk = (name: string) => {
    if (reachable.has(name)) return;
    reachable.add(name);
    items.find((x) => x.name === name)!.uses?.forEach(walk);
  };
  walk(it.name);
  for (const file of it.files) {
    const source = readFileSync(`src/components/${file}`, "utf8");
    for (const m of source.matchAll(/from "@\/components\/((?:ui|blocks)\/[\w-]+)"/g)) {
      const dep = owner.get(m[1]);
      if (!dep) throw new Error(`${file} imports ${m[1]}, which is in no registry item`);
      if (!reachable.has(dep)) throw new Error(`${it.name}: ${file} imports ${m[1]}; add "${dep}" to uses`);
    }
    if (/from "motion\//.test(source) && !it.dependencies?.includes("motion")) throw new Error(`${it.name} needs "motion"`);
    if (/from "lucide-react"/.test(source) && !it.dependencies?.includes("lucide-react")) throw new Error(`${it.name} needs "lucide-react"`);
  }
}

const docs = `Fieldcue: ${SITE.url || BASE}. Dark mode uses the .dark class. Callbacks resolve to null on success or to a message the user should read.`;

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "fieldcue",
  homepage: SITE.url || BASE,
  items: [
    {
      name: "fieldcue-theme",
      type: "registry:theme",
      title: "Fieldcue theme",
      description:
        "Colors, button and card shadows, easing curves and keyframes the components use. Token names follow shadcn/ui.",
      cssVars: { theme, light: lightSplit.colors, dark: darkSplit.colors },
      css: {
        ...keyframes,
        "@layer base": { ":root": prefixed(lightSplit.other), ".dark": prefixed(darkSplit.other) },
      },
      docs,
    },
    {
      name: "utils",
      type: "registry:lib",
      title: "cn helper",
      description: "The shadcn/ui cn() helper: clsx + tailwind-merge.",
      dependencies: ["clsx", "tailwind-merge"],
      files: [{ path: "src/lib/utils.ts", type: "registry:lib" }],
    },
    ...items.map((it) => ({
      name: it.name,
      type: it.type,
      title: it.title,
      description: it.description,
      ...(it.dependencies && { dependencies: it.dependencies }),
      registryDependencies: [ref("utils"), ref("fieldcue-theme"), ...(it.uses ?? []).map(ref)],
      files: it.files.map((path) =>
        it.type === "registry:ui"
          ? { path: `src/components/${path}`, type: "registry:ui" }
          : { path: `src/components/${path}`, type: "registry:component", target: `@components/${path}` },
      ),
      ...(it.categories && { categories: it.categories }),
    })),
    {
      name: "fieldcue",
      type: "registry:item",
      title: "Fieldcue (everything)",
      description: "The theme and every Fieldcue component and block.",
      registryDependencies: [ref("utils"), ref("fieldcue-theme"), ...items.map((it) => ref(it.name))],
    },
  ],
};

writeFileSync("registry.json", JSON.stringify(registry, null, 2) + "\n");
console.log(`registry.json: ${registry.items.length} items, base ${BASE}`);

if (!process.argv.includes("--no-build")) {
  execSync("npx shadcn build --output public/r", { stdio: "inherit" });
}
