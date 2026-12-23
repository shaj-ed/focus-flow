/**
 * The first focusable element on the page. Every layout that renders it also
 * gives `<main>` the `main-content` id, so the skip lands after the header.
 */
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="fixed left-4 -top-20 z-50 rounded-control bg-ink px-4 py-2 text-sm font-medium text-paper focus:top-4"
    >
      Skip to content
    </a>
  );
}
