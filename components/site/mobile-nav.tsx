"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { primaryNav } from "@/lib/site";

/**
 * The single client island in the site shell.
 *
 * It is named for its primary job, the mobile dialog, but it also renders the
 * desktop link row: `usePathname` is a client hook, so one island has to own
 * the pathname for `aria-current` to stay consistent across both layouts.
 */
export function MobileNav() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [openedOn, setOpenedOn] = useState<string | null>(null);

  // The dialog is open only while the route it opened on is still current, so
  // any navigation closes it without an extra effect.
  const open = openedOn === pathname;

  const close = () => setOpenedOn(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <nav aria-label="Main navigation" className="hidden md:block">
        <ul className="flex items-center gap-8">
          {primaryNav.map((item) => {
            const active = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-ink",
                    active ? "text-ink" : "text-ink-muted",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex items-center gap-2">
        <div className="hidden sm:block">
          <ButtonLink href="/pricing">Start free</ButtonLink>
        </div>
        <div className="md:hidden">
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpenedOn(pathname)}
            className="inline-flex h-11 items-center gap-2 rounded-control border border-control-border px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
          >
            <Menu aria-hidden="true" className="h-4 w-4" />
            Menu
          </button>
        </div>
      </div>

      <dialog
        id="mobile-nav"
        ref={dialogRef}
        aria-labelledby="mobile-nav-heading"
        onClose={() => {
          setOpenedOn(null);
          triggerRef.current?.focus();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none border-0 bg-paper p-0 text-ink"
      >
        <div className="flex min-h-dvh flex-col">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
            <Logo onNavigate={close} />
            <button
              type="button"
              onClick={close}
              aria-label="Close navigation"
              className="inline-flex h-11 w-11 items-center justify-center rounded-control text-ink transition-colors hover:bg-surface-muted"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <nav
            aria-labelledby="mobile-nav-heading"
            className="flex-1 overflow-y-auto px-5 py-8"
          >
            <h2 id="mobile-nav-heading" className="sr-only">
              Navigation
            </h2>

            <ul className="divide-y divide-line border-y border-line">
              {primaryNav.map((item) => {
                const active = pathname === item.href;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className="flex items-center gap-3 py-4 text-lg font-medium"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-5 w-0.5",
                          active ? "bg-brand" : "bg-transparent",
                        )}
                      />
                      <span
                        className={active ? "text-ink" : "text-ink-muted"}
                      >
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <ButtonLink href="/pricing" onClick={close} className="mt-8 w-full">
              Start free
            </ButtonLink>
          </nav>
        </div>
      </dialog>
    </>
  );
}
