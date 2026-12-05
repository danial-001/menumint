// Records the 1920×1080 60 fps story video and the launch screenshots from a LOCAL production build.
// Story: the problem (prices rise, menus don't), then the product fixing it. No code on screen.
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
const burger = (await readFile('public/photos/dishes/classic-beef-burger.webp')).toString('base64');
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
const durations = [];
const transitions = [];
const restaurant = 'Northside Burger Co.';

/** Records one scene. `enter` is the transition INTO this scene from the previous one. */
async function scene(key, duration, caption, pages, action = async () => {}, enter = 'fade') {
  console.log(`Recording ${key}.`);
  const clip = await encodeScene({ pages, work, key, duration, viewport, graphic, font, split: pages.length === 2, caption, action });
  if (clips.length) transitions.push(enter);
  clips.push(clip.output);
  durations.push(duration);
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
async function still(page, name, size = viewport) {
  await page.setViewportSize(size);
  await page.evaluate(() => { window.scrollTo(0, 0); const c = document.getElementById('recording-cursor'); if (c) c.style.display = 'none'; });
  await ready(page);
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(folder, name), animations: 'disabled' });
  await page.evaluate(() => { const c = document.getElementById('recording-cursor'); if (c) c.style.display = ''; });
}

/* Story cards: the product's own look (white, zinc, one emerald accent, Geist). */
const styles = `
  body{background:#FAFAFA;color:#18181B;font-family:Display,system-ui,sans-serif;overflow:hidden;letter-spacing:-.02em}
  .dots{position:absolute;inset:0;background-image:radial-gradient(#18181B17 1.4px,transparent 1.4px);background-size:30px 30px;-webkit-mask-image:radial-gradient(75% 70% at 50% 45%,#000 35%,transparent 85%)}
  .glow{position:absolute;width:900px;height:900px;border-radius:50%;filter:blur(120px);opacity:.35}
  main{position:absolute;inset:0;padding:100px 150px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
  .pill{display:inline-flex;align-items:center;gap:12px;font:500 24px/1 Display,sans-serif;letter-spacing:0;color:#52525B;background:#fff;border:1.5px solid #E4E4E7;border-radius:999px;padding:12px 22px;box-shadow:0 1px 2px #09090b0a}
  .pill i{width:10px;height:10px;border-radius:50%;background:#DC2626}
  .brand{display:flex;align-items:center;gap:22px;font-size:64px;font-weight:600}
  .brand svg{width:84px;height:84px} .brand b{color:#047857;font-weight:600}
  h1{font-size:104px;line-height:1.02;margin:34px 0 0;max-width:1560px;font-weight:600;letter-spacing:-.045em}
  h1 .muted{color:#A1A1AA}
  p.lead{font:400 34px/1.45 Display,sans-serif;letter-spacing:-.01em;color:#52525B;margin:30px 0 0;max-width:1200px}
  .rise{opacity:0;transform:translateY(30px);filter:blur(8px);animation:rise 900ms cubic-bezier(.2,.7,.2,1) forwards}
  .pop{opacity:0;transform:scale(.7);animation:pop 750ms cubic-bezier(.3,1.5,.5,1) forwards}
  @keyframes rise{to{opacity:1;transform:none;filter:none}} @keyframes pop{to{opacity:1;transform:none}}
  .dish{margin-top:56px;display:flex;gap:30px;align-items:center;text-align:left;background:#fff;border:1.5px solid #E4E4E7;border-radius:28px;padding:22px 34px 22px 22px;box-shadow:0 40px 90px -30px #09090b40;width:1060px}
  .dish img{width:170px;height:170px;border-radius:20px;object-fit:cover}
  .dish .name{font-size:38px;font-weight:600} .dish .sub{font:400 22px/1.3 Display;color:#71717A;margin-top:4px;letter-spacing:0}
  .dish .nums{display:flex;gap:16px;margin-top:20px}
  .dish .n{background:#F4F4F5;border-radius:16px;padding:12px 18px;min-width:190px;font:500 18px/1.2 Display;color:#71717A;letter-spacing:0}
  .dish .n b{display:block;font:600 34px/1.2 ui-monospace,Consolas,monospace;color:#18181B;margin-top:4px;letter-spacing:-.02em}
  .dish .n.warn{background:#FFF7E6;color:#92400E} .dish .n.warn b{color:#92400E}
  .bar{position:relative;height:12px;background:#E4E4E7;border-radius:99px;margin-top:18px;width:600px}
  .bar span{position:absolute;inset:0 auto 0 0;border-radius:99px;background:#10B981;transition:width 1.1s cubic-bezier(.2,.7,.2,1),background .6s}
  .bar em{position:absolute;left:70%;top:-6px;bottom:-6px;width:3px;border-radius:2px;background:#18181B}
  .rows{margin-top:56px;display:grid;gap:22px;text-align:left}
  .row{display:flex;align-items:center;gap:26px;background:#fff;border:1.5px solid #E4E4E7;border-radius:24px;padding:26px 34px;font:500 38px/1.2 Display;letter-spacing:-.02em;box-shadow:0 18px 40px -24px #09090b40;width:1180px}
  .row .ic{width:64px;height:64px;border-radius:18px;display:grid;place-items:center;font:700 30px/1 Display}
  .chips{display:flex;gap:16px;margin-top:46px;flex-wrap:wrap;justify-content:center}
  .chip{font:500 26px/1 Display,sans-serif;letter-spacing:-.01em;background:#fff;border:1.5px solid #E4E4E7;border-radius:999px;padding:16px 24px;display:flex;gap:12px;align-items:center}
  .chip i{width:12px;height:12px;border-radius:50%;background:#10B981}
  .url{margin-top:46px;font:500 28px/1 ui-monospace,Consolas,monospace;letter-spacing:0;color:#FAFAFA;background:#18181B;border-radius:999px;padding:20px 32px}
  .foot{position:absolute;bottom:56px;left:0;right:0;text-align:center;font:500 22px/1 Display;letter-spacing:0;color:#A1A1AA}
`;
const d = (ms) => `style="animation-delay:${ms}ms"`;
const glows = `<div class="glow" style="left:-200px;top:-300px;background:#6EE7B7"></div><div class="glow" style="right:-260px;bottom:-380px;background:#FCD34D"></div><div class="dots"></div>`;

