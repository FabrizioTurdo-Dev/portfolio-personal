/**
 * Genera public/og.png (1200×630) y public/apple-touch-icon.png.
 * Uso: NODE_PATH=<node_modules con playwright> node scripts/og.mjs
 */
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = (await import('sharp')).default;

const root = path.resolve('.');
const photo = await readFile(path.join(root, 'src/assets/fabrizio.png'));
const photoB64 = `data:image/png;base64,${photo.toString('base64')}`;
// Mismas tipografías y colores que la web: Bricolage Grotesque (títulos) y Figtree (textos)
const fontD = path.join(root, 'node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2');
const fontDB64 = `data:font/woff2;base64,${(await readFile(fontD)).toString('base64')}`;
const fontB = path.join(root, 'node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2');
const fontBB64 = `data:font/woff2;base64,${(await readFile(fontB)).toString('base64')}`;

const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: D; src: url(${fontDB64}) format('woff2'); font-weight: 200 800; }
@font-face { font-family: B; src: url(${fontBB64}) format('woff2'); font-weight: 300 900; }
html,body{margin:0}
body{width:1200px;height:630px;background:#faf9f6;font-family:B,sans-serif;color:#13203a;position:relative;overflow:hidden}
body::before{content:'';position:absolute;inset:0;opacity:.05;background-image:${grain}}
.wrap{position:absolute;inset:0;display:grid;grid-template-columns:1fr 330px;gap:64px;padding:56px 76px 96px;align-items:center}
.hello{font-family:D,sans-serif;font-size:28px;font-weight:600;letter-spacing:-.01em;color:#94600f}
h1{font-family:D,sans-serif;font-size:60px;line-height:1.03;letter-spacing:-.038em;font-weight:700;margin:18px 0 0;font-optical-sizing:auto}
h1 em{font-style:normal;background-image:linear-gradient(176deg,transparent 52%,rgba(232,179,90,.62) 53%,rgba(232,179,90,.5) 90%,transparent 91%);-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 .06em;margin:0 -.06em}
.sub{font-size:24px;color:#3b4760;margin-top:26px;max-width:620px;line-height:1.42}
.photo{padding:12px;background:#fffefc;border-radius:8px;transform:rotate(2deg);box-shadow:0 2px 6px rgba(19,32,58,.06),0 40px 70px -34px rgba(19,32,58,.45)}
.photo img{display:block;width:100%;height:400px;object-fit:cover;border-radius:3px}
.url{position:absolute;left:76px;bottom:42px;font-family:D,sans-serif;font-size:22px;font-weight:650;letter-spacing:-.01em;color:#13203a;display:flex;align-items:center;gap:12px}
.url::before{content:'';width:28px;height:3px;border-radius:3px;background:#e8b35a}
</style></head><body><div class="wrap">
<div><div class="hello">Hola, soy Fabrizio</div>
<h1>Webs y sistemas a medida para que tu negocio <em>venda más y trabaje menos.</em></h1>
<div class="sub">Webs, cartas y catálogos con pedidos por WhatsApp y sistemas de turnos. Por etapas, con trato directo.</div></div>
<div class="photo"><img src="${photoB64}"></div></div>
<div class="url">fabrizioturdo.com</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(root, 'public/og.png'), type: 'png' });
await browser.close();

// Ícono para iPhone a partir del favicon
const svg = await readFile(path.join(root, 'public/favicon.svg'));
await writeFile(path.join(root, 'public/apple-touch-icon.png'), await sharp(svg, { density: 300 }).resize(180, 180).png().toBuffer());
await writeFile(path.join(root, 'public/favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#e8b35a"/><text x="32" y="43" text-anchor="middle" font-family="Georgia, serif" font-weight="600" font-size="30" fill="#1b1405" letter-spacing="-1">FT</text></svg>`);
console.log('og.png y apple-touch-icon.png listos');
