import { expect, test } from '@playwright/test';
import { expectAccessible, expectNoHorizontalScroll, gotoReady, signUp } from './helpers';

test('owner reviews an allergen change, publishes, and guests see it only after publishing', async ({ page }) => {
  await signUp(page);
  await expect(page.getByRole('heading', { name: 'Northside Burger Co.' })).toBeVisible();
  await expect(page.getByText(/All-day menu has 2 unpublished changes, 1 about allergens/)).toBeVisible();
  await expect(page.getByText(/Beef mince \(20% fat\) went up 17%/)).toBeVisible();
  await expect(page.getByText(/4 dishes now earn below your 70% target/)).toBeVisible();
  // The fix is one tab away: only the dishes under target, each with a suggested price.
  await page.getByRole('tab', { name: /Below target/ }).click();
  await expect(page.getByText('Charge $11.40 to reach 70%')).toBeVisible();
  await expectAccessible(page);

  // The live menu still shows version 1: banana bread without tree nuts.
  await page.getByRole('link', { name: 'Menus' }).first().click();
  const slug = (await page.getByText(/^\/m\//).first().textContent())!.replace('/m/', '').trim();
  const guest = await page.context().newPage();
  await gotoReady(guest, `/m/${slug}`);
  const brownie = guest.getByRole('listitem').filter({ has: guest.getByRole('heading', { name: 'Chocolate brownie' }) });
  await expect(brownie.getByText('Contains cereals containing gluten, eggs, milk and soya.')).toBeAttached();
  await expect(guest.getByText(/Version 1 · Updated/)).toBeVisible();
  await expectAccessible(guest);

  // Review: allergen change first, publishing needs confirmation.
  await page.getByRole('link', { name: 'Review & publish' }).click();
  await expect(page.getByRole('heading', { name: 'What guests will see in version 2' })).toBeVisible();
  const changes = page.locator('main section').first();
  await expect(changes.getByRole('heading', { name: /Allergens/ })).toBeVisible();
  await expect(changes.getByText('Chocolate brownie now contains Tree nuts')).toBeVisible();
  await expect(page.getByText('Fresh lemonade price changed')).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Publish version 2' }).click();
  await expect(page).toHaveURL(/\/publish$/); // the required checkbox stops a blind publish
  await page.getByLabel(/checked the allergen change/).check();
  await page.getByRole('button', { name: 'Publish version 2' }).click();
  await expect(page.getByText('Version 2 is live.')).toBeVisible();

  await guest.reload();
  await guest.locator('html[data-hydrated="1"]').waitFor({ state: 'attached' });
  await expect(guest.getByText(/Version 2 · Updated/)).toBeVisible();
  await expect(brownie.getByText('Contains cereals containing gluten, eggs, milk, tree nuts and soya.')).toBeAttached();
  // Guest filter: hide tree nuts instantly, URL kept in sync.
  await guest.getByText('I avoid…').click();
  await guest.getByRole('checkbox', { name: 'Tree nuts' }).check();
  await expect(guest.getByText('Hiding 1 dish with tree nuts.')).toBeVisible();
  await expect(guest.getByRole('heading', { name: 'Chocolate brownie' })).toHaveCount(0);
  await expect(guest).toHaveURL(/avoid=tree-nuts/);
  await guest.goto(`/m/${slug}/v/1`);
  await expect(guest.getByText('You’re viewing version 1, an older version of this menu.')).toBeVisible();
});

test('recipe editor derives cost, margin and allergens live, and refuses unit guesses', async ({ page }) => {
  await signUp(page);
  await gotoReady(page, '/studio/recipes/new');
  await page.getByLabel('Name').fill('Walnut flapjack');
  await page.getByLabel('Menu description').fill('Oats, honey and walnuts');
  await page.getByLabel(/Selling price/).fill('3.50');
  const add = page.getByRole('combobox', { name: 'Add an ingredient or prep' });
  await add.selectOption({ label: 'Walnuts' });
  await page.getByLabel('Quantity of Walnuts').fill('40');
  await add.selectOption({ label: 'Butter' });
  await page.getByLabel('Quantity of Butter').fill('30');
  await expect(page.getByLabel('Live result').getByText('$0.79')).toBeVisible(); // 0.48 + 0.312
  await expect(page.getByLabel('Live result').getByText('77.4%')).toBeVisible();
  await expect(page.getByText('Tree nuts from Walnuts')).toBeVisible();
  await expect(page.getByText('Milk from Butter')).toBeVisible();

  await add.selectOption({ label: 'Plain flour' });
  await page.getByLabel('Quantity of Plain flour').fill('50');
  // Flour has no density, so volume units are not offered: mass only.
  // Read options inside the page: Playwright's option locators crash Firefox's content process in CI.
  expect(await page.getByLabel('Unit for Plain flour').evaluate((s: HTMLSelectElement) => [...s.options].map((o) => o.text))).toEqual(['g', 'kg']);
  await expect(page.getByLabel('Live result').getByText('$0.86')).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Create dish' }).click();
  await expect(page).toHaveURL(/\/studio\/recipes\/[0-9a-f-]{36}\?saved=1/);
  await expect(page.getByText('Created. The live menu changes only when you publish.')).toBeVisible();
});

test('a new café goes from empty to a published QR menu', async ({ page }) => {
  await signUp(page, { example: false, cafe: 'Harbour Kitchen' });
  await expect(page.getByText('Start with your ingredients')).toBeVisible();
  await page.getByRole('link', { name: 'Add your first ingredient' }).click();
  await expect(page.getByRole('dialog', { name: 'Add ingredient' })).toBeVisible();
  await page.getByLabel('Name').fill('Sourdough loaf');
  await page.getByLabel('Category').fill('Bakery');
  await page.getByLabel('Pack size').fill('800');
  await page.getByLabel('Unit', { exact: true }).selectOption('g');
  await page.getByLabel(/Pack price/).fill('4.50');
  await expect(page.getByText('= $5.63 / kg')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Gluten' }).check();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Add ingredient' }).click();
  await expect(page).toHaveURL(/\/studio\/ingredients\?saved=/);
  await expect(page.getByRole('status').filter({ hasText: 'Saved Sourdough loaf.' })).toBeVisible();

  await gotoReady(page, '/studio/recipes/new');
  await page.getByLabel('Name').fill('Toast and butter');
  await page.getByLabel(/Selling price/).fill('3');
  await page.getByRole('combobox', { name: 'Add an ingredient or prep' }).selectOption({ label: 'Sourdough loaf' });
  await page.getByLabel('Quantity of Sourdough loaf').fill('100');
  await page.getByRole('button', { name: 'Create dish' }).click();
  await expect(page).toHaveURL(/saved=1/);

  await gotoReady(page, '/studio/menus');
  await page.getByLabel('New menu').fill('All day');
  await page.getByRole('button', { name: 'Create menu' }).click();
  await expect(page.getByRole('heading', { name: 'All day' })).toBeVisible();
  await page.getByRole('combobox', { name: /Add a dish to Mains/ }).selectOption({ label: 'Toast and butter · $3.00' });
  await page.locator('input[placeholder="Section name"]').first().fill('Breakfast');
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText('Draft saved.')).toBeVisible();
  await page.getByRole('link', { name: 'Review & publish' }).click();
  await expect(page.getByText('Toast and butter added to Breakfast')).toBeVisible();
  await page.getByRole('button', { name: 'Publish version 1' }).click();
  await expect(page.getByText('Version 1 is live.')).toBeVisible();
  await page.getByRole('link', { name: 'QR code' }).click();
  await expect(page.getByRole('img', { name: /QR code for/ })).toBeVisible();
  const svg = await page.request.get(`/api/qr/${(await page.locator('figcaption').textContent())!.split('/m/')[1]}?format=svg`);
  expect(svg.headers()['content-type']).toContain('image/svg+xml');
  await expectAccessible(page);
});

