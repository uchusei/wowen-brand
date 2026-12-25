import type { ReactNode } from "react";
import { Button, LoadingDots } from "@wowen/design-system";
import type { Typeface } from "@/lib/typeface";

type ArtworkToolProps = {
  /** The form sections. */
  children: ReactNode;
  downloads: ReactNode;
  isEdited: boolean;
  onReset: () => void;
  preview: { alt: string; height: number; src: string; width: number };
  status: string;
  title: string;
};

/** Form on one side and the finished artwork on the other. Shared by every tool that produces a graphic. */
export function ArtworkTool({ children, downloads, isEdited, onReset, preview, status, title }: ArtworkToolProps) {
  return (
    <div className="artwork-tool">
      <section className="component-fieldset">
        <header className="component-fieldset-header"><h3 className="text-heading-16">{title}</h3></header>
        {children}
      </section>

      <section className="component-fieldset artwork-result">
        <header className="component-fieldset-header">
          <div>
            <h3 className="text-heading-16">Preview</h3>
            <p className="text-label-12-mono text-color-secondary">{preview.width} × {preview.height}</p>
          </div>
          <Button variant="secondary" disabled={!isEdited} onClick={onReset}>Reset</Button>
        </header>
        <div className="artwork-preview">
          {preview.src
            ? <img alt={preview.alt} width={preview.width} height={preview.height} src={preview.src} />
            : <LoadingDots />}
        </div>
        <footer className="component-fieldset-footer artwork-downloads">
          <p className="tool-status text-label-13" role="status">{status}</p>
          {downloads}
        </footer>
      </section>
    </div>
  );
}

/** Says which characters are left out, since Geist has no emoji. */
export function missingCharacters(typeface: Typeface | null, text: Record<string, string>) {
  const missing = typeface?.missing(Object.values(text).join("")) ?? [];
  return missing.length > 0 ? `Geist cannot draw ${missing.join(" ")} so it is left out.` : "";
}
