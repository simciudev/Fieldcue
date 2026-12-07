export const SITE = {
  name: "Fieldcue",
  /** Home page title: "Fieldcue: <tagline>". Keep it under ~50 characters. */
  tagline: "Animated form components for React",
  /** X / Twitter handle with @, for twitter:site. Empty hides the tag. */
  twitter: "@simciudev",
  /** Author shown in the footer, meta author and JSON-LD. */
  author: { name: "simciudev", url: "https://x.com/simciudev" },
  description: "Animated form components for React and Tailwind CSS: sign-in, sign-up, codes and submit states. Copy them into your project.",
  /** Set to the repository URL to show GitHub links in the nav, hero and footer. */
  github: "",
  /**
   * Public URL of the deployed site, without a trailing slash. The shadcn registry is served
   * from `${url}/r/`, and items point to each other by full URL, so set this before deploying
   * and run `npm run registry`. Empty means the local dev server.
   */
  url: "https://fieldcue.vercel.app",
};

/** Base URL of the shadcn registry (public/r). Must match the URLs baked into registry.json. */
export const REGISTRY_BASE = `${(SITE.url || "http://localhost:4321").replace(/\/$/, "")}/r`;
export const registryItem = (name: string) => `${REGISTRY_BASE}/${name}.json`;
