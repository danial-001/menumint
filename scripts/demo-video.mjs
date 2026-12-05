// Records the captioned 1920×1080 60 fps walkthrough and the launch screenshots from a LOCAL production build.
import { mkdir, mkdtemp, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { click, encodeScene, getDisplayFont, glide, graphics, joinScenes, pause, ready, setUpCursor, type, zoomOut, zoomTo } from './demo-capture.mjs';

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
  body{background:#16100C;color:#FBF6EE;font-family:Display,serif;overflow:hidden}
  .bg{position:absolute;inset:0;background:radial-gradient(55% 60% at 50% 0%,#1F9E7855,transparent 70%),radial-gradient(40% 45% at 88% 35%,#E0A93B2e,transparent 70%),radial-gradient(35% 40% at 8% 70%,#8FD9BD1c,transparent 70%),#16100C}
  .grid{position:absolute;inset:0;background-image:linear-gradient(#FBF6EE0d 1px,transparent 1px),linear-gradient(90deg,#FBF6EE0d 1px,transparent 1px);background-size:72px 72px;
    -webkit-mask-image:radial-gradient(70% 60% at 50% 35%,#000 30%,transparent 80%)}
  main{position:absolute;inset:0;padding:110px 150px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
  .index{font:600 22px/1 system-ui,sans-serif;letter-spacing:.18em;color:#C9B8A3}
  .index strong{color:#8FD9BD}
  .brand{display:flex;align-items:center;gap:22px;margin-top:40px;font-size:60px}
  .brand svg{width:80px;height:80px}
  .brand span span{color:#8FD9BD}
  h1{font-size:112px;line-height:1.0;margin:36px 0 0;max-width:1500px;font-weight:600;letter-spacing:-.02em}
  h1 em{font-weight:500;background:linear-gradient(100deg,#FBF6EE 5%,#8FD9BD 55%,#E0A93B 100%);-webkit-background-clip:text;color:transparent}
  p{font:400 32px/1.5 system-ui,sans-serif;color:#C9B8A3;margin:32px 0 0;max-width:1250px}
  .rise{opacity:0;transform:translateY(34px);animation:rise 900ms cubic-bezier(.2,.7,.2,1) forwards}
  .pop{opacity:0;transform:scale(.6);animation:pop 700ms cubic-bezier(.3,1.6,.5,1) forwards}
  @keyframes rise{to{opacity:1;transform:none}} @keyframes pop{to{opacity:1;transform:none}}
  pre{text-align:left;font:500 30px/1.7 ui-monospace,Consolas,monospace;background:#221813;border:1.5px solid #3A2C22;color:#FBF6EE;border-radius:24px;padding:36px 44px;margin:44px 0 0;white-space:pre;min-width:1200px;box-shadow:0 40px 100px #00000080}
  pre .err{color:#F08C78} pre .ok{color:#8FD9BD} pre .dim{color:#9A8873} pre .kw{color:#8FD9BD} pre .str{color:#E0A93B}
  .stats{display:flex;gap:26px;margin-top:50px}
  .stat{background:#221813;border:1.5px solid #3A2C22;border-radius:24px;padding:28px 36px;font:700 58px/1 system-ui,sans-serif;color:#FBF6EE;min-width:250px}
  .stat small{display:block;margin-top:12px;font-size:21px;font-weight:500;color:#C9B8A3}
  .url{margin-top:44px;display:flex;gap:18px;justify-content:center}
  .url span{font:500 24px/1 ui-monospace,Consolas,monospace;color:#FBF6EE;background:#FBF6EE10;border:1.5px solid #FBF6EE25;border-radius:999px;padding:16px 26px}
  .caret{display:inline-block;width:14px;height:32px;background:#8FD9BD;vertical-align:-4px;animation:blink 1s steps(1) infinite}
  @keyframes blink{50%{opacity:0}}
`;
const delay = (ms) => `style="animation-delay:${ms}ms"`;

try {
  // 0 · Title (animated)
  await scene('title', 5.2, null, [card], async () => {
    await graphics(card, font, viewport, `<div class="bg"></div><div class="grid"></div><main>
      <div class="index rise">THE 50 PROJECTS CHALLENGE · <strong>04/50</strong></div>
      <div class="brand pop" ${delay(250)}>${mark}<span>Menu<span>Mint</span></span></div>
      <h1><span class="rise" ${delay(550)} style="display:inline-block;animation-delay:550ms">Every dish costed.</span><br><em class="rise" style="display:inline-block;animation-delay:900ms">Every allergen traced.</em></h1>
      <p class="rise" style="animation-delay:1300ms">The menu studio for small cafés: exact recipe costs, allergen labels derived from ingredients, and QR menus that only change when you publish.</p></main>`, styles);
    await pause(4700);
  });

  // 1 · The product page
  await go(studio, '/');
  await scene('landing', 11, '01 | The home page: a live demo and real dishes, costed from the example café.', [studio], async () => {
    await pause(1000);
    await glide(studio, 560, 1500);
    await pause(3000);
    await glide(studio, 1450, 1900);
    await pause(1500);
    await glide(studio, 900, 1500);
    await pause(900);
  });
  await studio.evaluate(() => scrollTo(0, 0));
  await still(studio, 'screenshot-landing.png');

  // 1 · Sign up with the example café
  await go(studio, '/start');
  await scene('signup', 8, '02 | Sara opens Corner Bean Café, starting from the example menu.', [studio], async () => {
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
  await scene('overview', 7.5, '03 | The overview: what needs a decision, and every dish’s margin.', [studio], async () => {
    await studio.reload();
    await interactive(studio);
    await pause(1300);
    await zoomTo(studio, studio.getByRole('region', { name: 'Margins' }).or(studio.locator('section[aria-labelledby="margins-h"]')).first(), 1.35, 1100);
    await pause(1700);
    await zoomOut(studio, 900);
    await pause(400);
  });

  // 3 · Ingredient price change
  await scene('ingredient', 10, '04 | Milk goes up. Every recipe that uses it is re-costed at once.', [studio], async () => {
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
  await scene('prep', 7, '05 | Walnuts were added to the banana bread loaf, a prep used inside a dish.', [studio], async () => {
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
  await scene('dish', 11, '06 | The dish inherits Tree nuts. Cost, margin and the guest view update as she types.', [studio], async () => {
    await go(studio, '/studio/recipes');
    await click(studio, studio.getByRole('link', { name: 'Banana bread', exact: true }));
    await interactive(studio);
    await pause(500);
    await zoomTo(studio, studio.getByLabel('Live result'), 1.3, 900);
    await pause(900);
    await zoomOut(studio, 700);
    await replace(studio, studio.locator('#r-price'), '3.20');
    await pause(1100);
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
  await scene('review', 9.5, '07 | Review: allergen changes come first and must be confirmed.', [studio], async () => {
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
  await scene('guest', 10, '08 | Guests scan the QR code and hide every dish with tree nuts.', [studio, guest], async () => {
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
  await scene('qr', 7, '09 | The QR code always opens the live version. Cards print four to a sheet.', [studio], async () => {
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

  // 9 · The guarantee, in the database (typed live)
  await scene('database', 8, null, [card], async () => {
    await graphics(card, font, viewport, `<div class="bg"></div><main>
      <div class="index rise">UNDER THE HOOD</div>
      <h1 class="rise" style="font-size:76px;animation-delay:200ms">The menu can’t lie about allergens.<br><em>The database won’t let it.</em></h1>
      <pre class="rise" style="animation-delay:500ms"><span class="dim">-- try to quietly edit a published menu</span>
<span id="sql"></span><span class="caret"></span>
<span id="out"></span></pre></main>`, styles);
    await card.evaluate(async () => {
      const sql = document.getElementById('sql');
      const text = "UPDATE menu_versions SET snapshot = '{}' WHERE version_no = 1;";
      await new Promise((r) => setTimeout(r, 1100));
      for (const ch of text) { sql.textContent += ch; await new Promise((r) => setTimeout(r, 38)); }
      await new Promise((r) => setTimeout(r, 450));
      document.getElementById('out').innerHTML = '<span class="err">ERROR:  published menu versions are immutable</span>\n<span class="ok">HINT:   Publish a new version instead</span>';
    });
    await pause(3000);
  });

  // 10 · End card with counting numbers
  await scene('end', 6.5, null, [card], async () => {
    await graphics(card, font, viewport, `<div class="bg"></div><div class="grid"></div><main>
      <div class="index rise">THE 50 PROJECTS CHALLENGE · <strong>04/50</strong></div>
      <div class="brand pop" style="animation-delay:200ms">${mark}<span>Menu<span>Mint</span></span></div>
      <div class="stats">
        ${[[22, 'unit tests'], [8, 'database tests'], [15, 'browser runs in CI'], [0, 'axe violations']].map(([n, l], i) => `<div class="stat rise" style="animation-delay:${450 + i * 140}ms"><b data-n="${n}">0</b><small>${l}</small></div>`).join('')}
      </div>
      <div class="url rise" style="animation-delay:1100ms"><span>menumint-danialwajahat.vercel.app</span></div></main>`, styles);
    await card.evaluate(() => {
      for (const el of document.querySelectorAll('[data-n]')) {
        const n = Number(el.dataset.n), t0 = performance.now() + 500;
        const tick = (now) => { const t = Math.max(0, Math.min(1, (now - t0) / 1200)); el.textContent = String(Math.round(n * (1 - (1 - t) ** 3))); if (t < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }
    });
    await pause(5600);
  });

  await joinScenes(work, clips, join(folder, 'menumint-demo.mp4'));
  console.log('Saved docs/launch/menumint-demo.mp4');

  // Clean up the recording café.
  await go(studio, '/studio/settings');
  await studio.getByLabel(/to confirm/).fill('Corner Bean Café');
  await studio.getByRole('button', { name: 'Delete café permanently' }).click();
  await studio.waitForURL('**/start?deleted=1');
} catch (error) {
  await studio.screenshot({ path: '.data/demo-failure.png' }).catch(() => {});
  throw error;
} finally {
  await browser.close();
}
