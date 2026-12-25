"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { Button } from "@wowen/design-system";
import { ArrowRight } from "@wowen/design-system/icons";
import { navigationGroups, publishedPages } from "@/lib/navigation";
import { ModalDialog } from "./modal-dialog";

type SearchEntry = {
  group: string;
  label: string;
  href: string;
};

const searchIndex: readonly SearchEntry[] = [
  ...navigationGroups.flatMap(({ label: group, items }) => (
    items.map(({ label, href }) => ({ group, label, href }))
  )),
  ...publishedPages.flatMap(({ label: group, href, sections = [] }) => (
    sections.map(({ id, label }) => ({ group, label, href: `${href}#${id}` }))
  )),
];

function searchEntries(query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return searchIndex.filter(({ group, label }) => {
    const text = `${group} ${label}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const id = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const results = useMemo(() => searchEntries(query), [query]);

  const groups = useMemo(() => {
    const byGroup = new Map<string, { entry: SearchEntry; index: number }[]>();
    results.forEach((entry, index) => {
      byGroup.set(entry.group, [...(byGroup.get(entry.group) ?? []), { entry, index }]);
    });
    return [...byGroup];
  }, [results]);

  const optionId = (index: number) => `${id}-option-${index}`;

  const updateQuery = (value: string) => {
    setQuery(value);
    setActiveIndex(0);
  };

  const moveActive = (direction: 1 | -1) => {
    if (results.length === 0) return;
    const next = (activeIndex + direction + results.length) % results.length;
    setActiveIndex(next);
    document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(event.key === "ArrowDown" ? 1 : -1);
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const href = results[activeIndex]?.href;
      if (!href) return;
      onClose();
      router.push(href);
    }
  };

  return (
    <ModalDialog className="search-root" label="Search WOWEN Brand" onClose={onClose}>
      <div className="search-overlay" aria-hidden="true" onMouseDown={onClose} />
      <div className="search-dialog">
        <div className="search-field-row">
          <input
            className="search-field text-label-18"
            type="text"
            role="combobox"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search..."
            aria-label="Search WOWEN"
            aria-autocomplete="list"
            aria-controls={`${id}-results`}
            aria-expanded="true"
            aria-activedescendant={results.length > 0 ? optionId(activeIndex) : undefined}
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
          />
          <Button variant="secondary" size="small" aria-label="Close search" onClick={onClose}>Esc</Button>
        </div>
        <div className="search-results">
          <div id={`${id}-results`} role="listbox" aria-label="Search results">
            {groups.map(([group, entries]) => (
              <div role="group" aria-labelledby={`${id}-${entries[0].index}-label`} key={group}>
                <p className="search-group-label text-heading-14" id={`${id}-${entries[0].index}-label`}>{group}</p>
                {entries.map(({ entry, index }) => (
                  <Link
                    className="search-result"
                    href={entry.href}
                    id={optionId(index)}
                    role="option"
                    tabIndex={-1}
                    aria-selected={activeIndex === index}
                    onMouseMove={() => setActiveIndex(index)}
                    onClick={onClose}
                    prefetch={false}
                    key={entry.href}
                  >
                    <span className="search-result-icon"><ArrowRight /></span>
                    <span className="text-label-14">{entry.label}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <p className={results.length === 0 ? "search-empty text-label-14" : "visually-hidden"} role="status">
            {results.length === 0 ? "No results" : ""}
          </p>
        </div>
      </div>
    </ModalDialog>
  );
}
