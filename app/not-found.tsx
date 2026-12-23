import Link from "next/link";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SkipLink } from "@/components/site/skip-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";

const destinations = [
  { href: "/", label: "Home", note: "What the product does" },
  { href: "/features", label: "Features", note: "The three stages" },
  { href: "/pricing", label: "Pricing", note: "Plans and the trial" },
  { href: "/about", label: "About", note: "Who builds it" },
] as const;

/**
 * The global 404. It keeps the real header and footer so a wrong link still
 * lands somewhere navigable, and lists every route that does exist.
 */
export default function NotFound() {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <Container className="py-20 sm:py-28">
          <Eyebrow>404</Eyebrow>
          <h1 className="mt-3 max-w-3xl text-balance font-display text-display font-normal text-ink">
            This page took a different turn.
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-body-lg leading-relaxed text-ink-muted">
            The link may be old, or the page may never have existed. Every page
            that does exist is one row below.
          </p>

          <nav aria-label="Where to go next" className="mt-10">
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {destinations.map((destination) => (
                <li
                  key={destination.href}
                  className="border-t border-line pt-4"
                >
                  <Link
                    href={destination.href}
                    className="font-medium text-ink underline decoration-control-border underline-offset-4 hover:decoration-ink"
                  >
                    {destination.label}
                  </Link>
                  <p className="mt-1 text-small text-ink-muted">
                    {destination.note}
                  </p>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
