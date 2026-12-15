import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

type ContainerProps = ComponentProps<"div">;

export function Container({ className, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-marketing px-5 sm:px-8 lg:px-10",
        className,
      )}
      {...props}
    />
  );
}
