import { test, expect } from "@playwright/test";

// Needs only a running app. Required: E2E_BASE_URL. Optional: E2E_CHROME_PATH.
if (!process.env.E2E_BASE_URL) throw new Error("Set E2E_BASE_URL for local E2E tests.");
test.use({ baseURL: process.env.E2E_BASE_URL, launchOptions: { executablePath: process.env.E2E_CHROME_PATH } });

const startButton = (name: string) => ({ name, exact: true });

test.describe("a visitor in Indonesia", () => {
  test.use({ timezoneId: "Asia/Makassar" });

  test("gets the Indonesian page at / and can switch to English for good", async ({ page }) => {
    await page.goto("/?utm_source=test#faq");
    await expect(page).toHaveURL(/\/id\?utm_source=test#faq$/);
    await expect(page.getByRole("button", startButton("Mulai"))).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "id");

    await page.getByRole("link", { name: "EN (English)", exact: true }).click();
    await expect(page.getByRole("button", startButton("Get Started"))).toBeVisible();

    await page.goto("/");
    await expect(page.getByRole("button", startButton("Get Started"))).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/");
  });
});

test.describe("a visitor outside Indonesia", () => {
  // Singapore shares central Indonesia's UTC+8 offset but is not Indonesia
  test.use({ timezoneId: "Asia/Singapore" });

  test("gets English at / until they choose Indonesian", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", startButton("Get Started"))).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/");

    await page.getByRole("link", { name: "ID (Bahasa Indonesia)", exact: true }).click();
    await expect(page.getByRole("button", startButton("Mulai"))).toBeVisible();

    await page.goto("/");
    await expect(page).toHaveURL(/\/id$/);
  });
});
