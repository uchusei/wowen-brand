"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Pill } from "@wowen/design-system";
import { Cross, MagnifyingGlass, Menu } from "@wowen/design-system/icons";
import { homeHref, navigationGroups, navigationHref } from "@/lib/navigation";
import { ModalDialog } from "./modal-dialog";
import { SearchDialog } from "./search-dialog";
import { ThemeSwitcher } from "./theme-switcher";

const subscribeToNothing = () => () => undefined;

function useShortcutModifier() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"),
    () => "⌘",
  );
}

function GuidelineNavigation({ currentHref, onNavigate }: { currentHref: string; onNavigate?: () => void }) {
  const id = useId();
  const navigation = useRef<HTMLElement>(null);

  // Pages far down the list would otherwise open with their own entry scrolled out of sight.
  useEffect(() => {
    const active = navigation.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const scroller = navigation.current;
    if (!active || !scroller) return;
    const item = active.getBoundingClientRect();
    const view = scroller.getBoundingClientRect();
    if (item.top >= view.top && item.bottom <= view.bottom) return;
    scroller.scrollTop += item.top - view.top - (view.height - item.height) / 2;
  }, [currentHref]);

  return (
    <nav className="sidebar-nav" aria-label="Guidelines" ref={navigation}>
      {navigationGroups.map((group, groupIndex) => (
        <section className="sidebar-group" aria-labelledby={`${id}-${groupIndex}`} key={group.label}>
          <p className="sidebar-heading text-heading-14" id={`${id}-${groupIndex}`}>{group.label}</p>
          <ul className="sidebar-list">
            {group.items.map((item) => (
              <li key={item.label}>
                <Link
                  className={`sidebar-link text-label-14 text-color-secondary${item.href === currentHref ? " sidebar-link-active" : ""}`}
                  href={item.href}
                  aria-current={item.href === currentHref ? "page" : undefined}
                  onClick={onNavigate}
                  prefetch={false}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}

export function DocsShell({ children }: { children: ReactNode }) {
  const [openDialog, setOpenDialog] = useState<"search" | "menu" | null>(null);
  const currentHref = navigationHref(usePathname());
  const modifier = useShortcutModifier();
  const closeDialog = () => setOpenDialog(null);

  useEffect(() => {
    const toggleSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpenDialog((current) => (current === "search" ? null : "search"));
      }
    };
    window.addEventListener("keydown", toggleSearch);
    return () => window.removeEventListener("keydown", toggleSearch);
  }, []);

  return (
    <div className="page-canvas">
      <a className="skip-link text-button-14" href="#main-content">Skip to content</a>
      <div className="site-frame">
        <header className="topbar">
          <div className="topbar-inner">
            <Link className="brand-link" href={homeHref} aria-label="WOWEN Brand home">
              <img className="logo-on-light" src="/downloads/wowen-w-icon.svg" width="42" height="27" alt="" />
              <img className="logo-on-dark" src="/downloads/wowen-w-icon-white.svg" width="42" height="27" alt="" />
              <span className="brand-name text-heading-16">WOWEN Brand</span>
            </Link>
            <div className="topbar-tools">
              <button
                className="search-trigger text-label-14 text-color-secondary"
                type="button"
                aria-label="Search WOWEN"
                aria-haspopup="dialog"
                onClick={() => setOpenDialog("search")}
              >
                <MagnifyingGlass className="search-trigger-icon" />
                <span className="search-trigger-label">Search WOWEN</span>
                <kbd className="text-label-12"><span>{modifier}</span><span>K</span></kbd>
              </button>
              <ThemeSwitcher />
              <Pill
                className="menu-trigger"
                iconOnly
                aria-label="Open menu"
                aria-haspopup="dialog"
                onClick={() => setOpenDialog("menu")}
              >
                <Menu />
              </Pill>
            </div>
          </div>
        </header>

        <div className="docs-layout">
          <aside className="sidebar"><GuidelineNavigation currentHref={currentHref} /></aside>
          <main className="doc-content" id="main-content" tabIndex={-1}>{children}</main>
        </div>
      </div>

      {openDialog === "search" ? <SearchDialog onClose={closeDialog} /> : null}
      {openDialog === "menu" ? (
        <ModalDialog className="mobile-menu" label="Menu" onClose={closeDialog}>
          <div className="mobile-menu-header">
            <ThemeSwitcher />
            <Pill iconOnly aria-label="Close menu" onClick={closeDialog}><Cross /></Pill>
          </div>
          <GuidelineNavigation currentHref={currentHref} onNavigate={closeDialog} />
        </ModalDialog>
      ) : null}
    </div>
  );
}
