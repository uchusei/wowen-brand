import { Button } from "@wowen/design-system";
import { Download } from "@wowen/design-system/icons";
import { CodeSnippet } from "./code-snippet";
import { DownloadButton } from "./download-button";
import { logotypes } from "@/lib/logotypes";
import { GuidelineInset } from "./guideline-inset";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SectionHeading } from "./section-heading";

type LogoAsset = {
  id: string;
  title: string;
  description: string;
  file: string;
  whiteFile: string;
  alt: string;
  code: string;
  kind: "wordmark" | "lockup" | "icon" | "w-mark";
  layout: "wide" | "split";
};

const logoAssets: LogoAsset[] = [
  {
    id: "primary-logo",
    title: logotypes.primary.label,
    description:
      "The WOWEN wordmark is the primary logo. Use it wherever the brand name must be clearly visible. Keep the supplied brush lettering and registered mark unchanged.",
    file: logotypes.primary.file,
    whiteFile: logotypes.primary.whiteFile,
    alt: "WOWEN primary logo",
    code: `<img\n  src="/brand/wowen-logo.svg"\n  alt="WOWEN"\n  width="183"\n  height="52"\n/>`,
    kind: "wordmark",
    layout: "wide",
  },
  {
    id: "wordmark-and-icon",
    title: logotypes["wordmark-and-icon"].label,
    description:
      "Use the wordmark and icon lockup when both the WOWEN name and circular icon need to appear together. Keep the supplied spacing and proportions unchanged.",
    file: logotypes["wordmark-and-icon"].file,
    whiteFile: logotypes["wordmark-and-icon"].whiteFile,
    alt: "WOWEN wordmark and icon",
    code: `<img\n  src="/brand/wowen-icon-and-logo.svg"\n  alt="WOWEN"\n  width="170"\n  height="52"\n/>`,
    kind: "lockup",
    layout: "wide",
  },
  {
    id: "wowen-icon",
    title: logotypes.icon.label,
    description:
      "Use the circular WOWEN icon for profile images, app icons, and compact placements. Keep the circle, monogram, and registered mark exactly as supplied.",
    file: logotypes.icon.file,
    whiteFile: logotypes.icon.whiteFile,
    alt: "WOWEN icon",
    code: `<img\n  src="/brand/wowen-icon.svg"\n  alt="WOWEN"\n  width="40"\n  height="40"\n/>`,
    kind: "icon",
    layout: "split",
  },
  {
    id: "wowen-w-icon",
    title: logotypes["w-icon"].label,
    description:
      "Use the standalone WOWEN W icon without a circular background where the brand is already established and the open monogram works best.",
    file: logotypes["w-icon"].file,
    whiteFile: logotypes["w-icon"].whiteFile,
    alt: "WOWEN W icon",
    code: `<img\n  src="/brand/wowen-w-icon.svg"\n  alt="WOWEN"\n  width="62"\n  height="40"\n/>`,
    kind: "w-mark",
    layout: "split",
  },
];

type AdditionalLogoAsset = {
  id: string;
  title: string;
  description: string;
  file: string;
  alt: string;
  code: string;
};

const additionalLogoAssets: AdditionalLogoAsset[] = [
  {
    id: "wowen-tech-logo",
    title: "WOWEN Tech logo",
    description:
      "The domain-specific identity for wowen.tech. This asset remains available for WOWEN Tech and should not replace the primary WOWEN logo in general brand communication.",
    file: "wowen-logo-tech.svg",
    alt: "WOWEN Tech logo",
    code: `<img\n  src="/brand/wowen-logo-tech.svg"\n  alt="WOWEN Tech"\n  width="201"\n  height="80"\n/>`,
  },
  {
    id: "legacy-logo",
    title: "Legacy logo",
    description:
      "Retained as an official historical asset for archive, provenance, and approved legacy applications. Do not use this logo for new WOWEN work unless the context specifically requires the former identity.",
    file: "wowen-logo-legacy.svg",
    alt: "Legacy WOWEN logo",
    code: `<img\n  src="/brand/wowen-logo-legacy.svg"\n  alt="WOWEN"\n  width="193"\n  height="50"\n/>`,
  },
];

function LogoDownload({ file, label }: { file: string; label: string }) {
  return (
    <Button as="a" variant="secondary" iconOnly className="panel-download" data-theme="light" href={`/downloads/${file}`} download={file} aria-label={`Download ${label} SVG`}>
      <Download />
    </Button>
  );
}

function LogoPanel({ asset, dark, eager }: { asset: LogoAsset; dark?: boolean; eager?: boolean }) {
  const file = dark ? asset.whiteFile : asset.file;

  return (
    <div className={`logo-panel ${dark ? "logo-panel-dark" : "logo-panel-light"}`}>
      <img
        className={`logo-artwork logo-artwork-${asset.kind}`}
        src={`/downloads/${file}`}
        alt={`${asset.alt} ${dark ? "in white on a dark background" : "in dark on a white background"}`}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : "auto"}
      />
      <LogoDownload file={file} label={`${dark ? "white" : "dark"} ${asset.title}`} />
    </div>
  );
}

function AssetSection({ asset, eager }: { asset: LogoAsset; eager?: boolean }) {
  return (
    <section className={`asset-section ${asset.layout === "wide" ? "asset-section-wide" : "asset-section-split"}`}>
      <div className="guideline-copy">
        <SectionHeading id={asset.id}>{asset.title}</SectionHeading>
        <p className="section-copy text-copy-16">{asset.description}</p>
      </div>
      <GuidelineInset>
        <div className="asset-example-grid">
          <LogoPanel asset={asset} eager={eager} />
          <LogoPanel asset={asset} dark />
          <CodeSnippet code={asset.code} label={asset.title} />
        </div>
      </GuidelineInset>
    </section>
  );
}

