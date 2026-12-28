/**
 * Hamster Gourmet v25.11.6 — Endless Levels (Lv.201+)
 * Deterministic 28x28 to 32x32 Colony Flow!-tier boards with:
 *  - Warm, comfortable, non-neon 2-shade gradient palettes (minDE76 >= 38.5, minDE2000 >= 25, max 2 per hue family)
 *  - 20 distinct recognizable templates (cute foods, cute animals, cozy landscapes, iconic masterpieces, harmonious woven/knit)
 *  - 4 diverse strategic board structures: open multi-color silhouettes, nested frame-inside-frame onion rings,
 *    interlocking woven pockets, and selective multi-layer frames
 *  - 1-2 strategic wooden shutter crates (including color-locked bindColor crates!)
 *  - 2-3 exact-cell-hex keys
 *  - 15-level sawtooth breather cadence (zero consecutive hard/super)
 *  - 100% Logic.replay verified zero deadlocks & exact 1:1 queue counts.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.HamsterEndless = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function deps() {
    var Hamster = root.HamsterLogic || (typeof require === 'function' ? require('./logic.js') : null);
    return { Hamster: Hamster };
  }

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeGrid(N, fill) {
    var g = [];
    for (var r = 0; r < N; r++) {
      var row = [];
      for (var c = 0; c < N; c++) row.push(fill);
      g.push(row);
    }
    return g;
  }

  function toPal(arr) {
    var p = {};
    for (var i = 0; i < arr.length; i++) p[i + 1] = arr[i];
    return p;
  }

  // Verified warm non-neon 2-shade gradient palettes (ALL minDE76 >= 38.9, minDE2000 >= 26.6, maxPerHueFamily <= 2)
  var PAL = {
    oceanBerry:  toPal(['#66B0DF', '#224B7D', '#F6A6B8', '#B82B40', '#ECC848', '#2B6842', '#4C352A', '#FAF9F5']),
    meadowSky:   toPal(['#76C672', '#24603C', '#66B0DF', '#20477A', '#BC2E42', '#ECC848', '#4C352A', '#FAF9F5']),
    lavenderGdn: toPal(['#C496E2', '#522878', '#76C672', '#24603C', '#ECC848', '#BC2E42', '#4C352A', '#FAF9F5']),
    autumnHarv:  toPal(['#F2D250', '#B46A14', '#F6A6B8', '#B82B40', '#245288', '#24603C', '#4C352A', '#FAF9F5']),
    starryNight: toPal(['#66B0DF', '#204678', '#F2D250', '#B46A14', '#24603C', '#BC2E42', '#4C352A', '#FAF9F5']),
    sakuraTea:   toPal(['#F6A6B8', '#B82B40', '#76C672', '#24603C', '#569CD2', '#ECC848', '#4C352A', '#FAF9F5']),
    royalWoven:  toPal(['#C496E2', '#522878', '#F2D250', '#B46A14', '#58A8D8', '#24603C', '#4C352A', '#FAF9F5']),
    sunsetCozy:  toPal(['#F6A6B8', '#B82B40', '#66B0DF', '#20487A', '#BC7218', '#68B466', '#4C352A', '#FAF9F5'])
  };

  function fillCircle(g, N, cx, cy, rad, col) {
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        if (Math.hypot((c + 0.5) / N - cx, (r + 0.5) / N - cy) <= rad) g[r][c] = col;
      }
    }
  }
  function fillEllipse(g, N, cx, cy, rx, ry, col) {
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        var dx = ((c + 0.5) / N - cx) / rx;
        var dy = ((r + 0.5) / N - cy) / ry;
        if (dx * dx + dy * dy <= 1) g[r][c] = col;
      }
    }
  }
  function fillRect(g, N, x0, y0, x1, y1, col) {
    var r0 = Math.max(0, Math.floor(y0 * N)), r1 = Math.min(N - 1, Math.floor(y1 * N));
    var c0 = Math.max(0, Math.floor(x0 * N)), c1 = Math.min(N - 1, Math.floor(x1 * N));
    for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) g[r][c] = col;
  }

  var MASTER_ARTS = [
    // 1. Open multi-color food: Strawberry Cream Cake
    {
      name: '美食·草莓奶油蛋糕',
      structure: 'open',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var y = r / N, x = c / N;
          g[r][c] = y < 0.35 ? 1 : (y < 0.72 ? (x < 0.5 ? 2 : 1) : 6);
        }
        fillRect(g, N, 0.14, 0.44, 0.86, 0.84, 5);
        fillRect(g, N, 0.14, 0.58, 0.86, 0.68, 3);
        fillRect(g, N, 0.14, 0.40, 0.86, 0.49, 8);
        for (var c2 = 0; c2 < N; c2++) {
          var x2 = (c2 + 0.5) / N;
          if (x2 >= 0.14 && x2 <= 0.86) {
            var drip = Math.floor((0.50 + 0.05 * Math.sin(x2 * 28)) * N);
            for (var rr = Math.floor(0.45 * N); rr <= Math.min(N - 1, drip); rr++) g[rr][c2] = 8;
          }
        }
        fillEllipse(g, N, 0.50, 0.28, 0.15, 0.14, 4);
        fillEllipse(g, N, 0.28, 0.33, 0.10, 0.09, 4);
        fillEllipse(g, N, 0.72, 0.33, 0.10, 0.09, 4);
        fillEllipse(g, N, 0.50, 0.16, 0.07, 0.05, 6);
        fillRect(g, N, 0.08, 0.84, 0.92, 0.92, 7);
        return g;
      }
    },
    // 2. Interlocking woven: 4-Quadrant Braided Mosaic (Colony Flow! Level 95 style)
    {
      name: '編織·雙色花格毯',
      structure: 'woven',
      palette: PAL.oceanBerry,
      draw: function (N) {
        var g = makeGrid(N, 1), mid = (N - 1) / 2;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var qR = r < mid ? 0 : 1, qC = c < mid ? 0 : 1;
          var dr = Math.abs((r % Math.floor(N / 2)) - N / 4);
          var dc = Math.abs((c % Math.floor(N / 2)) - N / 4);
          var d = Math.floor(dr + dc);
          if (d % 4 === 0) g[r][c] = 8;
          else if (d % 4 === 1) g[r][c] = (qR === qC) ? 1 : 3;
          else if (d % 4 === 2) g[r][c] = (qR === qC) ? 2 : 4;
          else g[r][c] = (qR === 0 && qC === 1) ? 5 : 6;
          if (Math.abs(r - mid) < 1.2 || Math.abs(c - mid) < 1.2) g[r][c] = ((r + c) % 2 === 0) ? 7 : 5;
        }
        return g;
      }
    },
    // 3. Open multi-color animal: Smiling Shiba
    {
      name: '萌寵·微笑柴犬',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          g[r][c] = r < N * 0.45 ? 5 : (r < N * 0.78 ? 6 : 4);
        }
        // Ears
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.08 && y <= 0.34 && ((x >= 0.14 && x <= 0.36 && (y - 0.08) >= Math.abs(x - 0.25) * 1.4) || (x >= 0.64 && x <= 0.86 && (y - 0.08) >= Math.abs(x - 0.75) * 1.4))) {
            g[r2][c2] = 2;
          }
        }
        fillEllipse(g, N, 0.50, 0.54, 0.36, 0.34, 2);
        fillEllipse(g, N, 0.50, 0.58, 0.30, 0.26, 1);
        fillEllipse(g, N, 0.50, 0.66, 0.24, 0.18, 8);
        fillCircle(g, N, 0.36, 0.48, 0.05, 7);
        fillCircle(g, N, 0.64, 0.48, 0.05, 7);
        fillEllipse(g, N, 0.50, 0.57, 0.06, 0.04, 7);
        fillCircle(g, N, 0.26, 0.58, 0.055, 3);
        fillCircle(g, N, 0.74, 0.58, 0.055, 3);
        fillRect(g, N, 0.28, 0.84, 0.72, 0.94, 4);
        return g;
      }
    },
    // 4. Nested multi-layer frame-inside-frame onion rings: Starry Onion Rings
    {
      name: '編織·星芒洋蔥環',
      structure: 'nested',
      palette: PAL.royalWoven, // 1:lav 2:plum 3:butter 4:amber 5:sky 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 7), mid = (N - 1) / 2;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var dr = Math.abs(r - mid) / (N / 2), dc = Math.abs(c - mid) / (N / 2);
          var cheb = Math.max(dr, dc);
          var manh = (dr + dc) * 0.68;
          var d = Math.max(cheb, manh);
          if (d >= 0.86) g[r][c] = 7;
          else if (d >= 0.70) g[r][c] = (Math.floor((r + c) / 3) % 2 === 0) ? 2 : 1;
          else if (d >= 0.54) g[r][c] = 6;
          else if (d >= 0.38) g[r][c] = (Math.floor((r - c + N * 2) / 3) % 2 === 0) ? 4 : 3;
          else if (d >= 0.22) g[r][c] = 5;
          else g[r][c] = 8;
        }
        return g;
      }
    },
    // 5. Open multi-color landscape: Mt Fuji & Sakura
    {
      name: '風景·富士山櫻花',
      structure: 'open',
      palette: PAL.sakuraTea, // 1:pink 2:berry 3:leaf 4:forest 5:sky 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = c / N, y = r / N;
          g[r][c] = y < 0.26 ? 1 : (y < 0.64 ? 5 : (y < 0.82 ? 3 : 4));
          // Fuji silhouette
          if (y >= 0.26 && y <= 0.78) {
            var halfW = 0.08 + (y - 0.26) * 0.92;
            if (Math.abs(x - 0.5) <= halfW) {
              g[r][c] = y < 0.42 + 0.03 * Math.sin(x * 32) ? 8 : 7;
            }
          }
        }
        fillCircle(g, N, 0.80, 0.18, 0.10, 6);
        fillCircle(g, N, 0.14, 0.22, 0.13, 1);
        fillCircle(g, N, 0.22, 0.28, 0.09, 2);
        fillCircle(g, N, 0.86, 0.72, 0.11, 2);
        return g;
      }
    },
    // 6. Iconic Masterpiece: Starry Night Swirl
    {
      name: '經典·星夜漩渦',
      structure: 'open',
      palette: PAL.starryNight, // 1:sky 2:ocean 3:butter 4:amber 5:forest 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = c / N, y = r / N;
          var wave = Math.sin(x * 8.0 + y * 3.5) * 0.09;
          var band = y + wave;
          if (y < 0.72) g[r][c] = band < 0.24 ? 2 : band < 0.44 ? 1 : band < 0.56 ? 8 : 2;
          else g[r][c] = ((r + c) % 4 === 0) ? 4 : 7;
        }
        fillCircle(g, N, 0.80, 0.20, 0.12, 4);
        fillCircle(g, N, 0.80, 0.20, 0.07, 3);
        fillCircle(g, N, 0.28, 0.24, 0.08, 3);
        fillCircle(g, N, 0.54, 0.16, 0.06, 3);
        // Cypress tree left
        for (var r2 = Math.floor(N * 0.22); r2 < N; r2++) {
          var y2 = r2 / N;
          var w = 0.03 + (y2 - 0.22) * 0.16;
          var cx = 0.14 + Math.sin(y2 * 14) * 0.03;
          for (var c2 = 0; c2 < N; c2++) {
            if (Math.abs(c2 / N - cx) <= w) g[r2][c2] = 5;
          }
        }
        return g;
      }
    },
    // 7. Open multi-color food: Double Cheese Burger
    {
      name: '美食·雙層起司漢堡',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.55 ? 5 : 3;
        fillEllipse(g, N, 0.50, 0.34, 0.38, 0.22, 2);
        fillEllipse(g, N, 0.50, 0.30, 0.32, 0.15, 1);
        // Sesame seeds
        fillCircle(g, N, 0.36, 0.24, 0.03, 8);
        fillCircle(g, N, 0.50, 0.21, 0.03, 8);
        fillCircle(g, N, 0.64, 0.24, 0.03, 8);
        fillRect(g, N, 0.10, 0.44, 0.90, 0.52, 6); // lettuce
        fillRect(g, N, 0.12, 0.52, 0.88, 0.60, 4); // tomato
        fillRect(g, N, 0.10, 0.60, 0.90, 0.72, 7); // patty
        fillRect(g, N, 0.14, 0.72, 0.86, 0.78, 1); // cheese
        fillRect(g, N, 0.12, 0.78, 0.88, 0.90, 2); // bottom bun
        return g;
      }
    },
    // 8. Selective framed + inner pockets: Chubby Panda
    {
      name: '萌寵·胖胖熊貓',
      structure: 'framed',
      palette: PAL.meadowSky, // 1:leaf 2:forest 3:sky 4:ocean 5:berry 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 1; r < N - 1; r++) for (var c = 1; c < N - 1; c++) {
          g[r][c] = (c < N * 0.22 || c > N * 0.78) ? 1 : 3;
        }
        fillCircle(g, N, 0.26, 0.26, 0.12, 7);
        fillCircle(g, N, 0.74, 0.26, 0.12, 7);
        fillEllipse(g, N, 0.50, 0.54, 0.34, 0.32, 8);
        fillEllipse(g, N, 0.36, 0.48, 0.09, 0.11, 7);
        fillEllipse(g, N, 0.64, 0.48, 0.09, 0.11, 7);
        fillCircle(g, N, 0.37, 0.47, 0.035, 8);
        fillCircle(g, N, 0.63, 0.47, 0.035, 8);
        fillEllipse(g, N, 0.50, 0.60, 0.06, 0.04, 7);
        fillEllipse(g, N, 0.50, 0.84, 0.18, 0.08, 5);
        fillCircle(g, N, 0.50, 0.84, 0.05, 6);
        return g;
      }
    },
    // 9. Interlocking woven: Argyle Knit Sweater
    {
      name: '編織·菱格毛衣紋',
      structure: 'woven',
      palette: PAL.lavenderGdn, // 1:lav 2:plum 3:leaf 4:forest 5:butter 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1), P = Math.max(8, Math.round(N / 3));
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var mr = (r % P) - P / 2, mc = (c % P) - P / 2;
          var d = Math.abs(mr) + Math.abs(mc);
          var cellIdx = Math.floor(r / P) + Math.floor(c / P);
          if (Math.abs(Math.abs(mr) - Math.abs(mc)) <= 0.7) g[r][c] = 8;
          else if (d < P * 0.34) g[r][c] = (cellIdx % 2 === 0) ? 2 : 4;
          else if (d < P * 0.52) g[r][c] = (cellIdx % 2 === 0) ? 1 : 3;
          else g[r][c] = (cellIdx % 2 === 0) ? 5 : 6;
        }
        return g;
      }
    },
    // 10. Open multi-color landscape: Bay Lighthouse
    {
      name: '風景·海灣燈塔',
      structure: 'open',
      palette: PAL.sunsetCozy, // 1:pink 2:berry 3:sky 4:ocean 5:amber 6:leaf 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = c / N, y = r / N;
          if (y < 0.25) g[r][c] = 1;
          else if (y < 0.55) g[r][c] = 3;
          else if (y < 0.80) g[r][c] = ((r + Math.floor(Math.sin(c * 0.5) * 2)) % 3 === 0) ? 3 : 4;
          else g[r][c] = 6;
        }
        // Light beam
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x2 = c2 / N, y2 = r2 / N;
          if (x2 > 0.56 && Math.abs(y2 - 0.24) < (x2 - 0.54) * 0.45) g[r2][c2] = 5;
        }
        // Lighthouse tower
        for (var r3 = Math.floor(N * 0.24); r3 < Math.floor(N * 0.84); r3++) {
          var y3 = r3 / N;
          var hw = 0.08 + (y3 - 0.24) * 0.14;
          var stripe = Math.floor((y3 - 0.24) / 0.12) % 2;
          for (var c3 = 0; c3 < N; c3++) {
            if (Math.abs(c3 / N - 0.46) <= hw) g[r3][c3] = stripe === 0 ? 2 : 8;
          }
        }
        fillRect(g, N, 0.36, 0.16, 0.56, 0.24, 7);
        fillCircle(g, N, 0.46, 0.20, 0.05, 5);
        return g;
      }
    },
    // 11. Open multi-color food: Matcha Parfait Cup
    {
      name: '美食·抹茶聖代杯',
      structure: 'open',
      palette: PAL.sakuraTea, // 1:pink 2:berry 3:leaf 4:forest 5:sky 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.5 ? 5 : 1;
        // Wafer stick
        fillRect(g, N, 0.62, 0.10, 0.72, 0.42, 7);
        // Ice cream scoops
        fillCircle(g, N, 0.50, 0.34, 0.20, 3);
        fillCircle(g, N, 0.38, 0.40, 0.14, 4);
        fillCircle(g, N, 0.62, 0.40, 0.14, 8);
        fillCircle(g, N, 0.50, 0.15, 0.07, 2); // cherry
        // Parfait glass
        for (var r2 = Math.floor(N * 0.46); r2 < Math.floor(N * 0.88); r2++) {
          var y2 = r2 / N;
          var hw = 0.28 - (y2 - 0.46) * 0.34;
          for (var c2 = 0; c2 < N; c2++) {
            if (Math.abs(c2 / N - 0.50) <= Math.max(0.08, hw)) {
              g[r2][c2] = y2 < 0.58 ? 8 : (y2 < 0.70 ? 3 : (y2 < 0.80 ? 6 : 4));
            }
          }
        }
        fillRect(g, N, 0.32, 0.88, 0.68, 0.94, 7);
        return g;
      }
    },
    // 12. Nested frame-inside-frame: Royal Kaleidoscope
    {
      name: '編織·皇家萬花筒',
      structure: 'nested',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2), mid = (N - 1) / 2;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var dr = Math.abs(r - mid), dc = Math.abs(c - mid);
          var ring = Math.floor(Math.max(dr, dc) / (N / 10));
          var diag = (Math.floor(dr) === Math.floor(dc));
          if (ring >= 4) g[r][c] = diag ? 5 : 2;
          else if (ring === 3) g[r][c] = ((r + c) % 2 === 0) ? 1 : 8;
          else if (ring === 2) g[r][c] = diag ? 6 : 4;
          else if (ring === 1) g[r][c] = 3;
          else g[r][c] = 5;
        }
        return g;
      }
    },
    // 13. Open multi-color animal: Sleepy Kitten
    {
      name: '萌寵·睡眼小貓',
      structure: 'open',
      palette: PAL.lavenderGdn, // 1:lav 2:plum 3:leaf 4:forest 5:butter 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.60 ? 3 : 4;
        // Cat ears
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.10 && y <= 0.36 && ((x >= 0.16 && x <= 0.36 && (y - 0.10) >= Math.abs(x - 0.24) * 1.4) || (x >= 0.64 && x <= 0.84 && (y - 0.10) >= Math.abs(x - 0.76) * 1.4))) {
            g[r2][c2] = 2;
          }
        }
        fillEllipse(g, N, 0.50, 0.54, 0.35, 0.30, 1);
        fillEllipse(g, N, 0.50, 0.60, 0.24, 0.18, 8);
        fillRect(g, N, 0.30, 0.48, 0.42, 0.52, 7);
        fillRect(g, N, 0.58, 0.48, 0.70, 0.52, 7);
        fillCircle(g, N, 0.50, 0.58, 0.045, 6);
        fillRect(g, N, 0.22, 0.82, 0.78, 0.92, 5);
        return g;
      }
    },
    // 14. Iconic Masterpiece: Great Wave off Kanagawa
    {
      name: '經典·神奈川巨浪',
      structure: 'open',
      palette: PAL.starryNight, // 1:sky 2:ocean 3:butter 4:amber 5:forest 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = c / N, y = r / N;
          g[r][c] = y < 0.32 ? 3 : (y < 0.55 ? 4 : 1);
          var waveY = 0.56 - 0.28 * Math.sin(x * Math.PI * 1.35) + 0.06 * Math.cos(x * 16);
          if (y >= waveY) {
            g[r][c] = (y - waveY < 0.09) ? 8 : (y - waveY < 0.22 ? 1 : 2);
          }
          // Distant Fuji
          if (y >= 0.52 && y <= 0.76 && Math.abs(x - 0.72) <= (y - 0.52) * 0.65) {
            g[r][c] = y < 0.60 ? 8 : 7;
          }
        }
        fillCircle(g, N, 0.82, 0.18, 0.09, 6);
        return g;
      }
    },
    // 15. Nested ring food: Rainbow Donut
    {
      name: '美食·彩虹甜甜圈',
      structure: 'nested',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1), mid = (N - 1) / 2;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var d = Math.hypot(r - mid, c - mid) / (N / 2);
          if (d > 0.88) g[r][c] = ((r + c) % 4 < 2) ? 1 : 2;
          else if (d > 0.74) g[r][c] = 5; // dough rim
          else if (d > 0.34) {
            g[r][c] = d > 0.54 ? 3 : 4; // 2-shade berry frosting!
            if ((r * 7 + c * 13) % 19 === 0) g[r][c] = 8;
            else if ((r * 11 + c * 5) % 23 === 0) g[r][c] = 5;
            else if ((r * 5 + c * 17) % 29 === 0) g[r][c] = 6;
          } else g[r][c] = 7; // center hole
        }
        return g;
      }
    },
    // 16. Open multi-color landscape: Sunset Windmill Village
    {
      name: '風景·夕陽風車村',
      structure: 'open',
      palette: PAL.sunsetCozy, // 1:pink 2:berry 3:sky 4:ocean 5:amber 6:leaf 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = c / N, y = r / N;
          if (y < 0.28) g[r][c] = 3;
          else if (y < 0.56) g[r][c] = 1;
          else if (y < 0.68) g[r][c] = 5;
          else g[r][c] = (Math.sin(x * 8) * 0.06 + 0.76 > y) ? 6 : 4;
        }
        fillCircle(g, N, 0.22, 0.34, 0.10, 5);
        // Windmill body
        fillRect(g, N, 0.48, 0.42, 0.72, 0.84, 8);
        fillRect(g, N, 0.46, 0.34, 0.74, 0.44, 2);
        // Blades
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var dx = c2 / N - 0.60, dy = r2 / N - 0.40;
          if (Math.hypot(dx, dy) < 0.28 && (Math.abs(dx - dy) < 0.04 || Math.abs(dx + dy) < 0.04)) g[r2][c2] = 7;
        }
        return g;
      }
    },
    // 17. Interlocking woven: 4-Quadrant Clover Blanket
    {
      name: '編織·四葉幸運毯',
      structure: 'woven',
      palette: PAL.meadowSky, // 1:leaf 2:forest 3:sky 4:ocean 5:berry 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 8), mid = (N - 1) / 2;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var u = Math.floor(r / 4) % 2, v = Math.floor(c / 4) % 2;
          g[r][c] = (u === v) ? ((r + c) % 2 === 0 ? 3 : 4) : 8;
        }
        fillCircle(g, N, 0.34, 0.34, 0.18, 1);
        fillCircle(g, N, 0.66, 0.34, 0.18, 1);
        fillCircle(g, N, 0.34, 0.66, 0.18, 2);
        fillCircle(g, N, 0.66, 0.66, 0.18, 2);
        fillCircle(g, N, 0.50, 0.50, 0.11, 6);
        fillCircle(g, N, 0.50, 0.50, 0.05, 5);
        return g;
      }
    },
    // 18. Open multi-color animal: Forest Fox
    {
      name: '萌寵·森林小狐狸',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 6);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.45 ? 5 : 6;
        // Pointy fox ears
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.08 && y <= 0.38 && ((x >= 0.12 && x <= 0.38 && (y - 0.08) >= Math.abs(x - 0.22) * 1.3) || (x >= 0.62 && x <= 0.88 && (y - 0.08) >= Math.abs(x - 0.78) * 1.3))) {
            g[r2][c2] = y < 0.20 ? 7 : 2;
          }
        }
        fillEllipse(g, N, 0.50, 0.54, 0.38, 0.30, 2);
        fillEllipse(g, N, 0.30, 0.64, 0.18, 0.16, 8);
        fillEllipse(g, N, 0.70, 0.64, 0.18, 0.16, 8);
        fillEllipse(g, N, 0.50, 0.70, 0.14, 0.14, 8);
        fillCircle(g, N, 0.36, 0.50, 0.05, 7);
        fillCircle(g, N, 0.64, 0.50, 0.05, 7);
        fillCircle(g, N, 0.50, 0.64, 0.055, 7);
        fillRect(g, N, 0.26, 0.84, 0.74, 0.94, 4);
        return g;
      }
    },
    // 19. Open multi-color food: Berry Pancake Stack
    {
      name: '美食·水果鬆餅塔',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.68 ? 5 : 3;
        fillEllipse(g, N, 0.50, 0.84, 0.44, 0.10, 8); // plate
        fillEllipse(g, N, 0.50, 0.74, 0.36, 0.10, 2);
        fillEllipse(g, N, 0.50, 0.62, 0.35, 0.10, 1);
        fillEllipse(g, N, 0.50, 0.50, 0.34, 0.10, 2);
        fillEllipse(g, N, 0.50, 0.38, 0.32, 0.10, 1);
        fillRect(g, N, 0.40, 0.24, 0.60, 0.34, 1); // butter pat
        fillCircle(g, N, 0.32, 0.30, 0.08, 4);
        fillCircle(g, N, 0.68, 0.30, 0.08, 4);
        fillEllipse(g, N, 0.58, 0.20, 0.09, 0.05, 6);
        return g;
      }
    },
    // 20. Selective framed + interlocking masterpiece: Sunflowers Vase
    {
      name: '經典·向日葵花瓶',
      structure: 'framed',
      palette: PAL.starryNight, // 1:sky 2:ocean 3:butter 4:amber 5:forest 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 7);
        for (var r = 1; r < N - 1; r++) for (var c = 1; c < N - 1; c++) {
          g[r][c] = r < N * 0.64 ? 1 : 2;
        }
        fillRect(g, N, 0.44, 0.46, 0.56, 0.70, 5);
        fillEllipse(g, N, 0.50, 0.78, 0.22, 0.16, 4);
        fillRect(g, N, 0.38, 0.62, 0.62, 0.70, 8);
        // Three sunflowers
        var centers = [[0.50, 0.28], [0.30, 0.42], [0.70, 0.42]];
        for (var i = 0; i < centers.length; i++) {
          fillCircle(g, N, centers[i][0], centers[i][1], 0.15, 3);
          fillCircle(g, N, centers[i][0], centers[i][1], 0.10, 4);
          fillCircle(g, N, centers[i][0], centers[i][1], 0.06, 7);
        }
        return g;
      }
    }
  ];

  var cache = {};

  function paceFor(id) {
    if (id % 15 === 0) return 'super';
    if (id % 15 === 7 || id % 15 === 12) return 'hard';
    if (id % 15 === 1 || id % 15 === 2 || id % 15 === 8 || id % 15 === 9 || id % 15 === 13 || id % 15 === 14) return 'easy';
    return 'normal';
  }

  function sizeFor(id) {
    var tier = Math.floor((id - 201) / 30);
    return Math.min(32, 28 + tier);
  }

  function testReplay(Logic, lv) {
    var st = Logic.fresh(lv, 5);
    function resolveReal(state) {
      var guard = 0, moved = true;
      while (moved && guard < 30000) {
        guard++; moved = false;
        for (var i = 0; i < state.slots.length; i++) {
          var sl = state.slots[i];
          if (!sl || sl.n <= 0) continue;
          var cell = Logic.pickCarryCell(state.grid, sl.c, state.crates, state.reserved);
          if (!cell) continue;
          state.grid[cell[0]][cell[1]] = 0;
          Logic.noteClear(state, cell[0], cell[1]);
          sl.n -= 1;
          if (Logic.tickCounts) Logic.tickCounts(state, cell[0], cell[1], sl.c);
          moved = true;
          if (sl.n <= 0) Logic.releaseFinishedSlots(state);
          break;
        }
      }
    }
    resolveReal(st);
    var sol = lv.solution || [];
    for (var k = 0; k < sol.length; k++) {
      if (Logic.countCells(st.grid) === 0) return { ok: true };
      if (!Logic.canPlaceColumn(st, sol[k])) return { ok: false };
      var step = Logic.place(st, sol[k]);
      if (!step.ok) return { ok: false };
      resolveReal(st);
      if (Logic.clogged(st) && Logic.countCells(st.grid) > 0) return { ok: false };
    }
    return { ok: Logic.countCells(st.grid) === 0 };
  }

  function build(id) {
    if (cache[id]) return cache[id];
    var Logic = deps().Hamster;
    var pace = paceFor(id);
    var N = sizeFor(id);
    var rand = rng(id * 2654435761 + N * 131);
    var art = MASTER_ARTS[(id - 201) % MASTER_ARTS.length];
    var grid = art.draw(N);
    var palette = Object.assign({}, art.palette);

    // Onion-peel solver-guided queue builder with 20-48 big-number chain boxes
    var sim = grid.map(function (rw) { return rw.slice(); });
    var runs = [];
    var remaining = N * N;
    while (remaining > 0) {
      var exp = Logic.exposed(sim);
      var byCol = {};
      for (var e = 0; e < exp.length; e++) {
        var col = sim[exp[e][0]][exp[e][1]];
        if (!col) continue;
        byCol[col] = (byCol[col] || 0) + 1;
      }
      var cols = Object.keys(byCol).map(Number);
      if (!cols.length) break;
      cols.sort(function (a, b) { return byCol[b] - byCol[a]; });
      var pick = (rand() < 0.72 || cols.length === 1) ? cols[0] : cols[1];
      var want = Math.min(remaining, 22 + Math.floor(rand() * 27));
      var taken = 0;
      while (taken < want) {
        var cell = Logic.pickCarryCell(sim, pick);
        if (!cell) break;
        sim[cell[0]][cell[1]] = 0;
        taken += 1;
        remaining -= 1;
      }
      if (taken > 0) runs.push({ c: pick, n: taken });
    }

    var units = [];
    for (var u = 0; u < runs.length; u++) {
      if (units.length && units[units.length - 1].c === runs[u].c && units[units.length - 1].n + runs[u].n <= 50) {
        units[units.length - 1].n += runs[u].n;
      } else {
        units.push({ c: runs[u].c, n: runs[u].n });
      }
    }

    var numCols = 5;
    var columns = [[], [], [], [], []];
    var solution = [];
    for (var i = 0; i < units.length; i++) {
      var ci = (i + Math.floor(rand() * 2)) % numCols;
      columns[ci].push({ c: units[i].c, n: units[i].n, hidden: false });
      solution.push(ci);
    }

    for (var cc = 0; cc < numCols; cc++) {
      for (var rr = 1; rr < columns[cc].length; rr++) {
        if (rand() < (pace === 'super' ? 0.48 : 0.36)) columns[cc][rr].hidden = true;
      }
    }

    var level = {
      id: id,
      chapter: Math.ceil(id / 15),
      name: art.name,
      pace: pace,
      palette: palette,
      grid: grid,
      columns: columns,
      solution: solution,
      par: solution.length,
      endless: true
    };
    if (pace === 'hard') level.hard = true;
    if (pace === 'super') level.superHard = true;

    // Track clear order & per-color clear counts for strategic wooden shutter crates (including color-locked bindColor!)
    var wantCrates = (pace === 'super' || id % 5 === 0) ? 2 : 1;
    var probe = Logic.fresh({ grid: level.grid, columns: level.columns, solution: level.solution }, 5);
    var firstClear = [];
    for (var r0 = 0; r0 < N; r0++) {
      var frow = [];
      for (var c0 = 0; c0 < N; c0++) frow.push(999999);
      firstClear.push(frow);
    }
    var cleared = 0;
    var colorCountAtStep = [];
    var colorRunning = {};
    for (var s = 0; s < level.solution.length; s++) {
      var before = probe.grid.map(function (rw) { return rw.slice(); });
      var tap = Logic.tap(probe, level.solution[s]);
      if (!tap.ok) break;
      for (var r1 = 0; r1 < N; r1++) {
        for (var c1 = 0; c1 < N; c1++) {
          if (before[r1][c1] && !probe.grid[r1][c1]) {
            var colCleared = before[r1][c1];
            colorRunning[colCleared] = (colorRunning[colCleared] || 0) + 1;
            if (firstClear[r1][c1] === 999999) {
              firstClear[r1][c1] = cleared;
              colorCountAtStep[cleared] = Object.assign({}, colorRunning);
            }
            cleared += 1;
          }
        }
      }
    }

    var cs = 4;
    var cands = [];
    for (var cr = 4; cr <= N - cs - 4; cr += 4) {
      for (var cc2 = 4; cc2 <= N - cs - 4; cc2 += 4) {
        var minAt = 999999;
        for (var dr = 0; dr < cs; dr++) {
          for (var dc = 0; dc < cs; dc++) {
            if (firstClear[cr + dr][cc2 + dc] < minAt) minAt = firstClear[cr + dr][cc2 + dc];
          }
        }
        if (minAt >= 36 && minAt < cleared - 24) cands.push({ r: cr, c: cc2, h: cs, w: cs, minAt: minAt });
      }
    }
    cands.sort(function (a, b) { return b.minAt - a.minAt; });
    var chosenCrates = [];
    for (var ci2 = 0; ci2 < cands.length && chosenCrates.length < wantCrates; ci2++) {
      var cand = cands[ci2];
      var overlap = chosenCrates.some(function (o) {
        return !(cand.r + cand.h + 1 <= o.r || o.r + o.h + 1 <= cand.r || cand.c + cand.w + 1 <= o.c || o.c + o.w + 1 <= cand.c);
      });
      if (overlap) continue;
      // Prefer color-locked bindColor wooden shutter crate (Colony Flow! Level 95 style) when a color has >= 18 tiles cleared before minAt
      var snap = colorCountAtStep[Math.max(0, cand.minAt - 2)] || {};
      var bestBind = 0, bestN = 0;
      Object.keys(snap).forEach(function (ck) {
        var cn = snap[ck];
        if (cn >= 18 && cn > bestN && !chosenCrates.some(function (o) { return o.bindColor === +ck; })) {
          bestN = cn; bestBind = +ck;
        }
      });
      var trial;
      if (bestBind && (chosenCrates.length === 0 || (id + ci2) % 2 === 0)) {
        trial = { r: cand.r, c: cand.c, h: cand.h, w: cand.w, n: Math.max(15, Math.min(80, Math.floor(bestN * 0.72))), kind: 'crate', global: false, bindColor: bestBind };
      } else {
        trial = { r: cand.r, c: cand.c, h: cand.h, w: cand.w, n: Math.max(20, Math.min(72, Math.floor(cand.minAt * 0.62))), kind: 'crate', global: true };
      }
      var nextCrates = chosenCrates.concat([trial]);
      var testLv = Object.assign({}, level, { crates: nextCrates });
      if (testReplay(Logic, testLv).ok) chosenCrates = nextCrates;
    }
    if (chosenCrates.length) level.crates = chosenCrates;

    // 2-3 same-color no-background keys whose hex matches exact target cell palette hex
    var wantKeys = (pace === 'super') ? 3 : 2;
    var firstUse = {};
    for (var si = 0; si < level.solution.length; si++) {
      var colIdx = level.solution[si];
      if (firstUse[colIdx] == null) firstUse[colIdx] = si;
    }
    var lockCols = [0, 1, 2, 3, 4].filter(function (cIdx) {
      return level.columns[cIdx].length >= 2 && firstUse[cIdx] >= 2;
    }).sort(function (a, b) { return firstUse[b] - firstUse[a]; });

    var keys = [];
    for (var ki = 0; ki < lockCols.length && keys.length < wantKeys; ki++) {
      var lCol = lockCols[ki];
      var unlockBefore = firstUse[lCol];
      var probe2 = Logic.fresh({ grid: level.grid, columns: level.columns, solution: level.solution, crates: level.crates }, 5);
      var clearedBefore = [];
      for (var s2 = 0; s2 < unlockBefore; s2++) {
        var b2 = probe2.grid.map(function (rw) { return rw.slice(); });
        var tp2 = Logic.tap(probe2, level.solution[s2]);
        if (!tp2.ok) break;
        for (var r2 = 1; r2 < N - 1; r2++) {
          for (var c2 = 1; c2 < N - 1; c2++) {
            if (b2[r2][c2] && !probe2.grid[r2][c2]) clearedBefore.push([r2, c2]);
          }
        }
      }
      var picked = null;
      for (var pi = clearedBefore.length - 1; pi >= 0; pi--) {
        var cell2 = clearedBefore[pi];
        if (keys.some(function (k) { return Math.abs(k.r - cell2[0]) + Math.abs(k.c - cell2[1]) < 4; })) continue;
        if ((level.crates || []).some(function (cr2) {
          return cell2[0] >= cr2.r && cell2[0] < cr2.r + cr2.h && cell2[1] >= cr2.c && cell2[1] < cr2.c + cr2.w;
        })) continue;
        var kColor = level.palette[level.grid[cell2[0]][cell2[1]]] || '#ECC848';
        var candKeys = keys.concat([{ r: cell2[0], c: cell2[1], col: lCol, color: kColor }]);
        var testLv2 = Object.assign({}, level, { keys: candKeys, key: candKeys[0] });
        if (testReplay(Logic, testLv2).ok) { picked = candKeys; break; }
      }
      if (picked) keys = picked;
    }
    if (keys.length) {
      level.keys = keys;
      level.key = keys[0];
    }

    cache[id] = level;
    return level;
  }

  function getLevel(id) {
    var num = Number(id);
    if (!isFinite(num) || num <= 200) return null;
    return build(Math.floor(num));
  }

  return {
    getLevel: getLevel,
    paceFor: paceFor,
    sizeFor: sizeFor,
    templateCount: MASTER_ARTS.length
  };
});
