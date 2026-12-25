"use client";

import { memo, useMemo, useState } from "react";
import { Button } from "@wowen/design-system";
import { Check, Copy, Download, MagnifyingGlass } from "@wowen/design-system/icons";
import { GuidelineInset } from "./guideline-inset";
import { useCopyFeedback } from "./use-copy-feedback";

const initialIconCount = 48;

type IconEntry = { name: string; file: string };

/** Memoized: the library holds hundreds of cards, and copying one must not redraw the others. */
const IconCard = memo(function IconCard({ file, name }: IconEntry) {
  const { copied, copy } = useCopyFeedback();

  return (
    <article className="icon-card" data-icon-name={name.toLowerCase()}>
      <div className="icon-card-preview" aria-hidden="true">
        <img src={file} alt="" width="24" height="24" loading="lazy" decoding="async" />
      </div>
      <code className="icon-card-name text-label-12-mono">{name}</code>
      <div className="icon-card-actions">
        <Button
          variant="tertiary"
          size="small"
          data-copied={copied}
          data-icon-copy={name}
          aria-label={copied ? `${name} React code copied` : `Copy ${name} React code`}
          onClick={() => void copy(`import { ${name} } from "@wowen/design-system/icons";\n\n<${name} />`)}
        >
          {copied ? <Check /> : <Copy />}
          <span className="icon-card-copy-label">{copied ? "Copied" : "Copy code"}</span>
        </Button>
        <Button
          as="a"
          variant="tertiary"
          size="small"
          iconOnly
          href={file}
          download
          aria-label={`Download ${name} SVG`}
          title={`Download ${name} SVG`}
        >
          <Download />
        </Button>
      </div>
    </article>
  );
});

export function IconCatalogClient({ icons }: { icons: readonly IconEntry[] }) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const matches = useMemo(() => {
    const terms = query.toLowerCase().split(/[\s-]+/).filter(Boolean);
    return icons.filter(({ name }) => terms.every((term) => name.toLowerCase().includes(term)));
  }, [icons, query]);

  const isLimited = !query.trim() && !showAll && icons.length > initialIconCount;
  const visibleIcons = isLimited ? matches.slice(0, initialIconCount) : matches;
  const countLabel = visibleIcons.length === icons.length
    ? `${icons.length} icons`
    : `${visibleIcons.length} of ${icons.length} icons`;

  return (
    <GuidelineInset>
      <div className="icon-library-toolbar">
        <label className="icon-filter-shell">
          <span className="visually-hidden">Search icons by component name</span>
          <MagnifyingGlass />
          <input
            className="icon-library-filter text-label-14"
            type="search"
            placeholder="Search icons"
            autoComplete="off"
            spellCheck="false"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <p className="icon-library-count text-label-12-mono text-color-secondary" aria-live="polite">{countLabel}</p>
      </div>
      {visibleIcons.length > 0 ? (
        <div className="icon-library-grid">
          {visibleIcons.map((icon) => <IconCard {...icon} key={icon.name} />)}
        </div>
      ) : (
        <div className="icon-library-empty">
          <p className="text-label-14">No icons match “{query.trim()}”.</p>
          <Button variant="secondary" onClick={() => setQuery("")}>Clear search</Button>
        </div>
      )}
      {isLimited ? (
        <div className="icon-library-more">
          <Button variant="secondary" onClick={() => setShowAll(true)}>
            Show all {icons.length} icons
          </Button>
        </div>
      ) : null}
    </GuidelineInset>
  );
}
