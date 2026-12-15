import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const spacingStyles = {
  compact: "py-16",
  default: "py-16 sm:py-24",
  roomy: "py-16 sm:py-24 lg:py-28",
} as const;

type SectionSpacing = keyof typeof spacingStyles;

type SectionProps = ComponentProps<"section"> & {
  spacing?: SectionSpacing;
};

export function Section({
  className,
  spacing = "default",
  ...props
}: SectionProps) {
  return (
    <section className={cn(spacingStyles[spacing], className)} {...props} />
  );
}
