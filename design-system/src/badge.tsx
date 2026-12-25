import type { ComponentPropsWithRef } from "react";
import { classNames } from "./polymorphic.js";

export type BadgeProps = ComponentPropsWithRef<"span"> & {
  variant?: "neutral" | "outline" | "signal" | "inverse";
  size?: "small" | "medium" | "large";
};

/** A status or category. Use Pill when it can be clicked. */
export function Badge({ className, size = "medium", variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={classNames("badge", size !== "medium" && `badge-${size}`, `badge-${variant}`, size === "large" ? "text-label-14" : "text-label-12", "text-weight-medium", className)}
    />
  );
}