test('guest menu works without JavaScript, on a 320 px phone', async ({ browser }) => {
  const owner = await browser.newPage();
  await signUp(owner);
  await owner.goto('/studio/menus');
  const slug = (await owner.getByText(/^\/m\//).first().textContent())!.replace('/m/', '').trim();
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 720 } });
  const guest = await context.newPage();
  await guest.goto(`/m/${slug}`);
  await expect(guest.getByRole('heading', { level: 1, name: 'Northside Burger Co.' })).toBeVisible();
  await expectNoHorizontalScroll(guest);
  await guest.getByText('I avoid…').click();
  await guest.getByRole('checkbox', { name: 'Milk' }).check();
  await guest.getByRole('button', { name: 'Apply' }).click();
  await expect(guest).toHaveURL(/avoid=milk/);
  await expect(guest.getByText(/Hiding \d+ dishes with milk/)).toBeVisible();
  await expect(guest.getByRole('heading', { name: 'Vanilla milkshake', exact: true })).toHaveCount(0);
  await expect(guest.getByRole('heading', { name: 'Cola', exact: true })).toBeVisible();
  await context.close();
});

test('studio pages fit a phone and keep security headers', async ({ browser }) => {
  const anonContext = await browser.newContext();
  const anon = await anonContext.newPage();
  await gotoReady(anon, '/');
  await expect(anon.getByRole('heading', { level: 1, name: /Know what every dish earns/ })).toBeVisible();
  await expectAccessible(anon);
  const response = await anon.goto('/studio');
  await expect(anon).toHaveURL(/\/\?signin=1$/);
  expect(response!.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  await signUp(page);
  for (const path of ['/studio', '/studio/ingredients', '/studio/recipes', '/studio/menus', '/studio/settings']) {
    await gotoReady(page, path);
    await expectNoHorizontalScroll(page);
  }
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('link', { name: 'Ingredients' }).click();
  await expect(page.getByRole('heading', { name: 'Ingredients', level: 1 })).toBeVisible();
  await expectAccessible(page);
  await context.close();
});
