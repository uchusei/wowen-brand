import type { ReactNode } from "react";

type GuidelineInsetProps = {
  children: ReactNode;
  className?: string;
};

export function GuidelineInset({ children, className }: GuidelineInsetProps) {
  return (
    <div className={["guideline-inset", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}
