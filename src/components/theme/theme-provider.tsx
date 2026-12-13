"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  parseChoice,
  parseSunWindows,
  SUN_KEY,
  THEME_KEY,
  themeAt,
  type ResolvedTheme,
  type SunWindow,
  type ThemeChoice,
} from "@/lib/theme/auto";

/** How often "Auto (Time)" looks at the clock, so it switches within a minute of sunrise or sunset. */
const TICK_MS = 30_000;

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changing the theme, the clock passing sunrise or sunset, and coming back to a tab
  // that slept through either.
  window.addEventListener("storage", listener);
  document.addEventListener("visibilitychange", listener);
  const timer = window.setInterval(listener, TICK_MS);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
    document.removeEventListener("visibilitychange", listener);
    window.clearInterval(timer);
  };
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked; the theme then lasts for this page only.
  }
  notify();
}

const readChoice = (): ThemeChoice => parseChoice(read(THEME_KEY));

let parsed: { raw: string | null; windows: SunWindow[] | null } = { raw: null, windows: null };
function readAuto(): ResolvedTheme {
  const raw = read(SUN_KEY);
  if (raw !== parsed.raw) parsed = { raw, windows: parseSunWindows(raw) };
  const now = new Date();
  return themeAt(now.getTime(), parsed.windows, now.getHours());
}

/** Saves the home location's daylight for "Auto (Time)"; `null` goes back to the device clock. */
export function saveSunWindows(windows: SunWindow[] | null) {
  const next = windows && windows.length > 0 ? JSON.stringify(windows) : null;
  if (next !== read(SUN_KEY)) write(SUN_KEY, next);
}

interface ThemeContextValue {
  /** What was chosen in the menu. */
  theme: ThemeChoice;
  /** What is showing. */
  resolvedTheme: ResolvedTheme;
  /** What "Auto (Time)" would show right now. */
  autoTheme: ResolvedTheme;
  setTheme: (theme: ThemeChoice) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "auto",
  resolvedTheme: "light",
  autoTheme: "light",
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

/** Applies the theme to the document without animating every colour on the page. */
function apply(theme: ResolvedTheme) {
  const root = document.documentElement;
  if (root.classList.contains("dark") === (theme === "dark") && root.style.colorScheme === theme)
    return;
  const still = document.createElement("style");
  still.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(still);
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  // Force a style flush so the change lands while transitions are off.
  void window.getComputedStyle(document.body).opacity;
  window.setTimeout(() => still.remove(), 1);
}

/**
 * Light, dark, or "Auto (Time)", which is the default: light from sunrise to sunset at the home
 * location and dark otherwise, switching on its own. The choice lives in localStorage; the script
 * in the root layout applies it before first paint and this keeps it current afterwards.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, readChoice, () => "auto" as const);
  const autoTheme = useSyncExternalStore(subscribe, readAuto, () => "light" as const);
  const resolvedTheme = theme === "auto" ? autoTheme : theme;

  useEffect(() => apply(resolvedTheme), [resolvedTheme]);

  const setTheme = useCallback((next: ThemeChoice) => write(THEME_KEY, next), []);
  const value = useMemo(
    () => ({ theme, resolvedTheme, autoTheme, setTheme }),
    [theme, resolvedTheme, autoTheme, setTheme],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/** Hands the home location's daylight, worked out on the server, to the theme. Renders nothing. */
export function SunTimes({ windows }: { windows: SunWindow[] | null }) {
  useEffect(() => saveSunWindows(windows), [windows]);
  return null;
}
