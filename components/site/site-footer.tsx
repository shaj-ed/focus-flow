import Link from "next/link";

import { Logo } from "@/components/site/logo";
import { Container } from "@/components/ui/container";
import { footerNav, site } from "@/lib/site";

const footerHeadingStyles =
  "text-eyebrow font-medium uppercase tracking-widest text-ink-muted";

const footerLinkStyles =
  "text-sm text-ink-muted transition-colors hover:text-ink";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Logo />
            <p className="mt-4 max-w-xs text-pretty text-small leading-relaxed text-ink-muted">
              {site.tagline}
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className={footerHeadingStyles}>Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={footerLinkStyles}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={footerHeadingStyles}>Contact</h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a href={`mailto:${site.email}`} className={footerLinkStyles}>
                  Say hello
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-12 border-t border-line pt-6 text-small text-ink-muted">
          FocusFlow is a fictional product, built as a frontend engineering
          project.
        </p>
      </Container>
    </footer>
  );
}
