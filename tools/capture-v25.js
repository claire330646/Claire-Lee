'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = '/workspace/Claire-Lee';
const OUT = '/workspace/v25-ui-shots';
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
  const userDir = '/tmp/chrome-v25-' + Date.now();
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
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result ? r.result.value : undefined;
  }
  async setViewport(width, height) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
  }
  async shot(name) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, name), Buffer.from(data, 'base64'));
    console.log('SHOT:', name);
  }
}

(async () => {
  const server = await startServer();
  const baseUrl = 'http://127.0.0.1:' + server.address().port;
  const chrome = await launchChrome(9325);
  const ws = new WebSocket(chrome.wsUrl);
  await new Promise((r) => (ws.onopen = r));
  const cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  try {
    // 1. Root Game Hub (9 games locked with UNDER CONSTRUCTION)
    await cdp.setViewport(390, 844);
    await cdp.send('Page.navigate', { url: baseUrl + '/index.html' });
    await sleep(900);
    await cdp.shot('hub-construction-iphone.png');

    // 2. Splash Screen at iPhone 390x844 and LINE 390x660
    await cdp.setViewport(390, 844);
    await cdp.send('Page.navigate', { url: baseUrl + '/games/07-hamster/index.html?v=25' });
    await sleep(300);
    await cdp.eval('if (window.HamsterLobby && HamsterLobby.showSplash) HamsterLobby.showSplash(true);');
    await sleep(250);
    await cdp.shot('splash-iphone.png');

    await cdp.setViewport(390, 660);
    await cdp.eval('if (window.HamsterLobby && HamsterLobby.showSplash) HamsterLobby.showSplash(true);');
    await sleep(250);
    await cdp.shot('splash-line-390x660.png');

    // Monthly event launch popup
    await cdp.setViewport(390, 844);
    await cdp.eval("localStorage.removeItem('hamster_event_intro_seen_2027_lny')");
    await cdp.eval("if (window.HamsterLobby) HamsterLobby.showHome();");
    await sleep(1100);
    await cdp.eval("document.querySelectorAll('button').forEach(function(b){ var t=(b.textContent||'').trim(); if (t==='✕' && b.id!=='ham-event-launch-x') b.click(); })");
    await cdp.eval("if (window.HamsterLobby && HamsterLobby.maybeShowEventLaunch) HamsterLobby.maybeShowEventLaunch();");
    await sleep(400);
    await cdp.shot('event-launch-popup.png');
    await cdp.eval("var x=document.getElementById('ham-event-launch-x'); if (x) x.click(); localStorage.setItem('hamster_event_intro_seen_2027_lny','1');");

    // 3. Home screen (default 2027 Lunar New Year look) at 390x844
    await cdp.setViewport(390, 844);
    await cdp.eval('if (window.HamsterLobby) HamsterLobby.showHome();');
    await sleep(700);
    await cdp.shot('home-iphone.png');

    // 4. Home screen with ALL 8/8 Lunar New Year + ALL 6 Home Decor + Headwear + Outfit equipped simultaneously!
    await cdp.eval(`(() => {
      var lnyIds = window.HamsterV25.LNY_ITEMS.map(x => x.id);
      localStorage.setItem('puzzle10:hamster-seasonal-v1', JSON.stringify({
        wardrobeCapacity: 30,
        events: { newyear2027: { owned: lnyIds, equipped: lnyIds, counts: {}, pityDupes: 0, celebrated8: true } }
      }));
      var hdIds = window.HamsterV25.HOME_DECOR.map(x => x.id);
      localStorage.setItem('puzzle10:hamster-homedecor-v25', JSON.stringify({ owned: hdIds, equipped: hdIds }));
      localStorage.setItem('puzzle10:hamster-wardrobe-v25', JSON.stringify({ owned: ['hw_god_hat', 'of_tang_suit', 'of_lny_cloak'], headwear: 'hw_god_hat', outfit: 'of_tang_suit' }));
      if (window.HamsterLobby) HamsterLobby.showHome();
    })()`);
    await sleep(700);
    await cdp.shot('home-all-decor-equipped.png');

    // 5. 3-Tab Collection: Tab 1 Monthly 8/8, Tab 2 Wardrobe, Tab 3 Home Decor
    await cdp.eval("HamsterLobby.openCollectionTab('monthly')");
    await sleep(350);
    await cdp.shot('collection-monthly-8.png');

    await cdp.eval("HamsterLobby.openCollectionTab('wardrobe')");
    await sleep(350);
    await cdp.shot('wardrobe-items.png');

    await cdp.eval("HamsterLobby.openCollectionTab('homedecor')");
    await sleep(350);
    await cdp.shot('homedecor-items.png');

    // 6. Settings Modal
    await cdp.eval("document.getElementById('ham-settings').click()");
    await sleep(300);
    await cdp.shot('settings-iphone.png');

    // 7. Daily Check-in + On-Demand 30m Heart 「現在啟動」 + 4-Cat 3D Mission Badge Wall
    await cdp.eval("HamsterLobby.openFeature('daily')");
    await sleep(350);
    await cdp.shot('daily-badges-iphone.png');
    await cdp.eval("var sc = document.querySelector('.ham-daily-scroll'); if (sc) sc.scrollTop = sc.scrollHeight;");
    await sleep(250);
    await cdp.shot('daily-badges-wall-iphone.png');

    // 8. Macaron Streak
    await cdp.eval("HamsterLobby.openFeature('macaron')");
    await sleep(350);
    await cdp.shot('macaron-iphone.png');

    // 9. Croissant Race
    await cdp.eval("HamsterLobby.openFeature('race')");
    await sleep(350);
    await cdp.shot('race-iphone.png');

    // 10. Bakery Squad (Chest & Tour tabs)
    await cdp.eval("document.querySelector('.ham-pop-x')?.click(); document.querySelector('[data-tab=squad]')?.click()");
    await sleep(350);
    await cdp.eval("document.querySelector('[data-sq-tab=chest]')?.click()");
    await sleep(300);
    await cdp.shot('squad-iphone.png');
    await cdp.eval("document.querySelector('[data-sq-tab=tour]')?.click()");
    await sleep(300);
    await cdp.shot('squad-tour-iphone.png');

    // 11. Sweet Shop + 6-Tier Coin Packs
    await cdp.eval("document.querySelector('.ham-pop-x')?.click(); document.querySelector('[data-tab=shop]')?.click()");
    await sleep(350);
    await cdp.eval("var sc = document.querySelector('.ham-pop-scroll'); if (sc) sc.scrollTop = sc.scrollHeight;");
    await sleep(250);
    await cdp.shot('shop-coins-iphone.png');

    // 12. Unified No-Ads Modal
    await cdp.eval("document.querySelector('.ham-pop-x')?.click(); HamsterLobby.openNoAds()");
    await sleep(350);
    await cdp.shot('noads-iphone.png');

    // 13. Playful 5-Star Rating Encouragement Popup
    await cdp.eval("document.querySelector('.ham-pop-x')?.click(); HamsterLobby.openRateModal(true)");
    await sleep(350);
    await cdp.shot('rate-plea-iphone.png');
    await cdp.eval("document.getElementById('ham-rate25-x')?.click()");

    // 14. Gameplay: Speech-Bubble Tip, Pause Menu (no Level Select / Daily Tasks), Out of Slots
    // Capture Level 43 (index 42) gameplay proportions on iPhone Safari (390x844), LINE (390x660), and iPad (768x1024)
    await cdp.setViewport(390, 844);
    await cdp.eval("HamsterPlay.start(42)");
    await sleep(600);
    await cdp.shot('gameplay-iphone.png');

    await cdp.setViewport(390, 660);
    await sleep(300);
    await cdp.shot('gameplay-line-390x660.png');

    await cdp.setViewport(768, 1024);
    await sleep(300);
    await cdp.shot('gameplay-ipad.png');

    await cdp.setViewport(390, 844);
    await cdp.eval("HamsterPlay.start(0)");
    await sleep(600);
    await cdp.eval(`(() => { var tEl = document.getElementById('ham-toast'); if (tEl) { tEl.hidden = false; tEl.innerHTML = '<div class="ham-speech-bubble"><span class="ham-speech-txt">點選前排倉鼠箱子，搬走同色美食！</span><span class="ham-speech-head"><img src="assets/avatar-hamster-1.webp"></span></div>'; } })()`);
    await sleep(250);
    await cdp.shot('gameplay-speech-tip-iphone.png');

    await cdp.eval("document.getElementById('ham-pause').click()");
    await sleep(300);
    await cdp.shot('gameplay-pause-iphone.png');

    await cdp.eval("document.querySelector('.ham-pop-x')?.click(); HamsterPlay.debugOutOfSlots()");
    await sleep(350);
    await cdp.shot('out-of-slots-iphone.png');

    console.log('CONSOLE_ERRORS:', cdp.consoleErrors.length);
    if (cdp.consoleErrors.length) console.log(cdp.consoleErrors.join('\n'));
  } finally {
    ws.close();
    chrome.proc.kill();
    server.close();
  }
})();
