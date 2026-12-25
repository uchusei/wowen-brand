"use client";

import { useId } from "react";
import { useCopyFeedback } from "./use-copy-feedback";

type ColorSwatchProps = {
  className: string;
  label: string;
  role?: string;
  theme?: "dark" | "light";
  value: string;
  variant: "primary" | "scale";
};

export function ColorSwatch({
  className,
  label,
  role,
  theme = "light",
  value,
  variant,
}: ColorSwatchProps) {
  const { copied, copy } = useCopyFeedback();
  const tooltipId = useId();

  return (
    <button
      className={`color-swatch color-swatch-${variant} ${className}`}
      data-theme={theme}
      type="button"
      aria-label={`Copy ${label}, ${value}`}
      aria-describedby={variant === "scale" ? tooltipId : undefined}
      data-copied={copied ? "true" : "false"}
      onClick={() => void copy(value)}
      onContextMenu={(event) => {
        event.preventDefault();
        void copy(value);
      }}
    >
      {variant === "primary" ? (
        <span className="primary-color-copy">
          <span className="primary-color-name text-label-14 text-weight-semibold">{label}</span>
          {role ? <span className="text-copy-13">{role}</span> : null}
          <span className={`primary-color-value ${copied ? "text-label-12" : "text-label-12-mono"}`}>{copied ? "Copied" : value}</span>
        </span>
      ) : (
        <span className="scale-color-tooltip" id={tooltipId} role="tooltip">
          {copied ? (
            <><span className="text-label-12">Copied </span><span className="text-label-12-mono">{value}</span></>
          ) : (
            <span className="text-label-12-mono">{label} — {value}</span>
          )}
        </span>
      )}
      <span className="visually-hidden" aria-live="polite">
        {copied ? `${value} copied to clipboard` : ""}
      </span>
    </button>
  );
}
