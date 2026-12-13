/**
 * The "Auto (Time)" theme: light while the sun is up at the home location, dark otherwise.
 *
 * Sunrise and sunset come from the home forecast, as pairs of epoch milliseconds, and are kept in
 * the browser so the choice can be made before first paint. Without them (no home chosen yet, or
 * the saved days have run out) the device's own clock decides.
 */

export type ThemeChoice = "light" | "dark" | "auto";
export type ResolvedTheme = "light" | "dark";
/** One day's daylight: [sunrise, sunset] in epoch milliseconds. */
export type SunWindow = [sunrise: number, sunset: number];

export const THEME_KEY = "theme";
export const SUN_KEY = "theme-sun";

/**
 * Light or dark at `now`. `clockHour` is the device's local hour, used only when the windows don't
 * reach `now`.
 *
 * Self-contained and written plainly on purpose: its source is also inlined into the script that
 * sets the theme before first paint (see `themeScript`), so it must not reference anything outside
 * itself or need a compiler helper.
 */
export function themeAt(
  now: number,
  windows: readonly SunWindow[] | null,
  clockHour: number,
): ResolvedTheme {
  const HALF_DAY = 12 * 60 * 60 * 1000;
  if (windows && windows.length > 0) {
    const first = windows[0];
    const last = windows[windows.length - 1];
    // Within half a day of the saved days, anything outside a window is night.
    if (now >= first[0] - HALF_DAY && now <= last[1] + HALF_DAY) {
      for (let i = 0; i < windows.length; i++) {
        if (now >= windows[i][0] && now < windows[i][1]) return "light";
      }
      return "dark";
    }
  }
  return clockHour >= 7 && clockHour < 19 ? "light" : "dark";
}

/** A saved choice, where anything unknown (including the old "system") means auto. */
export function parseChoice(raw: string | null): ThemeChoice {
  return raw === "light" || raw === "dark" ? raw : "auto";
}

export function parseSunWindows(raw: string | null): SunWindow[] | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return null;
    const windows = value.filter(
      (item): item is SunWindow =>
        Array.isArray(item) &&
        item.length === 2 &&
        Number.isFinite(item[0]) &&
        Number.isFinite(item[1]) &&
        item[1] > item[0],
    );
    return windows.length > 0 ? windows : null;
  } catch {
    return null;
  }
}

/**
 * Daylight windows from a forecast's days. Its times are naive local ISO strings in the place's
 * timezone, so the place's UTC offset turns them into instants. A polar day or night (sunrise and
 * sunset at the same moment) yields no window.
 */
export function sunWindows(
  days: readonly { sunrise: string; sunset: string }[],
  utcOffsetSeconds: number,
): SunWindow[] {
  const instant = (local: string) => Date.parse(`${local}Z`) - utcOffsetSeconds * 1000;
  return days
    .map((day): SunWindow => [instant(day.sunrise), instant(day.sunset)])
    .filter(([sunrise, sunset]) => Number.isFinite(sunrise) && sunset > sunrise);
}

/**
 * Runs in the document before anything paints, so the page never flashes the wrong theme. The
 * provider takes over once React has hydrated.
 */
export const themeScript = `(function(){try{var at=${themeAt.toString()};var c=localStorage.getItem(${JSON.stringify(THEME_KEY)});var t=c;if(c!=="light"&&c!=="dark"){var w=null;try{w=JSON.parse(localStorage.getItem(${JSON.stringify(SUN_KEY)}))}catch(e){}if(!Array.isArray(w))w=null;var d=new Date();t=at(d.getTime(),w,d.getHours())}var r=document.documentElement;r.classList.toggle("dark",t==="dark");r.style.colorScheme=t}catch(e){}})()`;
