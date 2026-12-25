# WOWEN Brand Guidelines

The guidelines for the WOWEN brand, published at `brand.wowen.se`, and the npm
package that WOWEN applications are built with. The site is made with the same package, so the guidelines and the
applications cannot drift apart.

## Use the design system in an application

```bash
npm install https://brand.wowen.se/downloads/wowen-design-system-0.1.0.tgz
```

Until the site is online, install the same file from this folder:

```bash
npm install "/path/to/WOWEN Brand Guidelines/public/downloads/wowen-design-system-0.1.0.tgz"
```

See the Introduction page or `design-system/README.md` for what to import.

## Structure

| Folder | Contents |
| --- | --- |
| `design-system/` | The package `@wowen/design-system`: React components in `src/`, and fonts, tokens, type, and component styles in `styles/`. |
| `app/` | One folder per page address, plus the layout, 404 page, sitemap, and robots file. `styles/` and `site-tokens.css` only lay out this website. |
| `components/` | The content of each page (`*-page.tsx`), the header, menus, and search, and the interactive tools. |
| `lib/` | Data and logic without appearance: navigation, public address, colors, slogans, code examples, and what builds the avatars, posts, graphics, and signatures. |
| `brand-assets/` | The original artwork. The only place where a logo, slogan, or template is replaced. |
| `scripts/` | Preparation of downloads, policy checks (`lint-*`), and tests (`audit-*`). |
| `public/` | Generated files served as they are: `downloads/`, favicons, and the sharing image. |
| `out/`, `.next/`, `node_modules/` | The finished site, the build cache, and installed packages. Generated, never edited. |

## Rules for the code

`npm run lint:tokens` stops the build when a rule is broken:

- No inline styles and no hard-coded colors, sizes, or type metrics.
- The site imports its components from `@wowen/design-system` and never rebuilds them.
- Every class has a style, and every style is used.
- `lib/palette.ts` and `design-system/styles/tokens.css` contain the same colors.

## Local development

Requires Node.js 24.

```bash
npm install
npm run dev
```

## Verification

```bash
npm run check
```

This checks the token and icon policy, the production build, ESLint, types, the performance
budget, the installed package, and every browser audit. The browser audits need
Google Chrome. With an existing build they can run on their own, all of
them or only the ones that match a name:

```bash
npm run audit:browser
npm run audit:browser -- icons interactions
```

The static export is written to `out/`. After a change in `design-system/src/`, run
`npm run build:design-system` to see it in a running `npm run dev`.

## Adding a page

`lib/navigation.ts` is the single source for the sidebar, mobile menu, search,
pagination, and sitemap. To add a page, add the route under `app/`, use
`pageMetadata` for its metadata, and add an item with its `href` and `sections`.
A component is built in `design-system/src/`, and its code examples are written in
`lib/component-examples.ts`.

The public address is set only in `lib/site.ts`. Copied email signatures load their
logo from that address, so it must be online before signatures are used.

## Image tools

Avatar, Social media, and Repository graphics export SVG and PNG files. Their text is
drawn as outlines from the Geist files (`lib/typeface.ts`), so it looks the same in
Figma, Illustrator, and a browser. A new tool uses `components/artwork-tool.tsx` for
its layout and `lib/svg-text.ts` for its text. Post sizes are set in
`lib/social-post-formats.ts` and the templates in `lib/social-post.ts`. The logotypes to
choose from are listed in `lib/logotypes.ts`.

The grain and contrast of WOWEN photos are set in `lib/photo-style.ts`, which Imagery and
Social media share. Avatars never have grain.

## Asset sources

Approved source assets live under `brand-assets/`, grouped by purpose:

- `logos/` contains the current, legacy, and WOWEN Tech SVG masters.
- `avatar/` contains the editable profile-picture source.
- `imagery/` contains the example photo on the Imagery page: The Blue Marble by NASA, in the public domain.
- `repo-images/` contains the editable repository-graphics templates.
- `slogans/` contains the approved slogan artwork.
- `favicons/` contains the generated browser and device icon package.

`npm run prepare:assets` validates these sources and generates the public files
under `public/downloads/`. Generated files must not be edited directly.
