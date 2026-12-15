import Link from "next/link";

type LogoProps = {
  onNavigate?: () => void;
};

/**
 * Typographic wordmark with a three-tick time ruler. The ticks are
 * decorative, so the accessible name comes from the wordmark text.
 */
export function Logo({ onNavigate }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="inline-flex items-center gap-2.5 text-ink"
    >
      <span aria-hidden="true" className="flex h-4 items-end gap-0.5">
        <span className="h-2 w-0.5 bg-brand" />
        <span className="h-4 w-0.5 bg-brand" />
        <span className="h-3 w-0.5 bg-brand/50" />
      </span>
      <span className="font-display text-xl font-medium tracking-tight">
        FocusFlow
      </span>
    </Link>
  );
}
