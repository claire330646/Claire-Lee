'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = '/workspace/Claire-Lee';
const OUT = '/workspace/v22-shots';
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
  const userDir = '/tmp/chrome-v20-' + Date.now();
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


(async () => {
  const server = await startServer();
  const port = server.address().port;
  const { proc, wsUrl } = await launchChrome(9975);
  const ws = new WebSocket(wsUrl); await new Promise((r) => { ws.onopen = r; });
  const cdp = new CDP(ws); await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const base = 'http://127.0.0.1:' + port + '/games/07-hamster/index.html';
  async function goHome() {
    await cdp.send('Page.navigate', { url: base + '?v=22' });
    await sleep(1800);
    await cdp.eval(`(() => { const x = document.querySelector('#ham-home-modal .ham-pop-x'); if (x) x.click(); })()`);
    await sleep(300);
  }
  await goHome();
  await cdp.eval(`(() => { const k = 'puzzle10:hamster-lobby-v2'; const d = JSON.parse(localStorage.getItem(k) || '{}'); const now = new Date(); d.dealPopupDay = now.getFullYear() + '-' + (now.getMonth()+1) + '-' + now.getDate(); localStorage.setItem(k, JSON.stringify(d)); })()`);
  const shots = [[5, 'lv5-hard-v22-iphone.png'], [6, 'lv6-relief-v22-iphone.png'], [10, 'lv10-superhard-v22-iphone.png'], [11, 'lv11-relief-v22-iphone.png']];
  for (const [lv, file] of shots) {
    await cdp.eval(`(() => { const s = Progress.load('hamster'); s.unlocked = 20; s.current = ${lv}; s.tutorialDone = true; Progress.save('hamster', s); })()`);
    await goHome();
    await cdp.eval("document.getElementById('ham-start').click()");
    await sleep(1600);
    await cdp.eval(`(() => { document.querySelectorAll('#ham-home-modal .ham-pop-x, .ham-modal .ham-pop-x').forEach(x => { const m = x.closest('[hidden]'); if (!m) x.click(); }); })()`);
    await sleep(400);
    const info = await cdp.eval(`(() => ({ title: (document.getElementById('ham-lvl')||{}).textContent, banner: (document.querySelector('.ham-banner') && !document.querySelector('.ham-banner').hidden) ? document.querySelector('.ham-banner').textContent.trim() : '' }))()`);
    console.log('Lv' + lv, JSON.stringify(info));
    await cdp.shot(file);
  }
  console.log('Console errors:', cdp.consoleErrors.length, cdp.consoleErrors.slice(0, 3));
  ws.close(); proc.kill(); server.close();
})();
