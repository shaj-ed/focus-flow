import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

type SurfaceProps = ComponentProps<"div">;

/**
 * The crisp product surface used for artifacts and vignettes. The page ground
 * stays paper; surfaces are the only near-white areas.
 */
export function Surface({ className, ...props }: SurfaceProps) {
  return (
    <div
      className={cn("rounded-card border border-line bg-surface", className)}
      {...props}
    />
  );
}
