import { installCommand, packageFile, packagePath, stylesheetImport } from "@/lib/package";
import { CodeSnippet } from "./code-snippet";
import { ComponentSection } from "./component-section";
import { DownloadButton } from "./download-button";
import { GuidelineInset } from "./guideline-inset";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SectionHeading } from "./section-heading";

const layoutCode = `${stylesheetImport}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light">
      <body className="text-copy-16">{children}</body>
    </html>
  );
}`;

const componentCode = `import { Button, TextField } from "@wowen/design-system";
import { ArrowRight } from "@wowen/design-system/icons";

<h1 className="text-heading-40">Sign up</h1>
<TextField label="Email" name="email" type="email" />
<Button type="submit">Continue<ArrowRight /></Button>`;

export function IntroductionPage() {
  return (
    <>
      <PageIntro title="Introduction">The WOWEN brand and the design system behind every WOWEN application.</PageIntro>

      <section>
        <div className="guideline-copy">
          <SectionHeading id="installation">Installation</SectionHeading>
          <p className="section-copy text-copy-16">
            One package contains the WOWEN colors, type, fonts, icons, and React components. This website uses the same package.
          </p>
          <div className="download-row"><DownloadButton href={packagePath} download={packageFile} label="Download package" /></div>
        </div>
        <GuidelineInset><CodeSnippet code={installCommand} label="Installation" /></GuidelineInset>
      </section>

      <ComponentSection id="styles" title="Styles" description="Import the stylesheet once, before the application's own styles. Set data-theme to light or dark on the html element.">
        <CodeSnippet code={layoutCode} label="Root layout" />
      </ComponentSection>

      <ComponentSection id="components" title="Components" description="Import components and icons where they are used. Every component has its own page with variants and code.">
        <CodeSnippet code={componentCode} label="Component usage" />
      </ComponentSection>

      <PagePagination current="/introduction/" />
    </>
  );
}
