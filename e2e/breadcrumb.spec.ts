import { expect, test } from "@playwright/test";
import { expectNoSeriousViolations, mockMapNetwork, seedPlaces } from "./helpers";

test.beforeEach(async ({ context, baseURL }) => {
  await seedPlaces(context, baseURL!);
});

test.describe("desktop", () => {
  test("the header says where you are, and the sidebar marks the current place", async ({
    page,
  }) => {
    await page.goto("/place/8504423-subang-jaya/outlook");
    await expect(
      page.getByRole("banner").getByRole("navigation", { name: "breadcrumb" }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Your Locations" }).getByRole("link", {
        name: /Subang Jaya/,
      }),
    ).toHaveAttribute("aria-current", "page");
  });
});

test.describe("wide desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("spells out the trail, with links back up", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya/outlook");
    const trail = page.getByRole("banner").getByRole("navigation", { name: "breadcrumb" });

    await expect(trail.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(trail.getByRole("link", { name: "Locations" })).toBeVisible();
    // The place is the page and is not navigable (shadcn renders it as a disabled link). The view
    // isn't a crumb: the place tabs under the header say it.
    const current = trail.getByText("Subang Jaya");
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(current).toHaveAttribute("aria-disabled", "true");
    await expect(trail.getByText("Outlook")).toHaveCount(0);

    await trail.getByRole("link", { name: "Locations" }).click();
    await expect(page).toHaveURL(/\/places$/);
  });
});

test.describe("tablet", () => {
  test.use({ viewport: { width: 800, height: 1000 } });

  test("folds the trail so it never runs into search", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya");
    const header = page.getByRole("banner");
    const trail = header.getByRole("navigation", { name: "breadcrumb" });
    await expect(trail.getByText("Subang Jaya")).toBeVisible();
    await expect(trail.getByRole("link", { name: "Dashboard" })).toBeHidden();

    const crumbs = (await trail.boundingBox())!;
    const search = (await header.getByRole("button", { name: "Search Locations" }).boundingBox())!;
    const name = (await trail.getByText("Subang Jaya").boundingBox())!;
    expect(name.x + name.width).toBeLessThanOrEqual(search.x);
    expect(crumbs.x + crumbs.width).toBeLessThanOrEqual(search.x + 1);
  });
});

// Below md the sidebar is a drawer and the breadcrumb wraps to a row of its own under the header.
test.describe("large phone", () => {
  test.use({ viewport: { width: 700, height: 900 } });

  test("the dropdown switches place and keeps the view you are on", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya/outlook");
    await page.getByRole("button", { name: "Switch Location" }).click();

    const menu = page.getByRole("menu");
    await expect(menu.getByRole("menuitem", { name: /Subang Jaya/ })).toContainText("Current");
    await expect(menu.getByRole("menuitem", { name: "All Locations" })).toBeVisible();

    await menu.getByRole("menuitem", { name: "Tokyo" }).click();
    await expect(page).toHaveURL(/\/place\/1850147-tokyo\/outlook$/);
    await expect(page.getByRole("heading", { level: 1, name: "Tokyo" })).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "breadcrumb" }).getByText("Tokyo"),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Location Sections" }).getByRole("link", {
        name: "Outlook",
      }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("includes the place you are viewing even when it isn't saved", async ({ page }) => {
    // A dropped pin: not saved, but still listed as where you are.
    await page.goto("/place/51.51,-0.13");
    await page.getByRole("button", { name: "Switch Location" }).click();
    await expect(page.getByRole("menuitem", { name: /51\.51/ })).toContainText("Current");
    await expect(page.getByRole("menuitem", { name: "Tokyo" })).toBeVisible();
  });

  test("top-level pages have a short trail", async ({ page }) => {
    await page.goto("/places");
    const trail = page.getByRole("navigation", { name: "breadcrumb" });
    await expect(trail.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(trail.getByText("Locations")).toHaveAttribute("aria-current", "page");

    await mockMapNetwork(page);
    await page.goto("/map");
    await expect(
      page.getByRole("navigation", { name: "breadcrumb" }).getByText("Map", { exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("sits in its own row under the top bar, on every page including the dashboard", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    const trail = page.getByRole("navigation", { name: "breadcrumb" });
    await expect(trail.getByText("Dashboard")).toHaveAttribute("aria-current", "page");

    // It follows you as you move, and the page body doesn't repeat it.
    await page.goto("/place/8504423-subang-jaya/history");
    await expect(trail.getByText("Subang Jaya")).toBeVisible();
    await expect(
      page.getByRole("main").getByRole("navigation", { name: "breadcrumb" }),
    ).toHaveCount(0);

    // Client-side navigation updates it too.
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Locations" })
      .click();
    await expect(page).toHaveURL(/\/places$/);
    await expect(trail.getByText("Locations")).toHaveAttribute("aria-current", "page");
  });

  test("the open dropdown is accessible", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya");
    await page.getByRole("button", { name: "Switch Location" }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await expectNoSeriousViolations(page);
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the header fits a phone: icon-only search, no horizontal scroll", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya/outlook");
    await expect(page.getByRole("button", { name: "Search Locations" })).toBeVisible();
    await expect(
      page.getByRole("banner").getByText("Search Locations", { exact: true }),
    ).toBeHidden(); // the label, not the button name
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("folds earlier levels into an ellipsis dropdown", async ({ page }) => {
    await page.goto("/place/8504423-subang-jaya/outlook");
    const trail = page.getByRole("navigation", { name: "breadcrumb" });

    // Only the place stays on screen; the view is in the tabs below.
    await expect(trail.getByRole("link", { name: "Locations" })).toBeHidden();
    await expect(trail.getByText("Subang Jaya")).toHaveAttribute("aria-current", "page");

    await trail.getByRole("button", { name: "Show Earlier Levels" }).click();
    await page.getByRole("menuitem", { name: "Locations" }).click();
    await expect(page).toHaveURL(/\/places$/);
  });
});