function AdditionalLogoSection({ asset }: { asset: AdditionalLogoAsset }) {
  return (
    <section className="asset-section asset-section-wide">
      <div className="guideline-copy">
        <SectionHeading id={asset.id}>{asset.title}</SectionHeading>
        <p className="section-copy text-copy-16">{asset.description}</p>
      </div>
      <GuidelineInset>
        <div className="asset-example-grid">
          <div className="logo-panel logo-panel-light">
            <img
              className="logo-artwork"
              src={`/downloads/${asset.file}`}
              alt={asset.alt}
              loading="lazy"
              decoding="async"
            />
            <LogoDownload file={asset.file} label={asset.title} />
          </div>
          <CodeSnippet code={asset.code} label={asset.title} />
        </div>
      </GuidelineInset>
    </section>
  );
}

const faviconCode = `<link rel="icon" href="/brand/favicon.ico" sizes="any">\n<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" sizes="180x180">\n<link rel="manifest" href="/brand/site.webmanifest">`;

const faviconSizes = [16, 32, 48, 64, 96, 128, 150, 180, 192, 256, 384, 512] as const;

const faviconPlatformFiles = [
  { file: "favicon.svg", detail: "SVG — scalable" },
  { file: "favicon.ico", detail: "ICO — 16, 32, 48 px" },
  { file: "apple-touch-icon.png", detail: "PNG — 180 × 180" },
  { file: "android-chrome-192x192.png", detail: "PNG — 192 × 192" },
  { file: "android-chrome-512x512.png", detail: "PNG — 512 × 512" },
  { file: "mstile-150x150.png", detail: "PNG — 150 × 150 — legacy" },
  { file: "safari-pinned-tab.svg", detail: "SVG — Safari pinned tab" },
  { file: "site.webmanifest", detail: "WEBMANIFEST — web app" },
  { file: "browserconfig.xml", detail: "XML — legacy tile metadata" },
] as const;

function FaviconSection() {
  return (
    <section className="asset-section">
      <div className="guideline-copy">
        <SectionHeading id="favicons">Favicons</SectionHeading>
        <p className="section-copy text-copy-16">
          The favicon package is generated from the approved circular WOWEN icon and includes SVG and ICO files
          plus PNGs at 16, 32, 48, 64, 96, 128, 150, 180, 192, 256, 384, and 512 px. Use SVG first and keep the
          PNG and platform-specific fallbacks alongside it.
        </p>
      </div>
      <GuidelineInset>
        <div className="favicon-example-grid">
          <div className="favicon-grid" aria-label="Downloadable WOWEN favicon PNG files">
            {faviconSizes.map((size) => (
              <a
                className="favicon-asset surface"
                data-theme="light"
                href={`/downloads/favicons/favicon-${size}x${size}.png`}
                download={`favicon-${size}x${size}.png`}
                aria-label={`Download WOWEN favicon PNG at ${size} by ${size} pixels`}
                key={size}
              >
                <span className="favicon-asset-preview">
                  <img
                    src="/downloads/favicons/favicon.svg"
                    alt=""
                    width="48"
                    height="48"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="favicon-asset-meta text-label-12-mono">
                  <span>{size} × {size}</span>
                  <span className="favicon-asset-format">PNG</span>
                </span>
                <span className="favicon-asset-download" aria-hidden="true"><Download /></span>
              </a>
            ))}
          </div>
          <div className="favicon-platform-files">
            <h3 className="text-heading-16">Platform files</h3>
            <div className="favicon-file-grid">
              {faviconPlatformFiles.map(({ file, detail }) => (
                <a
                  className="favicon-file-row"
                  href={`/downloads/favicons/${file}`}
                  download={file}
                  aria-label={`Download ${file}`}
                  key={file}
                >
                  <span className="favicon-file-copy">
                    <span className="favicon-file-name text-label-13-mono">{file}</span>
                    <span className="favicon-file-detail text-label-12 text-color-secondary">{detail}</span>
                  </span>
                  <Download />
                </a>
              ))}
            </div>
          </div>
          <CodeSnippet code={faviconCode} label="favicon HTML" />
        </div>
      </GuidelineInset>
    </section>
  );
}

export function LogotypesPage() {
  return (
    <>
      <PageIntro
        title="Logotypes"
        action={(
          <div className="download-row">
            <DownloadButton
              href="/downloads/WOWEN-Brand-Assets.zip"
              download="WOWEN-Brand-Assets.zip"
              label="Download WOWEN Assets"
            />
          </div>
        )}
      >
        <>
          Use the supplied WOWEN logo files and choose the version with the clearest contrast. Never redraw, alter,
          typeset, crop, or recreate the artwork, or use it to imply partnership or endorsement. Code examples
          assume the files are stored in the application&apos;s public /brand directory.
        </>
      </PageIntro>

      {logoAssets.map((asset, index) => <AssetSection asset={asset} eager={index === 0} key={asset.id} />)}

      <FaviconSection />

      {additionalLogoAssets.map((asset) => <AdditionalLogoSection asset={asset} key={asset.id} />)}

      <section className="asset-section">
        <div className="guideline-copy">
          <SectionHeading id="usage-and-misuse">Usage and misuse</SectionHeading>
          <p className="section-copy text-copy-16">Always work from the downloadable SVG artwork.</p>
          <ul className="usage-list text-copy-16">
            <li>Do not stretch, compress, rotate, or redraw the artwork.</li>
            <li>Do not change the relationship between the icon and wordmark.</li>
            <li>Do not add shadows, outlines, gradients, or other effects.</li>
            <li>Keep strong contrast between the artwork and its background.</li>
          </ul>
        </div>
      </section>

      <PagePagination current="/logotypes/" />
    </>
  );
}
