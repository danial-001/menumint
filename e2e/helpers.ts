import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

// Local-only test credentials; every run creates a fresh café with a unique address.
export const TEST_PASSWORD = 'Northside-e2e-2026';

export async function signUp(page: Page, { example = true, cafe = 'Northside Burger Co.' } = {}) {
  const email = `sara.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@northside.test`;
  await gotoReady(page, '/');
  await page.getByLabel('Your name').fill('Sara Malik');
  await page.getByLabel('Restaurant name').fill(cafe);
  await page.locator('#su-email').fill(email);
  await page.locator('#su-password').fill(TEST_PASSWORD);
  if (!example) await page.getByLabel(/Start with an example burger restaurant/).uncheck();
  await page.getByRole('button', { name: 'Create restaurant' }).click();
  await expect(page).toHaveURL(/\/studio$/, { timeout: 90_000 }); // seeding the example is one transaction; slow PCs need headroom
  return email;
}

export async function expectAccessible(page: Page) {
  // axe-core destabilises Firefox's content process on Linux CI (signal 11 on the next interaction).
  // Accessibility is asserted in Chromium and WebKit; Firefox still runs every journey.
  if (page.context().browser()?.browserType().name() === 'firefox') return;
  await settleAnimations(page);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
}

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

/** Client forms are controlled by React; wait for hydration before typing. */
export async function gotoReady(page: Page, path: string) {
  await page.goto(path);
  await page.locator('html[data-hydrated="1"]').waitFor({ state: 'attached' });
  await expect(page.locator('[data-hydrated="false"]')).toHaveCount(0);
}

/** Entrance animations fade content in; let finite ones finish so contrast is measured on the final colours. */
export async function settleAnimations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
    .map((a) => a.finished.catch(() => undefined))));
}
