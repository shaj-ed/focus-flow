import Link, { type LinkProps } from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "text";

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-control text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-60";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "h-11 bg-brand px-5 text-white hover:bg-brand-strong active:bg-brand-strong",
  secondary:
    "h-11 border border-control-border bg-transparent px-5 text-ink hover:bg-surface-muted active:bg-surface-muted",
  text: "text-ink underline decoration-control-border decoration-1 underline-offset-4 hover:decoration-ink active:decoration-ink",
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  className?: string,
) {
  return cn(baseStyles, variantStyles[variant], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
};

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles(variant, className)}
      {...props}
    />
  );
}

type ButtonLinkProps<RouteType> = LinkProps<RouteType> & {
  variant?: ButtonVariant;
  className?: string;
};

export function ButtonLink<RouteType>({
  variant = "primary",
  className,
  ...props
}: ButtonLinkProps<RouteType>) {
  return (
    <Link<RouteType> {...props} className={buttonStyles(variant, className)} />
  );
}
