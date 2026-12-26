/**
 * Hamster Gourmet v25.5.0 — Clean Full-Grid Pixel Art Library
 * 3 Art Families (ZERO random noise, 100% full-grid, MAX 16x16 elder-friendly):
 *   A. 18 Crisp Pixel Foods & Desserts
 *   B. 16 Mathematically 4-Way Symmetrical Patterns (Fireworks, Azulejo Kaleidoscopes, Rose-Window Mandalas)
 *   C. 9 World-Famous Paintings (Starry Night, Sunflowers, Great Wave, Pearl Earring, Water Lilies, Mona Lisa, The Scream, Mondrian, Cafe Terrace)
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.HamsterArtV2550 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function makeGrid(R, C, fill) {
    var g = [];
    for (var r = 0; r < R; r++) {
      var row = [];
      for (var c = 0; c < C; c++) row.push(fill);
      g.push(row);
    }
    return g;
  }

  function set(g, r, c, v) {
    if (r >= 0 && r < g.length && c >= 0 && c < g[0].length) g[r][c] = v;
  }

  function fillRect(g, r0, c0, r1, c1, v) {
    for (var r = Math.round(r0); r <= Math.round(r1); r++) {
      for (var c = Math.round(c0); c <= Math.round(c1); c++) set(g, r, c, v);
    }
  }

  function fillEllipse(g, cr, cc, ry, rx, v) {
    for (var r = 0; r < g.length; r++) {
      for (var c = 0; c < g[0].length; c++) {
        var dy = (r - cr) / ry;
        var dx = (c - cc) / rx;
        if (dx * dx + dy * dy <= 1.0) g[r][c] = v;
      }
    }
  }

  function drawBorder(g, v) {
    var R = g.length, C = g[0].length;
    for (var r = 0; r < R; r++) { g[r][0] = v; g[r][C - 1] = v; }
    for (var c = 0; c < C; c++) { g[0][c] = v; g[R - 1][c] = v; }
  }

  function enforce4WaySymmetry(g) {
    var R = g.length, C = g[0].length;
    var hr = Math.ceil(R / 2), hc = Math.ceil(C / 2);
    for (var r = 0; r < hr; r++) {
      for (var c = 0; c < hc; c++) {
        var v = g[r][c];
        g[r][C - 1 - c] = v;
        g[R - 1 - r][c] = v;
        g[R - 1 - r][C - 1 - c] = v;
      }
    }
    return g;
  }

  function compactPalette(grid, rawPal) {
    var used = {};
    for (var r = 0; r < grid.length; r++) {
      for (var c = 0; c < grid[0].length; c++) used[grid[r][c]] = true;
    }
    var keys = Object.keys(used).map(Number).sort(function (a, b) { return a - b; });
    var map = {};
    var pal = {};
    for (var i = 0; i < keys.length; i++) {
      map[keys[i]] = i + 1;
      pal[i + 1] = rawPal[keys[i]] || '#FFD43B';
    }
    var out = grid.map(function (row) { return row.map(function (v) { return map[v]; }); });
    return { grid: out, palette: pal, colorCount: keys.length };
  }

  // ===== CURATED CANDY-CRUSH HIGH-CONTRAST PALETTES =====
  var FOOD_PAL = {
    1: '#FF4769', // ruby strawberry red
    2: '#FF922B', // warm golden crust / orange
    3: '#FFD43B', // butter / lemon yellow
    4: '#2ECC71', // crisp leaf / matcha green
    5: '#3B82F6', // bright sky / ceramic blue
    6: '#9B5DE5', // berry lavender purple
    7: '#FFF4DC', // warm bakery cream
    8: '#4A2C1A', // rich dark cocoa
    9: '#22D3EE', // fresh mint aqua
    10: '#FF75B5' // glossy strawberry pink
  };

  var SYM_PALETTES = [
    { name: '皇家寶石', pal: { 1: '#1E2B58', 2: '#FFD43B', 3: '#FF4769', 4: '#22D3EE', 5: '#2ECC71', 6: '#FFF6E0' } },
    { name: '黃金夜空', pal: { 1: '#1B2347', 2: '#FFD43B', 3: '#FF5964', 4: '#38BDF8', 5: '#FF75C3', 6: '#FFF8E7' } },
    { name: '摩洛哥青花', pal: { 1: '#1D4ED8', 2: '#60A5FA', 3: '#FBBF24', 4: '#F97316', 5: '#14B8A6', 6: '#FFF8EB' } },
    { name: '糖果馬卡龍', pal: { 1: '#FFF5E1', 2: '#FF5C8A', 3: '#FFD43B', 4: '#34D399', 5: '#38BDF8', 6: '#A78BFA' } },
    { name: '彩繪琉璃', pal: { 1: '#27245C', 2: '#EF4444', 3: '#F59E0B', 4: '#10B981', 5: '#06B6D4', 6: '#F472B6' } },
    { name: '櫻花慶典', pal: { 1: '#3B1E54', 2: '#FF7EB3', 3: '#FFA94D', 4: '#FFE066', 5: '#38D9A9', 6: '#FFF5F7' } },
    { name: '翡翠宮殿', pal: { 1: '#14532D', 2: '#22C55E', 3: '#FACC15', 4: '#FB7185', 5: '#2DD4BF', 6: '#FEFCE8' } },
    { name: '夕陽花磚', pal: { 1: '#5B1B4A', 2: '#FF595E', 3: '#FF924C', 4: '#FFCA3A', 5: '#1982C4', 6: '#FFF8E8' } }
  ];

  // =========================================================================
  // FAMILY A: 18 CRISP PIXEL FOODS & DESSERTS (Clean silhouettes, zero noise)
  // =========================================================================
  function drawFood(kind, R, C) {
    var g, cr = (R - 1) / 2, cc = (C - 1) / 2, S = Math.min(R, C);
    function nr(t) { return t * (R - 1); }
    function nc(t) { return t * (C - 1); }

    if (kind === 'strawberry_cake') {
      g = makeGrid(R, C, 9); // mint sky
      drawBorder(g, 7);
      // Plate
      fillRect(g, nr(0.84), nc(0.14), nr(0.90), nc(0.86), 5);
      // Cake body (layered sponge + cream + pink)
      fillRect(g, nr(0.36), nc(0.18), nr(0.83), nc(0.82), 3);
      fillRect(g, nr(0.36), nc(0.18), nr(0.48), nc(0.82), 7);
      fillRect(g, nr(0.58), nc(0.18), nr(0.68), nc(0.82), 10);
      // Drip cream
      for (var c = Math.round(nc(0.22)); c <= Math.round(nc(0.78)); c += 2) set(g, Math.round(nr(0.51)), c, 7);
      // Strawberry on top
      fillEllipse(g, nr(0.25), cc, S * 0.14, S * 0.14, 1);
      fillRect(g, nr(0.12), cc - 1, nr(0.16), cc + 1, 4);
      set(g, Math.round(nr(0.23)), Math.round(cc - 1), 7);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'croissant') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      // Golden crescent croissant
      for (var r = 0; r < R; r++) {
        for (var c = 0; c < C; c++) {
          var y = (r - nr(0.56)) / (S * 0.34);
          var x = (c - cc) / (S * 0.40);
          var outer = x * x + y * y;
          var iy = (r - nr(0.74)) / (S * 0.25);
          var ix = (c - cc) / (S * 0.26);
          var inner = ix * ix + iy * iy;
          if (outer <= 1.0 && inner > 0.78) {
            g[r][c] = Math.abs(x) < 0.28 ? 3 : 2;
            if (outer > 0.76) g[r][c] = 8;
          }
        }
      }
      // Crisp plate line below
      fillRect(g, nr(0.82), nc(0.18), nr(0.88), nc(0.82), 5);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'donut') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      fillEllipse(g, cr, cc, S * 0.40, S * 0.40, 2);
      fillEllipse(g, cr - S * 0.03, cc, S * 0.35, S * 0.35, 10);
      fillEllipse(g, cr, cc, S * 0.14, S * 0.14, 9);
      // Symmetrical colorful sprinkles
      set(g, Math.round(cr - S * 0.24), Math.round(cc - S * 0.12), 3);
      set(g, Math.round(cr - S * 0.24), Math.round(cc + S * 0.12), 4);
      set(g, Math.round(cr + S * 0.20), Math.round(cc - S * 0.16), 7);
      set(g, Math.round(cr + S * 0.20), Math.round(cc + S * 0.16), 3);
      set(g, Math.round(cr - S * 0.04), Math.round(cc - S * 0.25), 5);
      set(g, Math.round(cr - S * 0.04), Math.round(cc + S * 0.25), 1);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'cupcake') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      // Wrapper trapezoid
      for (var r = Math.round(nr(0.55)); r <= Math.round(nr(0.88)); r++) {
        var t = (r - nr(0.55)) / Math.max(1, nr(0.88) - nr(0.55));
        var hw = S * (0.31 - t * 0.08);
        for (var c = Math.round(cc - hw); c <= Math.round(cc + hw); c++) {
          set(g, r, c, (c % 2 === 0) ? 2 : 3);
        }
      }
      // Fluffy pink frosting
      fillEllipse(g, nr(0.46), cc, S * 0.16, S * 0.34, 10);
      fillEllipse(g, nr(0.34), cc, S * 0.14, S * 0.24, 10);
      fillEllipse(g, nr(0.24), cc, S * 0.10, S * 0.14, 7);
      // Cherry on top
      fillEllipse(g, nr(0.16), cc, S * 0.09, S * 0.09, 1);
      set(g, Math.round(nr(0.08)), Math.round(cc + 1), 4);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'watermelon') {
      g = makeGrid(R, C, 3); // sunny lemon backdrop
      drawBorder(g, 7);
      // Semi-circle watermelon slice
      for (var r = 0; r < R; r++) {
        for (var c = 0; c < C; c++) {
          var dy = r - nr(0.34);
          var dx = c - cc;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dy >= 0 && dist <= S * 0.44) {
            if (dist >= S * 0.36) g[r][c] = 4;
            else if (dist >= S * 0.31) g[r][c] = 7;
            else g[r][c] = 1;
          }
        }
      }
      // Crisp symmetric seeds
      set(g, Math.round(nr(0.48)), Math.round(cc - S * 0.16), 8);
      set(g, Math.round(nr(0.48)), Math.round(cc + S * 0.16), 8);
      set(g, Math.round(nr(0.56)), Math.round(cc), 8);
      set(g, Math.round(nr(0.44)), Math.round(cc), 8);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'boba') {
      g = makeGrid(R, C, 10); // pastel pink backdrop
      drawBorder(g, 7);
      // Straw
      fillRect(g, nr(0.06), cc - 1, nr(0.28), cc, 6);
      // Lid
      fillRect(g, nr(0.24), nc(0.24), nr(0.30), nc(0.76), 7);
      // Milk tea cup
      for (var r = Math.round(nr(0.31)); r <= Math.round(nr(0.88)); r++) {
        var t = (r - nr(0.31)) / Math.max(1, nr(0.88) - nr(0.31));
        var hw = S * (0.25 - t * 0.06);
        for (var c = Math.round(cc - hw); c <= Math.round(cc + hw); c++) {
          set(g, r, c, r < nr(0.42) ? 7 : 3);
        }
      }
      // Tapioca pearls at bottom
      var pr = Math.round(nr(0.80));
      for (var pc = Math.round(cc - S * 0.14); pc <= Math.round(cc + S * 0.14); pc += 2) {
        set(g, pr, pc, 8);
        set(g, pr - 2, pc + 1, 8);
      }
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'ramen') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      // Chopsticks on top-right
      fillRect(g, nr(0.14), nc(0.44), nr(0.18), nc(0.86), 8);
      fillRect(g, nr(0.23), nc(0.48), nr(0.27), nc(0.86), 8);
      // Broth & noodles
      fillEllipse(g, nr(0.48), cc, S * 0.15, S * 0.36, 3);
      // Narutomaki & egg & scallion
      fillEllipse(g, nr(0.43), nc(0.36), S * 0.10, S * 0.10, 7);
      set(g, Math.round(nr(0.43)), Math.round(nc(0.36)), 10);
      fillEllipse(g, nr(0.44), nc(0.64), S * 0.10, S * 0.10, 7);
      set(g, Math.round(nr(0.44)), Math.round(nc(0.64)), 2);
      fillRect(g, nr(0.36), cc - 1, nr(0.42), cc + 1, 4);
      // Red ramen bowl
      for (var r = Math.round(nr(0.50)); r <= Math.round(nr(0.84)); r++) {
        var t = (r - nr(0.50)) / Math.max(1, nr(0.84) - nr(0.50));
        var hw = S * (0.38 - t * t * 0.18);
        for (var c = Math.round(cc - hw); c <= Math.round(cc + hw); c++) set(g, r, c, 1);
      }
      fillRect(g, nr(0.84), nc(0.32), nr(0.90), nc(0.68), 8);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'sushi') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      // Wooden sushi board
      fillRect(g, nr(0.76), nc(0.12), nr(0.86), nc(0.88), 8);
      // White rice pillow
      fillRect(g, nr(0.50), nc(0.20), nr(0.75), nc(0.80), 7);
      // Salmon topping
      fillEllipse(g, nr(0.44), cc, S * 0.18, S * 0.36, 2);
      // White fat stripes on salmon
      for (var s = -1; s <= 1; s++) {
        var sc = Math.round(cc + s * S * 0.16);
        set(g, Math.round(nr(0.36)), sc, 7);
        set(g, Math.round(nr(0.42)), sc + 1, 7);
      }
      // Nori seaweed belt in middle
      fillRect(g, nr(0.30), cc - 1, nr(0.75), cc + 1, 4);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'pizza') {
      g = makeGrid(R, C, 5); // sky blue backdrop
      drawBorder(g, 7);
      // Round pizza pie
      fillEllipse(g, cr, cc, S * 0.42, S * 0.42, 2);
      fillEllipse(g, cr, cc, S * 0.33, S * 0.33, 3);
      // Symmetric pepperoni
      var pts = [[-0.15, -0.14], [-0.15, 0.14], [0.15, -0.14], [0.15, 0.14], [0, 0]];
      for (var i = 0; i < pts.length; i++) {
        fillEllipse(g, cr + pts[i][0] * S, cc + pts[i][1] * S, S * 0.08, S * 0.08, 1);
      }
      // Basil leaves
      set(g, Math.round(cr - S * 0.22), Math.round(cc), 4);
      set(g, Math.round(cr + S * 0.22), Math.round(cc), 4);
      set(g, Math.round(cr), Math.round(cc - S * 0.22), 4);
      set(g, Math.round(cr), Math.round(cc + S * 0.22), 4);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'macaron') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      // 3 stacked colorful macarons (pink, mint-green, lemon)
      var tiers = [[0.24, 10], [0.50, 4], [0.76, 3]];
      for (var i = 0; i < tiers.length; i++) {
        var yr = nr(tiers[i][0]);
        var col = tiers[i][1];
        fillEllipse(g, yr - S * 0.05, cc, S * 0.08, S * 0.30, col);
        fillRect(g, yr - 0.5, nc(0.22), yr + 0.5, nc(0.78), 7);
        fillEllipse(g, yr + S * 0.06, cc, S * 0.07, S * 0.30, col);
      }
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'icecream') {
      g = makeGrid(R, C, 5);
      drawBorder(g, 7);
      // Waffle cone triangle
      for (var r = Math.round(nr(0.54)); r <= Math.round(nr(0.90)); r++) {
        var t = (r - nr(0.54)) / Math.max(1, nr(0.90) - nr(0.54));
        var hw = S * 0.24 * (1 - t);
        for (var c = Math.round(cc - hw); c <= Math.round(cc + hw); c++) set(g, r, c, 2);
      }
      // Scoops (pink & mint & cream)
      fillEllipse(g, nr(0.46), cc - S * 0.12, S * 0.15, S * 0.15, 9);
      fillEllipse(g, nr(0.46), cc + S * 0.12, S * 0.15, S * 0.15, 3);
      fillEllipse(g, nr(0.30), cc, S * 0.17, S * 0.18, 10);
      fillEllipse(g, nr(0.14), cc, S * 0.08, S * 0.08, 1);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'pancake') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      fillRect(g, nr(0.82), nc(0.12), nr(0.88), nc(0.88), 5);
      // 3 stacked golden pancakes
      fillEllipse(g, nr(0.74), cc, S * 0.10, S * 0.34, 2);
      fillEllipse(g, nr(0.58), cc, S * 0.10, S * 0.33, 3);
      fillEllipse(g, nr(0.42), cc, S * 0.10, S * 0.32, 2);
      // Chocolate syrup drip
      fillEllipse(g, nr(0.38), cc, S * 0.07, S * 0.22, 8);
      fillRect(g, nr(0.40), cc - 2, nr(0.56), cc - 1, 8);
      fillRect(g, nr(0.40), cc + 2, nr(0.52), cc + 2, 8);
      // Butter pat
      fillRect(g, nr(0.24), cc - 1, nr(0.33), cc + 1, 3);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'burger') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      // Top bun
      fillEllipse(g, nr(0.34), cc, S * 0.18, S * 0.34, 2);
      set(g, Math.round(nr(0.25)), Math.round(cc - 2), 7);
      set(g, Math.round(nr(0.23)), Math.round(cc), 7);
      set(g, Math.round(nr(0.25)), Math.round(cc + 2), 7);
      // Lettuce, tomato, cheese, patty, bottom bun
      fillRect(g, nr(0.44), nc(0.16), nr(0.50), nc(0.84), 4);
      fillRect(g, nr(0.51), nc(0.20), nr(0.56), nc(0.80), 1);
      fillRect(g, nr(0.57), nc(0.18), nr(0.62), nc(0.82), 3);
      fillRect(g, nr(0.63), nc(0.18), nr(0.72), nc(0.82), 8);
      fillRect(g, nr(0.73), nc(0.20), nr(0.84), nc(0.80), 2);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'matcha_roll') {
      g = makeGrid(R, C, 7);
      drawBorder(g, 10);
      fillEllipse(g, cr, cc, S * 0.38, S * 0.38, 4);
      fillEllipse(g, cr, cc, S * 0.27, S * 0.27, 7);
      fillEllipse(g, cr, cc, S * 0.18, S * 0.18, 4);
      fillEllipse(g, cr, cc, S * 0.10, S * 0.10, 1);
      // Little mint leaf top
      fillRect(g, nr(0.10), cc - 1, nr(0.15), cc + 1, 9);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'apple') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      fillEllipse(g, nr(0.58), cc - S * 0.12, S * 0.28, S * 0.22, 1);
      fillEllipse(g, nr(0.58), cc + S * 0.12, S * 0.28, S * 0.22, 1);
      // Stem & leaf
      fillRect(g, nr(0.16), cc, nr(0.32), cc, 8);
      fillEllipse(g, nr(0.22), cc + S * 0.14, S * 0.08, S * 0.12, 4);
      // Gloss highlight
      fillRect(g, nr(0.44), nc(0.30), nr(0.54), nc(0.34), 7);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'onigiri') {
      g = makeGrid(R, C, 3);
      drawBorder(g, 2);
      for (var r = Math.round(nr(0.16)); r <= Math.round(nr(0.84)); r++) {
        var t = (r - nr(0.16)) / Math.max(1, nr(0.84) - nr(0.16));
        var hw = S * (0.06 + t * 0.34);
        for (var c = Math.round(cc - hw); c <= Math.round(cc + hw); c++) set(g, r, c, 7);
      }
      // Nori seaweed base
      fillRect(g, nr(0.62), nc(0.32), nr(0.84), nc(0.68), 8);
      // Cute pink umeboshi center
      fillEllipse(g, nr(0.45), cc, S * 0.09, S * 0.09, 1);
      return compactPalette(g, FOOD_PAL);
    }

    if (kind === 'pudding') {
      g = makeGrid(R, C, 9);
      drawBorder(g, 7);
      fillRect(g, nr(0.80), nc(0.14), nr(0.88), nc(0.86), 5);
      // Custard dome
      for (var r = Math.round(nr(0.30)); r <= Math.round(nr(0.79)); r++) {
        var t = (r - nr(0.30)) / Math.max(1, nr(0.79) - nr(0.30));
        var hw = S * (0.20 + t * 0.16);
        for (var c = Math.round(cc - hw); c <= Math.round(cc + hw); c++) {
          set(g, r, c, r < nr(0.44) ? 8 : 3);
        }
      }
      // Cherry on top
      fillEllipse(g, nr(0.22), cc, S * 0.09, S * 0.09, 1);
      return compactPalette(g, FOOD_PAL);
    }

    // cherry_tart
    g = makeGrid(R, C, 9);
    drawBorder(g, 7);
    fillRect(g, nr(0.56), nc(0.18), nr(0.84), nc(0.82), 2);
    fillRect(g, nr(0.44), nc(0.22), nr(0.58), nc(0.78), 7);
    fillEllipse(g, nr(0.34), cc - S * 0.14, S * 0.12, S * 0.12, 1);
    fillEllipse(g, nr(0.34), cc + S * 0.14, S * 0.12, S * 0.12, 1);
    fillRect(g, nr(0.18), cc - 1, nr(0.24), cc + 1, 4);
    return compactPalette(g, FOOD_PAL);
  }

  var FOOD_CATALOG = [
    ['草莓蛋糕', 'strawberry_cake'],
    ['黃金可頌', 'croissant'],
    ['糖霜甜甜圈', 'donut'],
    ['杯子蛋糕', 'cupcake'],
    ['多汁西瓜', 'watermelon'],
    ['珍珠奶茶', 'boba'],
    ['日式拉麵', 'ramen'],
    ['鮭魚壽司', 'sushi'],
    ['義式披薩', 'pizza'],
    ['馬卡龍塔', 'macaron'],
    ['霜淇淋甜筒', 'icecream'],
    ['焦糖鬆餅', 'pancake'],
    ['起司漢堡', 'burger'],
    ['抹茶捲蛋糕', 'matcha_roll'],
    ['紅彤彤蘋果', 'apple'],
    ['海苔飯糰', 'onigiri'],
    ['焦糖布丁', 'pudding'],
    ['櫻桃奶油塔', 'cherry_tart']
  ];

  // =========================================================================
  // FAMILY B: MATHEMATICALLY 4-WAY SYMMETRICAL ART (Fireworks / Kaleidoscope / Mandala)
  // Guaranteed: grid[r][c] === grid[r][C-1-c] === grid[R-1-r][c]
  // =========================================================================
  function drawSymmetrical(patternIdx, palIdx, R, C) {
    var pObj = SYM_PALETTES[palIdx % SYM_PALETTES.length];
    var g = makeGrid(R, C, 1);
    var cr = (R - 1) / 2, cc = (C - 1) / 2;
    var maxR = Math.min(R, C) / 2;
    var kind = patternIdx % 12;

    for (var r = 0; r < R; r++) {
      for (var c = 0; c < C; c++) {
        var dy = Math.abs(r - cr);
        var dx = Math.abs(c - cc);
        var dist = Math.sqrt(dx * dx + dy * dy) / maxR;
        var man = (dx + dy) / maxR;
        var cheb = Math.max(dx, dy) / maxR;
        var ang = Math.atan2(dy, dx); // 0..PI/2

        if (kind === 0) {
          // 綻放煙火 (Blooming Firework Starburst)
          var ray = Math.abs(Math.sin(ang * 4));
          if (dist < 0.22) g[r][c] = 6;
          else if (dist < 0.36) g[r][c] = 2;
          else if (ray < 0.24 && dist < 0.92) g[r][c] = dist < 0.62 ? 2 : 3;
          else if (Math.abs(dist - 0.56) < 0.10) g[r][c] = 4;
          else if (Math.abs(dist - 0.80) < 0.09) g[r][c] = 5;
          else if (cheb > 0.82 && man > 1.42) g[r][c] = 2;
          else g[r][c] = 1;
        } else if (kind === 1) {
          // 寶石萬花筒花磚 (Jewel Kaleidoscope Azulejo Tile)
          if (cheb > 0.88) g[r][c] = ((Math.round(dx) + Math.round(dy)) % 2 === 0) ? 2 : 1;
          else if (man < 0.34) g[r][c] = 6;
          else if (man < 0.60) g[r][c] = 3;
          else if (man < 0.88) g[r][c] = 4;
          else if (cheb < 0.72) g[r][c] = 2;
          else if (man < 1.32) g[r][c] = 5;
          else g[r][c] = 1;
        } else if (kind === 2) {
          // 聖母院玫瑰窗 (Cathedral Rose-Window Mandala)
          var petal = dist + 0.16 * Math.cos(ang * 8);
          if (dist < 0.20) g[r][c] = 2;
          else if (petal < 0.44) g[r][c] = 3;
          else if (petal < 0.66) g[r][c] = 4;
          else if (petal < 0.88) g[r][c] = 5;
          else if (cheb > 0.88) g[r][c] = 2;
          else g[r][c] = 1;
        } else if (kind === 3) {
          // 皇家八芒星磚 (Royal 8-Point Star Tile)
          var star = Math.min(cheb * 1.15, man * 0.82);
          if (star < 0.25) g[r][c] = 6;
          else if (star < 0.48) g[r][c] = 2;
          else if (star < 0.72) g[r][c] = 3;
          else if (star < 0.92) g[r][c] = 4;
          else g[r][c] = (dx + dy) > maxR * 1.45 ? 5 : 1;
        } else if (kind === 4) {
          // 彩繪十字花磚 (Portuguese Cross Mosaic)
          var onAxis = dx < maxR * 0.22 || dy < maxR * 0.22;
          var onDiag = Math.abs(dx - dy) < maxR * 0.22;
          if (dist < 0.24) g[r][c] = 2;
          else if (onAxis) g[r][c] = dist < 0.65 ? 3 : 6;
          else if (onDiag) g[r][c] = 4;
          else if (cheb > 0.84) g[r][c] = 5;
          else g[r][c] = 1;
        } else if (kind === 5) {
          // 琉璃蓮花曼陀羅 (Lotus Stained-Glass Mandala)
          var lotus = dist - 0.14 * Math.abs(Math.sin(ang * 4));
          if (dist < 0.18) g[r][c] = 6;
          else if (lotus < 0.32) g[r][c] = 2;
          else if (lotus < 0.54) g[r][c] = 5;
          else if (lotus < 0.76) g[r][c] = 3;
          else if (cheb > 0.88) g[r][c] = 4;
          else g[r][c] = 1;
        } else if (kind === 6) {
          // 雙環慶典煙火 (Double-Ring Celebration Fireworks)
          var spoke = Math.abs(Math.sin(ang * 6)) < 0.22;
          if (dist < 0.22) g[r][c] = 2;
          else if (Math.abs(dist - 0.42) < 0.11) g[r][c] = 3;
          else if (Math.abs(dist - 0.74) < 0.11) g[r][c] = 4;
          else if (spoke && dist < 0.90) g[r][c] = 6;
          else if (cheb > 0.86) g[r][c] = 5;
          else g[r][c] = 1;
        } else if (kind === 7) {
          // 菱格萬花筒 (Concentric Diamond Kaleidoscope)
          var band = Math.floor(man * 3.8);
          var mapB = [6, 2, 3, 4, 5, 1, 2];
          g[r][c] = mapB[band % mapB.length];
        } else if (kind === 8) {
          // 幸運四葉花磚 (Lucky Four-Leaf Clover Tile)
          var cDist = Math.sqrt(Math.pow(dx - maxR * 0.42, 2) + Math.pow(dy - maxR * 0.42, 2)) / maxR;
          if (dist < 0.24) g[r][c] = 2;
          else if (cDist < 0.34) g[r][c] = 5;
          else if (cDist < 0.48) g[r][c] = 6;
          else if (dx < maxR * 0.18 || dy < maxR * 0.18) g[r][c] = 3;
          else if (cheb > 0.86) g[r][c] = 4;
          else g[r][c] = 1;
        } else if (kind === 9) {
          // 糖果彩虹方磚 (Candy Concentric Squares)
          var sq = Math.floor(cheb * 5.2);
          var mapS = [6, 2, 3, 4, 5, 1];
          g[r][c] = (Math.abs(dx - dy) < 0.9 && cheb > 0.25 && cheb < 0.85) ? 6 : mapS[sq % mapS.length];
        } else if (kind === 10) {
          // 星塵萬花筒 (Stardust Kaleidoscope)
          var wave = Math.sin(dx * 0.85) + Math.sin(dy * 0.85);
          if (dist < 0.22) g[r][c] = 6;
          else if (wave > 0.9) g[r][c] = 2;
          else if (wave > 0.2) g[r][c] = 3;
          else if (wave > -0.45) g[r][c] = 4;
          else if (wave > -1.1) g[r][c] = 5;
          else g[r][c] = 1;
        } else {
          // 寶石花冠窗 (Jeweled Medallion Rosette)
          var rWave = dist + 0.12 * Math.sin(ang * 4);
          if (dist < 0.22) g[r][c] = 3;
          else if (rWave < 0.46) g[r][c] = 6;
          else if (rWave < 0.70) g[r][c] = 2;
          else if (rWave < 0.92) g[r][c] = 4;
          else if (man > 1.48) g[r][c] = 5;
          else g[r][c] = 1;
        }
      }
    }
    enforce4WaySymmetry(g);
    return compactPalette(g, pObj.pal);
  }

  var SYM_NAMES = [
    '綻放煙火', '寶石萬花筒花磚', '聖母院玫瑰窗', '皇家八芒星磚',
    '彩繪十字花磚', '琉璃蓮花曼陀羅', '雙環慶典煙火', '菱格萬花筒',
    '幸運四葉花磚', '糖果彩虹方磚', '星塵萬花筒', '寶石花冠窗'
  ];

  // =========================================================================
  // FAMILY C: 9 WORLD-FAMOUS PAINTINGS (世界名畫, crisp even at 12x12..16x16)
  // =========================================================================
  function drawMasterpiece(kind, R, C) {
    var g;
    function nr(t) { return t * (R - 1); }
    function nc(t) { return t * (C - 1); }

    if (kind === 'starry_night') {
      var pal = { 1: '#1D3557', 2: '#2B6CB0', 3: '#63B3ED', 4: '#FFD43B', 5: '#FFF3B0', 6: '#1F2937', 7: '#2E7D32' };
      g = makeGrid(R, C, 1);
      // Swirling cobalt sky bands
      for (var r = 0; r < Math.round(nr(0.70)); r++) {
        for (var c = 0; c < C; c++) {
          var wave = Math.sin(c * 0.55 + r * 0.4) + Math.cos(r * 0.6);
          if (wave > 0.75) g[r][c] = 3;
          else if (wave > -0.15) g[r][c] = 2;
        }
      }
      // Rolling dark-blue/green hills & village at bottom
      for (var c = 0; c < C; c++) {
        var hillR = Math.round(nr(0.72 + 0.05 * Math.sin(c * 0.5)));
        for (var r = hillR; r < R; r++) g[r][c] = r < nr(0.84) ? 7 : 6;
      }
      // Lit golden village windows & church spire
      fillRect(g, nr(0.70), nc(0.56), nr(0.88), nc(0.59), 6);
      set(g, Math.round(nr(0.88)), Math.round(nc(0.42)), 4);
      set(g, Math.round(nr(0.88)), Math.round(nc(0.68)), 4);
      set(g, Math.round(nr(0.86)), Math.round(nc(0.82)), 4);
      // Glowing yellow crescent moon top-right
      fillEllipse(g, nr(0.18), nc(0.82), R * 0.14, C * 0.14, 5);
      fillEllipse(g, nr(0.18), nc(0.82), R * 0.09, C * 0.09, 4);
      // Haloed stars
      var stars = [[0.20, 0.36], [0.40, 0.54], [0.16, 0.58], [0.46, 0.80]];
      for (var i = 0; i < stars.length; i++) {
        var sr = Math.round(nr(stars[i][0])), sc = Math.round(nc(stars[i][1]));
        set(g, sr, sc, 4);
        set(g, sr - 1, sc, 5); set(g, sr + 1, sc, 5); set(g, sr, sc - 1, 5); set(g, sr, sc + 1, 5);
      }
      // Iconic tall dark cypress tree on left
      for (var r = Math.round(nr(0.14)); r < R; r++) {
        var t = (r - nr(0.14)) / Math.max(1, R - nr(0.14));
        var cx = nc(0.18) + Math.sin(t * 5) * 0.6;
        var hw = 0.5 + t * (C * 0.09);
        for (var c = Math.round(cx - hw); c <= Math.round(cx + hw); c++) set(g, r, c, 6);
      }
      return compactPalette(g, pal);
    }

    if (kind === 'sunflowers') {
      var pal = { 1: '#67E8F9', 2: '#FFF6DC', 3: '#FFD43B', 4: '#F97316', 5: '#5C3317', 6: '#22C55E', 7: '#D97706' };
      g = makeGrid(R, C, 1);
      // Warm table bottom
      fillRect(g, nr(0.76), 0, R - 1, C - 1, 7);
      // Two-tone vase
      fillEllipse(g, nr(0.72), nc(0.50), R * 0.19, C * 0.22, 2);
      fillRect(g, nr(0.72), nc(0.32), nr(0.88), nc(0.68), 3);
      // Green stems
      fillRect(g, nr(0.36), nc(0.48), nr(0.60), nc(0.52), 6);
      fillRect(g, nr(0.42), nc(0.34), nr(0.58), nc(0.40), 6);
      fillRect(g, nr(0.42), nc(0.60), nr(0.58), nc(0.66), 6);
      // 5 radiant sunflower blooms
      var blooms = [[0.22, 0.50, 0.16], [0.34, 0.26, 0.14], [0.34, 0.74, 0.14], [0.46, 0.42, 0.13], [0.46, 0.60, 0.13]];
      for (var i = 0; i < blooms.length; i++) {
        var br = nr(blooms[i][0]), bc = nc(blooms[i][1]), rad = Math.min(R, C) * blooms[i][2];
        fillEllipse(g, br, bc, rad, rad, i % 2 === 0 ? 3 : 4);
        fillEllipse(g, br, bc, rad * 0.48, rad * 0.48, 5);
      }
      return compactPalette(g, pal);
    }

    if (kind === 'great_wave') {
      var pal = { 1: '#FFF4DC', 2: '#1E3A8A', 3: '#3B82F6', 4: '#93C5FD', 5: '#FFFFFF', 6: '#D97706' };
      g = makeGrid(R, C, 1); // warm cream sky
      // Pale horizon band
      fillRect(g, nr(0.52), 0, nr(0.66), C - 1, 4);
      // Mt. Fuji in lower right
      for (var r = Math.round(nr(0.54)); r <= Math.round(nr(0.80)); r++) {
        var t = (r - nr(0.54)) / Math.max(1, nr(0.80) - nr(0.54));
        var hw = t * C * 0.22;
        for (var c = Math.round(nc(0.76) - hw); c <= Math.round(nc(0.76) + hw); c++) {
          set(g, r, c, t < 0.34 ? 5 : 2);
        }
      }
      // Deep Prussian blue sea at bottom
      fillRect(g, nr(0.76), 0, R - 1, C - 1, 2);
      // Iconic curling wave sweeping from left up and curling right
      for (var r = 0; r < R; r++) {
        for (var c = 0; c < C; c++) {
          var dy = (r - nr(0.58)) / (R * 0.44);
          var dx = (c - nc(0.32)) / (C * 0.42);
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d <= 1.0 && !(r < nr(0.52) && c > nc(0.58))) {
            if (d > 0.78 && r < nr(0.55)) g[r][c] = 5; // white foam crest
            else if (d > 0.56) g[r][c] = 3;
            else if (r > nr(0.46)) g[r][c] = 2;
          }
        }
      }
      // Carve hollow under the curl
      fillEllipse(g, nr(0.50), nc(0.52), R * 0.16, C * 0.14, 1);
      // Foam claws
      set(g, Math.round(nr(0.24)), Math.round(nc(0.56)), 5);
      set(g, Math.round(nr(0.30)), Math.round(nc(0.62)), 5);
      set(g, Math.round(nr(0.18)), Math.round(nc(0.48)), 5);
      // Small wooden boat
      fillRect(g, nr(0.82), nc(0.26), nr(0.86), nc(0.46), 6);
      return compactPalette(g, pal);
    }

    if (kind === 'pearl_earring') {
      var pal = { 1: '#1E1B2E', 2: '#2563EB', 3: '#FBBF24', 4: '#FDE4C8', 5: '#FFFFFF', 6: '#B45309' };
      g = makeGrid(R, C, 1); // dark studio backdrop
      // Ochre coat / shoulders
      fillEllipse(g, nr(0.92), nc(0.54), R * 0.28, C * 0.36, 6);
      // White collar
      fillRect(g, nr(0.68), nc(0.38), nr(0.76), nc(0.52), 5);
      // Golden turban drape flowing down right-back
      fillRect(g, nr(0.34), nc(0.62), nr(0.78), nc(0.80), 3);
      // Royal blue turban wrapping head
      fillEllipse(g, nr(0.30), nc(0.52), R * 0.20, C * 0.24, 2);
      // Warm face profile
      fillEllipse(g, nr(0.46), nc(0.42), R * 0.18, C * 0.15, 4);
      // Dark eye & subtle feature
      set(g, Math.round(nr(0.43)), Math.round(nc(0.36)), 1);
      // Iconic gleaming white pearl earring!
      fillEllipse(g, nr(0.58), nc(0.56), Math.max(1, R * 0.06), Math.max(1, C * 0.06), 5);
      return compactPalette(g, pal);
    }

    if (kind === 'water_lilies') {
      var pal = { 1: '#0EA5E9', 2: '#2DD4BF', 3: '#16A34A', 4: '#86EFAC', 5: '#FF75B5', 6: '#FFF8E7' };
      g = makeGrid(R, C, 1);
      // Shimmering teal water reflections
      for (var r = 0; r < R; r++) {
        for (var c = 0; c < C; c++) {
          if ((r + Math.floor(c / 2)) % 3 === 0) g[r][c] = 2;
        }
      }
      // Arched green Japanese bridge across upper third
      for (var c = 0; c < C; c++) {
        var arch = nr(0.28) - Math.sin((c / (C - 1)) * Math.PI) * R * 0.14;
        fillRect(g, arch, c, arch + R * 0.10, c, 4);
        set(g, Math.round(arch), c, 3);
      }
      // Lush lily pads & pink/white blossoms
      var pads = [[0.56, 0.24], [0.64, 0.68], [0.80, 0.34], [0.84, 0.78], [0.54, 0.80], [0.74, 0.52]];
      for (var i = 0; i < pads.length; i++) {
        var pr = nr(pads[i][0]), pc = nc(pads[i][1]);
        fillEllipse(g, pr, pc, R * 0.08, C * 0.12, 3);
        set(g, Math.round(pr - 1), Math.round(pc), i % 2 === 0 ? 5 : 6);
      }
      return compactPalette(g, pal);
    }

    if (kind === 'mona_lisa') {
      var pal = { 1: '#FDE68A', 2: '#2DD4BF', 3: '#15803D', 4: '#3B2314', 5: '#FCD9B6', 6: '#B45309' };
      g = makeGrid(R, C, 1); // golden sky
      fillRect(g, nr(0.26), 0, nr(0.56), C - 1, 2); // misty teal hills
      fillRect(g, nr(0.56), 0, R - 1, C - 1, 3); // deep valley
      // Dark gown & shawl
      fillEllipse(g, nr(0.90), nc(0.50), R * 0.32, C * 0.34, 4);
      fillRect(g, nr(0.68), nc(0.24), nr(0.92), nc(0.36), 6);
      // Dark hair framing face
      fillEllipse(g, nr(0.36), nc(0.50), R * 0.24, C * 0.24, 4);
      // Luminous oval face & neck
      fillEllipse(g, nr(0.36), nc(0.50), R * 0.16, C * 0.13, 5);
      fillRect(g, nr(0.50), nc(0.44), nr(0.60), nc(0.56), 5);
      // Eyes
      set(g, Math.round(nr(0.34)), Math.round(nc(0.44)), 4);
      set(g, Math.round(nr(0.34)), Math.round(nc(0.56)), 4);
      // Folded hands
      fillRect(g, nr(0.78), nc(0.38), nr(0.86), nc(0.62), 5);
      return compactPalette(g, pal);
    }

    if (kind === 'the_scream') {
      var pal = { 1: '#EF4444', 2: '#F97316', 3: '#FACC15', 4: '#1E3A8A', 5: '#92400E', 6: '#1F2937', 7: '#FDE68A' };
      g = makeGrid(R, C, 1);
      // Fiery wavy sunset sky
      for (var r = 0; r < Math.round(nr(0.46)); r++) {
        for (var c = 0; c < C; c++) {
          var w = r + Math.sin(c * 0.6) * 1.1;
          g[r][c] = w < nr(0.16) ? 1 : w < nr(0.30) ? 2 : 3;
        }
      }
      // Deep cobalt fjord
      fillRect(g, nr(0.44), 0, R - 1, C - 1, 4);
      // Diagonal wooden bridge railing from left-mid to bottom-right
      for (var r = Math.round(nr(0.46)); r < R; r++) {
        for (var c = 0; c < C; c++) {
          if (r > nr(0.45) + c * 0.45) g[r][c] = 5;
        }
      }
      // Iconic dark figure & pale screaming head in center
      fillEllipse(g, nr(0.82), nc(0.50), R * 0.22, C * 0.16, 6);
      fillEllipse(g, nr(0.54), nc(0.50), R * 0.13, C * 0.10, 7);
      set(g, Math.round(nr(0.58)), Math.round(nc(0.50)), 6); // mouth
      return compactPalette(g, pal);
    }

    if (kind === 'mondrian') {
      var pal = { 1: '#FFF8EB', 2: '#1F2937', 3: '#EF4444', 4: '#FACC15', 5: '#2563EB' };
      g = makeGrid(R, C, 1);
      var r1 = Math.round(nr(0.36)), r2 = Math.round(nr(0.72));
      var c1 = Math.round(nc(0.32)), c2 = Math.round(nc(0.72));
      // Bold color blocks
      fillRect(g, 0, 0, r1 - 1, c1 - 1, 4);       // yellow top-left
      fillRect(g, 0, c1 + 1, r2 - 1, C - 1, 3);   // big red upper-right
      fillRect(g, r2 + 1, 0, R - 1, c1 - 1, 5);   // cobalt blue bottom-left
      fillRect(g, r2 + 1, c2 + 1, R - 1, C - 1, 4); // yellow bottom-right
      // Crisp black Mondrian grid lines
      fillRect(g, r1, 0, r1, c1, 2);
      fillRect(g, r2, 0, r2, C - 1, 2);
      fillRect(g, 0, c1, R - 1, c1, 2);
      fillRect(g, r2, c2, R - 1, c2, 2);
      return compactPalette(g, pal);
    }

    // cafe_terrace
    var palC = { 1: '#1E3A8A', 2: '#3B82F6', 3: '#FACC15', 4: '#F97316', 5: '#FFF8DC', 6: '#374151' };
    g = makeGrid(R, C, 1); // starry night sky
    // Right-side dark building
    fillRect(g, nr(0.32), nc(0.78), R - 1, C - 1, 6);
    // Cobblestone terrace bottom
    fillRect(g, nr(0.68), 0, R - 1, nc(0.77), 2);
    fillRect(g, nr(0.68), 0, R - 1, nc(0.48), 3);
    // Glowing golden cafe awning & warm wall on left
    fillRect(g, nr(0.18), 0, nr(0.68), nc(0.48), 3);
    fillRect(g, nr(0.18), 0, nr(0.34), nc(0.54), 4);
    // Warm lit lantern & tables
    fillEllipse(g, nr(0.44), nc(0.30), R * 0.09, C * 0.09, 5);
    fillRect(g, nr(0.56), nc(0.14), nr(0.66), nc(0.24), 6);
    fillRect(g, nr(0.56), nc(0.32), nr(0.66), nc(0.42), 6);
    // Bright stars in cobalt sky
    set(g, Math.round(nr(0.12)), Math.round(nc(0.64)), 3);
    set(g, Math.round(nr(0.18)), Math.round(nc(0.84)), 5);
    set(g, Math.round(nr(0.28)), Math.round(nc(0.70)), 3);
    return compactPalette(g, palC);
  }

  var MASTERPIECE_CATALOG = [
    ['世界名畫·星夜', 'starry_night'],
    ['世界名畫·向日葵', 'sunflowers'],
    ['世界名畫·神奈川沖浪裏', 'great_wave'],
    ['世界名畫·蒙德里安構成', 'mondrian'],
    ['世界名畫·莫內睡蓮', 'water_lilies'],
    ['世界名畫·戴珍珠耳環的少女', 'pearl_earring'],
    ['世界名畫·吶喊', 'the_scream'],
    ['世界名畫·蒙娜麗莎', 'mona_lisa'],
    ['世界名畫·夜晚露天咖啡座', 'cafe_terrace']
  ];


  // ===== v25.6.0: Harmonious 3-Shade Gradient Palettes (incl. Pure White + Soft Gray) & Onion Surrounded-Star Boards =====
  var GRADIENT_FAMILIES = {
    green: {
      name: '三階抹茶綠',
      shades: ['#1B5E37', '#43A864', '#A8E6B4'],
      accent: ['#7C3AED', '#C084FC', '#F3E8FF'],
      mono:   ['#6E7785', '#C6CCD5', '#FFFFFF'],
      star:   '#FFD43B'
    },
    blue: {
      name: '三階星夜藍',
      shades: ['#1A3680', '#3B82F6', '#A5D8FF'],
      accent: ['#B45309', '#F59E0B', '#FDE68A'],
      mono:   ['#6E7785', '#C6CCD5', '#FFFFFF'],
      star:   '#FFE066'
    },
    pink: {
      name: '三階玫瑰粉',
      shades: ['#9B113B', '#EC487A', '#FBC4D6'],
      accent: ['#14532D', '#22C55E', '#BBF7D0'],
      mono:   ['#6E7785', '#C6CCD5', '#FFFFFF'],
      star:   '#FFF2B2'
    },
    gold: {
      name: '三階焦糖金',
      shades: ['#783F12', '#D4872C', '#F7D799'],
      accent: ['#1E3A8A', '#3B82F6', '#BFDBFE'],
      mono:   ['#6E7785', '#C6CCD5', '#FFFFFF'],
      star:   '#FFF9E0'
    },
    mono: {
      name: '純白淺灰',
      shades: ['#5E6673', '#BFC6D0', '#FFFFFF'],
      accent: ['#1D4ED8', '#60A5FA', '#FF5C8A'],
      mono:   ['#2E3440', '#94A3B8', '#F8FAFC'],
      star:   '#FFC93C'
    }
  };

  // Rich 8-10 color harmonious 3-shade symmetrical palettes for Lv.46-200 & High Difficulty
  var RICH_SYM_PALETTES = [
    { name: '抹茶星夜', pal: { 1: '#1B5E37', 2: '#43A864', 3: '#A8E6B4', 4: '#1E3A8A', 5: '#3B82F6', 6: '#A5D8FF', 7: '#FFFFFF', 8: '#BFC6D0', 9: '#FFD43B', 10: '#5E6673' } },
    { name: '玫瑰金秋', pal: { 1: '#9B113B', 2: '#EC487A', 3: '#FBC4D6', 4: '#783F12', 5: '#D4872C', 6: '#F7D799', 7: '#FFFFFF', 8: '#BFC6D0', 9: '#22C55E', 10: '#5E6673' } },
    { name: '極光琉璃', pal: { 1: '#1A3680', 2: '#3B82F6', 3: '#A5D8FF', 4: '#5B21B6', 5: '#A855F7', 6: '#E9D5FF', 7: '#FFFFFF', 8: '#BFC6D0', 9: '#FACC15', 10: '#EC487A' } },
    { name: '翡翠白瓷', pal: { 1: '#14532D', 2: '#22C55E', 3: '#A7F3D0', 4: '#5E6673', 5: '#BFC6D0', 6: '#FFFFFF', 7: '#B45309', 8: '#F59E0B', 9: '#FDE68A', 10: '#EF4444' } },
    { name: '櫻花茶屋', pal: { 1: '#881337', 2: '#F43F5E', 3: '#FECDD3', 4: '#1B5E37', 5: '#43A864', 6: '#A8E6B4', 7: '#FFFFFF', 8: '#BFC6D0', 9: '#FBBF24', 10: '#783F12' } },
    { name: '藍瓷向日葵', pal: { 1: '#1E3A8A', 2: '#3B82F6', 3: '#93C5FD', 4: '#854D0E', 5: '#EAB308', 6: '#FEF08A', 7: '#FFFFFF', 8: '#BFC6D0', 9: '#10B981', 10: '#F97316' } }
  ];

  var STAR_FAM_ORDER = ['green', 'blue', 'pink', 'mono', 'gold'];

  function drawSurroundedStar(family, R, C, targetColors) {
    var fam = GRADIENT_FAMILIES[family] || GRADIENT_FAMILIES.green;
    var want = targetColors || 6;
    var g = makeGrid(R, C, 1);
    var cr = (R - 1) / 2, cc = (C - 1) / 2;
    var maxD = Math.max(cr, cc);
    for (var r = 0; r < R; r++) {
      for (var c = 0; c < C; c++) {
        var dy = r - cr, dx = c - cc;
        var adx = Math.abs(dx), ady = Math.abs(dy);
        var d = Math.pow(Math.pow(adx, 2.5) + Math.pow(ady, 2.5), 1 / 2.5) / maxD;
        var v;
        if (want >= 8) {
          var isCorner = (adx > maxD * 0.52 && ady > maxD * 0.52);
          var isAxis = (adx < maxD * 0.24 || ady < maxD * 0.24);
          if (d > 0.88) v = isCorner ? 6 : 1;
          else if (d > 0.72) v = isCorner ? 7 : (isAxis ? 2 : 1);
          else if (d > 0.56) v = isAxis ? 8 : 2;
          else v = 3;
        } else if (want >= 6) {
          var isC6 = (adx > maxD * 0.58 && ady > maxD * 0.58);
          if (d > 0.84) v = isC6 ? 6 : 1;
          else if (d > 0.64) v = isC6 ? 7 : 2;
          else v = 3;
        } else {
          if (d > 0.80) v = 1;
          else if (d > 0.60) v = 2;
          else v = 3;
        }
        var ang = Math.atan2(dy, dx) + Math.PI / 2;
        var rad = Math.sqrt(dx * dx + dy * dy) / (maxD * 0.54);
        var k = ((ang % (2 * Math.PI / 5)) + 2 * Math.PI / 5) % (2 * Math.PI / 5);
        var tri = Math.abs(k - Math.PI / 5) / (Math.PI / 5);
        var starR = 0.42 + 0.58 * Math.pow(tri, 1.3);
        if (rad <= starR) v = 5;
        else if (rad <= starR + 0.18 && d <= 0.64) v = 4;
        g[r][c] = v;
      }
    }
    enforce4WaySymmetry(g);
    var raw = {
      1: fam.shades[0],
      2: fam.shades[1],
      3: fam.shades[2],
      4: fam.accent[0],
      5: fam.star,
      6: fam.mono[0],
      7: fam.mono[1],
      8: fam.mono[2],
      9: fam.accent[1]
    };
    if (want >= 9) {
      for (var rr = 1; rr < R - 1; rr++) {
        for (var cc2 = 1; cc2 < C - 1; cc2++) {
          if (g[rr][cc2] === 3 && ((Math.abs(rr - cr) + Math.abs(cc2 - cc)) < maxD * 0.72) && (Math.abs(rr - cr) > 1.2 && Math.abs(cc2 - cc) > 1.2)) {
            g[rr][cc2] = 9;
          }
        }
      }
      enforce4WaySymmetry(g);
    }
    var out = compactPalette(g, raw);
    out.name = fam.name + '·包圍星星';
    return out;
  }

  function drawRichSymmetrical(variant, palIdx, R, C, wantColors) {
    var pObj = RICH_SYM_PALETTES[palIdx % RICH_SYM_PALETTES.length];
    var g = makeGrid(R, C, 1);
    var cr = (R - 1) / 2, cc = (C - 1) / 2;
    var maxR = Math.max(cr, cc);
    var maxC = Math.max(8, Math.min(10, wantColors || 8));
    for (var r = 0; r < R; r++) {
      for (var c = 0; c < C; c++) {
        var dy = r - cr, dx = c - cc;
        var adx = Math.abs(dx) / maxR, ady = Math.abs(dy) / maxR;
        var dist = Math.sqrt(adx * adx + ady * ady);
        var cheb = Math.max(adx, ady);
        var man = (adx + ady) * 0.5;
        var ang = Math.atan2(dy, dx);
        var v = 1;
        var k = variant % 4;
        if (k === 0) {
          var petal = Math.abs(Math.cos(4 * ang));
          if (cheb > 0.88) v = (man > 0.72) ? 7 : 1;
          else if (dist > 0.78) v = (petal > 0.55) ? 4 : 2;
          else if (dist > 0.58) v = (petal > 0.50) ? 5 : 3;
          else if (dist > 0.36) v = (petal > 0.45) ? 8 : 6;
          else if (dist > 0.16) v = 9;
          else v = maxC >= 10 ? 10 : 7;
        } else if (k === 1) {
          var ring = Math.floor(man * 6);
          var diag = Math.abs(adx - ady) < 0.14;
          var axis = adx < 0.13 || ady < 0.13;
          if (cheb > 0.88) v = (diag ? 8 : 1);
          else if (ring >= 4) v = axis ? 4 : 2;
          else if (ring === 3) v = diag ? 5 : 3;
          else if (ring === 2) v = axis ? 7 : 6;
          else if (ring === 1) v = 9;
          else v = maxC >= 10 ? 10 : 7;
        } else if (k === 2) {
          var ray = Math.abs(Math.sin(4 * ang));
          if (cheb > 0.88) v = (ray > 0.75) ? 8 : 1;
          else if (dist > 0.74) v = (ray > 0.55) ? 4 : 2;
          else if (dist > 0.52) v = (ray > 0.48) ? 5 : 3;
          else if (dist > 0.30) v = (ray > 0.45) ? 6 : 7;
          else if (dist > 0.14) v = 9;
          else v = maxC >= 10 ? 10 : 7;
        } else {
          if (cheb > 0.88) v = 1;
          else if (adx < 0.13 || ady < 0.13) v = (dist < 0.36) ? 9 : (dist < 0.66 ? 7 : 8);
          else if (Math.abs(adx - ady) < 0.13) v = (dist < 0.48) ? 6 : 4;
          else if (dist > 0.68) v = 2;
          else if (dist > 0.42) v = 3;
          else v = (maxC >= 10 && dist < 0.25) ? 10 : 5;
        }
        g[r][c] = Math.min(maxC, v);
      }
    }
    enforce4WaySymmetry(g);
    var out = compactPalette(g, pObj.pal);
    var vNames = ['萬花筒花磚', '彩繪菱格窗', '雙環綻放煙火', '彩繪玻璃花窗'];
    out.name = pObj.name + '·' + vNames[variant % vNames.length];
    return out;
  }

  // Unified board picker for any level ID (1..200 and Endless 201+)
  // Strictly caps grid dimensions at MAX 16x16 for elder-friendly big readable tiles!
  // Progressive color ramp: Lv.1-15 (4-5 colors), Lv.16-45 (6-7 colors), Lv.46-200 (8-10 colors)
  function getBoardSpec(id) {
    var R, C;
    if (id <= 2) { R = 10; C = 10; }
    else if (id <= 6) { R = 11; C = 11; }
    else if (id <= 10) { R = 12; C = 12; }
    else if (id <= 25) { R = 13; C = 13; }
    else if (id <= 60) { R = 14; C = 14; }
    else if (id <= 120) { R = 15; C = 15; }
    else { R = 16; C = 16; }

    var mod = id % 10;

    // Lv.1..5: Iconic crisp foods
    if (id <= 5) {
      var f0 = FOOD_CATALOG[(id - 1) % FOOD_CATALOG.length];
      var artF0 = drawFood(f0[1], R, C);
      return { name: f0[0], family: 'food', artKey: f0[1], grid: artF0.grid, palette: artF0.palette };
    }

    // Curated World Masterpieces on early Super Hard milestones (Lv.10, 20, 30, 40)
    var mpMilestones = {
      10: 0, 20: 1, 30: 2, 40: 4, 50: 5, 60: 6, 70: 7, 80: 8, 90: 3,
      100: 0, 110: 1, 120: 2, 130: 4, 140: 5, 150: 6, 160: 7, 170: 8, 180: 3, 190: 0, 200: 1
    };
    if (mpMilestones[id] != null && id <= 40) {
      var mp = MASTERPIECE_CATALOG[mpMilestones[id]];
      var artM = drawMasterpiece(mp[1], R, C);
      return { name: mp[0], family: 'masterpiece', artKey: mp[1], grid: artM.grid, palette: artM.palette };
    }

    // Surrounded-Star Gradient Boards on showcase levels (16, 24, 32, 38, 42, 47, 55, 65) + x8/x9 tension levels
    var isStarLevel = (id === 16 || id === 24 || id === 32 || id === 38 || id === 42 || id === 47 || id === 55 || id === 65)
      || (id >= 18 && (mod === 8 || mod === 9) && id % 2 === 0);
    if (isStarLevel) {
      var fam = (id === 47 || id === 38) ? 'mono' : STAR_FAM_ORDER[Math.floor(id / 3) % STAR_FAM_ORDER.length];
      var artStar = drawSurroundedStar(fam, R, C, id >= 46 ? 8 : 6);
      return { name: artStar.name, family: 'surrounded_star', artKey: 'star_' + fam, grid: artStar.grid, palette: artStar.palette };
    }

    // Lv.46+ Super Hard (x0) & Hard (x5): Rich 8-10 Color Symmetrical Mandalas & World Masterpieces
    if (id >= 46 && (mod === 0 || mod === 5)) {
      if (mod === 0 && id % 20 === 0 && mpMilestones[id] != null) {
        var mpHi = MASTERPIECE_CATALOG[mpMilestones[id]];
        var artMHi = drawMasterpiece(mpHi[1], R, C);
        return { name: mpHi[0], family: 'masterpiece', artKey: mpHi[1], grid: artMHi.grid, palette: artMHi.palette };
      }
      var artR = drawRichSymmetrical(Math.floor(id / 5), Math.floor(id / 5), R, C, mod === 0 ? 10 : 8);
      return { name: artR.name, family: 'rich_symmetry', artKey: 'rich_' + (id % 4), grid: artR.grid, palette: artR.palette };
    }

    // Lv.46+ Rising/Tension (x3, x4, x8, x9): Rich 8-color symmetrical tiles & surrounded stars
    if (id >= 46 && (mod === 3 || mod === 4 || mod === 8 || mod === 9)) {
      if (mod === 9) {
        var fam9 = STAR_FAM_ORDER[Math.floor(id / 10) % STAR_FAM_ORDER.length];
        var artS9 = drawSurroundedStar(fam9, R, C, 8);
        return { name: artS9.name, family: 'surrounded_star', artKey: 'star_' + fam9, grid: artS9.grid, palette: artS9.palette };
      }
      var artR2 = drawRichSymmetrical(id, Math.floor(id / 3), R, C, 8);
      return { name: artR2.name, family: 'rich_symmetry', artKey: 'rich_' + (id % 4), grid: artR2.grid, palette: artR2.palette };
    }

    // Breathers (x1, x2, x6, x7): Crisp, joyful pixel foods & vibrant symmetrical tiles
    if (mod === 1 || mod === 6 || (id < 46 && mod === 2)) {
      var foodIdx = (id * 7) % FOOD_CATALOG.length;
      var f = FOOD_CATALOG[foodIdx];
      var artF = drawFood(f[1], R, C);
      return { name: f[0], family: 'food', artKey: f[1], grid: artF.grid, palette: artF.palette };
    }

    if (id >= 46) {
      var artRB = drawRichSymmetrical(id + 1, id, R, C, 8);
      return { name: artRB.name, family: 'rich_symmetry', artKey: 'rich_' + ((id + 1) % 4), grid: artRB.grid, palette: artRB.palette };
    }

    var pIdx = (id * 5 + 3) % SYM_NAMES.length;
    var palIdx = (id * 3 + 1) % SYM_PALETTES.length;
    var artS = drawSymmetrical(pIdx, palIdx, R, C);
    return { name: SYM_PALETTES[palIdx].name + '·' + SYM_NAMES[pIdx], family: 'symmetry', artKey: 'sym_' + pIdx + '_' + palIdx, grid: artS.grid, palette: artS.palette };
  }

  return {
    getBoardSpec: getBoardSpec,
    drawFood: drawFood,
    drawSymmetrical: drawSymmetrical,
    drawMasterpiece: drawMasterpiece,
    drawSurroundedStar: drawSurroundedStar,
    GRADIENT_FAMILIES: GRADIENT_FAMILIES,
    FOOD_CATALOG: FOOD_CATALOG,
    SYM_NAMES: SYM_NAMES,
    MASTERPIECE_CATALOG: MASTERPIECE_CATALOG
  };
});
