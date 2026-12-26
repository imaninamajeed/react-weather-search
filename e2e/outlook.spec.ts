import { expect, test, type Page } from "@playwright/test";

const SUBANG = "/place/8504423-subang-jaya";

/** The width of the first day's low-to-high bar, the list's reason for being. */
async function firstBarWidth(page: Page) {
  const daily = page.getByRole("region", { name: "14-day outlook" });
  const bar = daily.locator("li div.bg-muted").first();
  await expect(bar).toBeVisible();
  return (await bar.boundingBox())!.width;
}

async function tabsTop(page: Page, path: string) {
  await page.goto(path);
  const tabs = page.getByRole("navigation", { name: "Location Sections" });
  await expect(tabs).toBeVisible();
  return (await tabs.boundingBox())!.y;
}

for (const [name, viewport] of [
  ["phone", { width: 390, height: 844 }],
  ["laptop", { width: 1366, height: 768 }],
  ["large screen", { width: 1920, height: 1080 }],
] as const) {
  test.describe(name, () => {
    test.use({ viewport });

    test("each day's temperature bar has room to read", async ({ page }) => {
      await page.goto(`${SUBANG}/outlook`);
      expect(await firstBarWidth(page)).toBeGreaterThan(48);
    });

    test("the tabs stay put when switching between a place's views", async ({ page }) => {
      const forecast = await tabsTop(page, SUBANG);
      expect(await tabsTop(page, `${SUBANG}/outlook`)).toBe(forecast);
      expect(await tabsTop(page, `${SUBANG}/history`)).toBe(forecast);
    });
  });
}

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the title is plain, so the first week starts on the first screen", async ({ page }) => {
    await page.goto(`${SUBANG}/outlook`);
    const title = page.getByRole("heading", { level: 1, name: "Subang Jaya" });
    await expect(title).toBeVisible();
    const header = (await title.locator("..").boundingBox())!;
    expect(header.height).toBeLessThan(100);

    const tabBar = (await page.getByRole("navigation", { name: "Main" }).boundingBox())!;
    const days = page.getByRole("region", { name: "14-day outlook" }).locator("li.grid");
    let onScreen = 0;
    for (const box of await days.evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect().bottom),
    )) {
      if (box <= tabBar.y) onScreen++;
    }
    expect(onScreen).toBeGreaterThanOrEqual(6);
  });
});

test.describe("laptop", () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test("the confidence card keeps its own height beside the list", async ({ page }) => {
    await page.goto(`${SUBANG}/outlook`);
    const list = (await page.getByRole("region", { name: "14-day outlook" }).boundingBox())!;
    const confidence = page.getByRole("region", { name: "Forecast confidence" });
    await expect(confidence.getByText("How Is This Calculated?")).toBeVisible();
    expect((await confidence.boundingBox())!.height).toBeLessThan(list.height - 150);
  });
});

test("days the models don't reach end in nothing, and the divider says why", async ({ page }) => {
  await page.goto(`${SUBANG}/outlook`);
  const daily = page.getByRole("region", { name: "14-day outlook" });
  await expect(daily.getByText("Days 8–14: indicative only, confidence not rated")).toBeVisible();
  // Only the sr-only "not rated" text is left on those rows, no visible dash.
  await expect(daily.getByText("–", { exact: true })).toHaveCount(0);
});

test("the chart calls today Today, as the list does", async ({ page }) => {
  await page.goto(`${SUBANG}/outlook`);
  const confidence = page.getByRole("region", { name: "Forecast confidence" });
  // The chart's only "Today" is its first day's label.
  await expect(confidence.locator("svg").getByText("Today", { exact: true })).toBeVisible();
});
