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
    await page.getByTestId("body-select-vireo").click();
    await expect(page.getByTestId("body-panel")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("body-panel")).toContainText("Vireo");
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

  test("theme toggle switches the document theme and persists", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 45_000 });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    // Wake the HUD in case the idle fade hid it during a slow software-rendered boot.
    await page.mouse.move(2, 300);
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.getByTestId("theme-toggle")).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("no uncaught page errors during a full interaction sweep", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto("/");
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 45_000 });
    await page.getByTestId("body-select-vireo").click();
    await page.getByRole("button", { name: "Inspect" }).click();
    await page.getByTestId("target-vireo").click();
    await page.getByTestId("pause-toggle").click();
    await page.getByTestId("rate-100").click();
    await expect(errors).toHaveLength(0);
  });
});
