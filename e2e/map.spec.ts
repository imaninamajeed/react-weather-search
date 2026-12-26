import { expect, test } from "@playwright/test";
import { mockMapNetwork } from "./helpers";

test.use({
  launchOptions: {
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  },
});

test("the map shows the home place and radar controls", async ({ page }) => {
  await mockMapNetwork(page);
  await page.goto("/map");

  // A plain title, as on Alerts and Locations: no sky banner above the map.
  await expect(page.getByRole("heading", { level: 1, name: "Map" })).toBeVisible();
  await expect(page.locator("main section[data-sky]")).toHaveCount(0);
  await expect(page.locator("canvas.maplibregl-canvas")).toBeVisible();
  // The default home place is a focusable link on the map.
  await expect(page.locator(".maplibregl-marker").getByText("Subang Jaya")).toBeVisible();

  const scrubber = page.getByRole("slider", { name: "Radar Time" });
  await expect(scrubber).toHaveAttribute("aria-valuetext", "Latest frame");
  await scrubber.focus();
  await page.keyboard.press("Home");
  await expect(scrubber).toHaveAttribute("aria-valuetext", "120 minutes before the latest frame");

  const play = page.getByRole("button", { name: "Play Radar Animation" });
  await play.click();
  await expect(page.getByRole("button", { name: "Pause Radar Animation" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Pause Radar Animation" }).click();

  // Opacity is the lesser control: it waits behind a small button that shows its value.
  await page.getByRole("button", { name: "Radar Opacity: 70%" }).click();
  await expect(page.getByRole("slider", { name: "Radar Opacity" })).toBeVisible();
});

for (const viewport of [
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
]) {
  test(`the map is one screen at ${viewport.width}px: the controls are in view, the page does not scroll`, async ({
    page,
  }) => {
    await mockMapNetwork(page);
    await page.setViewportSize(viewport);
    await page.goto("/map");
    await expect(page.locator("canvas.maplibregl-canvas")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Map" })).toBeInViewport();
    const play = page.getByRole("button", { name: "Play Radar Animation" });
    await expect(play).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBeLessThanOrEqual(0);
    // The map takes the height the title and controls leave: well over half the screen.
    const map = (await page.getByRole("region", { name: /^Weather map/ }).boundingBox())!;
    expect(map.height).toBeGreaterThan(viewport.height * 0.55);
    // On a phone the controls stay clear of the bottom tab bar.
    if (viewport.width < 768) {
      const tabBar = (await page.getByRole("navigation", { name: "Main" }).boundingBox())!;
      const controls = (await play.boundingBox())!;
      expect(controls.y + controls.height).toBeLessThanOrEqual(tabBar.y);
    }
  });
}

test("clicking the map shows the weather at that spot", async ({ page }) => {
  await mockMapNetwork(page);
  await page.goto("/map");
  const canvas = page.locator("canvas.maplibregl-canvas");
  await expect(canvas).toBeVisible();
  const box = (await canvas.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.2);

  const popup = page.locator(".maplibregl-popup");
  await expect(popup.getByText("Open Forecast →")).toBeVisible();
  // Chance of rain carries the droplet and, for screen readers, its name.
  await expect(popup.getByText(/^Chance of rain \d+%$/)).toBeVisible();
  // The close button is big enough to hit: 24px, not MapLibre's 7px.
  const close = (await popup.getByRole("button", { name: "Close popup" }).boundingBox())!;
  expect(Math.min(close.width, close.height)).toBeGreaterThanOrEqual(24);
});

test("opens centred on a place from its forecast page", async ({ page }) => {
  await mockMapNetwork(page);
  await page.goto("/place/1850147-tokyo");
  await page.getByRole("link", { name: "Radar for Tokyo" }).click();

  await expect(page).toHaveURL(/\/map\?place=1850147-tokyo$/);
  // Tokyo isn't saved, but the focused place is still shown (and visible, i.e. in view).
  await expect(page.locator(".maplibregl-marker").getByText("Tokyo")).toBeVisible();
  // And there is a way back to its forecast, above the title.
  await page.getByRole("link", { name: "Tokyo forecast" }).click();
  await expect(page).toHaveURL(/\/place\/1850147-tokyo$/);
});
