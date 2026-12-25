/**
 * 把 Apache 2.0 的 Noto Emoji 食物 SVG 烘焙成靜態像素圖。
 * 用法：node tools/bake-hamster-food.js
 * 暫存 SVG 只放在系統暫存目錄，不寫進專案。
 */
'use strict';

var fs = require('fs');
var path = require('path');
var http = require('http');

var TAG = 'v2020-09-16-unicode13_1';
var BASE = 'https://raw.githubusercontent.com/googlefonts/noto-emoji/' + TAG + '/svg/emoji_u';
var TMP = '/tmp/noto-food';
var BG = '#FFF8EE';
var SIZES = [26, 28, 30];

var FOODS = {
  strawberry: '1f353', watermelon: '1f349', avocado: '1f951', boba: '1f9cb', sandwich: '1f96a',
  ramen: '1f35c', sushi: '1f363', burger: '1f354', pizza: '1f355', donut: '1f369', cupcake: '1f9c1',
  cake: '1f370', birthday: '1f382', pudding: '1f36e', onigiri: '1f359', shrimp: '1f364', croissant: '1f950',
  pretzel: '1f968', taco: '1f32e', fries: '1f35f', popcorn: '1f37f', icecream: '1f366', shaved: '1f367',
  pancake: '1f95e', cookie: '1f36a', cherry: '1f352', peach: '1f351', pineapple: '1f34d', kiwi: '1f95d',
  mango: '1f96d', lemon: '1f34b', apple: '1f34e', greenApple: '1f34f', orange: '1f34a', banana: '1f34c',
  grapes: '1f347', cheese: '1f9c0', egg: '1f373', curry: '1f35b', dumpling: '1f95f', pie: '1f967',
  lollipop: '1f36d', honey: '1f36f', hotdog: '1f32d', bento: '1f371', oden: '1f362', dango: '1f361',
  corn: '1f33d', tomato: '1f345', eggplant: '1f346', mushroom: '1f344', broccoli: '1f966', sweetPotato: '1f360',
  carrot: '1f955', bacon: '1f953', waffle: '1f9c7', bagel: '1f96f', mooncake: '1f96e', burrito: '1f32f',
  salad: '1f957', stew: '1f372', rice: '1f35a', spaghetti: '1f35d', fishcake: '1f365', candy: '1f36c',
  chocolate: '1f36b', milk: '1f95b', tea: '1f375', hotdrink: '2615', lobster: '1f99e', crab: '1f980',
  poultry: '1f357', meat: '1f356', steak: '1f969', flatbread: '1fad3', falafel: '1f9c6', butter: '1f9c8',
  olive: '1fad2', pepper: '1fad1', blueberry: '1fad0', coconut: '1f965', pear: '1f350', melon: '1f348',
  chestnut: '1f330', sundae: '1f368', takeout: '1f961', fortune: '1f960', fondue: '1fad5', tamale: '1fad4',
  popsicle: '1f367', pineappleAlt: '1f34d', bread: '1f35e', baguette: '1f956', stuffed: '1f959',
  oyster: '1f9aa', squid: '1f991', cupstraw: '1f964', teapot: '1fad6', bowl: '1f963', canned: '1f96b',
  riceCracker: '1f358', leaf: '1f96c', garlic: '1f9c4', onion: '1f9c5', emptyPlate: '1f37d'
};

function get(url) {
  return new Promise(function (resolve, reject) {
    var file = require('https');
    file.get(url, function (res) {
      if (res.statusCode !== 200) {
        reject(new Error(url + ' ' + res.statusCode));
        res.resume();
        return;
      }
      var chunks = [];
      res.on('data', function (c) { chunks.push(c); });
      res.on('end', function () { resolve(Buffer.concat(chunks)); });
    }).on('error', reject);
  });
}

function chromeJson(pathname) {
  return new Promise(function (resolve, reject) {
    http.get({ host: '127.0.0.1', port: 9223, path: pathname }, function (res) {
      var chunks = [];
      res.on('data', function (c) { chunks.push(c); });
      res.on('end', function () { resolve(JSON.parse(Buffer.concat(chunks).toString())); });
    }).on('error', reject);
  });
}

