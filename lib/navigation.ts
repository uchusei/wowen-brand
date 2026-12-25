export type NavigationItem = {
  label: string;
  href: string;
  sections?: readonly { id: string; label: string }[];
};

type NavigationGroup = {
  label: string;
  items: readonly NavigationItem[];
};

export const homeHref = "/";

/** Single source for the sidebar, mobile menu, search index, pagination, and sitemap. */
export const navigationGroups: readonly NavigationGroup[] = [
  {
    label: "Foundations",
    items: [
      {
        label: "Introduction",
        href: "/introduction/",
        sections: [
          { id: "installation", label: "Installation" },
          { id: "styles", label: "Styles" },
          { id: "components", label: "Components" },
        ],
      },
      {
        label: "Logotypes",
        href: "/logotypes/",
        sections: [
          { id: "primary-logo", label: "Primary logo" },
          { id: "wordmark-and-icon", label: "Wordmark + icon" },
          { id: "wowen-icon", label: "WOWEN icon" },
          { id: "wowen-w-icon", label: "WOWEN W icon" },
          { id: "favicons", label: "Favicons" },
          { id: "wowen-tech-logo", label: "WOWEN Tech logo" },
          { id: "legacy-logo", label: "Legacy logo" },
          { id: "usage-and-misuse", label: "Usage and misuse" },
        ],
      },
      {
        label: "Colors",
        href: "/colors/",
        sections: [
          { id: "primary-colors", label: "Primary colors" },
          { id: "scales", label: "Scales" },
          { id: "backgrounds", label: "Backgrounds" },
          { id: "syntax-colors", label: "Syntax colors" },
          { id: "using-the-scales", label: "Using the scales" },
          { id: "neutral-and-green", label: "Neutral + green" },
          { id: "semantic-examples", label: "Semantic examples" },
        ],
      },
      {
        label: "Typography",
        href: "/typography/",
        sections: [
          { id: "typefaces", label: "Typefaces" },
          { id: "text-colors", label: "Text colors" },
          { id: "links", label: "Links" },
          { id: "fixed-color-surfaces", label: "Fixed-color surfaces" },
          { id: "usage", label: "Usage" },
          { id: "headings", label: "Headings" },
          { id: "buttons", label: "Buttons" },
          { id: "labels", label: "Labels" },
          { id: "copy", label: "Copy" },
        ],
      },
      {
        label: "Slogans",
        href: "/slogans/",
        sections: [
          { id: "approved-slogans", label: "Approved slogans" },
          { id: "weaving-the-web", label: "Weaving the web." },
          { id: "stitch-and-bitch", label: "Stitch and bitch." },
          { id: "stitch-together", label: "At WOWEN, we stitch together." },
        ],
      },
      {
        label: "Spacing and grid",
        href: "/spacing-and-grid/",
        sections: [
          { id: "spacing-scale", label: "Spacing scale" },
          { id: "proximity", label: "Proximity" },
          { id: "page-layout", label: "Page layout" },
          { id: "columns", label: "Columns" },
          { id: "breakpoints", label: "Breakpoints" },
          { id: "implementation", label: "Implementation" },
        ],
      },
      {
        label: "Radius and materials",
        href: "/radius-and-materials/",
        sections: [
          { id: "radius", label: "Radius" },
          { id: "nested-corners", label: "Nested corners" },
          { id: "surfaces", label: "Surfaces" },
          { id: "elevation", label: "Elevation" },
          { id: "implementation", label: "Implementation" },
        ],
      },
    ],
  },
  {
    label: "Graphics",
    items: [
      {
        label: "Icons",
        href: "/icons/",
        sections: [
          { id: "installation", label: "Installation" },
          { id: "usage", label: "Usage" },
          { id: "library", label: "Library" },
        ],
      },
      {
        label: "Imagery",
        href: "/imagery/",
        sections: [
          { id: "photo-editor", label: "Photo editor" },
          { id: "values", label: "Values" },
        ],
      },
    ],
  },
  {
    label: "Applications",
    items: [
      {
        label: "Email signature",
        href: "/email-signature/",
        sections: [{ id: "signature-builder", label: "Signature builder" }],
      },
      {
        label: "Avatar",
        href: "/avatar/",
        sections: [
          { id: "avatar-builder", label: "Avatar builder" },
          { id: "photo-guidance", label: "Photo guidance" },
        ],
      },
      {
        label: "Social media",
        href: "/social-media/",
        sections: [
          { id: "post-builder", label: "Post builder" },
          { id: "formats", label: "Formats" },
        ],
      },
      {
        label: "Repository graphics",
        href: "/repository-graphics/",
        sections: [{ id: "editor", label: "Graphic editor" }],
      },
    ],
  },
  {
    label: "Components",
    items: [
      {
        label: "Inputs",
        href: "/inputs/",
        sections: [
          { id: "form-controls", label: "Form controls" },
          { id: "implementation", label: "Implementation" },
        ],
      },
      {
        label: "Badge and pill",
        href: "/badge-and-pill/",
        sections: [
          { id: "variants", label: "Variants" },
          { id: "sizes", label: "Sizes" },
          { id: "with-icons", label: "With icons" },
          { id: "pill", label: "Pill" },
          { id: "implementation", label: "Implementation" },
        ],
      },
      {
        label: "Banner",
        href: "/banner/",
        sections: [
          { id: "default", label: "Default" },
          { id: "variants", label: "Variants" },
          { id: "implementation", label: "Implementation" },
        ],
      },
      {
        label: "Breadcrumbs",
        href: "/breadcrumbs/",
        sections: [
          { id: "default", label: "Default" },
          { id: "collapsed", label: "Collapsed path" },
          { id: "implementation", label: "Implementation" },
        ],
      },
      {
        label: "Button",
        href: "/button/",
        sections: [
          { id: "sizes", label: "Sizes" },
          { id: "hierarchy", label: "Hierarchy" },
          { id: "icons", label: "Icons" },
          { id: "states", label: "States" },
          { id: "implementation", label: "Implementation" },
        ],
      },
      {
        label: "Calendar",
        href: "/calendar/",
        sections: [
          { id: "default", label: "Default" },
          { id: "range", label: "Date range" },
          { id: "sizes", label: "Sizes" },
          { id: "presets", label: "Presets" },
          { id: "compact", label: "Compact" },
          { id: "limits", label: "Date limits" },
          { id: "implementation", label: "Implementation" },
        ],
      },
      {
        label: "Loading dots",
        href: "/loading-dots/",
        sections: [
          { id: "default", label: "Default" },
          { id: "with-text", label: "With text" },
          { id: "implementation", label: "Implementation" },
          { id: "best-practices", label: "Best practices" },
        ],
      },
    ],
  },
];

export const publishedPages: readonly NavigationItem[] = navigationGroups.flatMap(({ items }) => items);

/** Previous and next page, in the order of the navigation. */
export function adjacentPages(href: string) {
  const index = publishedPages.findIndex((page) => page.href === href);
  if (index === -1) throw new Error(`Unknown guideline page: ${href}`);
  return { previous: publishedPages[index - 1], next: publishedPages[index + 1] };
}

/** Maps a pathname to its navigation entry. The root renders the first page, Introduction. */
export function navigationHref(pathname: string) {
  if (pathname === homeHref) return publishedPages[0].href;
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}
