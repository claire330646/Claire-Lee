/**
 * 高解析食物像素圖。7 是奶油底，8 是深色描邊，3 是高光。
 * 每一種 art 名稱都有自己的造型，不再退回共用簡圖。
 */
'use strict';

function blank(size) {
  var grid = [];
  for (var r = 0; r < size; r++) {
    var row = [];
    for (var c = 0; c < size; c++) row.push(7);
    grid.push(row);
  }
  return grid;
}
function set(grid, r, c, v) {
  if (r >= 0 && c >= 0 && r < grid.length && c < grid.length) grid[r][c] = v;
}
function fillEllipse(grid, cx, cy, rx, ry, color) {
  for (var r = 0; r < grid.length; r++) {
    for (var c = 0; c < grid.length; c++) {
      var dx = (c + 0.5 - cx) / rx;
      var dy = (r + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) grid[r][c] = color;
    }
  }
}
function fillRect(grid, r0, c0, r1, c1, color) {
  for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) set(grid, r, c, color);
}
function outline(grid) {
  var size = grid.length;
  var mark = [];
  for (var r = 0; r < size; r++) {
    for (var c = 0; c < size; c++) {
      if (grid[r][c] === 7 || grid[r][c] === 8) continue;
      var edge = r === 0 || c === 0 || r === size - 1 || c === size - 1;
      if (!edge) edge = grid[r - 1][c] === 7 || grid[r + 1][c] === 7 || grid[r][c - 1] === 7 || grid[r][c + 1] === 7;
      if (edge) mark.push([r, c]);
    }
  }
  mark.forEach(function (cell) { grid[cell[0]][cell[1]] = 8; });
}
function face(grid, er, ec) {
  var gap = grid.length >= 24 ? 4 : 3;
  set(grid, er, ec, 8);
  set(grid, er, ec + gap, 8);
  set(grid, er + 1, ec - 1, 4);
  set(grid, er + 1, ec + gap + 1, 4);
  set(grid, er + 2, ec + 1, 8);
  set(grid, er + 2, ec + Math.max(2, gap - 1), 8);
}
function seeds(grid, spots, color) {
  spots.forEach(function (p) { set(grid, p[0], p[1], color); });
}
function highlight(grid, r, c) {
  if (grid[r] && grid[r][c] && grid[r][c] !== 7 && grid[r][c] !== 8) grid[r][c] = 3;
}
function finish(grid, faceAt) {
  if (faceAt) face(grid, faceAt[0], faceAt[1]);
  outline(grid);
  return grid;
}

