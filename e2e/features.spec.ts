import { expect, test } from "@playwright/test";
import { seedPlaces } from "./helpers";

test.describe("alerts", () => {
  test("official warnings lead, forecast signals follow, and sources are named", async ({
    page,
  }) => {
    await page.goto("/place/8504423-subang-jaya");
    const alerts = page.getByRole("region", { name: "Alerts" });

    await expect(alerts.getByText("Thunderstorms Warning")).toBeVisible();
    await expect(alerts.getByText(/Official: MET Malaysia/)).toBeVisible();
    await expect(alerts.getByText("Forecast Signal").first()).toBeVisible();
    await expect(alerts.getByText("Checked: Forecast signals, MET Malaysia.")).toBeVisible();

    await alerts.getByText("Full Notice").click();
    await expect(alerts.getByText(/expected over the states of Selangor/)).toBeVisible();
  });

  test("the dashboard summarises the most important alerts and names each place", async ({
    page,
    context,
    baseURL,
  }) => {
    await seedPlaces(context, baseURL!);
    await page.goto("/dashboard");
    const alerts = page.getByRole("region", { name: "Alerts" });

    // Two places, three alerts in all (one official warning and two forecast signals). The banner
    // counts them all, shows the two most important as chips and says how many more there are.
    await expect(alerts.getByText("1 warning and 2 advisories")).toBeVisible();
    await expect(alerts.getByText("Thunderstorms Warning")).toBeVisible();
    // Every chip names its place and links to it; the official warning comes first.
    const chips = alerts.getByRole("link", { name: /Subang Jaya/ });
    await expect(chips).toHaveCount(2);
    await expect(chips.first()).toContainText("Thunderstorms Warning");
    await expect(chips.first()).toHaveAttribute("href", "/place/8504423-subang-jaya");
    await expect(alerts.getByText("+1 more")).toBeVisible();

    await alerts.getByRole("link", { name: /All Alerts/ }).click();
    await expect(page).toHaveURL(/\/alerts$/);
  });

  test("on a phone the dashboard says where the alerts are and keeps the day's numbers", async ({
    page,
    context,
    baseURL,
  }) => {
    await seedPlaces(context, baseURL!);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/dashboard");
    const alerts = page.getByRole("region", { name: "Alerts" });
    await expect(alerts.getByText("1 warning and 2 advisories")).toBeVisible();
    // No room for the chips, so a line under the count names the places, most serious first.
    await expect(alerts.getByText("Subang Jaya and Tokyo", { exact: true })).toBeVisible();
    // What it is doing now: the condition and the day's four numbers sit beside the place.
    const hero = page.locator("main header");
    // The paragraph, not the hours' screen-reader labels, which say the same.
    await expect(hero.locator("p", { hasText: /^Light Drizzle$/ })).toBeVisible();
    for (const fact of [
      /^Feels Like \d+°$/,
      /^H \d+° \/ L \d+°$/,
      /^Rain Today \d+%$/,
      /^Wind \d+ km\/h$/,
    ]) {
      await expect(hero.getByText(fact)).toBeVisible();
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBeLessThanOrEqual(0);
  });

  test("when alerts can't be checked, the dashboard offers to try again", async ({
    page,
    context,
    baseURL,
  }) => {
    // The mock fails every forecast at this latitude (OUTAGE_LATITUDE in e2e/mock-upstream.mjs).
    const outage = { key: "1-outage", name: "Outage", latitude: 56.78, longitude: 10 };
    const preferences = { units: "metric", homeKey: outage.key, places: [outage] };
    await context.addCookies([{ name: "wx", value: JSON.stringify(preferences), url: baseURL! }]);
    await page.goto("/dashboard");
    const alerts = page.getByRole("region", { name: "Alerts" });
    await expect(alerts.getByText("Couldn't check every alert.")).toBeVisible();
    await expect(alerts.getByRole("button", { name: "Try Again" })).toBeVisible();
    // The home forecast failed too, and its panel doesn't claim the rest of the page is fine.
    await expect(page.getByText("Your home forecast is unavailable")).toBeVisible();
    await expect(page.getByText(/unaffected/)).toHaveCount(0);
  });

  test("with more than three alerts the dashboard caps the list and links to the rest", async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      {
        name: "wx",
        value: JSON.stringify({
          units: "metric",
          homeKey: "8504423-subang-jaya",
          places: [
            {
              key: "8504423-subang-jaya",
              name: "Subang Jaya",
              region: "Selangor",
              countryCode: "MY",
              latitude: 3.04384,
              longitude: 101.58062,
            },
            { key: "1850147-tokyo", name: "Tokyo", latitude: 35.6895, longitude: 139.69171 },
            { key: "51.51,-0.13", name: "Pin", latitude: 51.51, longitude: -0.13 },
          ],
        }),
        url: baseURL!,
      },
    ]);
    await page.goto("/dashboard");
    const alerts = page.getByRole("region", { name: "Alerts" });
    await expect(alerts.getByText("Thunderstorms Warning")).toBeVisible();
    // Two are shown as chips, each a link to its place, and the official warning is first; the
    // other two are behind "All Alerts".
    const chips = alerts.getByRole("listitem").filter({ has: page.getByRole("link") });
    await expect(chips).toHaveCount(2);
    await expect(chips.first()).toContainText("Thunderstorms Warning");
    await expect(alerts.getByText("+2 more")).toBeVisible();

    await alerts.getByRole("link", { name: "All Alerts" }).click();
    await expect(page).toHaveURL(/\/alerts$/);
    // All four are on the alerts page, under its first tab.
    await expect(
      page
        .getByRole("navigation", { name: "Filter Alerts" })
        .getByRole("link", { name: "All (4)" }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("the alerts page lists everything by place, under tabs that narrow it", async ({
    page,
    context,
    baseURL,
  }) => {
    await seedPlaces(context, baseURL!);
    await page.goto("/alerts");
    await expect(page.getByRole("heading", { level: 1, name: "Alerts" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Subang Jaya" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Tokyo" })).toBeVisible();
    // No sky banner, in this state or any other: the tabs carry the counts.
    await expect(page.locator("main section[data-sky]")).toHaveCount(0);
    const tabs = page.getByRole("navigation", { name: "Filter Alerts" });
    // Warnings and Advisories split All between them, so the counts add up. Who issued an alert
    // is not a tab: each row says it.
    await expect(tabs.getByRole("link")).toHaveText(["All (3)", "Warnings (1)", "Advisories (2)"]);
    await expect(tabs.getByRole("link", { name: "All (3)" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await tabs.getByRole("link", { name: "Warnings (1)" }).click();
    await expect(page).toHaveURL(/\?show=warnings$/);
    // Tokyo has only an advisory, so it drops out; Subang Jaya keeps its official warning, which
    // still says who issued it.
    await expect(page.getByRole("heading", { level: 2, name: "Subang Jaya" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Tokyo" })).toHaveCount(0);
    await expect(page.getByText("Thunderstorms Warning")).toBeVisible();
    await expect(page.getByText(/Official: MET Malaysia/)).toBeVisible();
    await expect(page.getByText("Checked: Forecast signals, MET Malaysia.")).toBeVisible();

    await tabs.getByRole("link", { name: "Advisories (2)" }).click();
    await expect(page).toHaveURL(/\?show=advisories$/);
    await expect(page.getByRole("heading", { level: 2, name: "Tokyo" })).toBeVisible();
    await expect(page.getByText("Thunderstorms Warning")).toHaveCount(0);
    // The advisories are forecast signals, labelled as such on each alert.
    const forecastSignal = page.getByText("Forecast Signal", { exact: true });
    await expect(forecastSignal.first()).toBeVisible();

    // Each location's card folds away and comes back with the button in its header.
    await page.goto("/alerts");
    await page.getByRole("button", { name: "Collapse Subang Jaya" }).click();
    await expect(page.getByText("Thunderstorms Warning")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 2, name: "Subang Jaya" })).toBeVisible();
    await page.getByRole("button", { name: "Expand Subang Jaya" }).click();
    await expect(page.getByText("Thunderstorms Warning")).toBeVisible();

    // The official notice links out to its issuer, and says it opens a new tab.
    await page.getByText("Full Notice").click();
    await expect(
      page.getByRole("link", { name: "Source: MET Malaysia (opens in a new tab)" }),
    ).toHaveAttribute("target", "_blank");

    // The Official tab is gone; an old link to it lists everything.
    await page.goto("/alerts?show=official");
    await expect(tabs.getByRole("link", { name: "All (3)" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByRole("heading", { level: 2, name: "Tokyo" })).toBeVisible();
  });

  test("when no location can be checked, the alerts page says so once and offers to try again", async ({
    page,
    context,
    baseURL,
  }) => {
    // The mock fails every forecast at this latitude (OUTAGE_LATITUDE in e2e/mock-upstream.mjs).
    const outage = { key: "1-outage", name: "Outage", latitude: 56.78, longitude: 10 };
    const preferences = { units: "metric", homeKey: outage.key, places: [outage] };
    await context.addCookies([{ name: "wx", value: JSON.stringify(preferences), url: baseURL! }]);
    await page.goto("/alerts");
    await expect(page.getByRole("heading", { level: 1, name: "Alerts" })).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Couldn't check alerts" }),
    ).toBeVisible();
    // Never read as an all-clear, and said once: no second "couldn't check" line under it.
    await expect(page.getByText("so this isn't an all-clear")).toBeVisible();
    await expect(page.getByText(/^Couldn't check one location/)).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Filter Alerts" })).toHaveCount(0);
    await expect(page.locator("main section[data-sky]")).toHaveCount(0);

    // Trying again checks again in place, without a reload.
    await page.evaluate(() => ((window as Window & { stayed?: boolean }).stayed = true));
    await page.getByRole("button", { name: "Try Again" }).click();
    await expect(page.getByRole("button", { name: "Try Again" })).toBeEnabled();
    await expect(
      page.getByRole("heading", { level: 2, name: "Couldn't check alerts" }),
    ).toBeVisible();
    expect(await page.evaluate(() => (window as Window & { stayed?: boolean }).stayed)).toBe(true);
  });

  for (const viewport of [
    { width: 1366, height: 768 },
    { width: 390, height: 844 },
  ]) {
    test(`the alerts page is one screen at ${viewport.width}px: the list scrolls, the page does not`, async ({
      page,
      context,
      baseURL,
    }) => {
      await seedPlaces(context, baseURL!);
      await page.setViewportSize(viewport);
      await page.goto("/alerts");
      const list = page.getByRole("region", { name: "By Location" });
      await expect(list.getByRole("heading", { level: 2, name: "Tokyo" })).toBeAttached();
      // The heading, the tabs and the note of what was checked stay on screen…
      await expect(page.getByRole("heading", { level: 1, name: "Alerts" })).toBeInViewport();
      await expect(page.getByRole("link", { name: "All (3)" })).toBeInViewport();
      await expect(page.getByText("Checked: Forecast signals, MET Malaysia.")).toBeInViewport();
      expect(
        await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
      ).toBeLessThanOrEqual(0);
      // …and whatever doesn't fit is reached by scrolling the list, by touch, wheel or keyboard.
      await expect(list).toHaveAttribute("tabindex", "0");
      await list.evaluate((element) => element.scrollTo(0, element.scrollHeight));
      await expect(list.getByRole("heading", { level: 2, name: "Tokyo" })).toBeInViewport();
    });
  }

  test("places with no matching warning say so", async ({ page }) => {
    await page.goto("/place/1850147-tokyo");
    const alerts = page.getByRole("region", { name: "Alerts" });
    // Tokyo reuses the same mocked forecast, so it has the forecast signal but no official feed.
    await expect(alerts.getByText(/Official/)).toHaveCount(0);
    await expect(alerts.getByText("Checked: Forecast signals.")).toBeVisible();
  });
});

test.describe("outlook", () => {
  test("the forecast page teases three days and links to the full outlook", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya");
    const teaser = page.getByRole("region", { name: "Next 3 days" });
    const tabs = page.getByRole("navigation", { name: "Location Sections" });
    await expect(teaser.getByRole("listitem")).toHaveCount(3);
    await expect(page.getByRole("heading", { name: "14-day outlook" })).toHaveCount(0);

    await teaser.getByRole("link", { name: /14-Day Outlook and Confidence/ }).click();
    await expect(page).toHaveURL(/\/place\/8504423-subang-jaya\/outlook$/);
    await expect(tabs.getByRole("link", { name: "Outlook" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("rates each day inline and explains how far to trust the week", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya/outlook");
    const daily = page.getByRole("region", { name: "14-day outlook" });
    // 14 days listed; the models cover the first 7, each rated high, medium or low.
    await expect(
      daily.getByText("Days 8–14: indicative only, confidence not rated", { exact: false }),
    ).toBeVisible();
    await expect(daily.getByText(/(High|Medium|Low) confidence/)).toHaveCount(7);

    const section = page.getByRole("region", { name: "Forecast confidence" });
    await expect(section.getByText(/GFS expects .* of rain/)).toBeVisible();
    await section.getByRole("radio", { name: "Rainfall" }).click();
    await section.getByText("View as Table").click();
    await expect(section.getByRole("row")).toHaveCount(8); // header + 7 days
  });

  test("moves between a place's three views", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya");
    const tabs = page.getByRole("navigation", { name: "Location Sections" });
    await expect(tabs.getByRole("link", { name: "Forecast" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await tabs.getByRole("link", { name: "Outlook" }).click();
    await expect(page).toHaveURL(/\/outlook$/);
    await expect(page.getByRole("region", { name: "14-day outlook" })).toBeVisible();
    // Let the new view finish loading before moving on; navigating mid-stream is what made this flaky.
    await page.waitForLoadState("networkidle");
    await tabs.getByRole("link", { name: "Climate" }).click();
    await expect(page).toHaveURL(/\/history$/);
    await expect(tabs.getByRole("link", { name: "Climate" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await tabs.getByRole("link", { name: "Forecast" }).click();
    await expect(page).toHaveURL(/\/place\/8504423-subang-jaya$/);
  });
});

test("the 48-hour chart switches metric and has a table twin", async ({ page }) => {
  await page.goto("/place/8504423-subang-jaya");
  const section = page.getByRole("region", { name: "Next 48 hours" });
  for (const metric of ["Rain", "Wind", "Temperature"]) {
    await section.getByRole("radio", { name: metric }).click();
    await expect(section.getByRole("radio", { name: metric })).toBeChecked();
  }
  await section.getByText("View as Table").click();
  await expect(section.getByRole("table").getByRole("row")).toHaveCount(49);
});

test("climate history compares the year with normals", async ({ page }) => {
  await page.goto("/place/8504423-subang-jaya/history");
  await expect(page.getByRole("heading", { level: 1, name: "Subang Jaya" })).toBeVisible();
  const glance = page.getByRole("region", { name: "The year at a glance" });
  await expect(glance.getByText("Rainfall")).toBeVisible();
  await expect(glance.getByText("Warmest day")).toBeVisible();
  await expect(page.getByRole("region", { name: "Daily highs" })).toBeVisible();

  await page.getByText("Monthly Rainfall as a Table").click();
  await expect(
    page.getByRole("table", { name: "Monthly rainfall against normal" }).getByRole("row"),
  ).toHaveCount(13);

  // Navigation between a place's views.
  await page
    .getByRole("navigation", { name: "Location Sections" })
    .getByRole("link", { name: "Forecast" })
    .click();
  await expect(page).toHaveURL(/\/place\/8504423-subang-jaya$/);
});

test("the forecast page reads now, alerts, what's next, then the detailed readings", async ({
  page,
}) => {
  await page.goto("/place/8504423-subang-jaya");
  const top = async (name: string, level = 2) =>
    (await page.getByRole("heading", { level, name }).boundingBox())!.y;
  // Current conditions open the page: the hero carries the temperature and the day's four numbers.
  const hero = page.locator("header").filter({
    has: page.getByRole("heading", { level: 1, name: "Subang Jaya" }),
  });
  await expect(hero.getByText("Feels Like")).toBeVisible();
  await expect(hero.getByText("Rain Today")).toBeVisible();
  expect(await top("Subang Jaya", 1)).toBeLessThan(await top("Alerts"));
  expect(await top("Alerts")).toBeLessThan(await top("Next 48 hours"));
  expect(await top("Next 48 hours")).toBeLessThan(await top("Right now"));
});