async function openPage() {
  var created = await fetch('http://127.0.0.1:9223/json/new?about:blank', { method: 'PUT' }).then(function (r) { return r.json(); });
  var ws = new WebSocket(created.webSocketDebuggerUrl);
  await new Promise(function (resolve, reject) { ws.addEventListener('open', resolve); ws.addEventListener('error', reject); });
  var id = 0;
  var pending = new Map();
  ws.addEventListener('message', function (ev) {
    var msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  });
  function send(method, params) {
    return new Promise(function (resolve) {
      var n = ++id;
      pending.set(n, resolve);
      ws.send(JSON.stringify({ id: n, method: method, params: params || {} }));
    });
  }
  await send('Page.enable');
  await send('Runtime.enable');
  return { ws: ws, send: send };
}

async function raster(page, svgText) {
  var html = '<!doctype html><html><body style="margin:0;background:transparent">' +
    '<img id="art" width="256" height="256" src="data:image/svg+xml;base64,' + Buffer.from(svgText).toString('base64') + '">' +
    '</body></html>';
  await page.send('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') });
  await new Promise(function (r) { setTimeout(r, 80); });
  var out = await page.send('Runtime.evaluate', {
    expression: `(() => {
      const img = document.getElementById('art');
      const canvas = document.createElement('canvas');
      canvas.width = 256; canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 256, 256);
      ctx.drawImage(img, 0, 0, 256, 256);
      return Array.from(ctx.getImageData(0, 0, 256, 256).data);
    })()`,
    returnByValue: true
  });
  if (out.result.exceptionDetails) throw new Error('raster failed');
  return out.result.result.value;
}

function crop(pixels) {
  var minX = 256, minY = 256, maxX = 0, maxY = 0;
  for (var y = 0; y < 256; y++) {
    for (var x = 0; x < 256; x++) {
      var a = pixels[(y * 256 + x) * 4 + 3];
      if (a < 40) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX) throw new Error('empty svg');
  return { minX: minX, minY: minY, maxX: maxX, maxY: maxY };
}

function sample(pixels, box, size) {
  var span = Math.round(size * 0.83);
  var margin = Math.floor((size - span) / 2);
  var bw = box.maxX - box.minX + 1;
  var bh = box.maxY - box.minY + 1;
  var scale = Math.min(span / bw, span / bh);
  var dw = Math.max(1, Math.round(bw * scale));
  var dh = Math.max(1, Math.round(bh * scale));
  var ox = Math.floor((size - dw) / 2);
  var oy = Math.floor((size - dh) / 2);
  var cells = [];
  for (var r = 0; r < size; r++) {
    var row = [];
    for (var c = 0; c < size; c++) {
      if (r < oy || c < ox || r >= oy + dh || c >= ox + dw) {
        row.push(null);
        continue;
      }
      var x0 = box.minX + Math.floor((c - ox) * bw / dw);
      var x1 = box.minX + Math.floor((c - ox + 1) * bw / dw);
      var y0 = box.minY + Math.floor((r - oy) * bh / dh);
      var y1 = box.minY + Math.floor((r - oy + 1) * bh / dh);
      var sr = 0, sg = 0, sb = 0, n = 0, cover = 0, total = 0;
      for (var y = y0; y < Math.max(y0 + 1, y1); y++) {
        for (var x = x0; x < Math.max(x0 + 1, x1); x++) {
          var i = (y * 256 + x) * 4;
          total += 1;
          if (pixels[i + 3] < 48) continue;
          cover += 1;
          sr += pixels[i]; sg += pixels[i + 1]; sb += pixels[i + 2]; n += 1;
        }
      }
      if (!n || cover / Math.max(1, total) < 0.34) row.push(null);
      else row.push([Math.round(sr / n), Math.round(sg / n), Math.round(sb / n)]);
    }
    cells.push(row);
  }
  return cells;
}

function dist(a, b) {
  var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}
function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function hex(c) {
  return '#' + c.map(function (v) { return Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, '0'); }).join('');
}

var BACKGROUNDS = {
  strawberry: ['#2F9BFF', '#5EE0C0', 'dots'],
  egg: ['#FFB020', '#FF6B6B', 'gingham'],
  watermelon: ['#FFE14A', '#3DB8FF', 'stripes'],
  boba: ['#D9A6FF', '#FF8FCB', 'dots'],
  sandwich: ['#2ECC71', '#5EC8FF', 'gingham'],
  ramen: ['#22C7E0', '#FFB020', 'stripes'],
  birthday: ['#A78BFA', '#3B9BFF', 'dots'],
  cake: ['#C084FC', '#38BDF8', 'dots'],
  burger: ['#FF8A3D', '#3DDC97', 'gingham'],
  pizza: ['#3BA7FF', '#FFE14A', 'stripes'],
  donut: ['#7C5CFF', '#FF8FB8', 'dots'],
  sushi: ['#FF6B8A', '#3DDC97', 'gingham'],
  onigiri: ['#3BA7FF', '#FFD24A', 'dots'],
  avocado: ['#FF8FB8', '#FFE14A', 'stripes'],
  pudding: ['#7C5CFF', '#FFB020', 'dots']
};

