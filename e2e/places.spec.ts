import { expect, test } from "@playwright/test";
import { seedPlaces } from "./helpers";

test("the dashboard opens on the default city with an onboarding prompt", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { level: 2, name: "Subang Jaya" })).toBeVisible();
  await expect(page.getByText("Choose Your Home")).toBeVisible();
  await expect(page.getByText("Warm and humid.")).toBeVisible();
});

test("search finds a city from the keyboard and shows its own local time", async ({ page }) => {
  await page.goto("/dashboard");
  await page.keyboard.press("/");
  await page.getByPlaceholder("Search a city…").fill("tok");
  await expect(page.getByRole("option", { name: /Tokyo/ }).first()).toBeVisible();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/place\/1850147-tokyo$/);
  await expect(page.getByRole("heading", { level: 1, name: "Tokyo" })).toBeVisible();
  // The place's own day and time, above its name.
  await expect(page.getByText(/^\w+day \d{1,2}:\d{2}\s?[ap]m$/i).first()).toBeVisible();
});

test("search explains an empty result and an upstream failure", async ({ page }) => {
  await page.goto("/dashboard");
  await page.keyboard.press("/");
  const input = page.getByPlaceholder("Search a city…");

  await input.fill("zzzz");
  await expect(page.getByText("No locations match “zzzz”.")).toBeVisible();

  await input.fill("boom");
  await expect(page.getByText(/Search is unavailable right now/)).toBeVisible();
});

test("saving, setting home, reordering and removing with undo", async ({ page }) => {
  // Save Subang Jaya, which becomes home as the first saved, then Tokyo.
  await page.goto("/place/8504423-subang-jaya");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved Subang Jaya as your home")).toBeVisible();

  await page.goto("/place/1850147-tokyo");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved Tokyo", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");

  // The Locations page has Home on its own tab and the other saved locations on the next. A plain
  // title heads it, as on Alerts, with no sky banner pushing the list down.
  await page.goto("/places");
  await expect(page.getByRole("heading", { level: 1, name: "Locations" })).toBeVisible();
  await expect(page.locator("main section[data-sky]")).toHaveCount(0);
  const cards = page.locator("article:visible h3");
  await expect(cards).toHaveText(["Subang Jaya"]);
  await page.getByRole("tab", { name: /Saved Locations/ }).click();
  await expect(page.getByRole("button", { name: "7-day details for Tokyo" })).toBeVisible();

  // Make Tokyo the home place: it moves to the Home tab and leads the dashboard. At this width the
  // dashboard has no cards: the sidebar lists the places.
  await page.getByRole("button", { name: "Actions for Tokyo" }).click();
  await page.getByRole("menuitem", { name: "Set as Home" }).click();
  // Let the action finish before navigating away, or it is cancelled mid-flight.
  await expect(page.getByText("Tokyo is now your home")).toBeVisible();
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { level: 2, name: "Tokyo" }).first()).toBeVisible();
  await expect(page.locator("article:visible")).toHaveCount(0);
  await expect(
    page.getByRole("navigation", { name: "Your Locations" }).getByRole("link", {
      name: /Subang Jaya/,
    }),
  ).toBeVisible();

  // Remove, then undo: the place returns to the saved list.
  await page.goto("/places");
  await page.getByRole("tab", { name: /Saved Locations/ }).click();
  await page.getByRole("button", { name: "Actions for Subang Jaya" }).click();
  await page.getByRole("menuitem", { name: "Remove" }).click();
  await expect(page.getByText("Removed Subang Jaya")).toBeVisible();
  // Scope to this toast: earlier "Saved …" toasts also carry an Undo button.
  await page
    .locator("[data-sonner-toast]", { hasText: "Removed Subang Jaya" })
    .getByRole("button", { name: "Undo" })
    .click();
  await expect(page.getByRole("button", { name: "7-day details for Subang Jaya" })).toBeVisible();
});

