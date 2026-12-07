export const SITE = {
  name: "Fieldcue",
  tagline: "Animated form components for React",
  twitter: "@simciudev",
  author: { name: "simciudev", url: "https://x.com/simciudev" },
  description: "Animated form components for React and Tailwind CSS: sign-in, sign-up, codes and submit states. Copy them into your project.",
  github: "https://github.com/simciudev/Fieldcue",
  url: "https://fieldcue.vercel.app",
};

/** Base URL of the shadcn registry (public/r). Must match the URLs baked into registry.json. */
export const REGISTRY_BASE = `${(SITE.url || "http://localhost:4321").replace(/\/$/, "")}/r`;
export const registryItem = (name: string) => `${REGISTRY_BASE}/${name}.json`;