function hexRgb(hex) {
  var n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function saturate(rgb) {
  var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
  var max = Math.max(r, g, b), min = Math.min(r, g, b);
  var l = (max + min) / 2;
  var d = max - min;
  if (d < 0.02 || l < 0.16) return rgb.slice();
  var s = d / (1 - Math.abs(2 * l - 1));
  s = Math.min(1, s * 1.42 + 0.12);
  l = Math.min(0.78, l + (l < 0.62 ? 0.06 : 0.03));
  var h = 0;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  var c = (1 - Math.abs(2 * l - 1)) * s;
  var x = c * (1 - Math.abs((h / 60) % 2 - 1));
  var m = l - c / 2;
  var rp = 0, gp = 0, bp = 0;
  if (h < 60) { rp = c; gp = x; }
  else if (h < 120) { rp = x; gp = c; }
  else if (h < 180) { gp = c; bp = x; }
  else if (h < 240) { gp = x; bp = c; }
  else if (h < 300) { rp = x; bp = c; }
  else { rp = c; bp = x; }
  return [Math.round((rp + m) * 255), Math.round((gp + m) * 255), Math.round((bp + m) * 255)];
}
function backgroundFor(name, centers) {
  if (BACKGROUNDS[name]) return BACKGROUNDS[name];
  var avg = [0, 0, 0];
  centers.forEach(function (c) { avg[0] += c[0]; avg[1] += c[1]; avg[2] += c[2]; });
  avg = avg.map(function (v) { return v / Math.max(1, centers.length); });
  var pair = avg[0] > avg[2] ? ['#3BA7FF', '#7CFFB2', 'dots'] : ['#FFB020', '#FF6B8A', 'gingham'];
  return pair;
}
function patternCell(pattern, r, c) {
  if (pattern === 'gingham') return ((Math.floor(r / 2) + Math.floor(c / 2)) % 2) === 0;
  if (pattern === 'stripes') return ((r + c) % 4) < 2;
  if (pattern === 'dots') return (r % 3 === 1 && c % 3 === 1);
  return ((r + c) % 2) === 0;
}

function quantize(cells, name) {
  var pts = [];
  cells.forEach(function (row) { row.forEach(function (cell) { if (cell) pts.push(cell); }); });
  if (pts.length < 8) throw new Error('too few food pixels');
  var k = 7;
  var centers = [pts[0]];
  while (centers.length < k) {
    var best = pts[0], bestD = -1;
    pts.forEach(function (p) {
      var d = Math.min.apply(null, centers.map(function (c) { return dist(p, c); }));
      if (d > bestD) { bestD = d; best = p; }
    });
    centers.push(best.slice());
  }
  for (var iter = 0; iter < 8; iter++) {
    var bags = centers.map(function () { return []; });
    pts.forEach(function (p) {
      var bi = 0, bd = 1e9;
      centers.forEach(function (c, i) { var d = dist(p, c); if (d < bd) { bd = d; bi = i; } });
      bags[bi].push(p);
    });
    centers = bags.map(function (bag, i) {
      if (!bag.length) return centers[i];
      var s = [0, 0, 0];
      bag.forEach(function (p) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; });
      return [Math.round(s[0] / bag.length), Math.round(s[1] / bag.length), Math.round(s[2] / bag.length)];
    });
  }
  centers = centers.map(saturate);
  var merged = true;
  while (merged && centers.length > 5) {
    merged = false;
    var pair = null, pairD = 38;
    for (var i = 0; i < centers.length; i++) {
      for (var j = i + 1; j < centers.length; j++) {
        var d = dist(centers[i], centers[j]);
        if (d < pairD) { pairD = d; pair = [i, j]; }
      }
    }
    if (pair) {
      var a = centers[pair[0]], b = centers[pair[1]];
      centers[pair[0]] = [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2), Math.round((a[2] + b[2]) / 2)];
      centers.splice(pair[1], 1);
      merged = true;
    }
  }
  while (centers.length > 7) {
    var close = [0, 1], closeD = 1e9;
    for (var x = 0; x < centers.length; x++) for (var y = x + 1; y < centers.length; y++) {
      var dd = dist(centers[x], centers[y]);
      if (dd < closeD) { closeD = dd; close = [x, y]; }
    }
    centers.splice(close[1], 1);
  }
  var ids = [1, 2, 3, 4, 5, 6, 8];
  var grid = cells.map(function (row) {
    return row.map(function (cell) {
      if (!cell) return 7;
      var bi = 0, bd = 1e9;
      centers.forEach(function (c, i) { var d = dist(cell, c); if (d < bd) { bd = d; bi = i; } });
      return ids[bi];
    });
  });
  for (var r = 0; r < grid.length; r++) {
    for (var c = 0; c < grid.length; c++) {
      if (grid[r][c] === 7) continue;
      var near = 0;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr = r + d[0], cc = c + d[1];
        if (rr < 0 || cc < 0 || rr >= grid.length || cc >= grid.length || grid[rr][cc] !== 7) return;
        near += 1;
      });
      var alone = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(function (d) {
        var rr = r + d[0], cc = c + d[1];
        return rr < 0 || cc < 0 || rr >= grid.length || cc >= grid.length || grid[rr][cc] === 7;
      });
      if (alone) grid[r][c] = 7;
    }
  }
  var back = backgroundFor(name, centers);
  var palette = { 7: back[0], 9: back[1] };
  centers.forEach(function (c, i) { palette[ids[i]] = hex(c); });
  var darkest = ids[0];
  var darkLum = 999;
  centers.forEach(function (c, i) {
    if (lum(c) < darkLum) { darkLum = lum(c); darkest = ids[i]; }
  });
  if (darkLum >= 72) {
    if (centers.length < 7) {
      darkest = ids[centers.length];
      palette[darkest] = '#3B2416';
    } else {
      palette[darkest] = '#3B2416';
    }
  }
  for (var r = 0; r < grid.length; r++) {
    for (var c = 0; c < grid.length; c++) {
      if (grid[r][c] === 7) continue;
      var edge = r === 0 || c === 0 || r === grid.length - 1 || c === grid.length - 1 ||
        grid[r - 1][c] === 7 || grid[r + 1][c] === 7 || grid[r][c - 1] === 7 || grid[r][c + 1] === 7;
      if (edge) grid[r][c] = darkest;
    }
  }
  for (var pr = 0; pr < grid.length; pr++) {
    for (var pc = 0; pc < grid.length; pc++) {
      if (grid[pr][pc] !== 7) continue;
      grid[pr][pc] = patternCell(back[2], pr, pc) ? 9 : 7;
    }
  }
  var used = {};
  grid.forEach(function (row) { row.forEach(function (cell) { used[cell] = true; }); });
  Object.keys(palette).forEach(function (key) { if (!used[key]) delete palette[key]; });
  return { grid: grid, palette: palette, colors: Object.keys(palette).length };
}