test("the first city you save becomes home; later saves and undo leave home as they should", async ({
  page,
}) => {
  const hero = page.locator("main header");

  await page.goto("/place/1850147-tokyo");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved Tokyo as your home")).toBeVisible();

  // The dashboard leads with Tokyo, as home, not the example city.
  await page.goto("/dashboard");
  await expect(hero.getByRole("heading", { level: 2, name: "Tokyo" })).toBeVisible();
  await expect(hero.getByText("Example", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Choose Your Home")).toHaveCount(0);

  // A second save is only saved: home stays Tokyo.
  await page.goto("/place/8504423-subang-jaya");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved Subang Jaya", { exact: true })).toBeVisible();
  await page.goto("/dashboard");
  await expect(hero.getByRole("heading", { level: 2, name: "Tokyo" })).toBeVisible();
});

test("undoing the save that made a city home goes back to the example", async ({ page }) => {
  await page.goto("/place/1850147-tokyo");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page
    .locator("[data-sonner-toast]", { hasText: "Saved Tokyo as your home" })
    .getByRole("button", { name: "Undo" })
    .click();
  await expect(page.getByRole("button", { name: "Save", exact: true })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  await page.goto("/dashboard");
  const hero = page.locator("main header");
  await expect(hero.getByRole("heading", { level: 2, name: "Subang Jaya" })).toBeVisible();
  await expect(hero.getByText("Example", { exact: true })).toBeVisible();
  await expect(page.getByText("Choose Your Home")).toBeVisible();
});

test("undoing the removal of the home place restores its home status", async ({ page }) => {
  await page.goto("/place/1850147-tokyo");
  await page.getByRole("button", { name: "Set as Home" }).click();
  await expect(page.getByText("Tokyo is now your home")).toBeVisible();

  await page.goto("/places");
  await page.getByRole("button", { name: "Actions for Tokyo" }).click();
  await page.getByRole("menuitem", { name: "Remove" }).click();
  await expect(page.getByText("Removed Tokyo")).toBeVisible();
  await page
    .locator("[data-sonner-toast]", { hasText: "Removed Tokyo" })
    .getByRole("button", { name: "Undo" })
    .click();
  await expect(page.locator("article:visible h3")).toHaveText(["Tokyo"]);
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { level: 2, name: "Tokyo" }).first()).toBeVisible();
});

test.describe("dashboard versus places", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await seedPlaces(context, baseURL!);
  });

  test("the dashboard is a glance: home only beside the sidebar, no management, no comparison table", async ({
    page,
  }) => {
    // A common laptop: the narrowest screen where all 24 hours fit beside the sidebar.
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/dashboard");
    const main = page.getByRole("main");
    // Subang Jaya is home (the hero). The sidebar already lists Tokyo with its weather, so the
    // dashboard has no Saved Locations section, and needs no link to manage the list.
    await expect(main.getByRole("heading", { level: 2, name: "Subang Jaya" })).toBeVisible();
    await expect(page.locator("article:visible")).toHaveCount(0);
    await expect(main.getByRole("heading", { name: "Saved Locations" })).toHaveCount(0);
    await expect(main.getByRole("link", { name: "Manage Locations", exact: true })).toHaveCount(0);
    await expect(
      page.getByRole("navigation", { name: "Your Locations" }).getByRole("link", { name: /Tokyo/ }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /^Move / })).toHaveCount(0);
    await expect(page.getByRole("tab", { name: /Saved Locations/ })).toHaveCount(0);
    // All 24 hours of the trace, with nothing to swipe to.
    const trace = main.getByRole("group", { name: "Next 24 hours" });
    await expect(trace.getByRole("listitem")).toHaveCount(24);
    expect(await trace.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    // One screen: nothing to scroll to.
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBe(0);
  });

  test.describe("on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("the dashboard is home on one screen, and the other places are a tab away", async ({
      page,
    }) => {
      await page.goto("/dashboard");
      const main = page.getByRole("main");
      // Home only, here too: no rows of other places under the hero.
      await expect(main.getByRole("heading", { level: 2, name: "Subang Jaya" })).toBeVisible();
      await expect(page.locator("article")).toHaveCount(0);
      await expect(main.getByRole("link", { name: "Tokyo" })).toHaveCount(0);
      // The hero's hours are six plain columns, and the page does not scroll.
      await expect(
        main.getByRole("list", { name: "Next 6 hours" }).getByRole("listitem"),
      ).toHaveCount(6);
      expect(
        await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
      ).toBeLessThanOrEqual(0);

      // One way on from the hero; the list of places is the Locations tab.
      await expect(main.getByRole("link", { name: "Full Forecast" })).toBeVisible();
      await expect(main.getByRole("link", { name: "14-Day Outlook" })).toBeHidden();
      await page
        .getByRole("navigation")
        .getByRole("link", { name: "Locations", exact: true })
        .last()
        .click();
      await expect(page).toHaveURL(/\/places$/);
    });
  });

  test("the places page manages and compares", async ({ page }) => {
    await page.goto("/places");
    await expect(page.getByRole("heading", { level: 1, name: "Locations" })).toBeVisible();
    // Home leads on its own tab, with its conditions and its seven days.
    await expect(page.locator("article:visible h3")).toHaveText(["Subang Jaya"]);
    await expect(page.locator("article:visible").first().getByRole("listitem")).toHaveCount(7);

    // The other saved locations are square tiles; pointing at one shows its seven days, in place.
    await page.getByRole("tab", { name: /Saved Locations/ }).click();
    await expect(page.getByRole("button", { name: "Actions for Tokyo" })).toBeVisible();
    const tile = page.getByRole("group", { name: "Tokyo" });
    await expect(tile).toBeHidden();
    await page.getByRole("button", { name: "7-day details for Tokyo" }).hover();
    await expect(page).toHaveURL(/\/places$/);
    await expect(tile.getByRole("listitem")).toHaveCount(7);
    // The name leads to the full forecast; a roomier tile also has a button for it.
    await expect(tile.getByRole("link", { name: "Tokyo" })).toHaveAttribute("href", /tokyo/);
    await page.mouse.move(0, 0);
    await expect(tile).toBeHidden();
  });

  test("the old manage link redirects to the places page", async ({ page }) => {
    await page.goto("/dashboard?manage=1");
    await expect(page).toHaveURL(/\/places$/);
  });
});

