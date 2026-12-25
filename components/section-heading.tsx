"use client";

import { Check, Link } from "@wowen/design-system/icons";
import { useCopyFeedback } from "./use-copy-feedback";

export function SectionHeading({ children, id }: { children: string; id: string }) {
  const { copied, copy } = useCopyFeedback();

  return (
    <a
      className="heading-link"
      data-copied={copied ? "true" : "false"}
      href={`#${id}`}
      id={id}
      onClick={() => void copy(`${window.location.origin}${window.location.pathname}#${id}`)}
      title={`Copy link to ${children}`}
    >
      <h2 className="section-heading-title text-heading-24">
        <span className="heading-link-icon" aria-hidden="true">
          {copied ? <Check /> : <Link />}
        </span>
        {children}
      </h2>
      <span className="visually-hidden" aria-live="polite">{copied ? "Link copied" : ""}</span>
    </a>
  );
}
