import { expect, test } from "@playwright/test";

test.describe("Aphelion smoke", () => {
  test("boots to an interactive canvas with a HUD", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("canvas").first();
    await expect(canvas).toBeVisible({ timeout: 45_000 });
    await expect(page.getByTestId("hud")).toBeVisible();
    await expect(page.getByTestId("mission-panel")).toBeVisible();
    await expect(page.getByTestId("pause-toggle")).toBeVisible();
  });

  test("selecting a planet opens the body panel", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("canvas").first();
    await expect(canvas).toBeVisible({ timeout: 45_000 });
    // Click in the general direction of the inner system; the panel should
    // appear when something is selected via the orbit line click zone.
    await page.getByTestId("planet-vireo").dispatchEvent("click");
    await expect(page.getByTestId("body-panel")).toBeVisible({ timeout: 20_000 });
  });

  test("time controls pause and change rate", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 45_000 });
    await page.getByTestId("pause-toggle").click();
    await expect(page.getByTestId("pause-toggle")).toHaveAttribute("aria-label", /Resume/);
    await page.getByTestId("rate-100").click();
    await expect(page.getByTestId("rate-100")).toHaveAttribute("aria-pressed", "true");
  });

  test("mission flow reaches planning with alignment hint", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 45_000 });
    await page.getByTestId("target-vireo").click();
    await expect(page.getByTestId("execute-transfer")).toBeVisible();
    await expect(page.getByTestId("execute-transfer")).toBeDisabled();
  });

  test("fly camera mode unlocks via switcher", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 45_000 });
    await page.getByRole("button", { name: "Fly" }).click();
    await expect(page.getByRole("button", { name: "Fly" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
