import { CheckCircle, CrossCircle, Information, Warning } from "@wowen/design-system/icons";
import { greenScale, neutralScale, primaryColors, syntaxColors, type PaletteColor } from "@/lib/palette";
import { ColorSwatch } from "./color-swatch";
import { ColorPageFooter } from "./color-page-footer";
import { PageIntro } from "./page-intro";
import { SectionHeading } from "./section-heading";

const [, white, , offWhite] = primaryColors;
const backgroundColors: PaletteColor[] = [
  { ...offWhite, role: "Background 1 — Default page canvas" },
  { ...white, role: "Background 2 — UI components and contained surfaces" },
];

const greenUsageScale = [...greenScale].reverse();

const neutralRoles = [
  { range: "N000–N100", role: "Surfaces" },
  { range: "N200–N300", role: "Borders" },
  { range: "N400–N600", role: "Secondary text" },
  { range: "N700–N900", role: "Primary text" },
] as const;

const greenRoles = [
  { range: "G050–G100", role: "Subtle" },
  { range: "G200–G300", role: "Highlight" },
  { range: "G400–G600", role: "Active" },
  { range: "G700", role: "Signature" },
] as const;

function ScaleRow({ colors, label }: { colors: readonly PaletteColor[]; label: string }) {
  return (
    <div className="color-scale-row">
      <p className="color-scale-label text-label-14">{label}</p>
      <div className={`color-scale-swatches color-scale-swatches-${colors.length}`}>
        {colors.map((color) => (
          <ColorSwatch
            className={color.className}
            key={color.label}
            label={color.label}
            theme={color.theme}
            value={color.value}
            variant="scale"
          />
        ))}
      </div>
    </div>
  );
}

