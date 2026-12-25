import { slogans } from "@/lib/slogans";
import { DownloadButton } from "./download-button";
import { GuidelineInset } from "./guideline-inset";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SectionHeading } from "./section-heading";

export function SlogansPage() {
  return (
    <>
      <PageIntro title="Slogans">Three distinct WOWEN voices, each paired with a production-ready illustrated lockup.</PageIntro>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="approved-slogans">Approved slogans</SectionHeading>
          <p className="section-copy text-copy-16">
            Use the wording exactly as written, including capitalization and punctuation. Each composition translates
            the idea of threads, systems, and connection into the WOWEN visual language. Use the supplied artwork as a
            complete composition; do not redraw, stretch, or separate its elements.
          </p>
        </div>
        <GuidelineInset>
          <div className="slogan-showcase">
            {slogans.map((slogan) => (
              <article className="slogan-card" id={slogan.id} key={slogan.id}>
                <div className="slogan-artwork">
                  <img
                    src={`/downloads/slogans/${slogan.file}`}
                    alt={`${slogan.text} illustrated WOWEN lockup`}
                    loading="lazy"
                    width="1200"
                    height="1200"
                  />
                </div>
                <div className="slogan-card-copy">
                  <div>
                    <h3 className="text-heading-20">{slogan.text}</h3>
                    <p className="text-copy-14">{slogan.description}</p>
                  </div>
                  <DownloadButton href={`/downloads/slogans/${slogan.file}`} download={slogan.file} label="Download SVG" />
                </div>
              </article>
            ))}
          </div>
        </GuidelineInset>
      </section>

      <PagePagination current="/slogans/" />
    </>
  );
}
