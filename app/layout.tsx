import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DocsShell } from "@/components/docs-shell";
import { neutralColor } from "@/lib/palette";
import { siteName, siteUrl } from "@/lib/site";
import "@wowen/design-system/styles.css";
import "./site-tokens.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteName,
    template: `%s – ${siteName}`,
  },
  description: "Logotypes, colors, typography, icons, and components for WOWEN.",
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

/** Colors the browser around the page like the page itself: --wowen-surface-secondary. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: neutralColor("N050") },
    { media: "(prefers-color-scheme: dark)", color: neutralColor("N800") },
  ],
};

// Runs before first paint. Storage access can throw, so it is read separately from the theme itself.
const themeScript = `
  (() => {
    let stored = null;
    try { stored = localStorage.getItem('wowen-theme'); } catch (_) {}
    const preference = stored === 'light' || stored === 'dark' ? stored : 'system';
    const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.themePreference = preference;
    document.documentElement.dataset.theme = preference === 'system' ? (prefersDark ? 'dark' : 'light') : preference;
  })();
`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Counts visits in Vercel Web Analytics, without cookies. The script only exists on Vercel. */}
        {process.env.VERCEL && <script defer src="/_vercel/insights/script.js" />}
      </head>
      <body className="text-copy-16"><DocsShell>{children}</DocsShell></body>
    </html>
  );
}
