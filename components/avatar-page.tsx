import { AvatarBuilder } from "./avatar-builder";
import { GuidelineInset } from "./guideline-inset";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SectionHeading } from "./section-heading";
export function AvatarPage() {
  return (
    <>
      <PageIntro title="Avatar">Create a consistent WOWEN profile image from your own portrait.</PageIntro>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="avatar-builder">Avatar builder</SectionHeading>
          <p className="section-copy text-copy-16">
            Signal Green is the default background. Choose another approved WOWEN palette color when contrast or context requires it,
            then export a self-contained SVG or a 1200 × 1200 PNG.
          </p>
        </div>
        <GuidelineInset><AvatarBuilder /></GuidelineInset>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="photo-guidance">Photo guidance</SectionHeading>
          <p className="section-copy text-copy-16">Use a centered, high-resolution portrait with clear separation from the background. A transparent subject file produces the cleanest brand result.</p>
        </div>
      </section>

      <PagePagination current="/avatar/" />
    </>
  );
}
