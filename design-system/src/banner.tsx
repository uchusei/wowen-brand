import type { ComponentPropsWithRef, ReactNode } from "react";
import { classNames } from "./polymorphic.js";

export type BannerProps = Omit<ComponentPropsWithRef<"aside">, "title"> & {
  /** Names the banner for screen readers. */
  "aria-label": string;
  /** One or two emphasized words before the message. */
  title?: ReactNode;
  /** One Button. */
  action?: ReactNode;
  variant?: "neutral" | "signal" | "inverse";
};

/** Signal and inverse keep their color in both themes, so their content follows the banner instead of the page. */
const fixedTheme = { neutral: undefined, signal: "light", inverse: "dark" } as const;

export function Banner({ action, children, className, title, variant = "neutral", ...props }: BannerProps) {
  return (
    <aside {...props} className={classNames("banner", variant !== "neutral" && `banner-${variant}`, className)} data-theme={fixedTheme[variant]}>
      <p className="banner-message text-label-14">
        {title ? <span className="text-weight-medium">{title}</span> : null}
        <span>{children}</span>
      </p>
      {action}
    </aside>
  );
}
