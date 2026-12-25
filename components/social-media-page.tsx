import { socialPostFormats } from "@/lib/social-post-formats";
import { GuidelineInset } from "./guideline-inset";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SectionHeading } from "./section-heading";
import { SocialMediaBuilder } from "./social-media-builder";
import { SpecTable } from "./spec-table";

export function SocialMediaPage() {
  return (
    <>
      <PageIntro title="Social media">Create WOWEN posts with the brand colors, typefaces, and logotypes.</PageIntro>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="post-builder">Post builder</SectionHeading>
          <p className="section-copy text-copy-16">
            Choose a template and a format, add your content, and pick a typeface and a logotype. The more you write, the
            smaller the text becomes, so that all of it fits. Download a PNG to publish or an SVG that scales to any size.
          </p>
        </div>
        <GuidelineInset><SocialMediaBuilder /></GuidelineInset>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="formats">Formats</SectionHeading>
          <p className="section-copy text-copy-16">
            All text stays clear of the areas that apps cover: the top and bottom of Vertical, and the left side of the two covers,
            where the profile picture lies.
          </p>
        </div>
        <GuidelineInset>
          <div className="example-stack">
            <div className="component-preview" aria-hidden="true">
              <div className="format-grid">
                {socialPostFormats.map(({ id, label }) => (
                  <div className="format-example text-label-14" key={id}>
                    <div className="format-shape" data-format={id}><span /></div>
                    {label}
                  </div>
                ))}
              </div>
            </div>
            <SpecTable
              isEven
              label="Formats"
              columns={["Format", "Size", "Where it is used"]}
              rows={socialPostFormats.map(({ height, label, use, width }) => ({
                name: label,
                cells: [
                  <code className="text-label-12-mono" key="size">{width} × {height}</code>,
                  <span className="text-label-13" key="use">{use}</span>,
                ],
              }))}
            />
          </div>
        </GuidelineInset>
      </section>

      <PagePagination current="/social-media/" />
    </>
  );
}
