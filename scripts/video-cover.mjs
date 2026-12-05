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
body{width:1920px;height:1080px;overflow:hidden;color:#FBF6EE;font-family:system-ui,'Segoe UI',sans-serif;position:relative;
  background:radial-gradient(55% 70% at 75% 10%,#1F9E7850,transparent 70%),radial-gradient(40% 50% at 95% 80%,#E0A93B30,transparent 70%),radial-gradient(40% 50% at 0% 100%,#8FD9BD18,transparent 70%),#16100C}
.grid{position:absolute;inset:0;background-image:linear-gradient(#FBF6EE0c 1px,transparent 1px),linear-gradient(90deg,#FBF6EE0c 1px,transparent 1px);background-size:72px 72px;-webkit-mask-image:radial-gradient(60% 70% at 30% 50%,#000 20%,transparent 80%)}
.left{position:absolute;left:100px;top:0;bottom:0;width:880px;display:flex;flex-direction:column;justify-content:center}
.tag{display:inline-flex;align-items:center;gap:14px;font-weight:700;font-size:22px;letter-spacing:.16em;color:#C9B8A3}
.tag b{background:linear-gradient(135deg,#8FD9BD,#1F9E78);color:#16100C;border-radius:999px;padding:8px 18px;letter-spacing:.08em}
.brand{display:flex;align-items:center;gap:18px;margin-top:44px;font-family:Display;font-weight:600;font-size:52px}
.brand svg{width:68px;height:68px}.brand span span{color:#8FD9BD}
h1{font-family:Display;font-weight:600;font-size:94px;line-height:1.0;letter-spacing:-.02em;margin-top:30px}
h1 em{font-weight:500;background:linear-gradient(100deg,#FBF6EE 0%,#8FD9BD 50%,#E0A93B 100%);-webkit-background-clip:text;color:transparent}
p{font-size:30px;line-height:1.45;color:#C9B8A3;margin-top:30px;max-width:760px}
.chips{display:flex;gap:12px;margin-top:40px}
.chip{border:1.5px solid #FBF6EE30;background:#FBF6EE0d;color:#FBF6EE;font-weight:600;font-size:22px;border-radius:999px;padding:10px 20px}
.chip.a{background:#E0A93B;border-color:#E0A93B;color:#16100C}
.editor{position:absolute;left:960px;top:150px;width:1180px;border-radius:22px;overflow:hidden;box-shadow:0 50px 120px #000000a0,0 0 0 1.5px #FBF6EE22}
.editor img{display:block;width:100%}
.phone{position:absolute;left:1460px;top:350px;width:400px;border-radius:54px;background:#0E0A08;padding:14px;box-shadow:0 50px 110px #000000c0,0 0 0 1.5px #FBF6EE20}
.phone div{border-radius:42px;overflow:hidden;height:680px}
.phone img{display:block;width:100%}
</style><div class="grid"></div>
<div class="left">
  <div class="tag">THE 50 PROJECTS CHALLENGE <b>04 / 50</b></div>
  <div class="brand">${mark}<span>Menu<span>Mint</span></span></div>
  <h1>Every dish costed.<br><em>Every allergen traced.</em></h1>
  <p>The menu studio for small cafés: exact recipe costs, allergen labels derived from ingredients, QR menus you publish.</p>
  <div class="chips"><span class="chip">Next.js 16</span><span class="chip">PostgreSQL</span><span class="chip a">Live demo</span></div>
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