function ScaleGuide({
  colors,
  description,
  name,
  roles,
  title,
  tone,
}: {
  colors: readonly PaletteColor[];
  description: string;
  name: string;
  roles: readonly { range: string; role: string }[];
  title: string;
  tone: "neutral" | "green";
}) {
  return (
    <article className={`scale-guide-card scale-guide-card-${tone}`}>
      <header className="scale-guide-header">
        <span className="text-label-14 text-color-secondary">{name}</span>
        <h3 className="text-heading-24">{title}</h3>
        <p className="text-copy-14">{description}</p>
      </header>
      <div
        aria-label={`${name} color scale from ${colors[0].label} to ${colors.at(-1)?.label}`}
        className={`scale-guide-ramp scale-guide-ramp-${tone}`}
        role="img"
      >
        {colors.map((color) => (
          <span aria-hidden="true" className={color.className} key={color.label} />
        ))}
      </div>
      <dl className="scale-guide-roles">
        {roles.map(({ range, role }) => (
          <div key={range}>
            <dt className="text-label-14">{role}</dt>
            <dd className="text-label-12-mono text-color-secondary">{range}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

function ScaleGuides() {
  return (
    <div className="scale-usage-grid">
      <ScaleGuide
        colors={neutralScale}
        description="Surfaces, borders and typography."
        name="Neutral"
        roles={neutralRoles}
        title="Structure"
        tone="neutral"
      />
      <ScaleGuide
        colors={greenUsageScale}
        description="Selection, active states and confirmation."
        name="Signal Green"
        roles={greenRoles}
        title="Emphasis"
        tone="green"
      />
    </div>
  );
}

export function ColorsPage() {
  return (
    <>
      <PageIntro title="Colors">Learn how to work with the WOWEN color system. Right click any swatch to copy its raw value.</PageIntro>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="primary-colors">Primary colors</SectionHeading>
          <p className="section-copy text-copy-16">
            These five colors form the approved WOWEN palette. Use WOWEN Black and White as the foundation,
            the two neutral tones for structure, and Signal Green as a deliberate accent.
          </p>
        </div>
        <div className="color-example-inset">
          <div className="primary-color-grid">
            {primaryColors.map((color) => (
              <ColorSwatch
                className={color.className}
                key={color.value}
                label={color.label}
                role={color.role}
                theme={color.theme}
                value={color.value}
                variant="primary"
              />
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="scales">Scales</SectionHeading>
          <p className="section-copy text-copy-16">
            Neutral provides the structural range. Signal Green moves from the signature accent toward Off White
            without introducing another hue. The values below are fixed brand tokens, not generated at runtime.
          </p>
        </div>
        <div className="color-scale-table">
          <ScaleRow colors={neutralScale} label="Neutral" />
          <ScaleRow colors={greenScale} label="Signal Green" />
        </div>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="backgrounds">Backgrounds</SectionHeading>
          <p className="section-copy text-copy-16">
            WOWEN uses only Off White and White for backgrounds. Use Off White as the default page canvas and
            White for UI components or contained surfaces that need subtle separation.
          </p>
        </div>
        <div className="color-example-inset">
          <div className="background-color-grid">
            {backgroundColors.map((color) => (
              <ColorSwatch
                className={color.className}
                key={color.value}
                label={color.label}
                role={color.role}
                value={color.value}
                variant="primary"
              />
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="syntax-colors">Syntax colors</SectionHeading>
          <p className="section-copy text-copy-16">
            Syntax is a functional extension of the WOWEN palette, calibrated from the brand system’s chroma and
            contrast rather than reusing Signal Green. Use all three roles together so code remains scannable on
            both White and WOWEN Black. These colors are reserved for code and never replace the primary palette.
          </p>
        </div>
        <div className="color-example-inset">
          <div className="syntax-color-grid">
            {syntaxColors.map((color) => (
              <ColorSwatch
                className={color.className}
                key={color.value}
                label={color.label}
                role={color.role}
                theme={color.theme}
                value={color.value}
                variant="primary"
              />
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="using-the-scales">Using the scales</SectionHeading>
          <p className="section-copy text-copy-16">Neutral builds the interface. Green marks the moment that matters.</p>
        </div>
        <div className="color-example-inset">
          <ScaleGuides />
        </div>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="neutral-and-green">Neutral + green</SectionHeading>
          <p className="section-copy text-copy-16">
            Keep compositions approximately 95% neutral and 5% green. Signal Green should feel intentional: use it
            for one active state, one focal detail, or one unmistakable WOWEN moment.
          </p>
        </div>
        <div className="color-ratio-example">
          <div
            aria-label="Neutral scale N000 to N900 across 95 percent, followed by 5 percent Signal Green"
            className="color-ratio-scale"
            role="img"
          >
            <div aria-hidden="true" className="color-ratio-neutral-scale">
              {neutralScale.map((color) => (
                <span className={color.className} key={color.label} />
              ))}
            </div>
            <span aria-hidden="true" className="color-ratio-green color-fill-g700" />
          </div>
          <div className="color-ratio-copy">
            <strong className="text-heading-24">95% neutral / 5% green</strong>
            <span className="text-label-14-mono">#91FF6A</span>
          </div>
        </div>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="semantic-examples">Semantic examples</SectionHeading>
          <p className="section-copy text-copy-16">Meaning comes from hierarchy and contrast. Green is reserved for a positive signal, not decoration.</p>
        </div>
        <div className="color-example-inset">
          <div className="semantic-color-grid">
            <article className="semantic-color semantic-color-information" data-theme="light">
              <div className="semantic-color-label"><p className="text-label-12">Information</p><Information /></div>
              <strong className="text-heading-14">A new version is available.</strong>
              <span className="text-copy-14">Neutral surface. Low intensity.</span>
              <code className="text-label-12-mono text-color-secondary">N050 / N200 / N900</code>
            </article>
            <article className="semantic-color semantic-color-warning" data-theme="light">
              <div className="semantic-color-label"><p className="text-label-12">Warning</p><Warning /></div>
              <strong className="text-heading-14">Check before continuing.</strong>
              <span className="text-copy-14">Higher intensity.</span>
              <code className="text-label-12-mono text-color-secondary">N000 / N900</code>
            </article>
            <article className="semantic-color semantic-color-error" data-theme="dark">
              <div className="semantic-color-label"><p className="text-label-12">Error</p><CrossCircle /></div>
              <strong className="text-heading-14">Could not save.</strong>
              <span className="text-copy-14">Full inversion. Maximum severity.</span>
              <code className="text-label-12-mono text-color-secondary">N900 / N000</code>
            </article>
            <article className="semantic-color semantic-color-success" data-theme="light">
              <div className="semantic-color-label"><p className="text-label-12">Success</p><CheckCircle /></div>
              <strong className="text-heading-14">Changes saved.</strong>
              <span className="text-copy-14">Soft green tone. Positive signal.</span>
              <code className="text-label-12-mono text-color-secondary">G100 / N900</code>
            </article>
          </div>
        </div>
      </section>

      <ColorPageFooter />
    </>
  );
}
