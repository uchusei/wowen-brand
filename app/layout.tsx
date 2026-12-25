import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DocsShell } from "@/components/docs-shell";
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
      </head>
      <body className="text-copy-16"><DocsShell>{children}</DocsShell></body>
    </html>
  );
}
