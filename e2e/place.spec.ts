import { expect, test } from "@playwright/test";

const SUBANG = "/place/8504423-subang-jaya";

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the first screen has the weather, its four numbers and the alerts, in that order", async ({
    page,
  }) => {
    await page.goto(SUBANG);
    const hero = page.locator("main header");
    const condition = hero.locator("p", { hasText: /^Light Drizzle$/ });
    await expect(condition).toBeVisible();
    await expect(hero.getByText("Feels Like", { exact: true })).toBeVisible();

    // The buttons sit under the number they belong to, not between the summary and it.
    const save = hero.getByRole("button", { name: /^Save/ });
    expect((await save.boundingBox())!.y).toBeGreaterThan((await condition.boundingBox())!.y);

    // The hours are the next section, not a strip at the foot of the hero.
    await expect(hero.getByText(/^now$/i)).toHaveCount(0);

    // A warning is on the first screen, above the tab bar.
    const tabBar = (await page.getByRole("navigation", { name: "Main" }).boundingBox())!;
    const warning = (await page.getByText("Thunderstorms Warning").boundingBox())!;
    expect(warning.y + warning.height).toBeLessThanOrEqual(tabBar.y);
  });
});

test.describe("laptop", () => {
  test.use({ viewport: { width: 1366, height: 800 } });

  test("the next three days keep their rain chance and only the height of their rows", async ({
    page,
  }) => {
    await page.goto(SUBANG);
    const days = page.getByRole("region", { name: "Next 3 Days" });
    await expect(days.getByText(/^\d+%$/).first()).toBeVisible();

    const hours = (await page.getByRole("region", { name: "Next 48 Hours" }).boundingBox())!;
    expect((await days.boundingBox())!.height).toBeLessThan(hours.height - 100);
  });
});

test.describe("large screen", () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test("the hero's words start at its left edge", async ({ page }) => {
    await page.goto(SUBANG);
    const hero = (await page.locator("main header").boundingBox())!;
    const title = (await page
      .getByRole("heading", { level: 1, name: "Subang Jaya" })
      .boundingBox())!;
    expect(title.x - hero.x).toBeLessThanOrEqual(24);
  });
});
