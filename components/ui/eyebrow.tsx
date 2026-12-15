import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

type EyebrowProps = ComponentProps<"p">;

export function Eyebrow({ className, ...props }: EyebrowProps) {
  return (
    <p
      className={cn(
        "font-sans text-eyebrow font-medium uppercase tracking-widest text-ink-muted",
        className,
      )}
      {...props}
    />
  );
}
