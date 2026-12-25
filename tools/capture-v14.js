'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = '/workspace/Claire-Lee';
const OUT = '/workspace/v14-shots';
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
  const userDir = '/tmp/chrome-v14-' + Date.now();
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
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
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

  const homeUrl = 'http://127.0.0.1:' + port + '/games/07-hamster/index.html?screen=home&v=14';
  const playUrl = 'http://127.0.0.1:' + port + '/games/07-hamster/index.html?screen=play&v=14';

  // Seed localStorage for ny_lights + ny_sparkler (matching Yu-Ling's iPad screenshot!)
  await setView(390, 844, true);
  await cdp.send('Page.navigate', { url: homeUrl });
  await sleep(900);
  await cdp.eval(`
    localStorage.setItem('puzzle10:hamster-seasonal-v1', JSON.stringify({
      events: { newyear2027: { owned: ['ny_lights', 'ny_sparkler'], equipped: ['ny_lights', 'ny_sparkler'], unlockedSlots: 0 } }
    }));
  `);

  // 1. home-lights-iphone.png (390x844)
  await cdp.send('Page.navigate', { url: homeUrl });
  await sleep(1000);
  await cdp.shot('home-lights-iphone.png');

  // 2. home-lights-ipad.png (820x1180)
  await setView(820, 1180, true);
  await cdp.send('Page.navigate', { url: homeUrl });
  await sleep(1000);
  await cdp.shot('home-lights-ipad.png');

  // 3. home-decorated-ipad.png (820x1180 with all 8/8 New Year collectibles equipped)
  await cdp.eval(`
    localStorage.setItem('puzzle10:hamster-seasonal-v1', JSON.stringify({
      events: { newyear2027: { owned: ${JSON.stringify(ALL_NY)}, equipped: ${JSON.stringify(ALL_NY)}, unlockedSlots: 0 } }
    }));
  `);
  await cdp.send('Page.navigate', { url: homeUrl });
  await sleep(1000);
  await cdp.shot('home-decorated-ipad.png');

  // 4. collection-v14.png (open New Year Collection modal on iPad to verify warm-yellow ny_lights thumbnail)
  await cdp.eval(`
    var btn = document.getElementById('ham-decor');
    if (btn) btn.click();
  `);
  await sleep(600);
  await cdp.shot('collection-v14.png');

  // 5. lv10-triple-ipad.png (820x1180 Lv.10 showing 3-linked boxes cleanly)
  await setView(820, 1180, true);
  await cdp.send('Page.navigate', { url: playUrl });
  await sleep(1000);
  await cdp.eval(`
    window.HamsterPlay.start(9); // Lv.10 (0-indexed 9)
    // Dismiss any mech intro modal if shown so we see the full Lv.10 board clearly
    var modal = document.getElementById('ham-modal');
    if (modal && !modal.hidden) {
      var b = modal.querySelector('.ham-card-btn');
      if (b) b.click();
    }
  `);
  await sleep(700);
  await cdp.shot('lv10-triple-ipad.png');

  // 6. lv15-complex-ipad.png (820x1180 Lv.15 showing 12x12 board + 3-linked boxes + countdown crates + ? blind boxes)
  await cdp.eval(`
    window.HamsterPlay.start(14); // Lv.15 (0-indexed 14)
    var modal = document.getElementById('ham-modal');
    if (modal && !modal.hidden) {
      var b = modal.querySelector('.ham-card-btn');
      if (b) b.click();
    }
  `);
  await sleep(700);
  await cdp.shot('lv15-complex-ipad.png');

  ws.close();
  proc.kill();
  server.close();
  console.log('ALL 6 V14 SHOTS CAPTURED');
})().catch((e) => { console.error(e); process.exit(1); });