try {
  // 0 · Hook: the moment every owner knows.
  await scene('hook', 7, null, [card], async () => {
    await graphics(card, font, viewport, `${glows}<main>
      <div class="pill rise"><i></i>A normal Tuesday at a burger place</div>
      <h1><span class="rise" ${d(300)} style="display:inline-block;animation-delay:300ms">Beef went up 17%.</span><br><span class="rise muted" style="display:inline-block;animation-delay:900ms">The menu price didn’t.</span></h1>
      <div class="dish rise" style="animation-delay:1500ms"><img src="data:image/webp;base64,${burger}"><div style="flex:1">
        <div class="name">Classic beef burger · $10.50</div><div class="sub">Beef patty, cheddar, lettuce, house sauce</div>
        <div class="nums"><div class="n">Costs you<b id="cost">$3.11</b></div><div class="n">You keep<b id="keep">$7.39</b></div><div class="n" id="mbox">Profit<b id="m">70.4%</b></div></div>
        <div class="bar"><span id="bar" style="width:70.4%"></span><em></em></div></div></div></main>`, styles);
    await card.evaluate(async () => {
      await new Promise((r) => setTimeout(r, 3300));
      const tween = (el, from, to, fmt) => new Promise((done) => { const t0 = performance.now(); const tick = (now) => { const t = Math.min(1, (now - t0) / 1100); const e = 1 - (1 - t) ** 3; el.textContent = fmt(from + (to - from) * e); if (t < 1) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); });
      document.getElementById('bar').style.width = '67.5%'; document.getElementById('bar').style.background = '#F59E0B';
      document.getElementById('mbox').classList.add('warn');
      await Promise.all([
        tween(document.getElementById('cost'), 3.11, 3.41, (v) => `$${v.toFixed(2)}`),
        tween(document.getElementById('keep'), 7.39, 7.09, (v) => `$${v.toFixed(2)}`),
        tween(document.getElementById('m'), 70.4, 67.5, (v) => `${v.toFixed(1)}%`),
      ]);
    });
    await pause(2300);
  });

  // 1 · The problem, plainly.
  await scene('problem', 7, null, [card], async () => {
    await graphics(card, font, viewport, `${glows}<main>
      <div class="pill rise">The problem</div>
      <h1 class="rise" style="font-size:84px;animation-delay:200ms">Profit leaks quietly.</h1>
      <div class="rows">
        <div class="row rise" ${d(700)}><span class="ic" style="background:#FEF2F2;color:#B91C1C">↑</span>Suppliers raise prices a little every month</div>
        <div class="row rise" ${d(1300)}><span class="ic" style="background:#FFF7E6;color:#92400E">40</span>Nobody re-costs forty dishes by hand</div>
        <div class="row rise" ${d(1900)}><span class="ic" style="background:#F4F4F5;color:#18181B">?</span>“Does this have nuts?” gets a guess</div>
      </div></main>`, styles);
    await pause(6600);
  }, 'smoothleft');

  // 2 · The answer.
  await scene('answer', 5, null, [card], async () => {
    await graphics(card, font, viewport, `${glows}<main>
      <div class="brand pop">${mark}<span>Menu<b>Mint</b></span></div>
      <h1 class="rise" style="font-size:92px;animation-delay:350ms">Know what every dish earns.</h1>
      <p class="lead rise" style="animation-delay:750ms">Add what you buy once. MenuMint re-costs every dish when prices move, tells you what to charge, and traces allergens from the recipe to the guest’s phone.</p></main>`, styles);
    await pause(4600);
  }, 'smoothleft');

  // 3 · Sign up, straight into the product.
  await go(studio, '/');
  await pause(1500);
  await still(studio, 'screenshot-signin.png');
  await scene('signup', 9, '01 | Sign up and start from an example burger restaurant.', [studio], async () => {
    await pause(2600); // let the problem → fix story on the right play once
    await type(studio, studio.getByLabel('Your name'), 'Sara Malik');
    await type(studio, studio.getByLabel('Restaurant name'), restaurant);
    await type(studio, studio.locator('#su-email'), `sara.${Date.now()}@northside.test`, true);
    await type(studio, studio.locator('#su-password'), 'Northside-demo-2026', true);
    await pause(300);
    await click(studio, studio.getByRole('button', { name: 'Create restaurant' }));
    await studio.waitForURL('**/studio');
    await interactive(studio);
    await pause(900);
  }, 'fadeblack');
  await still(studio, 'screenshot-overview.png');

  // 4 · The alert and the fix list.
  await scene('overview', 10, '02 | MenuMint spots the beef price rise: 4 burgers now earn below target.', [studio], async () => {
    await studio.reload();
    await interactive(studio);
    await pause(900);
    await zoomTo(studio, studio.getByRole('link', { name: /went up 17%/ }), 1.45, 1100);
    await pause(1900);
    await zoomOut(studio, 800);
    await click(studio, studio.getByRole('link', { name: /went up 17%/ }));
    await studio.waitForURL('**show=below**');
    await interactive(studio);
    await studio.locator('#dishes').scrollIntoViewIfNeeded();
    await pause(500);
    await glide(studio, -120, 600);
    await pause(2200);
  });

  // 5 · One click to fix the price.
  await scene('fix', 11, '03 | Open a dish, use the suggested price, and it’s back on target.', [studio], async () => {
    await click(studio, studio.locator('#dishes').getByRole('link', { name: /Classic beef burger/ }));
    await studio.waitForURL('**/studio/recipes/**');
    await interactive(studio);
    await pause(700);
    const result = studio.getByLabel('Live result').locator('section').first();
    await zoomTo(studio, result, 1.35, 1000);
    await pause(1300);
    await zoomOut(studio, 700);
    await click(studio, studio.getByRole('button', { name: /^Use \$11\.40/ }));
    await pause(1800);
    await click(studio, studio.getByRole('button', { name: 'Save recipe' }));
    await studio.getByText(/Saved\. The live menu changes only when you publish/).waitFor();
    await pause(1400);
  }, 'smoothleft');
  await still(studio, 'screenshot-dish.png');

  // 6 · Allergens come from the ingredients.
  await scene('allergens', 8, '04 | Walnuts went into the brownie tray, so the brownie now says Tree nuts. Nobody typed it.', [studio], async () => {
    await go(studio, '/studio/recipes');
    await click(studio, studio.getByRole('link', { name: 'Chocolate brownie', exact: true }));
    await interactive(studio);
    await pause(600);
    await zoomTo(studio, studio.getByRole('heading', { name: /Allergens/ }).first().locator('xpath=..'), 1.25, 1000);
    await pause(2600);
    await zoomOut(studio, 700);
    await pause(400);
  }, 'smoothleft');

  // 7 · Review and publish.
  await go(studio, '/studio/menus');
  const slug = (await studio.getByText(/^\/m\//).first().textContent()).replace('/m/', '').trim();
  await go(guest, `/m/${slug}`);
  await scene('review', 9, '05 | Review what guests will see, allergen changes first. Then publish.', [studio], async () => {
    await click(studio, studio.getByRole('link', { name: 'Review & publish' }));
    await studio.waitForURL('**/publish');
    await interactive(studio);
    await pause(1800);
    await click(studio, studio.getByLabel(/checked the allergen change/));
    await click(studio, studio.getByRole('button', { name: /Publish version 2/ }));
    await studio.getByText('Version 2 is live.').waitFor();
    await pause(1500);
  }, 'smoothleft');

  // 8 · The guest's phone.
  await guest.reload();
  await interactive(guest);
  await scene('guest', 10, '06 | Guests scan the QR code and hide anything they can’t eat.', [studio, guest], async () => {
    await pause(700);
    await guest.mouse.wheel(0, 700);
    await pause(900);
    await guest.mouse.wheel(0, -700);
    await pause(400);
    await click(guest, guest.getByText('I avoid…'));
    await pause(300);
    await click(guest, guest.getByRole('checkbox', { name: 'Tree nuts' }));
    await guest.getByText(/Hiding 1 dish with tree nuts/).waitFor();
    await pause(900);
    await guest.mouse.wheel(0, 1400);
    await pause(1500);
  }, 'fadeblack');

  // 9 · QR code.
  await scene('qr', 6, '07 | Print the QR code once. It always opens the live menu.', [studio], async () => {
    await click(studio, studio.getByRole('link', { name: 'QR code' }).first());
    await studio.waitForURL('**/qr');
    await interactive(studio);
    await pause(1500);
    await studio.goto(studio.url().replace(/\/studio\/menus\/([^/]+)\/qr$/, '/print/$1'));
    await ready(studio);
    await pause(1700);
  }, 'smoothleft');

  const phone = await guestContext.newPage();
  await phone.setViewportSize({ width: 430, height: 932 });
  await go(phone, `/m/${slug}`);
  await phone.screenshot({ path: join(folder, 'screenshot-guest-phone.png'), animations: 'disabled' });
  await phone.close();

  // 10 · End card.
  await scene('end', 7, null, [card], async () => {
    await graphics(card, font, viewport, `${glows}<main>
      <div class="brand pop">${mark}<span>Menu<b>Mint</b></span></div>
      <h1 class="rise" style="font-size:96px;animation-delay:300ms">Prices change.<br><span class="muted">Now your menu keeps up.</span></h1>
      <div class="chips">${['Live dish costs', 'Price-rise alerts', 'Suggested prices', 'Allergens traced from recipes', 'QR menus'].map((t, i) => `<span class="chip rise" style="animation-delay:${900 + i * 110}ms"><i></i>${t}</span>`).join('')}</div>
      <div class="url rise" style="animation-delay:1600ms">menumint-danialwajahat.vercel.app</div></main>
      <div class="foot rise" style="animation-delay:2000ms">Project 04 of 50</div>`, styles);
    await pause(6600);
  }, 'fadeblack');

  await joinScenes(work, clips, join(folder, 'menumint-demo.mp4'), { durations, transitions, overlap: 0.6 });
  console.log(`Saved docs/launch/menumint-demo.mp4 (${(durations.reduce((a, b) => a + b, 0) - 0.6 * (durations.length - 1)).toFixed(1)} s)`);

  // Clean up the recording restaurant.
  await go(studio, '/studio/settings');
  await studio.getByLabel(/to confirm/).fill(restaurant);
  await studio.getByRole('button', { name: 'Delete restaurant permanently' }).click();
  await studio.waitForURL('**/?deleted=1');
} catch (error) {
  await studio.screenshot({ path: '.data/demo-failure.png' }).catch(() => {});
  throw error;
} finally {
  await browser.close();
}
