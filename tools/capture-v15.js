'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = '/workspace/Claire-Lee';
const OUT = '/workspace/v15-shots';
fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
      if (!fs.existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function launchChrome(port) {
  const userDir = '/tmp/chrome-v15-' + Date.now();
  const proc = spawn('/usr/bin/google-chrome', [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--remote-debugging-port=' + port, '--user-data-dir=' + userDir, 'about:blank'
  ], { stdio: 'ignore' });
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      const target = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (target) return { proc, wsUrl: target.webSocketDebuggerUrl, userDir };
    } catch {}
    await sleep(150);
  }
  proc.kill(); throw new Error('Chrome failed');
}
class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map();
    this.consoleErrors = [];
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params && msg.params.type === 'error') {
        this.consoleErrors.push(JSON.stringify(msg.params.args));
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        this.consoleErrors.push(JSON.stringify(msg.params.exceptionDetails));
      }
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id); this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      }
    };
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.id; this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text || 'eval error');
    return r.result && r.result.value;
  }
  async shot(filename) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(r.data, 'base64');
    fs.writeFileSync(path.join(OUT, filename), buf);
    console.log('Saved', filename, '(' + buf.length + ' bytes)');
    return buf;
  }
}

const ALL_NY = ['ny_hat', 'ny_glasses', 'ny_bowtie', 'ny_sparkler', 'ny_lights', 'ny_bunting', 'ny_nightsky', 'ny_banner'];

