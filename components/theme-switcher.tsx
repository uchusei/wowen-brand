"use client";

import { useId, useSyncExternalStore } from "react";
import { Display, Moon, Sun } from "@wowen/design-system/icons";

type ThemePreference = "system" | "light" | "dark";

const storageKey = "wowen-theme";
const changeEvent = "wowen-theme-change";

const options = [
  { value: "system", label: "System theme", icon: Display },
  { value: "light", label: "Light theme", icon: Sun },
  { value: "dark", label: "Dark theme", icon: Moon },
] as const;

function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function applyTheme(preference: ThemePreference) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme = preference === "system" ? (prefersDark ? "dark" : "light") : preference;
  window.dispatchEvent(new Event(changeEvent));
}

function currentPreference(): ThemePreference {
  const preference = document.documentElement.dataset.themePreference;
  return isThemePreference(preference) ? preference : "system";
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const followSystem = () => {
    if (currentPreference() === "system") applyTheme("system");
  };
  const followOtherTabs = (event: StorageEvent) => {
    if (event.key === storageKey) applyTheme(isThemePreference(event.newValue) ? event.newValue : "system");
  };
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", followOtherTabs);
  media.addEventListener("change", followSystem);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", followOtherTabs);
    media.removeEventListener("change", followSystem);
  };
}

function selectTheme(preference: ThemePreference) {
  try {
    localStorage.setItem(storageKey, preference);
  } catch {
    // Storage can be blocked. The theme still applies to the current visit.
  }
  applyTheme(preference);
}

export function ThemeSwitcher() {
  const preference = useSyncExternalStore(subscribe, currentPreference, () => "system");
  const id = useId();

  return (
    <fieldset className="theme-switcher">
      <legend className="visually-hidden">Select a display theme</legend>
      {options.map(({ value, label, icon: Icon }) => {
        const optionId = `${id}-${value}`;
        return (
          <span key={value}>
            <input
              className="theme-input visually-hidden"
              id={optionId}
              type="radio"
              name={`${id}-theme`}
              value={value}
              checked={preference === value}
              onChange={() => selectTheme(value)}
            />
            <label className="theme-label" htmlFor={optionId} title={label}>
              <span className="visually-hidden">{label}</span>
              <Icon />
            </label>
          </span>
        );
      })}
    </fieldset>
  );
}
