import Link from "next/link";
import { stylesheetImport } from "@/lib/package";
import { CodeSnippet } from "./code-snippet";
import { GuidelineInset } from "./guideline-inset";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SectionHeading } from "./section-heading";
import { SpecTable } from "./spec-table";
import { ThemeColorValue } from "./theme-color-value";

type TypeSpecimen = {
  className: string;
  example: string;
  specification: string;
};

const headings: TypeSpecimen[] = [
  { className: "text-heading-72", example: "Heading 72", specification: "Geist Sans / 72 / 72 / 600 / 0 / normal" },
  { className: "text-heading-64", example: "Heading 64", specification: "Geist Sans / 64 / 64 / 600 / 0 / normal" },
  { className: "text-heading-56", example: "Heading 56", specification: "Geist Sans / 56 / 56 / 600 / 0 / normal" },
  { className: "text-heading-48", example: "Heading 48", specification: "Geist Sans / 48 / 56 / 600 / 0 / normal" },
  { className: "text-heading-40", example: "Heading 40", specification: "Geist Sans / 40 / 48 / 600 / 0 / normal" },
  { className: "text-heading-32", example: "Heading 32", specification: "Geist Sans / 32 / 40 / 600 / 0 / normal" },
  { className: "text-heading-24", example: "Heading 24", specification: "Geist Sans / 24 / 32 / 600 / 0 / normal" },
  { className: "text-heading-20", example: "Heading 20", specification: "Geist Sans / 20 / 26 / 600 / 0 / normal" },
  { className: "text-heading-16", example: "Heading 16", specification: "Geist Sans / 16 / 24 / 600 / 0 / normal" },
  { className: "text-heading-14", example: "Heading 14", specification: "Geist Sans / 14 / 20 / 500 / 0 / normal" },
];

const buttons: TypeSpecimen[] = [
  { className: "text-button-16", example: "Button 16", specification: "Geist Sans / 16 / 20 / 500 / normal / normal" },
  { className: "text-button-14", example: "Button 14", specification: "Geist Sans / 14 / 20 / 500 / normal / normal" },
  { className: "text-button-12", example: "Button 12", specification: "Geist Sans / 12 / 16 / 500 / normal / normal" },
];

const labels: TypeSpecimen[] = [
  { className: "text-label-20", example: "Label 20", specification: "Geist Sans / 20 / 32 / 400 / normal / normal" },
  { className: "text-label-18", example: "Label 18", specification: "Geist Sans / 18 / 20 / 400 / normal / normal" },
  { className: "text-label-16", example: "Label 16", specification: "Geist Sans / 16 / 20 / 400 / normal / normal" },
  { className: "text-label-14", example: "Label 14", specification: "Geist Sans / 14 / 20 / 400 / normal / normal" },
  { className: "text-label-14-mono", example: "Label 14 Mono", specification: "Geist Mono / 14 / 20 / 400 / normal / normal" },
  { className: "text-label-13", example: "Label 13", specification: "Geist Sans / 13 / 16 / 400 / normal / normal" },
  { className: "text-label-13-mono", example: "Label 13 Mono", specification: "Geist Mono / 13 / 20 / 400 / normal / normal" },
  { className: "text-label-12", example: "Label 12", specification: "Geist Sans / 12 / 16 / 400 / normal / normal" },
  { className: "text-label-12-mono", example: "Label 12 Mono", specification: "Geist Mono / 12 / 16 / 400 / normal / normal" },
];

const copy: TypeSpecimen[] = [
  { className: "text-copy-24", example: "Copy 24", specification: "Geist Sans / 24 / 36 / 400 / normal / normal" },
  { className: "text-copy-20", example: "Copy 20", specification: "Geist Sans / 20 / 36 / 400 / normal / normal" },
  { className: "text-copy-18", example: "Copy 18", specification: "Geist Sans / 18 / 28 / 400 / normal / normal" },
  { className: "text-copy-16", example: "Copy 16", specification: "Geist Sans / 16 / 24 / 400 / normal / normal" },
  { className: "text-copy-14", example: "Copy 14", specification: "Geist Sans / 14 / 20 / 400 / normal / normal" },
  { className: "text-copy-13", example: "Copy 13", specification: "Geist Sans / 13 / 18 / 400 / normal / normal" },
  { className: "text-copy-13-mono", example: "Copy 13 Mono", specification: "Geist Mono / 13 / 18 / 400 / normal / normal" },
];

const usageCode = `${stylesheetImport}

<h1 className="text-heading-40">Account</h1>
<p className="text-copy-16">Update your details.</p>`;
const themeCode = `<html lang="en" data-theme="dark">`;
const fixedSurfaceCode = `<article className="surface" data-theme="dark">
  <h2 className="text-heading-24">Primary on dark</h2>
  <p className="text-copy-16">Secondary copy remains readable.</p>
  <Button>Continue</Button>
</article>`;
const linkCode = `<p className="text-copy-16">
  Read the <a className="text-link" href="/colors/">color guidelines</a>.
</p>`;
const textColors = [
  { className: "text-color-primary", label: "Primary", token: "--wowen-text-primary", light: "N900 · #171717", dark: "N000 · #FFFFFF" },
  { className: "text-color-secondary", label: "Secondary", token: "--wowen-text-secondary", light: "N600 · #525252", dark: "N300 · #D6D6D6" },
  { className: "text-color-tertiary", label: "Tertiary", token: "--wowen-text-tertiary", light: "N500 · #737373", dark: "N400 · #A3A3A3" },
] as const;