(async () => {
  const server = await startServer();
  const port = server.address().port;
  const cdpPort = 9550 + Math.floor(Math.random() * 200);
  const { proc, wsUrl } = await launchChrome(cdpPort);
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => { ws.onopen = r; });
  const cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  async function setView(w, h, mobile) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: w, height: h, deviceScaleFactor: 2, mobile: !!mobile
    });
  }

  const homeUrl = 'http://127.0.0.1:' + port + '/games/07-hamster/index.html?screen=home&v=15';
  const playUrl = 'http://127.0.0.1:' + port + '/games/07-hamster/index.html?screen=play&v=15';

  // Seed NY seasonal items using the real SEASONAL_KEY ('puzzle10:hamster-seasonal-v1')
  await setView(390, 844, true);
  await cdp.send('Page.navigate', { url: homeUrl });
  await sleep(1200);
  await cdp.eval(`(() => {
    const all = ${JSON.stringify(ALL_NY)};
    localStorage.setItem('puzzle10:hamster-seasonal-v1', JSON.stringify({ events: { newyear2027: { owned: all, equipped: all } } }));
    localStorage.removeItem('puzzle10:hamster-meta');
  })()`);

  // 1. home-v15-iphone.png (390x844)
  await cdp.send('Page.navigate', { url: homeUrl });
  await sleep(1500);
  await cdp.eval(`(() => { const sp = document.getElementById('ham-splash'); if (sp) sp.remove(); })()`);
  await sleep(300);
  await cdp.shot('home-v15-iphone.png');

  // Assert strict 7-heart economy & win-streak grants 0 unlimited hearts
  const heartTest = await cdp.eval(`(() => {
    const h = window.HamsterLobby && window.HamsterLobby.hearts;
    if (!h) return { ok: false, err: 'no hearts api' };
    h.fill();
    const seq = [h.load().hearts];
    for (let i = 0; i < 7; i++) { h.deduct(); seq.push(h.load().hearts); }
    const canAtZero = h.canPlay();
    const streak5 = h.noteWinStreak(5);
    const streak15 = h.noteWinStreak(15);
    const unlimAfterStreak = h.hasUnlimited(h.load());
    h.fill();
    return { ok: true, max: h.max, regenMin: h.regenMs / 60000, seq, canAtZero, streak5, streak15, unlimAfterStreak };
  })()`);
  console.log('HEART TEST:', JSON.stringify(heartTest));

  // 2. shop-v15-iphone.png (390x844)
  await cdp.eval(`(() => {
    const tabs = Array.from(document.querySelectorAll('.ham-tab'));
    const shopTab = tabs.find(b => b.getAttribute('data-tab') === 'shop') || tabs[0];
    if (shopTab) shopTab.click();
  })()`);
  await sleep(450);
  const shopBounds = await cdp.eval(`(() => {
    const pop = document.querySelector('.ham-home-modal .ham-pop');
    if (!pop) return { ok: false, err: 'no modal' };
    const pr = pop.getBoundingClientRect();
    const cards = Array.from(pop.querySelectorAll('.ham-pack2, .ham-piggy-hero'));
    const overflows = [];
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      if (r.right > pr.right + 1) overflows.push({ cls: c.className, cardRight: Math.round(r.right), popRight: Math.round(pr.right) });
      const btn = c.querySelector('.ham-price-btn, .ham-piggy-break');
      if (btn) {
        const br = btn.getBoundingClientRect();
        if (br.right > pr.right + 1) overflows.push({ cls: btn.className, btnRight: Math.round(br.right), popRight: Math.round(pr.right) });
      }
    }
    const rib = pop.querySelector('.ham-pop-ribbon');
    const xb = pop.querySelector('.ham-pop-x');
    const rr = rib ? rib.getBoundingClientRect() : null;
    const xr = xb ? xb.getBoundingClientRect() : null;
    const popCS = getComputedStyle(pop);
    return {
      ok: overflows.length === 0 && popCS.overflowY === 'visible' && (!rr || rr.top >= 0) && (!xr || xr.top >= 0),
      popOverflow: popCS.overflow,
      ribbonTop: rr ? Math.round(rr.top) : null,
      closeXTop: xr ? Math.round(xr.top) : null,
      popWidth: Math.round(pr.width), popRight: Math.round(pr.right), cardCount: cards.length, overflows
    };
  })()`);
  console.log('SHOP IPHONE BOUNDS:', JSON.stringify(shopBounds));
  await cdp.shot('shop-v15-iphone.png');

  // 3. home-v15-ipad.png (820x1180)
  await setView(820, 1180, false);
  await cdp.send('Page.navigate', { url: homeUrl });
  await sleep(1500);
  await cdp.eval(`(() => { const sp = document.getElementById('ham-splash'); if (sp) sp.remove(); })()`);
  await sleep(300);
  await cdp.shot('home-v15-ipad.png');

  // 4. quicksnap-v15-ipad.png (820x1180)
  await cdp.eval(`(() => {
    const btn = document.querySelector('.ham-quicksnap-cta, .ham-side-btn.is-snap');
    if (btn) btn.click();
  })()`);
  await sleep(900);
  await cdp.shot('quicksnap-v15-ipad.png');

  // 4b. macaron-v15-ipad.png (820x1180) — Cute & Lively Macaron Win-Streak Modal!
  await cdp.eval(`(() => {
    const xBtn = document.querySelector('.ham-home-modal .ham-pop-x');
    if (xBtn) xBtn.click();
    try {
      const ecoKey = 'puzzle10:economy';
      const raw = JSON.parse(localStorage.getItem(ecoKey) || '{}');
      raw.winStreak = 3;
      localStorage.setItem(ecoKey, JSON.stringify(raw));
      if (window.Economy && Economy.getState) Economy.getState().winStreak = 3;
    } catch (e) {}
    const macBtn = document.querySelector('.ham-side-btn[data-feature="macaron"], .ham-shield');
    if (macBtn) macBtn.click();
  })()`);
  await sleep(500);
  await cdp.shot('macaron-v15-ipad.png');

  // 5. lv15-v15-ipad.png (820x1180) — REAL Level 15 Super-Hard!
  await cdp.send('Page.navigate', { url: playUrl });
  await sleep(1200);
  await cdp.eval(`(() => {
    const sp = document.getElementById('ham-splash'); if (sp) sp.remove();
    if (window.HamsterPlay && window.HamsterPlay.start) window.HamsterPlay.start(14);
  })()`);
  await sleep(700);
  await cdp.eval(`(() => {
    const m = document.querySelector('.ham-modal'); if (m) m.hidden = true;
    const t = document.querySelector('.ham-ftue-overlay, .ham-info-banner'); if (t) t.remove();
  })()`);
  await sleep(300);
  const lv15Check = await cdp.eval(`(() => {
    const title = document.querySelector('.ham-title, #ham-level-title, h1, .ham-lv-pill');
    const crates = document.querySelectorAll('.ham-crate').length;
    const cols = document.querySelectorAll('.ham-col').length;
    const links = document.querySelectorAll('.ham-box.is-linked').length;
    const mys = document.querySelectorAll('.ham-box.is-mystery').length;
    const pkgs = document.querySelectorAll('.ham-crate-box.is-package').length;
    const hBars = document.querySelectorAll('.ham-link.is-h').length;
    const diagBars = document.querySelectorAll('.ham-link.is-diag').length;
    return { title: title ? title.textContent.trim() : '', pkgs, cols, links, mys, hBars, diagBars };
  })()`);
  console.log('LV15 CHECK:', JSON.stringify(lv15Check));
  await cdp.shot('lv15-v15-ipad.png');

  // 6. deco-gacha-v15-ipad.png (820x1180) — trigger glowing shaking 3D Mystery Gift Box modal!
  await cdp.eval(`(() => {
    if (window.HamsterPlay && window.HamsterPlay.triggerWinForTest) {
      window.HamsterPlay.triggerWinForTest(true);
    }
  })()`);
  await sleep(750);
  await cdp.eval(`(() => {
    // If win screen has a gift-open CTA button, click it to open #ham-deco-gacha
    const btn = Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').includes('拆開新年禮物'));
    if (btn) btn.click();
  })()`);
  await sleep(450);
  const hasGacha = await cdp.eval(`!!document.getElementById('ham-deco-gacha')`);
  console.log('DECO GACHA OPEN:', hasGacha);
  await cdp.shot('deco-gacha-v15-ipad.png');

  // 7. lv25-v15-iphone.png (390x844) — REAL Level 25 Hard!
  await setView(390, 844, true);
  await cdp.send('Page.navigate', { url: playUrl });
  await sleep(1200);
  await cdp.eval(`(() => {
    const sp = document.getElementById('ham-splash'); if (sp) sp.remove();
    if (window.HamsterPlay && window.HamsterPlay.start) window.HamsterPlay.start(24);
  })()`);
  await sleep(700);
  await cdp.eval(`(() => {
    const m = document.querySelector('.ham-modal'); if (m) m.hidden = true;
    const t = document.querySelector('.ham-ftue-overlay, .ham-info-banner'); if (t) t.remove();
  })()`);
  await sleep(300);
  const lv25Check = await cdp.eval(`(() => {
    const cols = document.querySelectorAll('.ham-col').length;
    const crates = document.querySelectorAll('.ham-crate').length;
    const q = document.querySelector('.ham-cols, .ham-queues');
    const qr = q ? q.getBoundingClientRect() : null;
    return { vh: window.innerHeight, cols, crates, qBottom: qr ? Math.round(qr.bottom) : null };
  })()`);
  console.log('LV25 CHECK:', JSON.stringify(lv25Check));
  await cdp.shot('lv25-v15-iphone.png');

  console.log('CONSOLE ERRORS:', cdp.consoleErrors.length, cdp.consoleErrors);
  ws.close();
  proc.kill();
  server.close();
  if (cdp.consoleErrors.length > 0) process.exit(2);
})().catch((e) => { console.error(e); process.exit(1); });
