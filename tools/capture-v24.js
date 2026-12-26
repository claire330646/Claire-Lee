'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = '/workspace/Claire-Lee';
const OUT = '/workspace/v24-shots';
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
  const userDir = '/tmp/chrome-v24-' + Date.now();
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
    this.ws = ws; this.id = 0; this.pending = new Map(); this.consoleErrors = [];
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params && msg.params.type === 'error') this.consoleErrors.push(JSON.stringify(msg.params.args));
      if (msg.method === 'Runtime.exceptionThrown') this.consoleErrors.push(JSON.stringify(msg.params.exceptionDetails));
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
    console.log('Saved', path.join(OUT, filename), '(' + buf.length + ' bytes)');
  }
}

(async () => {
  const server = await startServer();
  const port = server.address().port;
  const { proc, wsUrl } = await launchChrome(9979);
  const ws = new WebSocket(wsUrl); await new Promise((r) => { ws.onopen = r; });
  const cdp = new CDP(ws);
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const base = 'http://127.0.0.1:' + port + '/games/07-hamster/index.html';

  async function goHome() {
    await cdp.send('Page.navigate', { url: base + '?v=24' });
    await sleep(1500);
    await cdp.eval("(() => { const x = document.querySelector('#ham-home-modal .ham-pop-x'); if (x) x.click(); })()");
    await sleep(250);
  }
  async function openLevel(lv) {
    await cdp.eval("(() => { const s = Progress.load('hamster'); s.unlocked = 60; s.current = " + lv + "; s.tutorialDone = true; Progress.save('hamster', s); })()");
    await goHome();
    await cdp.eval("document.getElementById('ham-start').click()");
    await sleep(1400);
    await cdp.eval("(() => { document.querySelectorAll('#ham-home-modal .ham-pop-x, .ham-modal .ham-pop-x, .ham-modal .ham-card-btn').forEach(x => { const m = x.closest('[hidden]'); if (!m) x.click(); }); })()");
    await sleep(450);
  }

  await goHome();
  await cdp.eval("(() => { const k = 'puzzle10:hamster-lobby-v2'; const d = JSON.parse(localStorage.getItem(k) || '{}'); const now = new Date(); d.dealPopupDay = now.getFullYear() + '-' + (now.getMonth()+1) + '-' + now.getDate(); localStorage.setItem(k, JSON.stringify(d)); })()");

  const shots = [
    [3, 'lv3-food-iphone.png'],
    [7, 'lv7-holiday-iphone.png'],
    [15, 'lv15-keylock-iphone.png'],
    [35, 'lv35-reveal-iphone.png'],
    [50, 'lv50-superhard-iphone.png']
  ];

  for (const [lv, file] of shots) {
    await openLevel(lv);
    const metrics = await cdp.eval("(() => { const cap = (document.getElementById('ham-capsule') || {}).textContent; const pipes = document.querySelectorAll('#ham-cols .ham-tube-seg').length; const keys = document.querySelectorAll('#ham-board .ham-key').length; const locks = document.querySelectorAll('#ham-cols .ham-padlock').length; const row0Myst = [...document.querySelectorAll('#ham-cols .ham-col')].filter(col => col.children[0] && col.children[0].classList.contains('is-mystery')).length; const backMyst = document.querySelectorAll('#ham-cols .ham-box.is-wait.is-mystery').length; const fit = document.documentElement.scrollHeight <= window.innerHeight + 2; return { cap, pipes, keys, locks, row0Myst, backMyst, fit, scrollH: document.documentElement.scrollHeight, winH: window.innerHeight }; })()");
    console.log('Shot Lv' + lv, JSON.stringify(metrics));
    await cdp.shot(file);
  }

  console.log('--- Running Live Interactive Tests ---');
  await openLevel(15);
  const lockTest = await cdp.eval("(async () => { const padBox = document.querySelector('#ham-cols .ham-box.is-front.is-padlock'); if (!padBox) return { ok: false, reason: 'no padlock' }; const before = [...document.querySelectorAll('#ham-slots .ham-slot')].filter(s => s.textContent.trim()).length; padBox.click(); await new Promise(r => setTimeout(r, 150)); const after = [...document.querySelectorAll('#ham-slots .ham-slot')].filter(s => s.textContent.trim()).length; const stillLocked = !!document.querySelector('#ham-cols .ham-box.is-front.is-padlock'); return { ok: before === after && stillLocked, before, after, stillLocked }; })()");
  console.log('Test 1 (Locked padlock blocks tap):', JSON.stringify(lockTest));

  await openLevel(7);
  const revealTest = await cdp.eval("(async () => { const cols = [...document.querySelectorAll('#ham-cols .ham-col')]; let target = -1; for (let i = 0; i < cols.length; i++) { const r0 = cols[i].children[0], r1 = cols[i].children[1]; if (r0 && r1 && r1.classList.contains('is-mystery') && !r0.classList.contains('is-padlock') && !r0.classList.contains('is-linked')) { target = i; break; } } if (target < 0) { for (let i = 0; i < cols.length; i++) { const r0 = cols[i].children[0], r1 = cols[i].children[1]; if (r0 && r1 && r1.classList.contains('is-mystery') && !r0.classList.contains('is-padlock')) { target = i; break; } } } if (target < 0) return { ok: false, reason: 'no mystery row1' }; cols[target].children[0].click(); await new Promise(r => setTimeout(r, 350)); const nf = document.querySelectorAll('#ham-cols .ham-col')[target].children[0]; const revealed = !!(nf && !nf.classList.contains('is-mystery') && nf.textContent.trim() !== '?'); return { ok: revealed, target, newText: nf ? nf.textContent.trim() : null }; })()");
  console.log('Test 2 (Row-0 ? auto-reveal on advance):', JSON.stringify(revealTest));

  await openLevel(7);
  const linkTest = await cdp.eval("(async () => { const cols = [...document.querySelectorAll('#ham-cols .ham-col')]; let target = -1; for (let i = 0; i < cols.length; i++) { const r0 = cols[i].children[0]; if (r0 && r0.classList.contains('is-linked') && !r0.classList.contains('is-padlock')) { target = i; break; } } if (target < 0) return { ok: false, reason: 'no linked front' }; cols[target].children[0].click(); await new Promise(r => setTimeout(r, 150)); const filledSlots = [...document.querySelectorAll('#ham-slots .ham-slot')].filter(s => s.textContent.trim()).length; const slotPipes = document.querySelectorAll('#ham-slots .ham-tube-seg').length; return { ok: filledSlots >= 1, target, filledSlots, slotPipes }; })()");
  console.log('Test 3 (Linked group moves together into slots):', JSON.stringify(linkTest));

  await openLevel(15);
  const keyUnlockTest = await cdp.eval("(async () => { const locksBefore = document.querySelectorAll('#ham-cols .ham-padlock').length; const keysBefore = document.querySelectorAll('#ham-board .ham-key').length; const vacBtn = document.querySelector('[data-boost=vac]'); if (!vacBtn) return { ok: false, reason: 'no vac btn' }; vacBtn.click(); await new Promise(r => setTimeout(r, 200)); const keyCell = document.querySelector('#ham-board .ham-cell.has-key'); if (!keyCell) return { ok: false, reason: 'no key cell' }; keyCell.click(); await new Promise(r => setTimeout(r, 450)); const locksAfter = document.querySelectorAll('#ham-cols .ham-padlock').length; const keysAfter = document.querySelectorAll('#ham-board .ham-key').length; return { ok: locksBefore === 1 && locksAfter === 0 && keysBefore === 1 && keysAfter === 0, locksBefore, locksAfter, keysBefore, keysAfter }; })()");
  console.log('Test 4 (Clearing key unlocks padlock):', JSON.stringify(keyUnlockTest));

  console.log('Console errors:', cdp.consoleErrors.length, cdp.consoleErrors.slice(0, 3));
  ws.close(); proc.kill(); server.close();
})();