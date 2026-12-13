import { describe, expect, it } from "vitest";
import { parseChoice, parseSunWindows, sunWindows, themeAt, themeScript } from "./auto";

const HOUR = 60 * 60 * 1000;
const day = (n: number) => Date.UTC(2026, 11, 13 + n);
/** Sunrise 07:00, sunset 19:00, for three days. */
const windows = [0, 1, 2].map((n): [number, number] => [day(n) + 7 * HOUR, day(n) + 19 * HOUR]);

describe("themeAt", () => {
  it("is light from sunrise to sunset and dark otherwise", () => {
    expect(themeAt(day(0) + 7 * HOUR - 1, windows, 12)).toBe("dark");
    expect(themeAt(day(0) + 7 * HOUR, windows, 0)).toBe("light");
    expect(themeAt(day(1) + 12 * HOUR, windows, 0)).toBe("light");
    expect(themeAt(day(1) + 19 * HOUR, windows, 12)).toBe("dark");
    expect(themeAt(day(2) + 2 * HOUR, windows, 12)).toBe("dark");
  });

  it("treats the night just before and just after the saved days as night", () => {
    expect(themeAt(day(0) + 1 * HOUR, windows, 12)).toBe("dark");
    expect(themeAt(day(2) + 23 * HOUR, windows, 12)).toBe("dark");
  });

  it("goes by the device clock when the saved days don't reach now, or there are none", () => {
    expect(themeAt(day(5) + 12 * HOUR, windows, 12)).toBe("light");
    expect(themeAt(day(5) + 12 * HOUR, windows, 22)).toBe("dark");
    expect(themeAt(day(-3), windows, 8)).toBe("light");
    expect(themeAt(0, null, 6)).toBe("dark");
    expect(themeAt(0, [], 7)).toBe("light");
    expect(themeAt(0, null, 19)).toBe("dark");
  });
});

describe("sunWindows", () => {
  it("turns the place's local times into instants with its UTC offset", () => {
    const days = [{ sunrise: "2026-12-13T07:10", sunset: "2026-12-13T19:05" }];
    expect(sunWindows(days, 8 * 3600)).toEqual([
      [Date.UTC(2026, 11, 12, 23, 10), Date.UTC(2026, 11, 13, 11, 5)],
    ]);
  });

  it("drops a polar day or night, where both fall back to midnight", () => {
    expect(sunWindows([{ sunrise: "2026-12-13T00:00", sunset: "2026-12-13T00:00" }], 0)).toEqual(
      [],
    );
  });
});

describe("saved values", () => {
  it("reads anything but light or dark as auto, including the old system choice", () => {
    expect(parseChoice("light")).toBe("light");
    expect(parseChoice("dark")).toBe("dark");
    expect(parseChoice("system")).toBe("auto");
    expect(parseChoice(null)).toBe("auto");
  });

  it("ignores sun times that are not pairs of increasing numbers", () => {
    expect(parseSunWindows(null)).toBeNull();
    expect(parseSunWindows("nope")).toBeNull();
    expect(parseSunWindows('{"a":1}')).toBeNull();
    expect(parseSunWindows("[[2,1],[1,null]]")).toBeNull();
    expect(parseSunWindows("[[1,2],[5,3]]")).toEqual([[1, 2]]);
  });
});

describe("themeScript", () => {
  const run = (store: Record<string, string>) => {
    const classes = new Set<string>();
    const style: Record<string, string> = {};
    const document = {
      documentElement: {
        classList: {
          toggle: (name: string, on: boolean) => (on ? classes.add(name) : classes.delete(name)),
        },
        style,
      },
    };
    const localStorage = { getItem: (key: string) => store[key] ?? null };
    new Function("document", "localStorage", themeScript)(document, localStorage);
    return { dark: classes.has("dark"), scheme: style.colorScheme };
  };

  it("applies a manual choice", () => {
    expect(run({ theme: "dark" })).toEqual({ dark: true, scheme: "dark" });
    expect(run({ theme: "light" })).toEqual({ dark: false, scheme: "light" });
  });

  it("follows the saved sun times when the choice is auto", () => {
    const now = Date.now();
    const up = JSON.stringify([[now - HOUR, now + HOUR]]);
    const down = JSON.stringify([[now - 3 * HOUR, now - HOUR]]);
    expect(run({ "theme-sun": up })).toEqual({ dark: false, scheme: "light" });
    expect(run({ theme: "system", "theme-sun": down })).toEqual({ dark: true, scheme: "dark" });
  });
});