function SpecimenTable({ label, rows }: { label: string; rows: TypeSpecimen[] }) {
  return (
    <SpecTable
      label={`${label} type scale`}
      columns={["Class", "Preview", "Font / size / line height / weight / letter spacing / style"]}
      rows={rows.map(({ className, example, specification }) => ({
        name: className,
        isClass: true,
        cells: [
          <span className={className} key="preview">{example}</span>,
          <code className="text-label-12-mono" key="specification">{specification}</code>,
        ],
      }))}
    />
  );
}

export function TypographyPage() {
  return (
    <>
      <PageIntro title="Typography">Rules of typesetting throughout the WOWEN system.</PageIntro>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="typefaces">Typefaces</SectionHeading>
          <p className="section-copy text-copy-16">
            Geist Sans is the primary typeface for interface and communication text. Geist Mono is reserved for
            code, measurements, identifiers, and design tokens. Do not use Mono for navigation, form labels,
            headings, body copy, statuses, or descriptive labels. Social media posts are the exception: there, Geist
            Mono can also set the headline and the detail.
          </p>
        </div>
        <GuidelineInset>
          <div className="typeface-grid">
            <article className="typeface-card">
              <span className="typeface-eyebrow text-label-12 text-color-secondary">Primary — Sans serif</span>
              <p className="typeface-sample text-heading-40">Geist Sans</p>
              <p className="text-copy-14">Clear, compact, and neutral enough to keep WOWEN content in focus.</p>
            </article>
            <article className="typeface-card">
              <span className="typeface-eyebrow text-label-12 text-color-secondary">Technical — Monospace</span>
              <p className="typeface-sample text-heading-40 text-font-mono">Geist Mono</p>
              <p className="text-copy-14">Use only for code, measurements, identifiers, design tokens, and text in social media posts.</p>
            </article>
          </div>
        </GuidelineInset>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="text-colors">Text colors</SectionHeading>
          <p className="section-copy text-copy-16">
            Heading styles always use Primary. Copy styles always use Secondary. Button and label styles use
            Primary by default; use a semantic color utility only when their role explicitly requires Secondary
            or Tertiary. Every token resolves to the approved light and dark mode value.
          </p>
        </div>
        <GuidelineInset>
          <SpecTable
            isEven
            label="Text color roles"
            columns={["Utility class", "Preview", "Token / values"]}
            rows={textColors.map(({ className, dark, label, light, token }) => ({
              name: className,
              isClass: true,
              cells: [
                <span className={className} key="preview">{label}</span>,
                <ThemeColorValue token={token} light={light} dark={dark} key="values" />,
              ],
            }))}
          />
        </GuidelineInset>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="links">Links</SectionHeading>
          <p className="section-copy text-copy-16">
            Apply <code className="text-label-13-mono">text-link</code> to an anchor alongside the type style of its surrounding text.
          </p>
        </div>
        <GuidelineInset>
          <div className="example-stack">
            <div className="component-preview">
              <p className="text-copy-16">Read the <Link className="text-link" href="/colors/">color guidelines</Link>.</p>
            </div>
            <CodeSnippet code={linkCode} label="Text link" />
          </div>
        </GuidelineInset>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="fixed-color-surfaces">Fixed-color surfaces</SectionHeading>
          <p className="section-copy text-copy-16">
            Set <code className="text-label-13-mono">data-theme</code> on the html element to choose the light or dark theme. When a surface
            keeps the same light or dark color in both themes, set the same attribute on that surface. Every text,
            button, border, and shadow inside it then follows the surface instead of the page.
          </p>
        </div>
        <GuidelineInset>
          <div className="typography-code-grid">
            <CodeSnippet code={themeCode} label="Page theme" />
            <CodeSnippet code={fixedSurfaceCode} label="Fixed dark surface" />
          </div>
        </GuidelineInset>
      </section>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="usage">Usage</SectionHeading>
          <p className="section-copy text-copy-16">
            The WOWEN stylesheet includes Geist Sans, Geist Mono, and every class on this page. Use the class shown in each
            row exactly; it sets size, line height, weight, letter spacing, and color. Headings use Primary text and copy
            uses Secondary text.
          </p>
        </div>
        <GuidelineInset>
          <CodeSnippet code={usageCode} label="Typography usage" />
        </GuidelineInset>
      </section>

      {[
        { id: "headings", title: "Headings", description: "Use semibold headings to establish hierarchy. Heading 14 uses medium weight for compact interface groups. All WOWEN headings use zero letter spacing; never apply browser-default heading styles.", rows: headings },
        { id: "buttons", title: "Buttons", description: "Button text uses medium weight for a compact, stable control label. Match the size to the control height rather than the surrounding body copy.", rows: buttons },
        { id: "labels", title: "Labels", description: "Labels identify fields, states, metadata, and compact interface regions. Use Sans by default. Use a Mono label only for code, measurements, identifiers, or design tokens.", rows: labels },
        { id: "copy", title: "Copy", description: "Copy styles are optimized for reading rhythm. Use the smallest size that remains comfortable for the content density and context.", rows: copy },
      ].map((section) => (
        <section key={section.id}>
          <div className="guideline-copy">
            <SectionHeading id={section.id}>{section.title}</SectionHeading>
            <p className="section-copy text-copy-16">{section.description}</p>
          </div>
          <GuidelineInset>
            <SpecimenTable label={section.title} rows={section.rows} />
          </GuidelineInset>
        </section>
      ))}

      <PagePagination current="/typography/" />
    </>
  );
}
