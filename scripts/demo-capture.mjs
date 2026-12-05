import { execFile } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const ffmpeg = process.env.FFMPEG ?? 'ffmpeg';
const clock = () => Date.now() / 1000;
const silent = ['-hide_banner', '-loglevel', 'error', '-y'];
export const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export const strip = (value) => String(value)
   .replaceAll(/[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[email]');

export async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const images = [...document.images];
    for (const image of images) image.loading = 'eager';
    await Promise.race([
      Promise.all(images.map((image) => image.decode().catch(() => {}))),
      new Promise((resolve) => setTimeout(resolve, 1800)),
    ]);
  });
}

export async function setUpCursor(context) {
  await context.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const style = document.createElement('style');
      style.textContent = `
        *{scrollbar-width:none}
        ::-webkit-scrollbar{display:none}
                #recording-cursor{position:fixed;inset:0 auto auto 0;z-index:2147483647;width:28px;height:28px;pointer-events:none;
          visibility:hidden;filter:drop-shadow(0 2px 3px #09090b55)}
        .recording-ripple{position:fixed;margin:-16px;width:32px;height:32px;border:2px solid #10b981;border-radius:50%;
          pointer-events:none;z-index:2147483646;animation:recording-ripple 480ms ease-out forwards}
        @keyframes recording-ripple{from{opacity:1;transform:scale(.3)}to{opacity:0;transform:scale(1.55)}}
      `;
      document.head.append(style);
      const cursor = document.createElement('div');
      cursor.id = 'recording-cursor';
      cursor.innerHTML = '<svg viewBox="0 0 26 26"><path d="M4 2v18l4.8-4.5 3.2 7 3.1-1.5-3.2-6.5 6.6-.4Z" fill="#fff" stroke="#18181b" stroke-width="1.5" stroke-linejoin="round"/></svg>';
      document.body.append(cursor);
      const place = (x, y) => {
        cursor.style.transform = `translate(${x - 4}px,${y - 2}px)`;
        cursor.style.visibility = 'visible';
      };
      const previous = sessionStorage.getItem('recording-pointer');
      if (previous) place(...JSON.parse(previous));
      document.addEventListener('mousemove', ({ clientX, clientY }) => {
        sessionStorage.setItem('recording-pointer', JSON.stringify([clientX, clientY]));
        place(clientX, clientY);
      });
      document.addEventListener('mousedown', ({ clientX, clientY }) => {
        const ripple = document.createElement('span');
        ripple.className = 'recording-ripple';
        ripple.style.left = `${clientX}px`;
        ripple.style.top = `${clientY}px`;
        (document.getElementById('recording-cursor')?.parentElement ?? document.body).append(ripple);
        ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
      });
    }, { once: true });
  });
}

const positions = new WeakMap();
export async function point(page, locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error('The recording target is outside the page.');
  const viewport = page.viewportSize();
  const from = positions.get(page) ?? { x: viewport.width * 0.72, y: viewport.height * 0.37 };
  const to = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const milliseconds = Math.max(350, Math.min(700, 350 + Math.hypot(to.x - from.x, to.y - from.y) * 0.36));
  for (let step = 1; step <= 18; step++) {
    const t = step / 18;
    const ease = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    await page.mouse.move(from.x + ease * (to.x - from.x), from.y + ease * (to.y - from.y));
    await pause(milliseconds / 18);
  }
  positions.set(page, to);
}

export async function click(page, locator) {
  await point(page, locator);
  await locator.click();
  await pause(180);
}

export async function type(page, locator, value, fast = false) {
  await click(page, locator);
  for (const character of value) {
    await page.keyboard.insertText(character);
    await pause(fast ? 13 : 35 + Math.random() * 25);
  }
}

