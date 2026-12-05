// Composes the LinkedIn video cover (1920×1080 and @2x) from the real launch screenshots.
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { getDisplayFont } from './demo-capture.mjs';

const font = await getDisplayFont();
const b64 = async (path) => (await readFile(path)).toString('base64');
const [overview, phone, mark] = await Promise.all([
  b64('docs/launch/screenshot-overview.png'), b64('docs/launch/screenshot-guest-phone.png'), readFile('public/brand/mark.svg', 'utf8'),
]);
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Display;src:url(data:font/woff2;base64,${font});font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1920px;height:1080px;overflow:hidden;color:#18181B;font-family:Display,system-ui,sans-serif;letter-spacing:-.02em;position:relative;background:#FAFAFA}
.dots{position:absolute;inset:0;background-image:radial-gradient(#18181B14 1.5px,transparent 1.5px);background-size:30px 30px}
.glow{position:absolute;border-radius:50%;filter:blur(130px);opacity:.45}
.left{position:absolute;left:110px;top:0;bottom:0;width:820px;display:flex;flex-direction:column;justify-content:center}
.pill{align-self:flex-start;display:inline-flex;align-items:center;gap:12px;font-weight:500;font-size:22px;letter-spacing:0;color:#52525B;background:#fff;border:1.5px solid #E4E4E7;border-radius:999px;padding:11px 20px}
.pill i{width:10px;height:10px;border-radius:50%;background:#DC2626}
.brand{display:flex;align-items:center;gap:16px;margin-top:40px;font-weight:600;font-size:46px}
.brand svg{width:60px;height:60px}.brand b{color:#047857;font-weight:600}
h1{font-weight:600;font-size:92px;line-height:1.0;letter-spacing:-.045em;margin-top:26px}
h1 span{color:#A1A1AA}
p{font-weight:400;font-size:30px;line-height:1.4;letter-spacing:-.01em;color:#52525B;margin-top:28px;max-width:740px}
.chips{display:flex;gap:12px;margin-top:38px}
.chip{background:#fff;border:1.5px solid #E4E4E7;font-weight:500;font-size:22px;letter-spacing:0;border-radius:999px;padding:11px 20px}
.chip.a{background:#18181B;border-color:#18181B;color:#fff}
.shot{position:absolute;left:990px;top:120px;width:1240px;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 60px 120px -30px #09090b55,0 0 0 1.5px #E4E4E7}
.shot img{display:block;width:100%}
.phone{position:absolute;left:1500px;top:390px;width:370px;border-radius:52px;background:#09090B;padding:12px;box-shadow:0 60px 110px -20px #09090b80}
.phone div{border-radius:41px;overflow:hidden;height:640px;background:#fff}
.phone img{display:block;width:100%}
</style><div class="glow" style="width:900px;height:900px;left:-300px;top:-420px;background:#6EE7B7"></div><div class="glow" style="width:800px;height:800px;right:-200px;bottom:-450px;background:#FCD34D"></div><div class="dots"></div>
<div class="left">
  <div class="pill"><i></i>Beef went up 17%. The menu didn’t.</div>
  <div class="brand">${mark}<span>Menu<b>Mint</b></span></div>
  <h1>Know what every<br>dish earns.<br><span>Fix it in one click.</span></h1>
  <p>Live dish costs, price-rise alerts with suggested prices, and QR menus with allergens traced from the recipe.</p>
  <div class="chips"><span class="chip a">Project 04 / 50</span><span class="chip">Live demo</span></div>
</div>
<div class="shot"><img src="data:image/png;base64,${overview}"></div>
<div class="phone"><div><img src="data:image/png;base64,${phone}"></div></div>`;
const browser = await chromium.launch();
for (const [scale, name] of [[1, 'menumint-video-cover.png'], [2, 'menumint-video-cover@2x.png']]) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `docs/launch/${name}` });
}
await browser.close();
console.log('cover written');
