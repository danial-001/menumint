// Records the captioned 1920×1080 60 fps walkthrough and the launch screenshots from a LOCAL production build.
import { mkdir, mkdtemp, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { click, encodeScene, getDisplayFont, graphics, joinScenes, pause, ready, setUpCursor, type } from './demo-capture.mjs';

const origin = new URL(process.env.BASE_URL ?? 'http://localhost:3150');
if (!['localhost', '127.0.0.1'].includes(origin.hostname)) throw new Error('Record against a local MenuMint production build.');
const viewport = { width: 1920, height: 1080 };
const folder = resolve('docs/launch');
await mkdir(folder, { recursive: true });
await mkdir('.data', { recursive: true });
const work = await mkdtemp(resolve('.data', 'demo-'));
const font = await getDisplayFont();
const mark = await readFile('public/brand/mark.svg', 'utf8');
const browser = await chromium.launch({ args: ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const context = await browser.newContext({ baseURL: origin.origin, viewport, deviceScaleFactor: 1, bypassCSP: true });
const guestContext = await browser.newContext({ baseURL: origin.origin, viewport, deviceScaleFactor: 1, bypassCSP: true });
const art = await browser.newContext({ viewport, deviceScaleFactor: 1 });
await Promise.all([setUpCursor(context), setUpCursor(guestContext)]);
const studio = await context.newPage();
const guest = await guestContext.newPage();
const card = await art.newPage();
const graphic = await art.newPage();
for (const page of [studio, guest, card, graphic]) page.setDefaultTimeout(30_000);
const clips = [];
let last;

async function scene(key, duration, caption, pages, action = async () => {}) {
  console.log(`Recording ${key}.`);
  const clip = await encodeScene({ pages, work, key, duration, viewport, graphic, font, split: pages.length === 2, caption, last, action });
  last = clip.tail;
  clips.push(clip.output);
}
async function interactive(page) {
  await page.locator('html[data-hydrated="1"]').waitFor({ state: 'attached' });
  await page.waitForFunction(() => !document.querySelector('[data-hydrated="false"]'));
  await ready(page);
}
async function go(page, path) {
  await page.goto(path);
  await interactive(page);
}
async function replace(page, locator, value) {
  await click(page, locator);
  await locator.fill('');
  await type(page, locator, value);
  if ((await locator.inputValue()) !== value) throw new Error(`Typed ${await locator.inputValue()} instead of ${value}`);
}
async function still(page, name, size = viewport) {
  await page.setViewportSize(size);
  await page.evaluate(() => { window.scrollTo(0, 0); const c = document.getElementById('recording-cursor'); if (c) c.style.display = 'none'; });
  await ready(page);
  await page.screenshot({ path: join(folder, name), animations: 'disabled' });
  await page.evaluate(() => { const c = document.getElementById('recording-cursor'); if (c) c.style.display = ''; });
}

const styles = `
  body{background:#FBF6EE;color:#2E211A;font-family:Display,serif}
  main{position:absolute;inset:0;padding:120px 150px;display:flex;flex-direction:column;justify-content:center}
  .index{font:600 22px/1 system-ui,sans-serif;letter-spacing:.16em;color:#75573F}
  .index strong{color:#157A5C}
  .brand{display:flex;align-items:center;gap:22px;margin-top:46px;font-size:64px}
  .brand svg{width:84px;height:84px}
  .brand span span{color:#157A5C}
  h1{font-size:92px;line-height:1.02;margin:34px 0 0;max-width:1450px;font-weight:600;letter-spacing:-.01em}
  p{font:400 34px/1.45 system-ui,sans-serif;color:#75573F;margin:30px 0 0;max-width:1300px}
  .dark{background:#2E211A;color:#FBF6EE} .dark .index{color:#8FD9BD} .dark p{color:#E3DACB}
  pre{font:500 30px/1.55 ui-monospace,Consolas,monospace;background:#1E1712;color:#FBF6EE;border-radius:22px;padding:34px 40px;margin:40px 0 0;white-space:pre-wrap}
  pre .err{color:#F3A08F} pre .ok{color:#8FD9BD} pre .dim{color:#9A8873}
  .stats{display:flex;gap:28px;margin-top:44px}
  .stat{background:#FFFFFF;border:1px solid #E3DACB;border-radius:22px;padding:26px 32px;font:600 46px/1 system-ui,sans-serif;color:#2E211A}
  .stat small{display:block;margin-top:10px;font-size:22px;font-weight:500;color:#75573F}
`;

try {
  // 0 · Title
  await scene('title', 4.2, null, [card], async () => {
    await graphics(card, font, viewport, `<main><div class="index">THE 50 PROJECTS CHALLENGE · <strong>04/50</strong></div>
      <div class="brand">${mark}<span>Menu<span>Mint</span></span></div>
      <h1>Know what every dish costs. Publish a menu you can trust.</h1>
      <p>A menu studio for small cafés: exact recipe costs, allergen labels derived from ingredients, and QR menus that only change when you publish.</p></main>`, styles);
    await pause(3200);
  });

  // 1 · Sign up with the example café
  await go(studio, '/');
  await scene('signup', 8, 'Sara creates Corner Bean Café and starts from the example menu.', [studio], async () => {
    await type(studio, studio.getByLabel('Your name'), 'Sara Malik');
    await type(studio, studio.getByLabel('Café name'), 'Corner Bean Café');
    await type(studio, studio.locator('#su-email'), `sara.${Date.now()}@cornerbean.test`, true);
    await type(studio, studio.locator('#su-password'), 'Corner-Bean-demo-2026', true);
    await pause(400);
    await click(studio, studio.getByRole('button', { name: 'Create café' }));
    await studio.waitForURL('**/studio');
    await interactive(studio);
    await pause(900);
  });
  await still(studio, 'screenshot-overview.png');

  // 2 · Overview
  await scene('overview', 5.5, 'The overview shows what needs a decision: unpublished changes, thin margins, a milk price rise.', [studio], async () => {
    await pause(800);
    await studio.mouse.wheel(0, 360);
    await pause(1800);
    await studio.mouse.wheel(0, -360);
    await pause(600);
  });

  // 3 · Ingredient price change
  await scene('ingredient', 10, 'Allergens live on ingredients. A new milk price updates every recipe that uses it.', [studio], async () => {
    await click(studio, studio.getByRole('link', { name: 'Ingredients' }).first());
    await studio.waitForURL('**/studio/ingredients');
    await interactive(studio);
    await click(studio, studio.getByRole('link', { name: 'Whole milk' }));
    await studio.getByRole('dialog').waitFor();
    await interactive(studio);
    await pause(1100);
    console.log('unit before edit:', await studio.locator('#packUnit').inputValue());
    await replace(studio, studio.locator('#packPrice'), '2.60');
    console.log('unit after edit:', await studio.locator('#packUnit').inputValue());
    await pause(600);
    await click(studio, studio.getByRole('button', { name: 'Save changes' }));
    await studio.getByText(/6 recipes changed cost/).waitFor();
    await pause(1800);
  });

  // 4 · Prep with provenance
  await scene('prep', 7, 'Walnuts were just added to the banana bread loaf, a prep used inside a dish.', [studio], async () => {
    await click(studio, studio.getByRole('link', { name: 'Recipes' }).first());
    await studio.waitForURL('**/studio/recipes');
    await click(studio, studio.getByRole('link', { name: /^Preps/ }));
    await studio.waitForURL('**kind=prep');
    await click(studio, studio.getByRole('link', { name: 'Banana bread loaf' }));
    await interactive(studio);
    await pause(700);
    await click(studio, studio.getByText('Tree nuts', { exact: true }).last());
    await pause(1300);
  });

  // 5 · Dish editor, live
  await scene('dish', 9, 'In the dish, cost, margin, allergens and the guest preview update as Sara types.', [studio], async () => {
    await go(studio, '/studio/recipes');
    await click(studio, studio.getByRole('link', { name: 'Banana bread', exact: true }));
    await interactive(studio);
    await pause(600);
    await replace(studio, studio.locator('#r-price'), '4.20');
    await pause(900);
    await click(studio, studio.getByRole('button', { name: 'Save recipe' }));
    await studio.getByText(/Saved\. The live menu changes only when you publish/).waitFor();
    await pause(1100);
  });
  await still(studio, 'screenshot-recipe-editor.png');

  // 6 · Review and publish
  await go(studio, '/studio/menus');
  const slug = (await studio.getByText(/^\/m\//).first().textContent()).replace('/m/', '').trim();
  await go(guest, `/m/${slug}`);
  await scene('review', 9.5, 'Before publishing, allergen changes come first and must be confirmed.', [studio], async () => {
    await click(studio, studio.getByRole('link', { name: 'Review & publish' }));
    await studio.waitForURL('**/publish');
    await interactive(studio);
    await pause(1500);
    await click(studio, studio.getByLabel(/checked the allergen change/));
    await click(studio, studio.getByRole('button', { name: /Publish version 2/ }));
    await studio.getByText('Version 2 is live.').waitFor();
    await pause(1200);
  });

  // 7 · Guest phone
  await guest.reload();
  await interactive(guest);
  await scene('guest', 10, 'Guests scan the QR code and can hide every dish that contains, or may contain, tree nuts.', [studio, guest], async () => {
    await pause(600);
    await guest.mouse.wheel(0, 900);
    await pause(900);
    await guest.mouse.wheel(0, -900);
    await pause(400);
    await click(guest, guest.getByText('I avoid…'));
    await pause(300);
    await click(guest, guest.getByRole('checkbox', { name: 'Tree nuts' }));
    await guest.getByText(/Hiding 3 dishes with tree nuts/).waitFor();
    await pause(900);
    await guest.mouse.wheel(0, 1200);
    await pause(1300);
  });

  // 8 · QR and print
  await scene('qr', 7, 'The QR code always opens the live version. Table cards print four to an A4 sheet.', [studio], async () => {
    await click(studio, studio.getByRole('link', { name: 'QR code' }).first());
    await studio.waitForURL('**/qr');
    await interactive(studio);
    await pause(1400);
    await studio.goto(studio.url().replace(/\/studio\/menus\/([^/]+)\/qr$/, '/print/$1'));
    await ready(studio);
    await pause(1600);
  });

  // stills of the guest menu on a phone and the review screen
  const phone = await guestContext.newPage();
  await phone.setViewportSize({ width: 430, height: 932 });
  await go(phone, `/m/${slug}?avoid=tree-nuts`);
  await phone.screenshot({ path: join(folder, 'screenshot-guest-phone.png'), animations: 'disabled' });
  await phone.close();

  // 9 · The guarantee, in the database
  await scene('database', 7, null, [card], async () => {
    await graphics(card, font, viewport, `<main class="dark"><div class="index">THE ENGINEERING DECISION</div>
      <h1 style="font-size:72px">Published menus can’t be changed. Not even by a bug.</h1>
      <pre><span class="dim">-- a Postgres trigger guards every published version</span>
UPDATE menu_versions SET snapshot = '{}' WHERE version_no = 1;
<span class="err">ERROR:  published menu versions are immutable</span>
<span class="dim">HINT:   Publish a new version instead</span></pre>
      <p>Allergens are derived from ingredients by a recursive SQL query. Money uses exact decimals, rounded once.</p></main>`, styles);
    await pause(6000);
  });

  // 10 · End card
  await scene('end', 5.5, null, [card], async () => {
    await graphics(card, font, viewport, `<main><div class="index">THE 50 PROJECTS CHALLENGE · <strong>04/50</strong></div>
      <div class="brand">${mark}<span>Menu<span>Mint</span></span></div>
      <div class="stats">
        <div class="stat">22<small>unit tests</small></div>
        <div class="stat">8<small>database tests</small></div>
        <div class="stat">15<small>browser runs in CI</small></div>
        <div class="stat">0<small>axe violations</small></div>
      </div>
      <p>Next.js 16 · PostgreSQL on Neon · Drizzle · decimal.js<br>menumint-danialwajahat.vercel.app · github.com/danial-001/menumint</p></main>`, styles);
    await pause(4600);
  });

  await joinScenes(work, clips, join(folder, 'menumint-demo.mp4'));
  console.log('Saved docs/launch/menumint-demo.mp4');

  // Clean up the recording café.
  await go(studio, '/studio/settings');
  await studio.getByLabel(/to confirm/).fill('Corner Bean Café');
  await studio.getByRole('button', { name: 'Delete café permanently' }).click();
  await studio.waitForURL('**/?deleted=1');
} catch (error) {
  await studio.screenshot({ path: '.data/demo-failure.png' }).catch(() => {});
  throw error;
} finally {
  await browser.close();
}
