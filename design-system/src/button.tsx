import type { ElementType } from "react";
import { classNames, type PolymorphicProps } from "./polymorphic.js";

const textClass = { small: "text-button-12", medium: "text-button-14", large: "text-button-16" } as const;

type ButtonOwnProps = {
  variant?: "primary" | "secondary" | "tertiary";
  size?: "small" | "medium" | "large";
  /** A square button for one icon. It has no text, so it needs an `aria-label`. */
  iconOnly?: boolean;
  /** For placement only. The look comes from `variant` and `size`. */
  className?: string;
};

export type ButtonProps<T extends ElementType = "button"> = PolymorphicProps<T, ButtonOwnProps>;

export function Button<T extends ElementType = "button">({ as, className, iconOnly, size = "medium", variant = "primary", ...props }: ButtonProps<T>) {
  const Component: ElementType = as ?? "button";
  return (
    <Component
      {...(Component === "button" ? { type: "button" } : null)}
      {...props}
      className={classNames(`button-${variant}`, size !== "medium" && `button-${size}`, iconOnly && "button-icon-only", textClass[size], className)}
    />
  );
}
