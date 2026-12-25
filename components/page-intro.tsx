import type { ReactNode } from "react";

export function PageIntro({ action, children, title }: { action?: ReactNode; children: ReactNode; title: string }) {
  return (
    <section className="doc-intro">
      <h1 className="page-intro-title text-heading-40">{title}</h1>
      <p className="page-intro-copy text-copy-20">{children}</p>
      {action}
    </section>
  );
}
