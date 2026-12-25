'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = '/workspace/Claire-Lee';
const OUT = '/workspace/v11-shots';
fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml'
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
  const userDir = '/tmp/chrome-v11ny-' + Date.now();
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
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    return r.result ? r.result.value : undefined;
  }
  async waitFor(sel, timeoutMs = 8000) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeoutMs) {
      if (await this.eval('!!document.querySelector(' + JSON.stringify(sel) + ')')) return true;
      await sleep(120);
    }
    return false;
  }
  async shot(filename) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, filename), Buffer.from(data, 'base64'));
    console.log('Saved', filename);
  }
}

(async () => {
  const server = await startServer();
  const baseUrl = 'http://127.0.0.1:' + server.address().port + '/games/07-hamster/index.html?v=11';
  const chrome = await launchChrome(19655 + Math.floor(Math.random() * 200));
  try {
    const ws = new WebSocket(chrome.wsUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    const cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    // === 1. iPhone Portrait (390x844 @ 2x) ===
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await cdp.send('Page.navigate', { url: baseUrl });
    await cdp.waitFor('#ham-start');
    await cdp.eval(`(() => {
      localStorage.setItem('hamster_last_streak_v11', '2');
      localStorage.setItem('puzzle10:hamster-speed', '2');
      if (window.Economy && Economy.getState) {
        const st = Economy.getState();
        st.coins = 550; st.winStreak = 3; st.streakCharms = 1;
        localStorage.setItem('puzzle10:economy', JSON.stringify(st));
      }
    })()`);
    await cdp.send('Page.reload', { ignoreCache: true });
    await cdp.waitFor('#ham-start');
    await cdp.eval(`document.querySelectorAll('.ham-splash, #ham-splash').forEach(e => e.remove())`);
    await sleep(900);
    await cdp.shot('home.png');

    // Shop modal
    await cdp.eval(`document.querySelector('[data-tab="shop"]').click()`);
    await sleep(450);
    await cdp.shot('shop.png');

    // Hearts modal
    await cdp.eval(`document.querySelector('.ham-pop-x').click()`);
    await sleep(250);
    await cdp.eval(`document.getElementById('ham-heart-btn').click()`);
    await sleep(450);
    await cdp.shot('hearts.png');
    await cdp.eval(`document.querySelector('.ham-pop-x').click()`);
    await sleep(250);

    // Gameplay Lv.1 (shows ? gift tile + side-peeking hamsters wearing starry party hats!)
    await cdp.eval(`document.getElementById('ham-start').click()`);
    await cdp.waitFor('#ham-board');
    await sleep(350);
    await cdp.eval(`(() => { const sk = document.getElementById('ham-skip-tutor'); if (sk) sk.click(); })()`);
    await sleep(450);
    await cdp.shot('gameplay.png');

    // Beat Lv.1 cleanly to capture REAL Victory modal (with ? gift collectible + 3x ad re-roll!)
    // Click front boxes in solution order (and any remaining front box) until REAL Victory modal opens
    const sol = await cdp.eval(`window.HamsterLevels[0].solution`);
    let solIdx = 0;
    let won = false;
    for (let tick = 0; tick < 220; tick++) {
      won = await cdp.eval(`!!document.querySelector('.ham-modal.is-win')`);
      if (won) break;
      const busy = await cdp.eval(`document.querySelectorAll('.ham-slot.is-busy').length`);
      if (busy < 5) {
        const ci = solIdx < sol.length ? sol[solIdx] : -1;
        const ok = await cdp.eval(`(() => {
          const sel = ${ci} >= 0 ? '.ham-col[data-col="' + ${ci} + '"] .ham-box.is-front' : '.ham-box.is-front';
          const b = document.querySelector(sel) || document.querySelector('.ham-box.is-front');
          if (b && !b.disabled) { b.click(); return true; }
          return false;
        })()`);
        if (ok && ci >= 0) solIdx++;
      }
      await sleep(160);
    }
    console.log('Victory opened:', won, 'solIdx:', solIdx + '/' + sol.length);
    await sleep(1500);
    await cdp.shot('victory.png');

    // Unlock & equip all 8 New Year items for home-decorated.png & collection.png!
    await cdp.eval(`(() => {
      const ids = ['ny_hat','ny_glasses','ny_bowtie','ny_sparkler','ny_lights','ny_bunting','ny_nightsky','ny_banner'];
      localStorage.setItem('puzzle10:hamster-seasonal-v1', JSON.stringify({
        wardrobeCapacity: 30,
        events: {
          newyear2027: {
            owned: ids,
            equipped: ids,
            counts: { ny_hat: 2, ny_glasses: 1, ny_bowtie: 3, ny_sparkler: 1, ny_lights: 1, ny_bunting: 1, ny_nightsky: 1, ny_banner: 1 }
          }
        }
      }));
    })()`);
    await cdp.send('Page.reload', { ignoreCache: true });
    await cdp.waitFor('#ham-start');
    await cdp.eval(`document.querySelectorAll('.ham-splash, #ham-splash').forEach(e => e.remove())`);
    await sleep(900);
    await cdp.shot('home-decorated.png');

    // Open Collection Modal
    await cdp.eval(`document.getElementById('ham-decor').click()`);
    await sleep(450);
    await cdp.shot('collection.png');

    // === 2. iPad Portrait (768x1024 @ 2x) ===
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 768, height: 1024, deviceScaleFactor: 2, mobile: true });
    // Reset to default sunny meadow for iPad Home check
    await cdp.eval(`localStorage.removeItem('puzzle10:hamster-seasonal-v1')`);
    await cdp.send('Page.reload', { ignoreCache: true });
    await cdp.waitFor('#ham-start');
    await cdp.eval(`document.querySelectorAll('.ham-splash, #ham-splash').forEach(e => e.remove())`);
    await sleep(800);
    await cdp.shot('ipad-portrait.png');

    // iPad Gameplay (768x1024)
    await cdp.eval(`document.getElementById('ham-start').click()`);
    await cdp.waitFor('#ham-board');
    await sleep(350);
    await cdp.eval(`(() => { const sk = document.getElementById('ham-skip-tutor'); if (sk) sk.click(); })()`);
    await sleep(500);
    await cdp.shot('ipad-gameplay.png');

    ws.close();
  } finally {
    chrome.proc.kill('SIGKILL');
    server.close();
    fs.rmSync(chrome.userDir, { recursive: true, force: true });
  }
  console.log('ALL 9 SCREENSHOTS SAVED!');
})().catch((e) => { console.error(e); process.exit(1); });
