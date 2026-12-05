import { expect, test } from '@playwright/test';
import { expectAccessible, expectNoHorizontalScroll, gotoReady, signUp } from './helpers';

/** Hosted smoke: one throwaway café, the core journey, then the café is deleted. */
test('production: publish, guest filter, no-JS menu, headers, cleanup', async ({ page, browser, request }) => {
  const started = Date.now();
  const health = await request.get('/api/health');
  expect(await health.json()).toMatchObject({ status: 'ok', database: 'reachable' });
  expect(health.headers()['strict-transport-security']).toBeTruthy();

  await signUp(page, { cafe: 'Smoke Test Kitchen' });
  await expect(page.getByText(/2 unpublished changes, 1 about allergens/)).toBeVisible();
  await page.goto('/studio/menus');
  const slug = (await page.getByText(/^\/m\//).first().textContent())!.replace('/m/', '').trim();
  await page.getByRole('link', { name: 'Review & publish' }).click();
  await expect(page.getByText('Chocolate brownie now contains Tree nuts')).toBeVisible();
  await page.getByLabel(/checked the allergen change/).check();
  await page.getByRole('button', { name: 'Publish version 2' }).click();
  await expect(page.getByText('Version 2 is live.')).toBeVisible();

  const phone = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const guest = await phone.newPage();
  await gotoReady(guest, `/m/${slug}`);
  await expect(guest.getByText(/Version 2 · Updated/)).toBeVisible();
  await guest.getByText('I avoid…').click();
  await guest.getByRole('checkbox', { name: 'Tree nuts' }).check();
  await expect(guest.getByText('Hiding 1 dish with tree nuts.')).toBeVisible();
  await expectNoHorizontalScroll(guest);
  await expectAccessible(guest);
  await phone.close();

  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const plain = await noJs.newPage();
  await plain.goto(`/m/${slug}?avoid=milk`);
  await expect(plain.getByRole('heading', { name: 'Vanilla milkshake', exact: true })).toHaveCount(0);
  await expect(plain.getByRole('heading', { name: 'Cola', exact: true })).toBeVisible();
  await noJs.close();

  const qr = await page.request.get(`/api/qr/${slug}?format=png`);
  expect(qr.headers()['content-type']).toBe('image/png');
  const studio = await page.request.get('/studio');
  expect(studio.headers()['cache-control']).toContain('no-store');
  expect(studio.headers()['content-security-policy']).toContain("frame-ancestors 'none'");

  await gotoReady(page, '/studio/settings');
  await page.getByLabel(/Type “Smoke Test Kitchen” to confirm/).fill('Smoke Test Kitchen');
  await page.getByRole('button', { name: 'Delete restaurant permanently' }).click();
  await expect(page.getByText('Your restaurant and all its data were deleted.')).toBeVisible();
  expect((await request.get(`/m/${slug}`)).status()).toBe(404);
  console.log(`smoke passed in ${((Date.now() - started) / 1000).toFixed(1)} s`);
});