function strawberry(size) {
  var g = blank(size), cx = size / 2;
  fillEllipse(g, cx, size * 0.58, size * 0.30, size * 0.34, 4);
  fillEllipse(g, cx + size * 0.04, size * 0.62, size * 0.22, size * 0.24, 1);
  fillEllipse(g, cx - size * 0.02, size * 0.56, size * 0.24, size * 0.26, 4);
  fillRect(g, Math.floor(size * 0.16), Math.floor(cx - 4), Math.floor(size * 0.30), Math.floor(cx + 3), 6);
  fillRect(g, Math.floor(size * 0.12), Math.floor(cx - 2), Math.floor(size * 0.18), Math.floor(cx + 1), 6);
  set(g, Math.floor(size * 0.14), Math.floor(cx - 3), 6);
  set(g, Math.floor(size * 0.14), Math.floor(cx + 2), 6);
  seeds(g, [
    [Math.floor(size * 0.46), Math.floor(cx - 3)],
    [Math.floor(size * 0.52), Math.floor(cx + 2)],
    [Math.floor(size * 0.60), Math.floor(cx - 1)],
    [Math.floor(size * 0.66), Math.floor(cx + 3)],
    [Math.floor(size * 0.72), Math.floor(cx - 2)],
    [Math.floor(size * 0.58), Math.floor(cx - 4)]
  ], 2);
  highlight(g, Math.floor(size * 0.44), Math.floor(cx - 4));
  return finish(g, [Math.floor(size * 0.52), Math.floor(cx - 2)]);
}
function apple(size, body) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.56, size * 0.30, size * 0.30, body || 4);
  fillRect(g, Math.floor(size * 0.16), Math.floor(size * 0.46), Math.floor(size * 0.28), Math.floor(size * 0.52), 6);
  set(g, Math.floor(size * 0.14), Math.floor(size * 0.50), 1);
  highlight(g, Math.floor(size * 0.42), Math.floor(size * 0.38));
  return finish(g, [Math.floor(size * 0.50), Math.floor(size * 0.42)]);
}
function cheese(size) {
  var g = blank(size);
  for (var r = Math.floor(size * 0.22); r < size * 0.78; r++) {
    var right = Math.floor(size * 0.22) + (r - Math.floor(size * 0.22));
    for (var c = Math.floor(size * 0.18); c <= Math.min(size - 3, right); c++) g[r][c] = 2;
  }
  fillRect(g, Math.floor(size * 0.70), Math.floor(size * 0.18), Math.floor(size * 0.80), Math.floor(size * 0.78), 1);
  set(g, Math.floor(size * 0.42), Math.floor(size * 0.36), 1);
  set(g, Math.floor(size * 0.55), Math.floor(size * 0.48), 1);
  highlight(g, Math.floor(size * 0.36), Math.floor(size * 0.28));
  return finish(g, [Math.floor(size * 0.46), Math.floor(size * 0.30)]);
}
function donut(size, frost) {
  var g = blank(size), cx = size / 2;
  fillEllipse(g, cx, cx, size * 0.38, size * 0.38, frost || 4);
  fillEllipse(g, cx, cx + size * 0.03, size * 0.30, size * 0.28, 1);
  fillEllipse(g, cx, cx - size * 0.02, size * 0.32, size * 0.30, frost || 4);
  fillEllipse(g, cx, cx, size * 0.24, size * 0.24, 2);
  fillEllipse(g, cx, cx, size * 0.12, size * 0.12, 7);
  seeds(g, [
    [Math.floor(cx - 4), Math.floor(cx - 3)],
    [Math.floor(cx - 3), Math.floor(cx + 4)],
    [Math.floor(cx + 4), Math.floor(cx - 4)],
    [Math.floor(cx + 2), Math.floor(cx + 5)],
    [Math.floor(cx - 5), Math.floor(cx + 1)],
    [Math.floor(cx + 5), Math.floor(cx + 1)]
  ], 5);
  set(g, Math.floor(cx - 2), Math.floor(cx + 3), 6);
  set(g, Math.floor(cx + 3), Math.floor(cx - 2), 3);
  highlight(g, Math.floor(cx - 4), Math.floor(cx - 1));
  face(g, Math.floor(cx + 1), Math.floor(cx - 2));
  outline(g);
  fillEllipse(g, cx, cx, size * 0.10, size * 0.10, 7);
  return g;
}
function eggToast(size) {
  var g = blank(size);
  fillRect(g, Math.floor(size * 0.55), Math.floor(size * 0.18), Math.floor(size * 0.82), Math.floor(size * 0.82), 1);
  fillEllipse(g, size * 0.50, size * 0.42, size * 0.28, size * 0.22, 3);
  fillEllipse(g, size * 0.50, size * 0.42, size * 0.12, size * 0.10, 2);
  return finish(g, [Math.floor(size * 0.36), Math.floor(size * 0.42)]);
}
function cupcake(size, frost) {
  var g = blank(size);
  fillRect(g, Math.floor(size * 0.52), Math.floor(size * 0.28), Math.floor(size * 0.82), Math.floor(size * 0.72), 1);
  fillRect(g, Math.floor(size * 0.56), Math.floor(size * 0.32), Math.floor(size * 0.78), Math.floor(size * 0.36), 2);
  fillEllipse(g, size / 2, size * 0.40, size * 0.28, size * 0.20, frost || 4);
  fillEllipse(g, size / 2, size * 0.34, size * 0.18, size * 0.12, 3);
  set(g, Math.floor(size * 0.20), Math.floor(size * 0.50), 4);
  set(g, Math.floor(size * 0.24), Math.floor(size * 0.46), 2);
  set(g, Math.floor(size * 0.24), Math.floor(size * 0.54), 6);
  highlight(g, Math.floor(size * 0.34), Math.floor(size * 0.40));
  return finish(g, [Math.floor(size * 0.36), Math.floor(size * 0.42)]);
}
function pudding(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.58, size * 0.30, size * 0.24, 2);
  fillRect(g, Math.floor(size * 0.34), Math.floor(size * 0.28), Math.floor(size * 0.52), Math.floor(size * 0.72), 2);
  fillEllipse(g, size / 2, size * 0.34, size * 0.24, size * 0.10, 1);
  set(g, Math.floor(size * 0.28), Math.floor(size * 0.50), 4);
  highlight(g, Math.floor(size * 0.42), Math.floor(size * 0.36));
  return finish(g, [Math.floor(size * 0.48), Math.floor(size * 0.42)]);
}
function boba(size) {
  var g = blank(size);
  var left = Math.floor(size * 0.30), right = Math.floor(size * 0.70);
  fillRect(g, Math.floor(size * 0.34), left, Math.floor(size * 0.86), right, 5);
  fillRect(g, Math.floor(size * 0.46), left + 1, Math.floor(size * 0.82), right - 1, 1);
  fillRect(g, Math.floor(size * 0.28), left - 1, Math.floor(size * 0.36), right + 1, 3);
  fillRect(g, Math.floor(size * 0.10), Math.floor(size * 0.48), Math.floor(size * 0.30), Math.floor(size * 0.54), 4);
  fillRect(g, Math.floor(size * 0.06), Math.floor(size * 0.50), Math.floor(size * 0.12), Math.floor(size * 0.53), 4);
  for (var i = 0; i < 4; i++) {
    fillEllipse(g, left + 3 + (i % 2) * 4, size * 0.74, 1.3, 1.3, 8);
    fillEllipse(g, left + 5 + (i % 2) * 4, size * 0.80, 1.3, 1.3, 8);
  }
  highlight(g, Math.floor(size * 0.50), left + 2);
  return finish(g, [Math.floor(size * 0.54), Math.floor(size * 0.42)]);
}
function popsicle(size) {
  var g = blank(size);
  fillRect(g, Math.floor(size * 0.16), Math.floor(size * 0.34), Math.floor(size * 0.68), Math.floor(size * 0.66), 4);
  fillRect(g, Math.floor(size * 0.68), Math.floor(size * 0.46), Math.floor(size * 0.86), Math.floor(size * 0.54), 1);
  set(g, Math.floor(size * 0.30), Math.floor(size * 0.42), 2);
  highlight(g, Math.floor(size * 0.24), Math.floor(size * 0.40));
  return finish(g, [Math.floor(size * 0.36), Math.floor(size * 0.42)]);
}
function carrot(size) {
  var g = blank(size);
  for (var r = Math.floor(size * 0.28); r < size * 0.84; r++) {
    var half = Math.max(1, Math.round((size * 0.84 - r) * 0.22));
    for (var c = Math.floor(size / 2 - half); c <= Math.ceil(size / 2 + half); c++) set(g, r, c, 1);
  }
  fillRect(g, Math.floor(size * 0.12), Math.floor(size * 0.42), Math.floor(size * 0.28), Math.floor(size * 0.46), 6);
  fillRect(g, Math.floor(size * 0.14), Math.floor(size * 0.52), Math.floor(size * 0.26), Math.floor(size * 0.56), 6);
  highlight(g, Math.floor(size * 0.40), Math.floor(size * 0.42));
  return finish(g, [Math.floor(size * 0.46), Math.floor(size * 0.42)]);
}
function watermelon(size) {
  var g = blank(size), cx = size / 2;
  for (var r = 2; r < size - 2; r++) {
    var half = Math.round((size * 0.42) * ((r - 2) / (size - 5)));
    for (var c = Math.floor(cx - half); c <= Math.ceil(cx + half); c++) g[r][c] = r > size * 0.74 ? 6 : (r > size * 0.64 ? 3 : 4);
  }
  seeds(g, [
    [Math.floor(size * 0.40), Math.floor(cx - 3)],
    [Math.floor(size * 0.46), Math.floor(cx + 2)],
    [Math.floor(size * 0.52), Math.floor(cx - 1)],
    [Math.floor(size * 0.56), Math.floor(cx + 4)],
    [Math.floor(size * 0.48), Math.floor(cx - 5)]
  ], 8);
  highlight(g, Math.floor(size * 0.40), Math.floor(cx));
  outline(g);
  return g;
}
function burger(size) {
  var g = blank(size);
  var left = Math.floor(size * 0.18), right = Math.floor(size * 0.82);
  fillEllipse(g, size / 2, size * 0.30, size * 0.36, size * 0.16, 2);
  fillEllipse(g, size / 2, size * 0.34, size * 0.30, size * 0.08, 1);
  fillRect(g, Math.floor(size * 0.40), left, Math.floor(size * 0.48), right, 6);
  fillRect(g, Math.floor(size * 0.50), left, Math.floor(size * 0.60), right, 4);
  fillRect(g, Math.floor(size * 0.62), left, Math.floor(size * 0.70), right, 1);
  fillEllipse(g, size / 2, size * 0.76, size * 0.34, size * 0.12, 2);
  seeds(g, [
    [Math.floor(size * 0.24), Math.floor(size * 0.38)],
    [Math.floor(size * 0.26), Math.floor(size * 0.50)],
    [Math.floor(size * 0.22), Math.floor(size * 0.58)],
    [Math.floor(size * 0.28), Math.floor(size * 0.46)]
  ], 3);
  return finish(g, [Math.floor(size * 0.26), Math.floor(size * 0.42)]);
}
function pizza(size) {
  var g = blank(size), cx = size / 2;
  for (var r = 2; r < size - 2; r++) {
    var half = Math.round((size * 0.40) * ((r - 2) / (size - 4)));
    for (var c = Math.floor(cx - half); c <= Math.ceil(cx + half); c++) g[r][c] = r > size * 0.78 ? 1 : 2;
  }
  set(g, Math.floor(size * 0.48), Math.floor(cx), 4);
  set(g, Math.floor(size * 0.60), Math.floor(cx - 2), 4);
  set(g, Math.floor(size * 0.54), Math.floor(cx + 2), 6);
  outline(g);
  return g;
}
function sushi(size) {
  var g = blank(size);
  fillRect(g, Math.floor(size * 0.32), Math.floor(size * 0.18), Math.floor(size * 0.62), Math.floor(size * 0.82), 3);
  fillRect(g, Math.floor(size * 0.38), Math.floor(size * 0.28), Math.floor(size * 0.52), Math.floor(size * 0.72), 4);
  fillRect(g, Math.floor(size * 0.64), Math.floor(size * 0.22), Math.floor(size * 0.74), Math.floor(size * 0.78), 6);
  return finish(g, [Math.floor(size * 0.40), Math.floor(size * 0.40)]);
}
function onigiri(size) {
  var g = blank(size), cx = size / 2;
  for (var r = Math.floor(size * 0.18); r < size * 0.72; r++) {
    var half = Math.round((r - size * 0.18) * 0.55);
    for (var c = Math.floor(cx - half); c <= Math.ceil(cx + half); c++) set(g, r, c, 3);
  }
  fillRect(g, Math.floor(size * 0.62), Math.floor(size * 0.32), Math.floor(size * 0.78), Math.floor(size * 0.68), 6);
  return finish(g, [Math.floor(size * 0.40), Math.floor(cx - 2)]);
}
function avocado(size) {
  var g = blank(size), cx = size / 2;
  fillEllipse(g, cx, size * 0.55, size * 0.30, size * 0.38, 6);
  fillEllipse(g, cx + size * 0.03, size * 0.58, size * 0.22, size * 0.28, 1);
  fillEllipse(g, cx, size * 0.54, size * 0.24, size * 0.32, 6);
  fillEllipse(g, cx, size * 0.56, size * 0.18, size * 0.24, 2);
  fillEllipse(g, cx, size * 0.60, size * 0.09, size * 0.11, 1);
  highlight(g, Math.floor(size * 0.52), Math.floor(cx - 2));
  highlight(g, Math.floor(size * 0.40), Math.floor(cx - 2));
  return finish(g, [Math.floor(size * 0.42), Math.floor(cx - 2)]);
}
function pineapple(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.58, size * 0.26, size * 0.30, 2);
  fillRect(g, Math.floor(size * 0.14), Math.floor(size * 0.40), Math.floor(size * 0.30), Math.floor(size * 0.58), 6);
  for (var r = Math.floor(size * 0.40); r < size * 0.78; r += 2) {
    for (var c = Math.floor(size * 0.32); c < size * 0.68; c += 2) set(g, r, c, 1);
  }
  highlight(g, Math.floor(size * 0.46), Math.floor(size * 0.40));
  return finish(g, [Math.floor(size * 0.52), Math.floor(size * 0.42)]);
}
function pancake(size, stack) {
  var g = blank(size);
  var layers = stack ? 4 : 3;
  for (var i = 0; i < layers; i++) {
    var top = Math.floor(size * 0.28) + i * Math.floor(size * 0.12);
    fillEllipse(g, size / 2, top, size * 0.32, size * 0.08, 2);
  }
  set(g, Math.floor(size * 0.26), Math.floor(size * 0.50), 4);
  highlight(g, Math.floor(size * 0.30), Math.floor(size * 0.40));
  return finish(g, [Math.floor(size * 0.30), Math.floor(size * 0.42)]);
}
function cherry(size) {
  var g = blank(size);
  fillEllipse(g, size * 0.36, size * 0.62, size * 0.16, size * 0.16, 4);
  fillEllipse(g, size * 0.64, size * 0.62, size * 0.16, size * 0.16, 4);
  fillRect(g, Math.floor(size * 0.22), Math.floor(size * 0.36), Math.floor(size * 0.48), Math.floor(size * 0.40), 6);
  fillRect(g, Math.floor(size * 0.22), Math.floor(size * 0.58), Math.floor(size * 0.48), Math.floor(size * 0.62), 6);
  highlight(g, Math.floor(size * 0.56), Math.floor(size * 0.30));
  return finish(g, [Math.floor(size * 0.58), Math.floor(size * 0.30)]);
}
function lollipop(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.36, size * 0.24, size * 0.24, 4);
  fillEllipse(g, size / 2, size * 0.36, size * 0.12, size * 0.12, 2);
  fillRect(g, Math.floor(size * 0.58), Math.floor(size * 0.47), Math.floor(size * 0.86), Math.floor(size * 0.53), 1);
  highlight(g, Math.floor(size * 0.28), Math.floor(size * 0.40));
  return finish(g, [Math.floor(size * 0.30), Math.floor(size * 0.42)]);
}
function ramen(size, broth) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.58, size * 0.36, size * 0.26, 5);
  fillEllipse(g, size / 2, size * 0.56, size * 0.28, size * 0.18, broth || 2);
  fillRect(g, Math.floor(size * 0.28), Math.floor(size * 0.22), Math.floor(size * 0.48), Math.floor(size * 0.26), 5);
  set(g, Math.floor(size * 0.50), Math.floor(size * 0.42), 4);
  set(g, Math.floor(size * 0.52), Math.floor(size * 0.58), 6);
  highlight(g, Math.floor(size * 0.48), Math.floor(size * 0.36));
  return finish(g, [Math.floor(size * 0.50), Math.floor(size * 0.42)]);
}
function cake(size) {
  var g = blank(size);
  var left = Math.floor(size * 0.18), right = size - left - 1;
  fillRect(g, Math.floor(size * 0.36), left, Math.floor(size * 0.50), right, 4);
  fillRect(g, Math.floor(size * 0.52), left, Math.floor(size * 0.64), right, 2);
  fillRect(g, Math.floor(size * 0.66), left, Math.floor(size * 0.84), right, 1);
  for (var wave = left; wave <= right; wave++) {
    set(g, Math.floor(size * 0.34) + (wave % 2), wave, 3);
  }
  for (var i = 0; i < 3; i++) {
    var c = left + 2 + i * Math.floor((right - left) / 3);
    fillRect(g, Math.floor(size * 0.22), c, Math.floor(size * 0.36), c, 5);
    set(g, Math.floor(size * 0.18), c, 2);
  }
  return finish(g, [Math.floor(size * 0.56), Math.floor(size * 0.42)]);
}
function cakeSlice(size) {
  var g = blank(size);
  for (var r = Math.floor(size * 0.28); r < size * 0.78; r++) {
    var right = Math.floor(size * 0.30) + Math.round((r - size * 0.28) * 0.7);
    for (var c = Math.floor(size * 0.22); c <= Math.min(size - 3, right); c++) g[r][c] = r < size * 0.42 ? 4 : (r < size * 0.58 ? 2 : 1);
  }
  set(g, Math.floor(size * 0.24), Math.floor(size * 0.40), 4);
  return finish(g, [Math.floor(size * 0.48), Math.floor(size * 0.30)]);
}
function bowlFood(size, fill, topping) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.58, size * 0.34, size * 0.24, 5);
  fillEllipse(g, size / 2, size * 0.54, size * 0.26, size * 0.16, fill);
  if (topping) set(g, Math.floor(size * 0.48), Math.floor(size * 0.50), topping);
  highlight(g, Math.floor(size * 0.46), Math.floor(size * 0.38));
  return finish(g, [Math.floor(size * 0.48), Math.floor(size * 0.42)]);
}
function drink(size, cup, liquid) {
  var g = blank(size);
  fillRect(g, Math.floor(size * 0.28), Math.floor(size * 0.30), Math.floor(size * 0.78), Math.floor(size * 0.70), cup);
  fillRect(g, Math.floor(size * 0.38), Math.floor(size * 0.34), Math.floor(size * 0.72), Math.floor(size * 0.66), liquid);
  highlight(g, Math.floor(size * 0.42), Math.floor(size * 0.38));
  return finish(g, [Math.floor(size * 0.46), Math.floor(size * 0.42)]);
}
function roundFruit(size, body, leaf) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.56, size * 0.30, size * 0.30, body);
  if (leaf) fillRect(g, Math.floor(size * 0.16), Math.floor(size * 0.46), Math.floor(size * 0.26), Math.floor(size * 0.54), 6);
  highlight(g, Math.floor(size * 0.42), Math.floor(size * 0.38));
  return finish(g, [Math.floor(size * 0.50), Math.floor(size * 0.42)]);
}
function sandwich(size) {
  var g = blank(size);
  var left = Math.floor(size * 0.16), right = size - left - 1;
  fillRect(g, Math.floor(size * 0.26), left, Math.floor(size * 0.38), right, 2);
  fillRect(g, Math.floor(size * 0.40), left + 1, Math.floor(size * 0.48), right - 1, 6);
  fillRect(g, Math.floor(size * 0.50), left + 1, Math.floor(size * 0.56), right - 1, 2);
  fillRect(g, Math.floor(size * 0.58), left + 1, Math.floor(size * 0.66), right - 1, 4);
  fillRect(g, Math.floor(size * 0.68), left, Math.floor(size * 0.80), right, 2);
  seeds(g, [
    [Math.floor(size * 0.30), left + 3],
    [Math.floor(size * 0.32), Math.floor(size * 0.50)],
    [Math.floor(size * 0.28), right - 3]
  ], 3);
  highlight(g, Math.floor(size * 0.32), left + 2);
  return finish(g, [Math.floor(size * 0.32), Math.floor(size * 0.42)]);
}
function icecream(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.34, size * 0.22, size * 0.18, 4);
  for (var r = Math.floor(size * 0.42); r < size * 0.84; r++) {
    var half = Math.max(1, Math.round((size * 0.84 - r) * 0.28));
    for (var c = Math.floor(size / 2 - half); c <= Math.ceil(size / 2 + half); c++) set(g, r, c, 1);
  }
  highlight(g, Math.floor(size * 0.28), Math.floor(size * 0.42));
  return finish(g, [Math.floor(size * 0.30), Math.floor(size * 0.42)]);
}
function fries(size) {
  var g = blank(size);
  fillRect(g, Math.floor(size * 0.48), Math.floor(size * 0.28), Math.floor(size * 0.82), Math.floor(size * 0.72), 4);
  for (var i = 0; i < 5; i++) fillRect(g, Math.floor(size * 0.18), Math.floor(size * 0.32) + i * 2, Math.floor(size * 0.52), Math.floor(size * 0.34) + i * 2, 2);
  return finish(g, [Math.floor(size * 0.58), Math.floor(size * 0.42)]);
}
function croissant(size) {
  var g = blank(size);
  fillEllipse(g, size * 0.50, size * 0.52, size * 0.34, size * 0.18, 1);
  fillEllipse(g, size * 0.32, size * 0.58, size * 0.12, size * 0.10, 2);
  fillEllipse(g, size * 0.68, size * 0.58, size * 0.12, size * 0.10, 2);
  highlight(g, Math.floor(size * 0.44), Math.floor(size * 0.40));
  return finish(g, [Math.floor(size * 0.46), Math.floor(size * 0.42)]);
}
function macaron(size, shell) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.38, size * 0.28, size * 0.12, shell || 4);
  fillRect(g, Math.floor(size * 0.46), Math.floor(size * 0.28), Math.floor(size * 0.54), Math.floor(size * 0.72), 2);
  fillEllipse(g, size / 2, size * 0.62, size * 0.28, size * 0.12, shell || 4);
  highlight(g, Math.floor(size * 0.34), Math.floor(size * 0.40));
  return finish(g, [Math.floor(size * 0.34), Math.floor(size * 0.42)]);
}
function taiyaki(size) {
  var g = blank(size);
  fillEllipse(g, size * 0.46, size * 0.52, size * 0.28, size * 0.20, 1);
  for (var r = Math.floor(size * 0.40); r < size * 0.64; r++) set(g, r, Math.floor(size * 0.74), 1);
  set(g, Math.floor(size * 0.50), Math.floor(size * 0.78), 1);
  highlight(g, Math.floor(size * 0.44), Math.floor(size * 0.36));
  return finish(g, [Math.floor(size * 0.46), Math.floor(size * 0.36)]);
}
function banana(size) {
  var g = blank(size);
  for (var i = 0; i < size * 0.5; i++) {
    var r = Math.floor(size * 0.28 + i * 0.7);
    var c = Math.floor(size * 0.30 + i * 0.45);
    fillRect(g, r, c, r + 1, c + 2, 2);
  }
  highlight(g, Math.floor(size * 0.40), Math.floor(size * 0.42));
  return finish(g, [Math.floor(size * 0.48), Math.floor(size * 0.46)]);
}
function grapes(size) {
  var g = blank(size);
  var spots = [[0.42, 0.38], [0.42, 0.58], [0.56, 0.32], [0.56, 0.50], [0.56, 0.66], [0.70, 0.42], [0.70, 0.58]];
  spots.forEach(function (p) { fillEllipse(g, size * p[1], size * p[0], size * 0.10, size * 0.10, 5); });
  fillRect(g, Math.floor(size * 0.16), Math.floor(size * 0.46), Math.floor(size * 0.28), Math.floor(size * 0.52), 6);
  return finish(g, [Math.floor(size * 0.52), Math.floor(size * 0.42)]);
}
function cookie(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size / 2, size * 0.32, size * 0.32, 1);
  set(g, Math.floor(size * 0.38), Math.floor(size * 0.40), 8);
  set(g, Math.floor(size * 0.58), Math.floor(size * 0.55), 8);
  set(g, Math.floor(size * 0.46), Math.floor(size * 0.62), 8);
  highlight(g, Math.floor(size * 0.36), Math.floor(size * 0.40));
  return finish(g, [Math.floor(size * 0.42), Math.floor(size * 0.42)]);
}
function hotpot(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.58, size * 0.36, size * 0.26, 1);
  fillEllipse(g, size / 2, size * 0.54, size * 0.26, size * 0.16, 4);
  set(g, Math.floor(size * 0.50), Math.floor(size * 0.42), 6);
  set(g, Math.floor(size * 0.52), Math.floor(size * 0.58), 2);
  fillRect(g, Math.floor(size * 0.22), Math.floor(size * 0.40), Math.floor(size * 0.36), Math.floor(size * 0.44), 5);
  return finish(g, [Math.floor(size * 0.48), Math.floor(size * 0.42)]);
}
function sundae(size) {
  var g = blank(size);
  fillRect(g, Math.floor(size * 0.48), Math.floor(size * 0.34), Math.floor(size * 0.78), Math.floor(size * 0.66), 5);
  fillEllipse(g, size / 2, size * 0.40, size * 0.22, size * 0.16, 3);
  fillEllipse(g, size / 2, size * 0.30, size * 0.16, size * 0.12, 4);
  set(g, Math.floor(size * 0.18), Math.floor(size * 0.50), 4);
  return finish(g, [Math.floor(size * 0.34), Math.floor(size * 0.42)]);
}
function corn(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.55, size * 0.18, size * 0.32, 2);
  fillRect(g, Math.floor(size * 0.28), Math.floor(size * 0.22), Math.floor(size * 0.70), Math.floor(size * 0.30), 6);
  fillRect(g, Math.floor(size * 0.28), Math.floor(size * 0.70), Math.floor(size * 0.70), Math.floor(size * 0.78), 6);
  return finish(g, [Math.floor(size * 0.48), Math.floor(size * 0.42)]);
}
function chicken(size) {
  var g = blank(size);
  fillEllipse(g, size * 0.46, size * 0.42, size * 0.22, size * 0.18, 1);
  fillRect(g, Math.floor(size * 0.52), Math.floor(size * 0.42), Math.floor(size * 0.78), Math.floor(size * 0.52), 2);
  highlight(g, Math.floor(size * 0.36), Math.floor(size * 0.38));
  return finish(g, [Math.floor(size * 0.36), Math.floor(size * 0.38)]);
}
function mooncake(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size / 2, size * 0.32, size * 0.32, 1);
  fillEllipse(g, size / 2, size / 2, size * 0.16, size * 0.16, 2);
  return finish(g, [Math.floor(size * 0.42), Math.floor(size * 0.42)]);
}
function zongzi(size) {
  var g = blank(size), cx = size / 2;
  for (var r = Math.floor(size * 0.18); r < size * 0.82; r++) {
    var half = Math.round((r - size * 0.18) * 0.42);
    for (var c = Math.floor(cx - half); c <= Math.ceil(cx + half); c++) set(g, r, c, 6);
  }
  return finish(g, [Math.floor(size * 0.48), Math.floor(cx - 2)]);
}
function candy(size) {
  var g = blank(size);
  fillRect(g, Math.floor(size * 0.22), Math.floor(size * 0.42), Math.floor(size * 0.70), Math.floor(size * 0.58), 4);
  for (var r = Math.floor(size * 0.22); r < size * 0.70; r += 3) fillRect(g, r, Math.floor(size * 0.42), r + 1, Math.floor(size * 0.58), 3);
  fillRect(g, Math.floor(size * 0.70), Math.floor(size * 0.46), Math.floor(size * 0.86), Math.floor(size * 0.54), 1);
  return finish(g, null);
}
function lobster(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size * 0.55, size * 0.16, size * 0.26, 4);
  fillEllipse(g, size * 0.28, size * 0.42, size * 0.12, size * 0.10, 4);
  fillEllipse(g, size * 0.72, size * 0.42, size * 0.12, size * 0.10, 4);
  return finish(g, [Math.floor(size * 0.48), Math.floor(size * 0.42)]);
}
function kiwi(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size / 2, size * 0.32, size * 0.32, 1);
  fillEllipse(g, size / 2, size / 2, size * 0.24, size * 0.24, 6);
  fillEllipse(g, size / 2, size / 2, size * 0.08, size * 0.08, 3);
  return finish(g, [Math.floor(size * 0.42), Math.floor(size * 0.42)]);
}
function lemon(size) {
  var g = blank(size);
  fillEllipse(g, size / 2, size / 2, size * 0.32, size * 0.24, 2);
  fillEllipse(g, size / 2, size / 2, size * 0.18, size * 0.12, 3);
  return finish(g, [Math.floor(size * 0.42), Math.floor(size * 0.42)]);
}
function pretzel(size) {
  var g = blank(size);
  fillEllipse(g, size * 0.38, size * 0.42, size * 0.14, size * 0.14, 1);
  fillEllipse(g, size * 0.62, size * 0.42, size * 0.14, size * 0.14, 1);
  fillEllipse(g, size / 2, size * 0.62, size * 0.22, size * 0.14, 1);
  fillEllipse(g, size * 0.38, size * 0.42, size * 0.06, size * 0.06, 7);
  fillEllipse(g, size * 0.62, size * 0.42, size * 0.06, size * 0.06, 7);
  return finish(g, null);
}
function toast(size) {
  var g = blank(size);
  fillRect(g, Math.floor(size * 0.28), Math.floor(size * 0.22), Math.floor(size * 0.74), Math.floor(size * 0.78), 2);
  fillRect(g, Math.floor(size * 0.34), Math.floor(size * 0.28), Math.floor(size * 0.68), Math.floor(size * 0.72), 1);
  return finish(g, [Math.floor(size * 0.42), Math.floor(size * 0.42)]);
}