async function main() {
  fs.mkdirSync(TMP, { recursive: true });
  var page = await openPage();
  var baked = {};
  var names = Object.keys(FOODS);
  for (var n = 0; n < names.length; n++) {
    var name = names[n];
    var code = FOODS[name];
    var svgPath = path.join(TMP, name + '.svg');
    if (!fs.existsSync(svgPath)) {
      var buf = await get(BASE + code + '.svg');
      fs.writeFileSync(svgPath, buf);
    }
    var pixels = await raster(page, fs.readFileSync(svgPath, 'utf8'));
    var box = crop(pixels);
    baked[name] = {};
    SIZES.forEach(function (size) {
      baked[name][size] = quantize(sample(pixels, box, size), name);
    });
    console.log(name, baked[name][26].colors, baked[name][28].colors, baked[name][30].colors);
  }
  page.ws.close();
  var out = '/**\n * 倉鼠搬家食物像素圖。由 tools/bake-hamster-food.js 從 Noto Emoji SVG 烘焙。\n * 授權見 NOTICE。遊戲執行時不連網。\n */\n' +
    '(function (root, factory) {\n  var art = factory();\n  if (typeof module !== "undefined" && module.exports) module.exports = art;\n  root.HamsterFoodArt = art;\n})(typeof globalThis !== "undefined" ? globalThis : this, function () {\n  return ' + JSON.stringify(baked) + ';\n});\n';
  fs.writeFileSync(path.join(__dirname, '../games/07-hamster/food-art.js'), out);
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('wrote', names.length);
}

main().catch(function (err) { console.error(err); process.exit(1); });
