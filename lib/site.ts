/**
 * The four marketing routes. Kept explicit because Next.js exports
 * `AppRoutes` from a generated module rather than declaring it globally.
 * `typedRoutes` still validates every `href` at the `Link` that renders it.
 */
export type MarketingRoute = "/" | "/features" | "/pricing" | "/about";

export type NavItem = {
  href: MarketingRoute;
  label: string;
};

export const site = {
  name: "FocusFlow",
  title: "FocusFlow — Make room for the work that matters",
  tagline: "Make room for the work that matters.",
  description:
    "FocusFlow helps you plan a day that fits your actual capacity, protect the hours that matter, and learn from where the time went.",
  url: "https://focusflow.example",
  email: "hello@focusflow.example",
} as const;

export const primaryNav = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
] as const satisfies readonly NavItem[];

export const footerNav = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
] as const satisfies readonly NavItem[];
