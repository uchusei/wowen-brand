import type { ReactNode } from "react";
import { GuidelineInset } from "./guideline-inset";
import { SectionHeading } from "./section-heading";

type ComponentSectionProps = {
  children: ReactNode;
  description?: string;
  id: string;
  title: string;
};

/** One titled example on a component page. */
export function ComponentSection({ children, description, id, title }: ComponentSectionProps) {
  return (
    <section>
      <div className="guideline-copy">
        <SectionHeading id={id}>{title}</SectionHeading>
        {description ? <p className="section-copy text-copy-16">{description}</p> : null}
      </div>
      <GuidelineInset>{children}</GuidelineInset>
    </section>
  );
}
