import { EmailSignatureClient } from "./email-signature-client";
import { GuidelineInset } from "./guideline-inset";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SectionHeading } from "./section-heading";

export function EmailSignaturePage() {
  return (
    <>
      <PageIntro title="Email signature">Build and copy the approved WOWEN email signature.</PageIntro>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="signature-builder">Signature builder</SectionHeading>
          <p className="section-copy text-copy-16">Enter your details, copy the result, and paste it into your email client.</p>
        </div>
        <GuidelineInset>
          <EmailSignatureClient />
        </GuidelineInset>
      </section>

      <PagePagination current="/email-signature/" />
    </>
  );
}
