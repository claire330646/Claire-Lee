'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = '/workspace/Claire-Lee';
const OUT = '/workspace/v13-shots';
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
  const userDir = '/tmp/chrome-v13-' + Date.now();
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

(async () => {
  const server = await startServer();
  const port = server.address().port;
  const cdpPort = 9540 + Math.floor(Math.random() * 200);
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

  // Install AudioContext instantiation counter before page scripts run
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      (function () {
        var Orig = window.AudioContext || window.webkitAudioContext;
        if (!Orig) return;
        window.__acCreateCount = 0;
        function WrappedAC() {
          window.__acCreateCount++;
          return new Orig();
        }
        WrappedAC.prototype = Orig.prototype;
        window.AudioContext = WrappedAC;
        window.webkitAudioContext = WrappedAC;
      })();
    `
  });

  const baseUrl = 'http://127.0.0.1:' + port + '/games/07-hamster/index.html?screen=play&v=13';

  // 1. iPhone 390x844 — Singleton AudioContext check across 12 consecutive levels
  await setView(390, 844, true);
  await cdp.send('Page.navigate', { url: baseUrl });
  await sleep(1100);

  const acCheck = await cdp.eval(`
    (function () {
      for (var idx = 0; idx < 12; idx++) {
        window.HamsterPlay.start(idx);
        document.dispatchEvent(new Event('pointerdown'));
        if (window.Feel && window.Feel.tone) window.Feel.tone(440, 0.05);
      }
      return {
        acCount: window.__acCreateCount,
        hasShared: !!window.__hamsterAudioCtx,
        state: window.__hamsterAudioCtx ? window.__hamsterAudioCtx.state : 'none'
      };
    })();
  `);
  console.log('Singleton AudioContext check (12 levels):', JSON.stringify(acCheck));
  if (acCheck.acCount !== 1) throw new Error('Expected exactly 1 AudioContext across 12 levels, got ' + acCheck.acCount);

  // 2. iPhone 390x844 — Level 8 Victory t0 and t1 (700ms apart)
  await cdp.eval(`window.HamsterPlay.start(7);`);
  await sleep(450);
  await cdp.eval(`window.HamsterPlay.triggerWinForTest(false);`);
  await sleep(450);
  const iph0 = await cdp.shot('victory-iphone-t0.png');
  await sleep(700);
  const iph1 = await cdp.shot('victory-iphone-t1.png');
  console.log('iPhone t0 vs t1 identical?', iph0.equals(iph1));
  if (iph0.equals(iph1)) throw new Error('iPhone t0 and t1 are identical!');

  // Verify no heart overlaps hamster face center
  const heartAudit = await cdp.eval(`
    (function () {
      var img = document.querySelector('.ham-win-mascot img');
      var ir = img ? img.getBoundingClientRect() : null;
      if (!ir) return { ok: false, reason: 'no img' };
      var faceBox = {
        l: ir.left + ir.width * 0.28,
        r: ir.left + ir.width * 0.72,
        t: ir.top + ir.height * 0.22,
        b: ir.top + ir.height * 0.72
      };
      var overlaps = [];
      document.querySelectorAll('.ham-win-heart').forEach(function (h, i) {
        var r = h.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        if (cx >= faceBox.l && cx <= faceBox.r && cy >= faceBox.t && cy <= faceBox.b) {
          overlaps.push({ i: i, cx: Math.round(cx), cy: Math.round(cy) });
        }
      });
      return { ok: overlaps.length === 0, overlaps: overlaps };
    })();
  `);
  console.log('Heart-face overlap audit:', JSON.stringify(heartAudit));
  if (!heartAudit.ok) throw new Error('Heart overlapped hamster face: ' + JSON.stringify(heartAudit));

  // 3. iPad Portrait 820x1180 — Level 8 Victory t0 and t1 (700ms apart)
  await setView(820, 1180, false);
  await cdp.eval(`window.HamsterPlay.start(7);`);
  await sleep(450);
  await cdp.eval(`window.HamsterPlay.triggerWinForTest(false);`);
  await sleep(450);
  const ipad0 = await cdp.shot('victory-ipad-t0.png');
  await sleep(700);
  const ipad1 = await cdp.shot('victory-ipad-t1.png');
  console.log('iPad t0 vs t1 identical?', ipad0.equals(ipad1));
  if (ipad0.equals(ipad1)) throw new Error('iPad t0 and t1 are identical!');

  // 4. iPad Portrait 820x1180 — Level 95 Super-Hard (+60 / +120) Victory screen (with New Year gift reveal card!)
  await cdp.eval(`window.HamsterPlay.start(94);`);
  await sleep(500);
  await cdp.eval(`window.HamsterPlay.triggerWinForTest(true);`);
  await sleep(700);
  await cdp.shot('victory-ipad-super.png');

  // 5. iPad Portrait 820x1180 — Level 1 board showing glowing 3D Gift Box tile
  await cdp.eval(`window.HamsterPlay.start(0);`);
  await sleep(500);
  await cdp.eval(`var m = document.getElementById('ham-modal'); if (m) m.hidden = true;`);
  await sleep(300);
  await cdp.shot('board-gift-tile-ipad.png');

  ws.close();
  proc.kill();
  server.close();
  console.log('ALL v13 CAPTURES & CHECKS PASSED!');
})().catch((e) => { console.error(e); process.exit(1); });
