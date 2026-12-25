/**
 * 用本機 Chrome 模擬視窗寬度，檢查首頁與月台疏通。
 * 這是模擬，不是實機。用法：先在專案根目錄開靜態伺服器，再 node tools/ui-smoke.js http://127.0.0.1:8765
 */
'use strict';

var http = require('http');
var fs = require('fs');
var path = require('path');

var base = process.argv[2] || 'http://127.0.0.1:8765';
var outDir = process.argv[3] || '/tmp/puzzle-shots';
fs.mkdirSync(outDir, { recursive: true });

function get(url) {
  return new Promise(function (resolve, reject) {
    http.get(url, function (res) {
      var data = '';
      res.on('data', function (c) { data += c; });
      res.on('end', function () { resolve(data); });
    }).on('error', reject);
  });
}

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function main() {
  var targets = JSON.parse(await get('http://127.0.0.1:9222/json/list'));
  var page = null;
  targets.forEach(function (t) { if (!page && t.type === 'page') page = t; });
  if (!page) throw new Error('找不到分頁');
  var ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(function (resolve, reject) {
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });
  var seq = 0;
  var pending = new Map();
  var notes = [];
  ws.addEventListener('message', function (ev) {
    var data = JSON.parse(ev.data);
    if (data.id && pending.has(data.id)) {
      var item = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) item.reject(new Error(JSON.stringify(data.error)));
      else item.resolve(data.result);
    } else if (data.method === 'Runtime.exceptionThrown') {
      notes.push('exception ' + JSON.stringify(data.params.exceptionDetails).slice(0, 300));
    }
  });
  function send(method, params) {
    var id = ++seq;
    ws.send(JSON.stringify({ id: id, method: method, params: params || {} }));
    return new Promise(function (resolve, reject) {
      pending.set(id, { resolve: resolve, reject: reject });
    });
  }
  async function evaluate(expression) {
    var result = await send('Runtime.evaluate', { expression: expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails).slice(0, 400));
    return result.result.value;
  }
  async function shot(name) {
    var img = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(img.data, 'base64'));
  }
  async function setSize(w, h) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: w, height: h, deviceScaleFactor: 1, mobile: w < 900
    });
  }
  function layoutExpr() {
    return '(function () {' +
      'var doc = document.documentElement;' +
      'var small = [];' +
      'document.querySelectorAll("button, a").forEach(function (el) {' +
      '  var r = el.getBoundingClientRect();' +
      '  if (r.width < 1 || r.height < 1) return;' +
      '  if (r.width < 44 || r.height < 44) small.push((el.innerText || el.getAttribute("aria-label") || "el").trim().slice(0, 18) + " " + Math.round(r.width) + "x" + Math.round(r.height));' +
      '});' +
      'return { scroll: doc.scrollWidth, client: doc.clientWidth, overflow: doc.scrollWidth > doc.clientWidth + 1, small: small, title: document.title };' +
      '})()';
  }

  await send('Page.enable');
  await send('Runtime.enable');
  var report = { notes: notes, views: [], play: null, ad: null };

  await setSize(375, 812);
  await send('Page.navigate', { url: base + '/index.html' });
  await sleep(600);
  report.views.push({ name: 'home-375', layout: await evaluate(layoutExpr()) });
  await shot('home-375');

  for (var size of [[768, 1024, 'home-768'], [1024, 768, 'home-1024'], [812, 375, 'home-land']]) {
    await setSize(size[0], size[1]);
    await sleep(200);
    report.views.push({ name: size[2], layout: await evaluate(layoutExpr()) });
    await shot(size[2]);
  }

  await setSize(375, 812);
  await send('Page.navigate', { url: base + '/games/01-platform/index.html' });
  await sleep(700);
  report.views.push({ name: 'game-375', layout: await evaluate(layoutExpr()) });
  var help = await evaluate('(function () { document.getElementById("shell-help").click(); var t = document.body.innerText; return t.indexOf("6×6") >= 0 && t.indexOf("盤面不會改變") >= 0; })()');
  report.help = help;
  await shot('game-375-help');
  await evaluate('document.querySelector("#shell-modal .tool-btn").click()');
  await sleep(200);
  await shot('game-375-board');
  report.blocked = await evaluate('(function () {' +
    'var cars = Array.prototype.slice.call(document.querySelectorAll(".car"));' +
    'function can(el) {' +
    '  var r = +el.dataset.r, c = +el.dataset.c, dir = el.dataset.dir;' +
    '  var dr = dir === "U" ? -1 : dir === "D" ? 1 : 0;' +
    '  var dc = dir === "L" ? -1 : dir === "R" ? 1 : 0;' +
    '  var rr = r + dr, cc = c + dc;' +
    '  while (rr >= 0 && rr < 6 && cc >= 0 && cc < 6) {' +
    '    if (cars.some(function (o) { return +o.dataset.r === rr && +o.dataset.c === cc; })) return false;' +
    '    rr += dr; cc += dc;' +
    '  }' +
    '  return true;' +
    '}' +
    'var el = cars.filter(function (c) { return !can(c); })[0];' +
    'el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "touch" }));' +
    'return { before: cars.length, after: document.querySelectorAll(".car").length, marked: !!document.querySelector(".is-block"), status: document.getElementById("shell-status").textContent };' +
    '})()');

  var steps = 0;
  while (steps < 8) {
    var point = await evaluate('(function () {' +
      'var cars = Array.prototype.slice.call(document.querySelectorAll(".car"));' +
      'if (!cars.length) return null;' +
      'function can(el) {' +
      '  var r = +el.dataset.r, c = +el.dataset.c, dir = el.dataset.dir;' +
      '  var dr = dir === "U" ? -1 : dir === "D" ? 1 : 0;' +
      '  var dc = dir === "L" ? -1 : dir === "R" ? 1 : 0;' +
      '  var rr = r + dr, cc = c + dc;' +
      '  while (rr >= 0 && rr < 6 && cc >= 0 && cc < 6) {' +
      '    var hit = cars.some(function (o) { return +o.dataset.r === rr && +o.dataset.c === cc; });' +
      '    if (hit) return false;' +
      '    rr += dr; cc += dc;' +
      '  }' +
      '  return true;' +
      '}' +
      'var el = cars.filter(can)[0];' +
      'if (!el) return { none: true, n: cars.length };' +
      'el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "touch" }));' +
      'return { n: cars.length, label: el.getAttribute("aria-label") };' +
      '})()');
    steps += 1;
    if (!point || point.none) break;
    await sleep(350);
    var won = await evaluate('document.body.innerText.indexOf("月台淨空") >= 0');
    if (won) break;
  }
  await shot('game-375-win');
  report.play = await evaluate('(function () {' +
    'var prog = JSON.parse(localStorage.getItem("puzzle10:progress:platform") || "{}");' +
    'var eco = JSON.parse(localStorage.getItem("puzzle10:economy") || "{}");' +
    'return { unlocked: prog.unlocked, done: prog.done, coins: eco.coins, streak: eco.winStreak, text: document.body.innerText.indexOf("月台淨空") >= 0 };' +
    '})()');

  await evaluate('(function () { var raw = JSON.parse(localStorage.getItem("puzzle10:economy")); raw.ads.cooldownUntil = 0; raw.ads.coinAds = 0; localStorage.setItem("puzzle10:economy", JSON.stringify(raw)); })()');
  await send('Page.navigate', { url: base + '/index.html' });
  await sleep(500);
  var before = await evaluate('JSON.parse(localStorage.getItem("puzzle10:economy")).coins');
  await evaluate('document.getElementById("btn-ad").click()');
  await sleep(200);
  await evaluate('document.getElementById("ad-close").click()');
  await sleep(200);
  var afterClose = await evaluate('JSON.parse(localStorage.getItem("puzzle10:economy")).coins');
  await evaluate('document.getElementById("btn-ad").click()');
  await sleep(3400);
  var afterDone = await evaluate('JSON.parse(localStorage.getItem("puzzle10:economy")).coins');
  report.ad = { before: before, afterClose: afterClose, afterDone: afterDone };
  await shot('home-after-ad');

  for (var wide of [[768, 1024, 'game-768'], [1024, 768, 'game-1024'], [812, 375, 'game-land']]) {
    await setSize(wide[0], wide[1]);
    await send('Page.navigate', { url: base + '/games/01-platform/index.html' });
    await sleep(500);
    report.views.push({ name: wide[2], layout: await evaluate(layoutExpr()) });
    await shot(wide[2]);
  }

  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  ws.close();
  process.exit(0);
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});
