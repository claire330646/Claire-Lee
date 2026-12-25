'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = '/workspace/Claire-Lee';
const OUT = '/workspace/v12-shots';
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
  const userDir = '/tmp/chrome-v12-' + Date.now();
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
    fs.writeFileSync(path.join(OUT, filename), Buffer.from(r.data, 'base64'));
    console.log('Saved', filename);
  }
}

(async () => {
  const server = await startServer();
  const port = server.address().port;
  const cdpPort = 9440 + Math.floor(Math.random() * 200);
  const { proc, wsUrl } = await launchChrome(cdpPort);
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => { ws.onopen = r; });
  const cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  const baseUrl = 'http://127.0.0.1:' + port + '/games/07-hamster/index.html?screen=home&v=12';

  async function setView(w, h, mobile) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: w, height: h, deviceScaleFactor: 2, mobile: !!mobile
    });
  }

  // 1. Default New Year Starry Night Home — iPhone 390x844
  await setView(390, 844, true);
  await cdp.send('Page.navigate', { url: baseUrl });
  await sleep(1200);
  await cdp.eval(`localStorage.clear(); window.HamsterLobby.showHome();`);
  await sleep(900);
  await cdp.shot('home-iphone.png');
  fs.copyFileSync(path.join(OUT, 'home-iphone.png'), path.join(OUT, 'home.png'));

  // 2. Fully Decorated Home (8/8 decos: Deluxe Aurora + Golden Moon, Lush Roof Fairy Lights, BIG 3D Gold 2027, dressed hamster) — iPhone 390x844
  await cdp.eval(`
    var allIds = ['ny_hat','ny_glasses','ny_bowtie','ny_sparkler','ny_lights','ny_bunting','ny_nightsky','ny_banner'];
    localStorage.setItem('puzzle10:hamster-seasonal-v1', JSON.stringify({
      wardrobeCapacity: 30,
      events: { newyear2027: { owned: allIds, equipped: allIds, counts: {} } }
    }));
    window.HamsterLobby.showHome();
  `);
  await sleep(900);
  await cdp.shot('home-decorated-iphone.png');
  fs.copyFileSync(path.join(OUT, 'home-decorated-iphone.png'), path.join(OUT, 'home-decorated.png'));

  // 3. New Year Collection Modal (crisp 3D gold 2027 thumbnail + glossy 3D gold SVG coin on +30 格 · 500)
  await cdp.eval(`window.HamsterSeasonal.openCollection();`);
  await sleep(500);
  await cdp.shot('collection.png');

  // 4. Quick-Snap Branded Photo Postcard + Mutual Referral Code Modal
  await cdp.eval(`window.HamsterLobby.openQuickSnap();`);
  await sleep(700);
  await cdp.shot('quicksnap-referral.png');

  // 5. Home on iPad Portrait 820x1180 (fully decorated with Starry Night, Aurora, 3D Gold 2027, prominent Camera CTA)
  await setView(820, 1180, false);
  await cdp.eval(`window.HamsterLobby.showHome();`);
  await sleep(900);
  await cdp.shot('home-ipad.png');
  fs.copyFileSync(path.join(OUT, 'home-ipad.png'), path.join(OUT, 'ipad-portrait.png'));

  // 6. Level 4 Mechanic Popup on iPad (NO "怎麼玩", big airy readable text, centered green GO)
  await cdp.eval(`window.HamsterPlay.start(3);`);
  await sleep(700);
  await cdp.eval(`window.HamsterPlay.showMechIntro('link');`);
  await sleep(400);
  await cdp.shot('mechanic-popup-ipad.png');

  // 7. Lv.95 Dense 24x24 Mosaic with 4 Embedded Color-Coded Countdown Wooden Crates on iPad
  await cdp.eval(`window.HamsterPlay.start(94);`);
  await sleep(800);
  await cdp.eval(`var m = document.getElementById('ham-modal'); if (m) m.hidden = true;`);
  await sleep(300);
  await cdp.shot('lv95-dense-ipad.png');

  // 8. Victory Screen on iPad (NO 3 stars, 60 Super-Hard tier coins + Watch Ad 2x, cheering hamster with hearts + fireworks, larger on iPad!)
  await cdp.eval(`window.HamsterPlay.triggerWinForTest();`);
  await sleep(900);
  await cdp.shot('victory-ipad.png');

  // 9. 7-Win-Streak 3-Card Mystery Gacha Flip Modal
  await cdp.eval(`window.HamsterPlay.openStreakGacha(7);`);
  await sleep(500);
  await cdp.shot('gacha-7streak.png');

  // 10. Victory Screen on iPhone 390x844
  await setView(390, 844, true);
  await cdp.eval(`var g = document.getElementById('ham-gacha-overlay'); if (g) g.remove(); window.HamsterPlay.start(0);`);
  await sleep(600);
  await cdp.eval(`window.HamsterPlay.triggerWinForTest();`);
  await sleep(900);
  await cdp.shot('victory-iphone.png');

  ws.close();
  proc.kill();
  server.close();
  console.log('ALL v12 SCREENSHOTS CAPTURED!');
})().catch((err) => { console.error(err); process.exit(1); });
