import { expect, test } from "@playwright/test";
import { login, uniqueEmail } from "./helpers";

test("@mobile no horizontal scroll at 375px on every main page", async ({ page }) => {
  await login(page, uniqueEmail("mobile"));
  const recipeHref = await (async () => {
    await page.goto("/recipes");
    return page.getByTestId("recipe-card").first().getAttribute("href");
  })();
  const planHref = await (async () => {
    await page.goto("/plans");
    return page.getByTestId("plan-card").first().getAttribute("href");
  })();

  for (const path of ["/", "/daily", "/recipes", recipeHref!, "/plans", planHref!, "/plans/new", "/login"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => {
      // Measure real element extents, not just scrollWidth, so clipped overflow still fails.
      const vw = document.documentElement.clientWidth;
      let max = document.documentElement.scrollWidth;
      for (const el of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
        // Content inside an intentional horizontal scroller (e.g. chips) is fine.
        if (el.closest(".overflow-x-auto, .overflow-x-scroll")) continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0) max = Math.max(max, r.right);
      }
      return Math.ceil(max) - vw;
    });
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
  }
});
