import type { ElementType } from "react";
import { classNames, type PolymorphicProps } from "./polymorphic.js";

type PillOwnProps = {
  variant?: "neutral" | "signal";
  /** A round pill for one icon. It has no text, so it needs an `aria-label`. */
  iconOnly?: boolean;
  /** For placement only. */
  className?: string;
};

export type PillProps<T extends ElementType = "button"> = PolymorphicProps<T, PillOwnProps>;

/** A compact, interactive label. Use Badge for information that cannot be clicked. */
export function Pill<T extends ElementType = "button">({ as, className, iconOnly, variant = "neutral", ...props }: PillProps<T>) {
  const Component: ElementType = as ?? "button";
  return (
    <Component
      {...(Component === "button" ? { type: "button" } : null)}
      {...props}
      className={classNames("pill", variant === "signal" && "pill-signal", iconOnly && "pill-icon-only", "text-button-14", className)}
    />
  );
}
