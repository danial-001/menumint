// Composes the LinkedIn video cover (1920×1080 and @2x) from the real launch screenshots.
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { getDisplayFont } from './demo-capture.mjs';

const font = await getDisplayFont();
const b64 = async (path) => (await readFile(path)).toString('base64');
const [editor, phone, mark] = await Promise.all([
  b64('docs/launch/screenshot-recipe-editor.png'), b64('docs/launch/screenshot-guest-phone.png'), readFile('public/brand/mark.svg', 'utf8'),
]);
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Display;src:url(data:font/woff2;base64,${font});font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1920px;height:1080px;overflow:hidden;background:#FBF6EE;color:#2E211A;font-family:system-ui,'Segoe UI',sans-serif;position:relative}
.glow{position:absolute;right:-220px;top:-160px;width:1100px;height:1100px;border-radius:50%;background:radial-gradient(circle,#E3F4EC 0%,#FBF6EE 68%)}
.left{position:absolute;left:110px;top:0;bottom:0;width:820px;display:flex;flex-direction:column;justify-content:center}
.tag{display:inline-flex;align-items:center;gap:14px;font-weight:700;font-size:22px;letter-spacing:.14em;color:#75573F}
.tag b{background:#2E211A;color:#8FD9BD;border-radius:999px;padding:8px 18px;letter-spacing:.08em}
.brand{display:flex;align-items:center;gap:18px;margin-top:44px;font-family:Display;font-weight:600;font-size:54px}
.brand svg{width:70px;height:70px}.brand span span{color:#157A5C}
h1{font-family:Display;font-weight:600;font-size:104px;line-height:.98;letter-spacing:-.015em;margin-top:30px}
h1 em{font-style:normal;color:#157A5C}
p{font-size:30px;line-height:1.4;color:#75573F;margin-top:30px;max-width:740px}
.chips{display:flex;gap:12px;margin-top:38px}
.chip{background:#FCEFD6;color:#7A4E00;font-weight:700;font-size:22px;border-radius:999px;padding:10px 20px}
.chip.m{background:#E3F4EC;color:#0F5E45}
.editor{position:absolute;left:930px;top:170px;width:1180px;border-radius:24px;overflow:hidden;box-shadow:0 30px 70px rgba(46,33,26,.22);border:1px solid #E3DACB}
.editor img{display:block;width:100%}
.phone{position:absolute;left:1440px;top:330px;width:400px;border-radius:52px;background:#1E1712;padding:14px;box-shadow:0 34px 80px rgba(46,33,26,.35)}
.phone div{border-radius:40px;overflow:hidden;height:690px}
.phone img{display:block;width:100%}
</style><div class="glow"></div>
<div class="left">
  <div class="tag">THE 50 PROJECTS CHALLENGE <b>04 / 50</b></div>
  <div class="brand">${mark}<span>Menu<span>Mint</span></span></div>
  <h1>Allergen labels that <em>can’t drift</em> from the recipe.</h1>
  <p>Exact recipe costs, labels derived from ingredients, and QR menus that only change when you publish.</p>
  <div class="chips"><span class="chip m">Next.js 16</span><span class="chip m">PostgreSQL</span><span class="chip">Live demo</span></div>
</div>
<div class="editor"><img src="data:image/png;base64,${editor}"></div>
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