export async function getDisplayFont() {
  const folder = '.next/static/chunks';
  for (const file of (await readdir(folder)).filter((name) => name.endsWith('.css'))) {
    const css = await readFile(join(folder, file), 'utf8');
    for (const face of css.match(/@font-face\{[^}]*\}/g) ?? []) {
      const source = face.match(/media\/([^)"]+\.woff2)/);
      if (/font-family:Geist;/.test(face) && source && source[1].includes('-s.p.')) {
        return (await readFile(join('.next/static/media', source[1]))).toString('base64');
      }
    }
  }
  throw new Error('Build MenuMint locally before recording to load Geist.');
}

const fontFace = (font) => `@font-face{font-family:Display;src:url(data:font/woff2;base64,${font});font-weight:200 800}`;

export async function graphics(page, font, viewport, html, styles) {
  await page.setViewportSize(viewport);
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    ${fontFace(font)}
    *{box-sizing:border-box} body{margin:0;color:#18181B;font:600 25px/1.2 Display, system-ui, sans-serif}
    ${styles}
  </style>${html}`);
  await page.evaluate(() => document.fonts.load('600 30px Display'));
  await ready(page);
}

async function openTape(page) {
  const cdp = await page.context().newCDPSession(page);
  const viewport = page.viewportSize();
  const initial = await page.screenshot({ type: 'jpeg', quality: 95 });
  const frames = [{ time: clock(), data: initial }];
  cdp.on('Page.screencastFrame', ({ sessionId, data, metadata }) => {
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    const time = metadata.timestamp ?? clock();
    if (time > frames.at(-1).time + 0.012) frames.push({ time, data: Buffer.from(data, 'base64') });
  });
  await cdp.send('Page.startScreencast', {
    format: 'jpeg', quality: 94, maxWidth: viewport.width, maxHeight: viewport.height, everyNthFrame: 1,
  });
  return { cdp, frames, page };
}

async function saveTape(tape, stem, start, end, duration) {
  await tape.cdp.send('Page.stopScreencast');
  await tape.cdp.detach();
  const final = await tape.page.screenshot({ type: 'jpeg', quality: 95 });
  const frames = tape.frames;
  frames.push({ time: end, data: final });
  const list = [];
  let assigned = 0;
  for (const [index, frame] of frames.entries()) {
    const time = index === 0 ? 0 : Math.min(duration, Math.max(0, (frame.time - start) / (end - start) * duration));
    const next = frames[index + 1];
    const target = next ? Math.min(duration, Math.max(0, (next.time - start) / (end - start) * duration)) : duration;
    const frameCount = next ? Math.round(target * 60) - assigned : 1;
    if (frameCount <= 0 || time > duration) continue;
    const path = `${stem}-${index}.jpg`.replaceAll('\\', '/');
    await writeFile(path, frame.data);
    list.push(`file '${path.replaceAll("'", "'\\''")}'`, 'option framerate 60', `duration ${(frameCount / 60).toFixed(8)}`);
    assigned += frameCount;
  }
  const input = `${stem}.txt`;
  await writeFile(input, list.join('\n') + '\n');
  return input;
}

async function sizeScenePages(pages, viewport) {
  const { width, height } = viewport;
  const portrait = height > width;
  const pane = pages.length === 2
    ? { width: portrait ? width : width / 2, height: portrait ? 620 : height - 50 }
    : viewport;
  await Promise.all(pages.map(async (page) => {
    await page.setViewportSize(pane);
    await ready(page);
  }));
  return pane;
}

export async function encodeScene({ pages, work, key, duration, viewport, graphic, font, split, caption, last, action, frame }) {
  const { width, height } = viewport;
  const portrait = height > width;
  const pane = await sizeScenePages(pages, frame?.capture ?? viewport);
  const tapes = await Promise.all(pages.map(openTape));
  const start = clock();
  await action();
  await Promise.all(pages.map(ready));
  await pause(650);
  const end = clock();
  const inputs = await Promise.all(tapes.map((tape, index) => saveTape(tape, join(work, `${key}-${index}`), start, end, duration)));
  const args = [...silent, '-filter_complex_threads', '2'];
  for (const path of inputs) args.push('-f', 'concat', '-safe', '0', '-i', path);
  const picture = frame ?? pane;
  const chains = inputs.map((_, index) =>
    `[${index}:v]fps=60,scale=${picture.width}:${picture.height}:flags=lanczos:in_range=pc:out_range=tv,setsar=1,format=yuv420p[p${index}]`);
  let source = 'p0';
  if (frame) {
    chains.push(`[p0]pad=${width}:${height}:${frame.x}:${frame.y}:0xFAFAFA[framed]`);
    source = 'framed';
  } else if (split) {
    const layout = portrait ? '0_46|0_712' : `0_46|${pane.width}_46`;
    const divider = portrait ? '' : `,drawbox=x=${pane.width - 1}:y=0:w=2:h=ih:color=0xE4E4E7:t=fill`;
    chains.push(`[p0][p1]xstack=inputs=2:layout=${layout}:fill=0xF4F4F5,pad=${width}:${height}:0:0:0xF4F4F5${divider}[split]`);
    source = 'split';
  }
  if (caption) {
    const overlayFile = join(work, `${key}-caption.png`);
    const labels = split ? `<div class="label agency">Sara’s studio</div><div class="label client">A guest’s phone</div>` : '';
    const [step, text] = caption.includes(' | ') ? caption.split(' | ') : [null, caption];
    await graphics(graphic, font, viewport, `${frame?.header ?? labels}<div class="caption">${step ? `<span class="step">${step}</span>` : ''}<span>${text}</span></div>`, `
      .caption{position:absolute;left:50%;transform:translateX(-50%);bottom:52px;max-width:calc(100% - 160px);display:flex;align-items:center;gap:16px;
        padding:12px 28px 12px 12px;background:#18181Bf2;border-radius:999px;-webkit-backdrop-filter:blur(8px);
        font:500 ${portrait ? 27 : 29}px/1.3 Display,system-ui,sans-serif;letter-spacing:-.01em;color:#FAFAFA;white-space:nowrap;box-shadow:0 24px 60px -12px #09090b66,0 0 0 1px #ffffff14 inset}
      .caption .step{font:600 19px/1 Display,system-ui,sans-serif;color:#052E1F;background:#34D399;border-radius:999px;padding:10px 15px}
      .label{position:absolute;top:8px;left:64px;font:500 22px/1.4 Display,system-ui,sans-serif;color:#52525B}
      .client{top:${portrait ? 674 : 8}px;left:${portrait ? 64 : pane.width + 64}px}
      ${frame?.styles ?? ''}
    `);
    await graphic.screenshot({ path: overlayFile, omitBackground: true });
    args.push('-loop', '1', '-framerate', '60', '-i', overlayFile);
    chains.push(`[${inputs.length}:v]format=rgba,fade=t=in:st=0.15:d=0.35:alpha=1,fade=t=out:st=${duration - 0.3}:d=0.3:alpha=1[legend]`);
    chains.push(`[${source}][legend]overlay=x=0:y='if(lt(t,0.5),36*pow(1-max(0,t-0.15)/0.35,3),0)':shortest=1[captioned]`);
    source = 'captioned';
  }
  if (last) {
    args.push('-loop', '1', '-framerate', '60', '-i', last);
    chains.push(`[${inputs.length + Number(Boolean(caption))}:v]format=rgba,fade=t=out:st=0:d=0.4:alpha=1[prior]`);
    chains.push(`[${source}][prior]overlay=shortest=1[transition]`);
    source = 'transition';
  }
  const output = join(work, `${key}.mp4`);
  await run(ffmpeg, [...args, '-filter_complex', chains.join(';'), '-map', `[${source}]`,
    '-t', String(duration), '-an', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow',
    '-crf', '16', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-threads', '4', output]);
  const tail = join(work, `${key}-end.png`);
  await run(ffmpeg, [...silent, '-sseof', '-0.06', '-i', output, '-frames:v', '1', tail]);
  return { output, tail };
}

/** Joins scenes with real cross-transitions (ffmpeg xfade), re-encoded once at the end. */
export async function joinScenes(work, clips, output, { durations, transitions = [], overlap = 0.5 } = {}) {
  if (!durations) {
    const manifest = join(work, 'scenes.txt');
    await writeFile(manifest, clips.map((path) => `file '${path.replaceAll('\\', '/').replaceAll("'", "'\\''")}'`).join('\n') + '\n');
    await run(ffmpeg, [...silent, '-f', 'concat', '-safe', '0', '-i', manifest, '-c', 'copy', '-movflags', '+faststart', output]);
    return;
  }
  const args = [...silent];
  for (const clip of clips) args.push('-i', clip);
  const chains = [];
  let label = '0:v';
  let elapsed = durations[0];
  for (let i = 1; i < clips.length; i++) {
    const out = i === clips.length - 1 ? 'out' : `x${i}`;
    const offset = (elapsed - overlap).toFixed(3);
    chains.push(`[${label}][${i}:v]xfade=transition=${transitions[i - 1] ?? 'fade'}:duration=${overlap}:offset=${offset}[${out}]`);
    label = out;
    elapsed += durations[i] - overlap;
  }
  await run(ffmpeg, [...args, '-filter_complex', chains.join(';'), '-map', '[out]', '-an', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow',
    '-crf', '17', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-r', '60', '-threads', '4', '-movflags', '+faststart', output]);
}

/** A slow camera push towards a region of the page, like an editor's zoom. The cursor stays outside the zoomed layer. */
export async function zoomTo(page, locator, scale = 1.4, ms = 1000) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  await page.evaluate(({ box, scale, ms }) => {
    const b = document.body;
    const vw = innerWidth, vh = innerHeight;
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    // Translate so the target's centre lands in the viewport centre, clamped so no empty edge shows.
    const tx = Math.min(0, Math.max(vw - vw * scale, vw / 2 - cx * scale));
    const ty = Math.min(0, Math.max(vh - vh * scale, vh / 2 - cy * scale));
    const cur = document.getElementById('recording-cursor'); if (cur) document.documentElement.append(cur);
    document.documentElement.style.overflow = 'hidden';
    b.style.transformOrigin = `0 ${scrollY}px`;
    b.style.transition = `transform ${ms}ms cubic-bezier(.45,0,.2,1)`;
    b.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  }, { box, scale, ms });
  await pause(ms + 50);
}

export async function zoomOut(page, ms = 800) {
  await page.evaluate((ms) => {
    const b = document.body;
    b.style.transition = `transform ${ms}ms cubic-bezier(.45,0,.2,1)`;
    b.style.transform = '';
    setTimeout(() => { const cur = document.getElementById('recording-cursor'); if (cur) document.body.append(cur); document.documentElement.style.overflow = ''; b.style.transition = ''; b.style.transformOrigin = ''; }, ms);
  }, ms);
  await pause(ms + 50);
}

/** Smooth scroll by a distance, eased, so recordings never jump. */
export async function glide(page, dy, ms = 1200) {
  await page.evaluate(async ({ dy, ms }) => {
    const start = scrollY, t0 = performance.now();
    await new Promise((done) => {
      const step = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
        scrollTo(0, start + dy * e);
        if (t < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
  }, { dy, ms });
}
