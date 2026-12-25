import { GuidelineInset } from "./guideline-inset";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { RepositoryGraphicsBuilder } from "./repository-graphics-builder";
import { SectionHeading } from "./section-heading";

export function RepositoryGraphicsPage() {
  return (
    <>
      <PageIntro title="Repository graphics">Edit approved SVG templates for WOWEN repositories and internal projects.</PageIntro>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="editor">Graphic editor</SectionHeading>
          <p className="section-copy text-copy-16">Choose a template, replace its content and artwork, then download the SVG. Text is saved as outlines, so it looks the same in every program.</p>
        </div>
        <GuidelineInset><RepositoryGraphicsBuilder /></GuidelineInset>
      </section>

      <PagePagination current="/repository-graphics/" />
    </>
  );
}
