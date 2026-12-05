// Renders the PNG brand assets (app icon and Open Graph image) from HTML with Playwright.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const mark = readFileSync('public/brand/mark.svg', 'utf8');
const fonts = '<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Geist:wght@400;600&display=block" rel="stylesheet">';
const browser = await chromium.launch();
const page = await browser.newPage();

await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(`<body style="margin:0;background:#1F9E78">${mark.replace('<svg ', '<svg width="180" height="180" ')}</body>`);
await page.screenshot({ path: 'public/brand/apple-touch-icon.png' });

await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`${fonts}<body style="margin:0;width:1200px;height:630px;background:#FBF6EE;font-family:Geist,sans-serif;color:#2E211A;display:flex;align-items:center;justify-content:space-between;padding:0 80px;box-sizing:border-box">
  <div style="max-width:640px">
    <div style="display:flex;align-items:center;gap:16px">${mark.replace('<svg ', '<svg width="64" height="64" ')}<span style="font-family:Fraunces;font-weight:600;font-size:44px">Menu<span style="color:#157A5C">Mint</span></span></div>
    <h1 style="font-family:Fraunces;font-weight:600;font-size:58px;line-height:1.05;margin:36px 0 18px">Know what every dish costs. Publish a menu you can trust.</h1>
    <p style="font-size:24px;color:#75573F;margin:0">Exact recipe costs · allergen labels from ingredients · QR menus</p>
  </div>
  <div style="width:300px;border-radius:44px;background:#1E1712;padding:12px;box-shadow:0 18px 40px rgba(46,33,26,.18)">
    <div style="border-radius:34px;overflow:hidden;background:#FBF6EE">
      <div style="background:#2E211A;padding:24px 20px 18px;color:#FBF6EE"><div style="font-family:Fraunces;font-weight:600;font-size:24px">Corner Bean Café</div><div style="color:#8FD9BD;font-size:14px;margin-top:4px">Winter 2026</div></div>
      ${[['Latte', '$4.50', ['Milk']], ['Banana bread', '$3.80', ['Gluten', 'Eggs', 'Milk', 'Tree nuts']], ['Avocado toast', '$9.20', ['Gluten', 'Sesame']]].map(([n, p, a]) => `<div style="padding:14px 20px;border-bottom:1px solid #E3DACB"><div style="display:flex;justify-content:space-between;font-family:Fraunces;font-weight:600;font-size:20px"><span>${n}</span><span style="font-family:Geist;font-size:17px">${p}</span></div><div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:5px">${a.map((x) => `<span style="background:#FCEFD6;color:#7A4E00;border-radius:99px;padding:2px 9px;font-size:12px;font-weight:600">${x}</span>`).join('')}</div></div>`).join('')}
    </div>
  </div></body>`, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
console.log('brand assets written');
