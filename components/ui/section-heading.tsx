import type { ReactNode } from "react";

import { Eyebrow } from "@/components/ui/eyebrow";
import { cn } from "@/lib/cn";

type SectionHeadingProps = {
  children: ReactNode;
  eyebrow?: string;
  lead?: ReactNode;
  id?: string;
  className?: string;
};

export function SectionHeading({
  children,
  eyebrow,
  lead,
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-3xl", className)}>
      {eyebrow ? <Eyebrow className="mb-3">{eyebrow}</Eyebrow> : null}
      <h2
        id={id}
        className="text-balance font-display text-h2 font-normal text-ink"
      >
        {children}
      </h2>
      {lead ? (
        <p className="mt-4 max-w-2xl text-pretty text-body-lg leading-relaxed text-ink-muted">
          {lead}
        </p>
      ) : null}
    </div>
  );
}