var DRAW = {
  strawberry: strawberry,
  apple: function (size) { return apple(size, 4); },
  greenApple: function (size) { return apple(size, 6); },
  cheese: cheese,
  donut: function (size) { return donut(size, 4); },
  berryDonut: function (size) { return donut(size, 4); },
  matchaDonut: function (size) { return donut(size, 6); },
  chocoDonut: function (size) { return donut(size, 1); },
  egg: eggToast,
  cupcake: function (size) { return cupcake(size, 4); },
  chocoCup: function (size) { return cupcake(size, 1); },
  muffin: function (size) { return cupcake(size, 2); },
  pudding: pudding,
  boba: boba,
  blackTea: function (size) { return drink(size, 5, 1); },
  latte: function (size) { return drink(size, 5, 3); },
  icedCoffee: function (size) { return drink(size, 5, 1); },
  matcha: function (size) { return drink(size, 5, 6); },
  popsicle: popsicle,
  carrot: carrot,
  watermelon: watermelon,
  burger: burger,
  burgerBig: burger,
  pizza: pizza,
  pizzaBig: pizza,
  sushi: sushi,
  sushiBig: sushi,
  onigiri: onigiri,
  avocado: avocado,
  pineapple: pineapple,
  pancake: function (size) { return pancake(size, false); },
  pancakeStack: function (size) { return pancake(size, true); },
  cherry: cherry,
  lollipop: lollipop,
  ramen: function (size) { return ramen(size, 2); },
  misoRamen: function (size) { return ramen(size, 1); },
  cake: cake,
  grandCake: cake,
  cakeSlice: cakeSlice,
  redVelvet: cakeSlice,
  fruitPlate: function (size) { return bowlFood(size, 3, 4); },
  fruitCup: function (size) { return drink(size, 5, 4); },
  hotpot: hotpot,
  sundae: sundae,
  chicken: chicken,
  roast: chicken,
  turkey: chicken,
  riceBowl: function (size) { return bowlFood(size, 3, 1); },
  curry: function (size) { return bowlFood(size, 1, 4); },
  unagi: function (size) { return bowlFood(size, 3, 1); },
  bento: function (size) { return bowlFood(size, 3, 6); },
  scallion: toast,
  corn: corn,
  sweetPotato: function (size) { return roundFruit(size, 1, false); },
  wheelCake: function (size) { return roundFruit(size, 1, false); },
  squid: function (size) { return roundFruit(size, 4, false); },
  tofu: function (size) { return bowlFood(size, 2, 4); },
  aiyu: function (size) { return drink(size, 5, 2); },
  croissant: croissant,
  macaron: function (size) { return macaron(size, 4); },
  macaronStack: function (size) { return macaron(size, 6); },
  tiramisu: cakeSlice,
  cheesecake: cakeSlice,
  cookie: cookie,
  cinnamon: function (size) { return donut(size, 1); },
  sandwich: sandwich,
  takoyaki: function (size) { return bowlFood(size, 1, 4); },
  dango: function (size) { return grapes(size); },
  taiyaki: taiyaki,
  tempura: function (size) { return icecream(size); },
  mochi: function (size) { return roundFruit(size, 3, false); },
  udon: function (size) { return ramen(size, 3); },
  taco: function (size) { return pizza(size); },
  pasta: function (size) { return bowlFood(size, 2, 4); },
  dumpling: function (size) { return onigiri(size); },
  pho: function (size) { return ramen(size, 3); },
  burrito: sandwich,
  pretzel: pretzel,
  paella: function (size) { return bowlFood(size, 2, 4); },
  sausage: function (size) { return popsicle(size); },
  steak: function (size) { return roundFruit(size, 4, true); },
  eclair: function (size) { return popsicle(size); },
  brownie: function (size) { return cheese(size); },
  churro: function (size) { return carrot(size); },
  parfait: sundae,
  orange: function (size) { return roundFruit(size, 1, true); },
  grapes: grapes,
  banana: banana,
  kiwi: kiwi,
  peach: function (size) { return roundFruit(size, 4, true); },
  mango: function (size) { return roundFruit(size, 2, true); },
  lemon: lemon,
  blueberry: function (size) { return roundFruit(size, 5, true); },
  mooncake: mooncake,
  zongzi: zongzi,
  gingerbread: function (size) { return cookie(size); },
  candy: candy,
  lobster: lobster,
  feast: hotpot,
  iceCream: icecream,
  fries: fries
};

function draw(name, size) {
  if (!DRAW[name]) throw new Error('沒有食物圖 ' + name);
  return DRAW[name](size);
}

module.exports = { draw: draw, names: Object.keys(DRAW) };
