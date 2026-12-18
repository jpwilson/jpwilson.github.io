// Redraws the share image (og.png) and the icon files from the real page, so they always match the site.
// Run it after the tagline, the colours or the fonts change:
//   1. serve the site:   python3 -m http.server 8800 --bind 127.0.0.1     (from the repo root)
//   2. draw the files:   node _tools/art.js http://127.0.0.1:8800/
// It needs playwright-core and Google Chrome. Any copy of playwright-core will do; set PLAYWRIGHT to its folder
// (for example PLAYWRIGHT=~/Documents/Projects/jpw-ops/node_modules/playwright-core).
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const base = process.argv[2] || 'http://127.0.0.1:8800/', out = path.join(__dirname, '..');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal'] });

  // The share image: the home view tied into the rose shape, with the name set large on the left.
  // The window is wider than the picture so the shape sits right of centre; 800x420 at 1.5x gives 1200x630.
  const card = await (await browser.newContext({ viewport: { width: 1160, height: 420 }, deviceScaleFactor: 1.5 })).newPage();
  await card.goto(base + '?shape=rose', { waitUntil: 'load' });
  await card.evaluate(() => document.fonts.ready);
  await card.addStyleTag({ content: `
    .bar,.hint,.card{display:none!important}
    #ogt{position:absolute;left:46px;top:0;bottom:0;width:330px;display:flex;flex-direction:column;justify-content:center;z-index:9;color:#141414;pointer-events:none}
    #ogt .u{font-family:"Martian Mono",monospace;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;opacity:.6;margin-bottom:16px}
    #ogt .n{font-family:"Gloock",serif;font-size:62px;line-height:.98;letter-spacing:-.01em;margin:0}
    #ogt .t{font-family:"Familjen Grotesk",sans-serif;font-weight:500;font-size:19px;line-height:1.3;margin-top:18px;max-width:300px}
    #ogt .d{display:flex;gap:7px;margin-top:20px}
    #ogt .d i{width:13px;height:13px;border-radius:50%;border:1.5px solid #141414}` });
  await card.evaluate(() => {
    const d = document.createElement('div'); d.id = 'ogt';
    d.innerHTML = '<div class="u">jpwilson.github.io</div><div class="n">Jean-Paul<br>Wilson</div><div class="t">Lead AI Engineer at Nerdy.<br>Founder. Marathon runner.</div><div class="d">' + [1, 2, 3, 4, 5, 6, 7].map(i => `<i style="background:var(--h${i})"></i>`).join('') + '</div>';
    document.body.append(d);
    cam.uz = 1.25; // zoom in a little; the page eases to it
  });
  await card.waitForTimeout(1800);
  await card.screenshot({ path: path.join(out, 'og.png'), clip: { x: 0, y: 0, width: 800, height: 420 } });

  // The icons: the same bold JP that fav() in index.html draws, black on white.
  const page = await (await browser.newContext()).newPage();
  await page.goto(base, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.load('700 46px "Familjen Grotesk"'));
  const draw = (size, round) => page.evaluate(([size, round]) => {
    const k = document.createElement('canvas'); k.width = k.height = size; const g = k.getContext('2d'), u = size / 64;
    g.fillStyle = '#ffffff';
    if (round) { const r = 14 * u; g.beginPath(); g.moveTo(r, 0); g.arcTo(size, 0, size, size, r); g.arcTo(size, size, 0, size, r); g.arcTo(0, size, 0, 0, r); g.arcTo(0, 0, size, 0, r); g.closePath(); g.fill(); }
    else g.fillRect(0, 0, size, size); // the phone home-screen icon is a full square; the phone rounds it
    const f = round ? 46 : 38;
    g.fillStyle = g.strokeStyle = '#141414'; g.font = `700 ${f * u}px "Familjen Grotesk",sans-serif`; g.letterSpacing = (-1 * u) + 'px'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 3 * u * (f / 46);
    const m = g.measureText('JP'), x = size / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y = size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    g.fillText('JP', x, y); g.strokeText('JP', x, y);
    return k.toDataURL('image/png').split(',')[1];
  }, [size, round]);
  const png = async (size, round) => Buffer.from(await draw(size, round), 'base64');
  fs.writeFileSync(path.join(out, 'favicon.png'), await png(96, true));
  fs.writeFileSync(path.join(out, 'apple-touch-icon.png'), await png(180, false));
  // favicon.ico: one 48px PNG inside the 22-byte icon header
  const p48 = await png(48, true), h = Buffer.alloc(22);
  h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h[6] = 48; h[7] = 48; h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(p48.length, 14); h.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(out, 'favicon.ico'), Buffer.concat([h, p48]));

  await browser.close();
  console.log('Wrote og.png, favicon.png, favicon.ico and apple-touch-icon.png.');
})().catch(e => { console.error(e); process.exit(1); });
