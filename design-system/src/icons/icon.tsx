import type { ReactNode, SVGProps } from "react";
import { classNames } from "../polymorphic.js";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "children" | "width" | "height"> & {
  /** Pixels. Inside a button, badge, or field the component decides the size. */
  size?: 12 | 16 | 20 | 24;
};

/** Icons follow the text color and are hidden from screen readers unless they get an `aria-label`. */
export function createIcon(name: string, viewBox: string, artwork: ReactNode) {
  function Icon({ className, size = 16, ...props }: IconProps) {
    const label = props["aria-label"];
    return (
      <svg
        viewBox={viewBox}
        width={size}
        height={size}
        role={label ? "img" : undefined}
        aria-hidden={label ? undefined : true}
        focusable="false"
        data-icon={name}
        {...props}
        className={classNames("icon", className)}
      >
        {artwork}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}
