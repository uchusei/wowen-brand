import * as icons from "@wowen/design-system/icons";
import { iconSlug } from "@/lib/icon-slug";
import { installCommand } from "@/lib/package";
import { CodeSnippet } from "./code-snippet";
import { DownloadButton } from "./download-button";
import { GuidelineInset } from "./guideline-inset";
import { IconCatalogClient } from "./icon-catalog-client";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SectionHeading } from "./section-heading";

const library = Object.keys(icons)
  .sort((left, right) => left.localeCompare(right))
  .map((name) => ({ name, file: `/downloads/icons/${iconSlug(name)}.svg` }));

export const iconCount = library.length;

const reactCode = `import { ArrowRight } from "@wowen/design-system/icons";

<ArrowRight />
<ArrowRight size={24} aria-label="Continue" />`;

export function IconsPage() {
  return (
    <>
      <PageIntro title="Icons">
        The approved WOWEN icon library for interfaces, documentation, and digital brand applications.
      </PageIntro>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="installation">Installation</SectionHeading>
          <p className="section-copy text-copy-16">
            The icons are included in the WOWEN package. Import them by their exact component name. An application only
            ships the icons it uses.
          </p>
        </div>
        <GuidelineInset>
          <div className="icon-code-grid">
            <CodeSnippet code={installCommand} label="Package installation" />
            <CodeSnippet code={reactCode} label="React icon usage" />
          </div>
        </GuidelineInset>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="usage">Usage</SectionHeading>
          <p className="section-copy text-copy-16">
            Use icons at 16, 20, or 24 pixels and let them inherit <code className="text-font-mono">currentColor</code>. Decorative icons
            should be hidden from assistive technology; meaningful icon-only controls require an accessible label.
          </p>
          <ul className="usage-list text-copy-16">
            <li>Use one icon style consistently within the same interface.</li>
            <li>Keep icons aligned to the text or control they support.</li>
            <li>Do not redraw, stretch, decorate, or combine the supplied artwork.</li>
          </ul>
        </div>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="library">Library</SectionHeading>
          <p className="section-copy text-copy-16">
            Search the complete library by component name. Copy production-ready React code or download any
            icon as a monochrome SVG that inherits <code className="text-font-mono">currentColor</code>.
          </p>
          <div className="download-row">
            <DownloadButton
              href="/downloads/WOWEN-Icon-Library.zip"
              download="WOWEN-Icon-Library.zip"
              label="Download icon library"
            />
          </div>
        </div>

        <IconCatalogClient icons={library} />
      </section>

      <PagePagination current="/icons/" />
    </>
  );
}
