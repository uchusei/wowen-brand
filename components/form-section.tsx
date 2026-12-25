import type { ReactNode } from "react";

/** A titled group of controls. The rule between groups is outside the fieldset, where browsers would draw the legend on top of it. */
export function FormSection({ children, legend }: { children: ReactNode; legend: string }) {
  return (
    <div className="form-section">
      <fieldset>
        <legend className="text-label-14 text-weight-medium">{legend}</legend>
        <div className="form-section-fields">{children}</div>
      </fieldset>
    </div>
  );
}
