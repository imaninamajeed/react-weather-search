import { expect, test } from "@playwright/test";

test("unknown places show a helpful not-found page", async ({ page }) => {
  for (const key of ["nope", "999999999-nowhere", "91,10"]) {
    await page.goto(`/place/${key}`);
    await expect(
      page.getByRole("heading", { level: 1, name: "We Couldn't Find That Location" }),
    ).toBeVisible();
    // Next.js emits the tag in both <head> and the streamed body.
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  }
});

test("a non-canonical place URL redirects to the canonical one", async ({ page }) => {
  await page.goto("/place/8504423-some-old-slug");
  await expect(page).toHaveURL(/\/place\/8504423-subang-jaya$/);
  await page.goto("/place/3.0438,101.5806");
  await expect(page).toHaveURL(/\/place\/3\.04%2C101\.58$/);
});

test("one failing upstream degrades a single card, not the page", async ({ page }) => {
  // The mock fails air quality for this latitude only.
  await page.goto("/place/12.34,56.78");
  await expect(page.getByText("Air quality is unavailable")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Next 48 hours" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Next 3 days" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Try Again" })).toBeVisible();
  await expect(page.getByText("Humidity", { exact: true })).toBeVisible();

  // The two-week outlook is its own page and survives too.
  await page.goto("/place/12.34,56.78/outlook");
  await expect(page.getByRole("heading", { level: 2, name: "14-day outlook" })).toBeVisible();
});

// A reading's tile is narrow: the failure panel stacks its art over its words instead of spilling
// over the next tile (phone) or past the page edge (laptop).
for (const viewport of [
  { width: 390, height: 844 },
  { width: 1366, height: 800 },
]) {
  test(`a failed reading stays inside its tile at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/place/12.34,56.78");
    const panel = page.getByRole("alert").filter({ hasText: "Air quality is unavailable" });
    const box = (await panel.boundingBox())!;
    for (const part of [
      panel.getByText("Air quality is unavailable"),
      panel.getByRole("button", { name: "Try Again" }),
    ]) {
      const inner = (await part.boundingBox())!;
      expect(inner.x).toBeGreaterThanOrEqual(box.x);
      expect(inner.x + inner.width).toBeLessThanOrEqual(box.x + box.width + 1);
      expect(inner.y + inner.height).toBeLessThanOrEqual(box.y + box.height + 1);
    }
  });
}

test("a forecast outage keeps the place: its name, its tabs and its buttons", async ({ page }) => {
  // The mock fails the forecast at this latitude.
  await page.goto("/place/56.78,10");
  await expect(page.getByRole("heading", { level: 1, name: /56\.78°N/ })).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "The Forecast Didn't Load" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Try Again" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save", exact: true })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Location Sections" }).getByRole("link", {
      name: "Climate",
    }),
  ).toBeVisible();
  // A server log reference means nothing to a visitor.
  await expect(page.getByText(/^Reference:/)).toHaveCount(0);
});

test("an outage on the outlook keeps its title and tabs too", async ({ page }) => {
  await page.goto("/place/56.78,10/outlook");
  await expect(page.getByRole("heading", { level: 1, name: /56\.78°N/ })).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "The Forecast Didn't Load" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Try Again" })).toBeVisible();
  const tabs = page.getByRole("navigation", { name: "Location Sections" });
  await expect(tabs.getByRole("link", { name: "Outlook" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByText(/^Reference:/)).toHaveCount(0);
});