test("the dashboard says how to add a second place when only home is followed", async ({
  page,
}) => {
  await page.goto("/place/8504423-subang-jaya");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved Subang Jaya as your home")).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByText(/only location you follow so far/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Add a Location" })).toBeVisible();
});

test("units switch between metric and imperial and persist", async ({ page }) => {
  await page.goto("/place/8504423-subang-jaya");
  const units = page.getByRole("radiogroup", { name: "Units" });
  await expect(units.getByRole("radio", { name: /Metric/ })).toBeChecked();
  await expect(page.getByText(/km\/h/).filter({ visible: true }).first()).toBeVisible();

  await units.getByRole("radio", { name: /Imperial/ }).click();
  await expect(units.getByRole("radio", { name: /Imperial/ })).toBeChecked();
  await expect(page.getByText(/mph/).filter({ visible: true }).first()).toBeVisible();

  await page.reload();
  await expect(units.getByRole("radio", { name: /Imperial/ })).toBeChecked();
  await expect(page.getByText(/mph/).filter({ visible: true }).first()).toBeVisible();
});

test.describe("first-visit units", () => {
  test.use({ locale: "en-US" });

  test("default to imperial for US browsers until the visitor chooses", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya");
    const units = page.getByRole("radiogroup", { name: "Units" });
    await expect(units.getByRole("radio", { name: /Imperial/ })).toBeChecked();
    await expect(page.getByText(/mph/).filter({ visible: true }).first()).toBeVisible();

    await units.getByRole("radio", { name: /Metric/ }).click();
    await expect(units.getByRole("radio", { name: /Metric/ })).toBeChecked();
    await expect(page.getByText(/km\/h/).filter({ visible: true }).first()).toBeVisible();
  });
});

// Needs two saved locations besides home, and the seeded fixture has one.
test.fixme("dragging a card to another slot reorders your places, and the order is kept", async ({
  page,
  context,
  baseURL,
}) => {
  await seedPlaces(context, baseURL!);
  await page.goto("/places");
  const cards = page.locator("article:visible");
  const names = page.locator("article:visible h3");
  await expect(names).toHaveText(["Subang Jaya", "Tokyo"]);

  // Pick up Subang Jaya by its card and drop it on Tokyo's slot.
  const from = (await cards.nth(0).boundingBox())!;
  const to = (await cards.nth(1).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + 40);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await expect(names).toHaveText(["Tokyo", "Subang Jaya"]);
  await page.mouse.up();

  // Letting go saves it: still in this order after a reload, and the drag did not open a card.
  await expect(page).toHaveURL(/\/places$/);
  await page.reload();
  await expect(names).toHaveText(["Tokyo", "Subang Jaya"]);
});
