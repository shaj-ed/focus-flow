"use client";

import { useEffect } from "react";

import { Logo } from "@/components/site/logo";
import { SkipLink } from "@/components/site/skip-link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { site } from "@/lib/site";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * The runtime error boundary. It keeps the wordmark, says what happened in
 * plain language, and offers the two actions that actually help: retry, or go
 * somewhere that renders.
 */
export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <SkipLink />
      <main id="main-content" className="grid flex-1 place-items-center py-20">
        <Container className="max-w-2xl">
          <Logo />
          <Eyebrow className="mt-10">Something broke</Eyebrow>
          <h1 className="mt-3 text-balance font-display text-h2 font-normal text-ink">
            The page did not load.
          </h1>
          <p className="mt-4 text-pretty text-body-lg leading-relaxed text-ink-muted">
            This one is on us, not on you. Try the page again; if it keeps
            happening, write to{" "}
            <a
              href={`mailto:${site.email}`}
              className="text-ink underline decoration-control-border underline-offset-4 hover:decoration-ink"
            >
              {site.email}
            </a>{" "}
            and a person will answer.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={reset}>Try again</Button>
            <ButtonLink href="/" variant="secondary">
              Go to the home page
            </ButtonLink>
          </div>
        </Container>
      </main>
    </>
  );
}
