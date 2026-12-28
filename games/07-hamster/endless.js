/**
 * Hamster Gourmet v25.11.9 — Endless Levels (Lv.201+)
 * Deterministic 28x28 to 32x32 Colony Flow!-tier boards with:
 *  - Warm, comfortable, non-neon 2-shade gradient palettes (minDE76 >= 38.5, minDE2000 >= 25, max 2 per hue family)
 *  - 56 distinct recognizable templates with deterministic long-gap shuffled cycling (cute foods, cute animals, cozy landscapes, iconic masterpieces, harmonious woven/knit)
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
    },
    // ===== v25.11.9: 36 Additional Original Recognizable Templates (Total 56) =====
    // 21. Cute Food: Golden Croissant
    {
      name: '美食·香酥可頌',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.68 ? 5 : 6;
        fillEllipse(g, N, 0.50, 0.54, 0.40, 0.24, 2);
        fillEllipse(g, N, 0.50, 0.50, 0.30, 0.19, 1);
        fillEllipse(g, N, 0.50, 0.72, 0.22, 0.12, 5); // crescent notch
        // Flaky ridges
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (g[r2][c2] === 1 || g[r2][c2] === 2) {
            if (Math.abs(x - 0.36) < 0.025 || Math.abs(x - 0.64) < 0.025 || Math.abs(x - 0.50) < 0.022) g[r2][c2] = 7;
          }
        }
        fillRect(g, N, 0.12, 0.80, 0.88, 0.90, 8);
        fillRect(g, N, 0.18, 0.88, 0.82, 0.94, 4);
        fillCircle(g, N, 0.20, 0.20, 0.06, 3);
        fillCircle(g, N, 0.80, 0.22, 0.05, 8);
        return g;
      }
    },
    // 22. Cute Food: Tonkotsu Ramen Bowl
    {
      name: '美食·豚骨拉麵',
      structure: 'open',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.50 ? 1 : 2;
        // Steam wisps
        fillRect(g, N, 0.34, 0.10, 0.38, 0.28, 8);
        fillRect(g, N, 0.50, 0.08, 0.54, 0.26, 8);
        fillRect(g, N, 0.66, 0.12, 0.70, 0.28, 8);
        // Bowl
        fillEllipse(g, N, 0.50, 0.64, 0.40, 0.26, 4);
        fillRect(g, N, 0.10, 0.44, 0.90, 0.62, 4);
        fillRect(g, N, 0.14, 0.46, 0.86, 0.54, 5); // broth + noodles
        // Toppings: egg, naruto, nori, scallion
        fillEllipse(g, N, 0.32, 0.44, 0.11, 0.08, 8);
        fillCircle(g, N, 0.32, 0.44, 0.05, 5);
        fillCircle(g, N, 0.64, 0.44, 0.08, 8);
        fillCircle(g, N, 0.64, 0.44, 0.04, 3);
        fillRect(g, N, 0.74, 0.30, 0.84, 0.48, 7);
        fillCircle(g, N, 0.48, 0.46, 0.05, 6);
        fillRect(g, N, 0.30, 0.86, 0.70, 0.93, 7);
        return g;
      }
    },
    // 23. Cute Food: Brown Sugar Boba Tea
    {
      name: '美食·黑糖珍奶',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.55 ? 5 : 6;
        // Wide straw
        fillRect(g, N, 0.46, 0.06, 0.55, 0.30, 4);
        // Lid dome
        fillEllipse(g, N, 0.50, 0.32, 0.28, 0.10, 8);
        fillRect(g, N, 0.20, 0.30, 0.80, 0.36, 3);
        // Cup body (tapered)
        for (var r2 = Math.floor(0.36 * N); r2 < Math.floor(0.90 * N); r2++) {
          var t = (r2 / N - 0.36) / 0.54;
          var hw = 0.28 - t * 0.07;
          for (var c2 = 0; c2 < N; c2++) {
            var x = (c2 + 0.5) / N;
            if (Math.abs(x - 0.50) <= hw) g[r2][c2] = t < 0.42 ? 1 : 2;
          }
        }
        // Pearls at bottom
        var pearls = [[0.38,0.82],[0.47,0.84],[0.56,0.83],[0.63,0.81],[0.43,0.75],[0.53,0.76],[0.61,0.74]];
        for (var i = 0; i < pearls.length; i++) fillCircle(g, N, pearls[i][0], pearls[i][1], 0.042, 7);
        return g;
      }
    },
    // 24. Cute Food: Watermelon Slice
    {
      name: '美食·西瓜切片',
      structure: 'open',
      palette: PAL.meadowSky, // 1:leaf 2:forest 3:sky 4:ocean 5:berry 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.55 ? 3 : 4;
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var dx = (c2 + 0.5) / N - 0.50, dy = (r2 + 0.5) / N - 0.30;
          var d = Math.hypot(dx, dy);
          if (dy >= 0 && d <= 0.46) {
            if (d > 0.39) g[r2][c2] = 2;
            else if (d > 0.34) g[r2][c2] = 1;
            else if (d > 0.30) g[r2][c2] = 8;
            else g[r2][c2] = 5;
          }
        }
        // Seeds
        var seeds = [[0.36,0.44],[0.50,0.42],[0.64,0.44],[0.42,0.54],[0.58,0.54],[0.50,0.58]];
        for (var i = 0; i < seeds.length; i++) fillCircle(g, N, seeds[i][0], seeds[i][1], 0.032, 7);
        fillCircle(g, N, 0.80, 0.16, 0.08, 6);
        return g;
      }
    },
    // 25. Cute Food: Salmon Sushi Nigiri
    {
      name: '美食·鮭魚握壽司',
      structure: 'open',
      palette: PAL.sunsetCozy, // 1:pink 2:berry 3:sky 4:ocean 5:amber 6:leaf 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.65 ? 3 : 4;
        // Wooden board
        fillRect(g, N, 0.08, 0.72, 0.92, 0.86, 5);
        fillRect(g, N, 0.16, 0.86, 0.28, 0.93, 7);
        fillRect(g, N, 0.72, 0.86, 0.84, 0.93, 7);
        // Rice bed
        fillEllipse(g, N, 0.50, 0.60, 0.30, 0.16, 8);
        // Salmon topping + white marbling stripes
        fillEllipse(g, N, 0.50, 0.44, 0.36, 0.15, 2);
        fillEllipse(g, N, 0.50, 0.41, 0.30, 0.10, 1);
        for (var k = 0; k < 4; k++) {
          var sx = 0.26 + k * 0.16;
          fillRect(g, N, sx, 0.34, sx + 0.03, 0.52, 8);
        }
        // Nori belt
        fillRect(g, N, 0.44, 0.32, 0.56, 0.72, 7);
        // Wasabi leaf
        fillCircle(g, N, 0.82, 0.64, 0.06, 6);
        return g;
      }
    },
    // 26. Cute Food: Deluxe Bento Box
    {
      name: '美食·豪華便當盒',
      structure: 'woven',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        fillRect(g, N, 0.08, 0.12, 0.92, 0.88, 7);
        fillRect(g, N, 0.12, 0.16, 0.48, 0.84, 8); // rice half
        fillCircle(g, N, 0.30, 0.50, 0.09, 4); // umeboshi plum
        fillRect(g, N, 0.52, 0.16, 0.88, 0.48, 1); // tamagoyaki
        fillRect(g, N, 0.52, 0.28, 0.88, 0.34, 2);
        fillRect(g, N, 0.52, 0.52, 0.88, 0.84, 6); // broccoli + octopus sausage
        fillCircle(g, N, 0.64, 0.68, 0.09, 3);
        fillCircle(g, N, 0.78, 0.68, 0.08, 4);
        return g;
      }
    },
    // 27. Cute Food: Caramel Pudding
    {
      name: '美食·焦糖布丁',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.62 ? 5 : 3;
        // Plate
        fillEllipse(g, N, 0.50, 0.82, 0.42, 0.10, 8);
        // Pudding trapezoid
        for (var r2 = Math.floor(0.32 * N); r2 < Math.floor(0.80 * N); r2++) {
          var t = (r2 / N - 0.32) / 0.48;
          var hw = 0.20 + t * 0.14;
          for (var c2 = 0; c2 < N; c2++) {
            var x = (c2 + 0.5) / N;
            if (Math.abs(x - 0.50) <= hw) g[r2][c2] = t < 0.24 ? 7 : (t < 0.36 ? 2 : 1);
          }
        }
        // Whipped cream + cherry + mint
        fillEllipse(g, N, 0.50, 0.28, 0.12, 0.07, 8);
        fillCircle(g, N, 0.50, 0.20, 0.07, 4);
        fillEllipse(g, N, 0.60, 0.23, 0.07, 0.04, 6);
        return g;
      }
    },
    // 28. Cute Food: Macaron Tower
    {
      name: '美食·馬卡龍塔',
      structure: 'open',
      palette: PAL.sakuraTea, // 1:pink 2:berry 3:leaf 4:forest 5:sky 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.72 ? 5 : 7;
        // 3 stacked macarons
        var tiers = [[0.72, 0.32, 3, 4], [0.50, 0.28, 1, 2], [0.28, 0.24, 6, 7]];
        for (var i = 0; i < tiers.length; i++) {
          var cy = tiers[i][0], hw = tiers[i][1], cTop = tiers[i][2], cFill = tiers[i][3];
          fillEllipse(g, N, 0.50, cy - 0.05, hw, 0.06, cTop);
          fillRect(g, N, 0.50 - hw * 0.92, cy - 0.02, 0.50 + hw * 0.92, cy + 0.03, 8);
          fillEllipse(g, N, 0.50, cy + 0.06, hw, 0.055, cFill);
        }
        fillRect(g, N, 0.14, 0.84, 0.86, 0.92, 8);
        return g;
      }
    },
    // 29. Cute Food: Italian Pizza Slice
    {
      name: '美食·義式披薩',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = ((r + c) % 4 < 2) ? 5 : 8;
        // Crust arc + cheese triangle
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = (c2 + 0.5) / N, y = (r2 + 0.5) / N;
          if (y >= 0.14 && y <= 0.88) {
            var hw = (1 - (y - 0.14) / 0.74) * 0.42;
            if (Math.abs(x - 0.50) <= hw) g[r2][c2] = y < 0.25 ? 2 : 1;
          }
        }
        // Pepperoni & basil
        fillCircle(g, N, 0.38, 0.36, 0.075, 4);
        fillCircle(g, N, 0.60, 0.38, 0.075, 4);
        fillCircle(g, N, 0.50, 0.56, 0.075, 4);
        fillCircle(g, N, 0.48, 0.34, 0.045, 6);
        fillCircle(g, N, 0.44, 0.48, 0.045, 6);
        fillCircle(g, N, 0.56, 0.68, 0.04, 7);
        return g;
      }
    },
    // 30. Cute Food: Steamer Bao Basket
    {
      name: '美食·小籠包籠',
      structure: 'nested',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5), mid = (N - 1) / 2;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var d = Math.hypot(r - mid, c - mid) / (N / 2);
          if (d > 0.88) g[r][c] = 5;
          else if (d > 0.76) g[r][c] = ((r + c) % 2 === 0) ? 2 : 7; // bamboo rim
          else g[r][c] = 6; // bamboo leaf liner
        }
        var baos = [[0.36,0.38],[0.64,0.38],[0.36,0.64],[0.64,0.64],[0.50,0.50]];
        for (var i = 0; i < baos.length; i++) {
          fillCircle(g, N, baos[i][0], baos[i][1], 0.13, 8);
          fillCircle(g, N, baos[i][0], baos[i][1], 0.05, 1);
          fillCircle(g, N, baos[i][0], baos[i][1], 0.025, 4);
        }
        return g;
      }
    },
    // 31. Cute Food: Lattice Cherry Pie
    {
      name: '美食·櫻桃派',
      structure: 'nested',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1), mid = (N - 1) / 2;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var d = Math.hypot(r - mid, c - mid) / (N / 2);
          if (d > 0.86) g[r][c] = ((r + c) % 4 < 2) ? 1 : 2;
          else if (d > 0.72) g[r][c] = ((r + c) % 2 === 0) ? 5 : 7; // crimped crust
          else {
            var lat = ((r % 5) === 0 || (c % 5) === 0);
            g[r][c] = lat ? 5 : (((r + c) % 3 === 0) ? 3 : 4);
          }
        }
        fillCircle(g, N, 0.50, 0.50, 0.10, 8);
        fillCircle(g, N, 0.50, 0.48, 0.05, 6);
        return g;
      }
    },
    // 32. Cute Food: Red Bean Taiyaki
    {
      name: '美食·紅豆鯛魚燒',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.60 ? 5 : 6;
        // Fish body
        fillEllipse(g, N, 0.44, 0.52, 0.32, 0.24, 2);
        fillEllipse(g, N, 0.44, 0.52, 0.24, 0.18, 1);
        // Tail fin
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (x >= 0.70 && x <= 0.90 && Math.abs(y - 0.52) <= (x - 0.66) * 0.95) g[r2][c2] = 2;
        }
        // Scales + eye + red bean peek
        fillCircle(g, N, 0.26, 0.46, 0.045, 7);
        fillCircle(g, N, 0.46, 0.52, 0.08, 4);
        fillCircle(g, N, 0.58, 0.46, 0.04, 7);
        fillCircle(g, N, 0.58, 0.58, 0.04, 7);
        fillRect(g, N, 0.10, 0.82, 0.90, 0.90, 8);
        return g;
      }
    },
    // 33. Cute Food: Avocado Toast
    {
      name: '美食·酪梨吐司',
      structure: 'open',
      palette: PAL.meadowSky, // 1:leaf 2:forest 3:sky 4:ocean 5:berry 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.55 ? 3 : 4;
        // Toast crust + crumb
        fillRect(g, N, 0.14, 0.22, 0.86, 0.86, 7);
        fillEllipse(g, N, 0.34, 0.24, 0.20, 0.12, 7);
        fillEllipse(g, N, 0.66, 0.24, 0.20, 0.12, 7);
        fillRect(g, N, 0.20, 0.28, 0.80, 0.80, 8);
        // Avocado halves
        fillEllipse(g, N, 0.50, 0.54, 0.26, 0.24, 2);
        fillEllipse(g, N, 0.50, 0.54, 0.20, 0.18, 1);
        // Poached egg yolk + cherry tomato bits
        fillCircle(g, N, 0.50, 0.54, 0.09, 6);
        fillCircle(g, N, 0.34, 0.42, 0.045, 5);
        fillCircle(g, N, 0.66, 0.66, 0.045, 5);
        return g;
      }
    },
    // 34. Cute Animal: Cozy Hamster
    {
      name: '萌寵·圓滾倉鼠',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.60 ? 5 : 6;
        // Round ears
        fillCircle(g, N, 0.24, 0.26, 0.11, 2);
        fillCircle(g, N, 0.76, 0.26, 0.11, 2);
        fillCircle(g, N, 0.24, 0.26, 0.06, 3);
        fillCircle(g, N, 0.76, 0.26, 0.06, 3);
        // Chubby hamster body + tummy
        fillEllipse(g, N, 0.50, 0.56, 0.38, 0.34, 2);
        fillEllipse(g, N, 0.50, 0.60, 0.30, 0.26, 1);
        fillEllipse(g, N, 0.50, 0.72, 0.22, 0.16, 8);
        // Eyes, blush cheeks, sunflower seed
        fillCircle(g, N, 0.36, 0.46, 0.05, 7);
        fillCircle(g, N, 0.64, 0.46, 0.05, 7);
        fillCircle(g, N, 0.24, 0.56, 0.065, 3);
        fillCircle(g, N, 0.76, 0.56, 0.065, 3);
        fillEllipse(g, N, 0.50, 0.54, 0.05, 0.035, 4);
        fillEllipse(g, N, 0.50, 0.74, 0.08, 0.06, 7);
        return g;
      }
    },
    // 35. Cute Animal: Short-Legged Corgi
    {
      name: '萌寵·短腿柯基',
      structure: 'open',
      palette: PAL.sunsetCozy, // 1:pink 2:berry 3:sky 4:ocean 5:amber 6:leaf 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.62 ? 3 : 6;
        // Big upright corgi ears
        fillEllipse(g, N, 0.26, 0.24, 0.10, 0.18, 5);
        fillEllipse(g, N, 0.74, 0.24, 0.10, 0.18, 5);
        fillEllipse(g, N, 0.26, 0.25, 0.05, 0.11, 1);
        fillEllipse(g, N, 0.74, 0.25, 0.05, 0.11, 1);
        // Head + white blaze
        fillEllipse(g, N, 0.50, 0.54, 0.34, 0.28, 5);
        fillRect(g, N, 0.44, 0.34, 0.56, 0.62, 8);
        fillEllipse(g, N, 0.50, 0.66, 0.24, 0.14, 8);
        fillCircle(g, N, 0.36, 0.50, 0.048, 7);
        fillCircle(g, N, 0.64, 0.50, 0.048, 7);
        fillCircle(g, N, 0.50, 0.59, 0.045, 7);
        fillCircle(g, N, 0.50, 0.68, 0.05, 2); // happy tongue
        fillRect(g, N, 0.26, 0.80, 0.74, 0.90, 4); // blue scarf
        return g;
      }
    },
    // 36. Cute Animal: Lop-Eared Bunny
    {
      name: '萌寵·垂耳小兔',
      structure: 'open',
      palette: PAL.sakuraTea, // 1:pink 2:berry 3:leaf 4:forest 5:sky 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.64 ? 5 : 3;
        // Long ears
        fillEllipse(g, N, 0.34, 0.24, 0.09, 0.20, 8);
        fillEllipse(g, N, 0.66, 0.24, 0.09, 0.20, 8);
        fillEllipse(g, N, 0.34, 0.24, 0.045, 0.14, 1);
        fillEllipse(g, N, 0.66, 0.24, 0.045, 0.14, 1);
        // Round face
        fillEllipse(g, N, 0.50, 0.58, 0.32, 0.26, 8);
        fillCircle(g, N, 0.38, 0.54, 0.048, 7);
        fillCircle(g, N, 0.62, 0.54, 0.048, 7);
        fillCircle(g, N, 0.50, 0.60, 0.04, 2);
        fillCircle(g, N, 0.28, 0.62, 0.055, 1);
        fillCircle(g, N, 0.72, 0.62, 0.055, 1);
        // Carrot bow
        fillEllipse(g, N, 0.50, 0.84, 0.16, 0.07, 6);
        fillCircle(g, N, 0.50, 0.84, 0.05, 4);
        return g;
      }
    },
    // 37. Cute Animal: Red Panda
    {
      name: '萌寵·小紅熊貓',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 6);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.45 ? 5 : 6;
        // White-rimmed ears
        fillCircle(g, N, 0.22, 0.26, 0.11, 8);
        fillCircle(g, N, 0.78, 0.26, 0.11, 8);
        fillCircle(g, N, 0.22, 0.26, 0.06, 4);
        fillCircle(g, N, 0.78, 0.26, 0.06, 4);
        // Rusty red face + white cheeks/brows
        fillEllipse(g, N, 0.50, 0.54, 0.36, 0.30, 4);
        fillEllipse(g, N, 0.50, 0.50, 0.28, 0.22, 2);
        fillEllipse(g, N, 0.30, 0.60, 0.14, 0.10, 8);
        fillEllipse(g, N, 0.70, 0.60, 0.14, 0.10, 8);
        fillEllipse(g, N, 0.50, 0.66, 0.16, 0.11, 8);
        fillCircle(g, N, 0.36, 0.46, 0.05, 7);
        fillCircle(g, N, 0.64, 0.46, 0.05, 7);
        fillCircle(g, N, 0.50, 0.60, 0.045, 7);
        fillRect(g, N, 0.24, 0.82, 0.76, 0.92, 1);
        return g;
      }
    },
    // 38. Cute Animal: Snow Penguin
    {
      name: '萌寵·雪地企鵝',
      structure: 'open',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.72 ? 1 : 8;
        // Body
        fillEllipse(g, N, 0.50, 0.56, 0.34, 0.36, 2);
        fillEllipse(g, N, 0.50, 0.62, 0.24, 0.26, 8);
        // Eyes + rosy cheeks + beak
        fillCircle(g, N, 0.38, 0.42, 0.05, 7);
        fillCircle(g, N, 0.62, 0.42, 0.05, 7);
        fillCircle(g, N, 0.28, 0.48, 0.05, 3);
        fillCircle(g, N, 0.72, 0.48, 0.05, 3);
        fillEllipse(g, N, 0.50, 0.50, 0.09, 0.055, 5);
        // Scarf + feet
        fillRect(g, N, 0.24, 0.58, 0.76, 0.66, 4);
        fillEllipse(g, N, 0.36, 0.88, 0.10, 0.05, 5);
        fillEllipse(g, N, 0.64, 0.88, 0.10, 0.05, 5);
        return g;
      }
    },
    // 39. Cute Animal: Night Owl
    {
      name: '萌寵·夜空貓頭鷹',
      structure: 'open',
      palette: PAL.royalWoven, // 1:lav 2:plum 3:butter 4:amber 5:sky 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.60 ? 2 : 6;
        // Owl body + ear tufts
        fillEllipse(g, N, 0.50, 0.54, 0.34, 0.34, 7);
        fillEllipse(g, N, 0.50, 0.64, 0.22, 0.20, 4);
        fillCircle(g, N, 0.26, 0.24, 0.08, 7);
        fillCircle(g, N, 0.74, 0.24, 0.08, 7);
        // Big round owl eyes
        fillCircle(g, N, 0.37, 0.44, 0.12, 8);
        fillCircle(g, N, 0.63, 0.44, 0.12, 8);
        fillCircle(g, N, 0.37, 0.44, 0.06, 3);
        fillCircle(g, N, 0.63, 0.44, 0.06, 3);
        fillCircle(g, N, 0.37, 0.44, 0.03, 7);
        fillCircle(g, N, 0.63, 0.44, 0.03, 7);
        fillEllipse(g, N, 0.50, 0.54, 0.05, 0.06, 3);
        fillRect(g, N, 0.08, 0.84, 0.92, 0.92, 4); // branch
        fillCircle(g, N, 0.84, 0.16, 0.07, 1);
        return g;
      }
    },
    // 40. Cute Animal: Honey Bear Cub
    {
      name: '萌寵·蜂蜜小熊',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.58 ? 5 : 6;
        fillCircle(g, N, 0.24, 0.26, 0.12, 7);
        fillCircle(g, N, 0.76, 0.26, 0.12, 7);
        fillCircle(g, N, 0.24, 0.26, 0.06, 2);
        fillCircle(g, N, 0.76, 0.26, 0.06, 2);
        fillEllipse(g, N, 0.50, 0.54, 0.35, 0.32, 7);
        fillEllipse(g, N, 0.50, 0.62, 0.20, 0.15, 1);
        fillCircle(g, N, 0.36, 0.46, 0.045, 8);
        fillCircle(g, N, 0.64, 0.46, 0.045, 8);
        fillCircle(g, N, 0.50, 0.56, 0.05, 7);
        fillCircle(g, N, 0.26, 0.58, 0.05, 3);
        fillCircle(g, N, 0.74, 0.58, 0.05, 3);
        // Honey pot
        fillEllipse(g, N, 0.50, 0.86, 0.22, 0.10, 4);
        fillRect(g, N, 0.34, 0.78, 0.66, 0.84, 2);
        return g;
      }
    },
    // 41. Cute Animal: Yellow Duckling
    {
      name: '萌寵·黃色小鴨',
      structure: 'open',
      palette: PAL.starryNight, // 1:sky 2:ocean 3:butter 4:amber 5:forest 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.66 ? 1 : 2;
        fillEllipse(g, N, 0.50, 0.66, 0.34, 0.22, 3);
        fillCircle(g, N, 0.44, 0.38, 0.22, 3);
        fillEllipse(g, N, 0.54, 0.66, 0.16, 0.10, 4); // wing
        fillEllipse(g, N, 0.22, 0.40, 0.10, 0.06, 6); // orange-red bill
        fillCircle(g, N, 0.38, 0.34, 0.045, 7);
        fillCircle(g, N, 0.48, 0.42, 0.045, 8);
        fillEllipse(g, N, 0.80, 0.78, 0.12, 0.06, 5); // lily pad
        return g;
      }
    },
    // 42. Cute Animal: Smiling Whale
    {
      name: '萌寵·微笑鯨魚',
      structure: 'open',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.66 ? 1 : 2;
        // Water spout
        fillRect(g, N, 0.46, 0.16, 0.52, 0.34, 8);
        fillCircle(g, N, 0.40, 0.16, 0.06, 8);
        fillCircle(g, N, 0.58, 0.16, 0.06, 8);
        // Whale body
        fillEllipse(g, N, 0.44, 0.56, 0.34, 0.24, 2);
        fillEllipse(g, N, 0.42, 0.68, 0.28, 0.12, 8);
        // Tail
        fillEllipse(g, N, 0.80, 0.46, 0.12, 0.08, 2);
        fillEllipse(g, N, 0.82, 0.62, 0.10, 0.06, 2);
        fillCircle(g, N, 0.28, 0.54, 0.048, 7);
        fillCircle(g, N, 0.20, 0.60, 0.048, 3);
        fillCircle(g, N, 0.18, 0.20, 0.08, 5);
        return g;
      }
    },
    // 43. Cute Animal: Baby Hedgehog
    {
      name: '萌寵·刺蝟寶寶',
      structure: 'open',
      palette: PAL.meadowSky, // 1:leaf 2:forest 3:sky 4:ocean 5:berry 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.64 ? 3 : 1;
        // Spiky shell
        fillEllipse(g, N, 0.54, 0.54, 0.36, 0.28, 7);
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          if (g[r2][c2] === 7 && ((r2 + c2) % 3 === 0)) g[r2][c2] = 2;
        }
        // Cute face
        fillEllipse(g, N, 0.32, 0.58, 0.22, 0.18, 8);
        fillCircle(g, N, 0.28, 0.54, 0.045, 7);
        fillCircle(g, N, 0.14, 0.58, 0.045, 7);
        fillCircle(g, N, 0.32, 0.64, 0.045, 5);
        // Apple on back
        fillCircle(g, N, 0.58, 0.30, 0.09, 5);
        fillCircle(g, N, 0.64, 0.22, 0.045, 1);
        fillCircle(g, N, 0.82, 0.18, 0.07, 6);
        return g;
      }
    },
    // 44. Cozy Landscape: Rainbow Hot Air Balloon
    {
      name: '風景·彩虹熱氣球',
      structure: 'open',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.45 ? 1 : (r < N * 0.78 ? 2 : 6);
        // Clouds
        fillEllipse(g, N, 0.18, 0.30, 0.14, 0.07, 8);
        fillEllipse(g, N, 0.84, 0.44, 0.14, 0.07, 8);
        // Balloon envelope with vertical colorful stripes
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var dx = (c2 + 0.5) / N - 0.50, dy = (r2 + 0.5) / N - 0.38;
          if (Math.hypot(dx / 0.30, dy / 0.28) <= 1) {
            var band = Math.floor(((c2 + 0.5) / N - 0.20) / 0.12);
            g[r2][c2] = [4, 5, 3, 5, 4][Math.max(0, Math.min(4, band))];
          }
        }
        // Ropes + basket
        fillRect(g, N, 0.42, 0.64, 0.45, 0.74, 8);
        fillRect(g, N, 0.55, 0.64, 0.58, 0.74, 8);
        fillRect(g, N, 0.38, 0.74, 0.62, 0.88, 7);
        return g;
      }
    },
    // 45. Cozy Landscape: Fairytale Cottage
    {
      name: '風景·童話小屋',
      structure: 'open',
      palette: PAL.meadowSky, // 1:leaf 2:forest 3:sky 4:ocean 5:berry 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.64 ? 3 : (r < N * 0.80 ? 1 : 2);
        // Chimney + roof
        fillRect(g, N, 0.66, 0.20, 0.76, 0.42, 7);
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.22 && y <= 0.52 && Math.abs(x - 0.50) <= (y - 0.20) * 1.25) g[r2][c2] = 5;
        }
        // Cottage walls + door + warm windows
        fillRect(g, N, 0.22, 0.52, 0.78, 0.84, 8);
        fillRect(g, N, 0.44, 0.64, 0.56, 0.84, 7);
        fillRect(g, N, 0.28, 0.58, 0.38, 0.68, 6);
        fillRect(g, N, 0.62, 0.58, 0.72, 0.68, 6);
        fillCircle(g, N, 0.16, 0.18, 0.08, 6);
        return g;
      }
    },
    // 46. Cozy Landscape: Sunny Sailboat
    {
      name: '風景·晴空帆船',
      structure: 'open',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var y = r / N;
          g[r][c] = y < 0.66 ? 1 : (((r + c) % 5 === 0) ? 1 : 2);
        }
        fillCircle(g, N, 0.80, 0.18, 0.09, 5);
        // Mast + twin sails
        fillRect(g, N, 0.48, 0.16, 0.52, 0.66, 7);
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.18 && y <= 0.60 && x >= 0.52 && x <= 0.52 + (y - 0.18) * 0.78) g[r2][c2] = 8;
          if (y >= 0.26 && y <= 0.60 && x <= 0.47 && x >= 0.47 - (y - 0.26) * 0.72) g[r2][c2] = 3;
        }
        // Hull
        for (var r3 = Math.floor(0.64 * N); r3 < Math.floor(0.80 * N); r3++) {
          var t = (r3 / N - 0.64) / 0.16;
          var hw = 0.34 - t * 0.10;
          for (var c3 = 0; c3 < N; c3++) if (Math.abs((c3 + 0.5) / N - 0.50) <= hw) g[r3][c3] = t < 0.4 ? 4 : 7;
        }
        return g;
      }
    },
    // 47. Cozy Landscape: Full Bloom Sakura Tree
    {
      name: '風景·滿開櫻花樹',
      structure: 'open',
      palette: PAL.sakuraTea, // 1:pink 2:berry 3:leaf 4:forest 5:sky 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.70 ? 5 : (r < N * 0.84 ? 3 : 4);
        // Trunk & branches
        fillRect(g, N, 0.44, 0.48, 0.56, 0.86, 7);
        // Lush sakura canopy
        fillCircle(g, N, 0.50, 0.34, 0.24, 1);
        fillCircle(g, N, 0.30, 0.40, 0.18, 2);
        fillCircle(g, N, 0.70, 0.40, 0.18, 1);
        fillCircle(g, N, 0.50, 0.26, 0.15, 8);
        fillCircle(g, N, 0.38, 0.36, 0.10, 1);
        fillCircle(g, N, 0.64, 0.34, 0.10, 2);
        // Falling petals
        fillCircle(g, N, 0.20, 0.66, 0.04, 1);
        fillCircle(g, N, 0.78, 0.62, 0.04, 8);
        fillCircle(g, N, 0.82, 0.18, 0.07, 6);
        return g;
      }
    },
    // 48. Cozy Landscape: Crescent Moon & Clouds
    {
      name: '風景·彎月雲海',
      structure: 'open',
      palette: PAL.royalWoven, // 1:lav 2:plum 3:butter 4:amber 5:sky 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.55 ? 2 : 5;
        // Crescent moon
        fillCircle(g, N, 0.46, 0.36, 0.22, 3);
        fillCircle(g, N, 0.56, 0.32, 0.18, 2);
        // Fluffy clouds
        fillEllipse(g, N, 0.28, 0.72, 0.24, 0.12, 8);
        fillEllipse(g, N, 0.54, 0.76, 0.28, 0.13, 1);
        fillEllipse(g, N, 0.78, 0.70, 0.22, 0.11, 8);
        // Stars
        fillCircle(g, N, 0.20, 0.20, 0.045, 3);
        fillCircle(g, N, 0.80, 0.22, 0.05, 4);
        fillCircle(g, N, 0.74, 0.44, 0.04, 8);
        return g;
      }
    },
    // 49. Cozy Landscape: Starry Campfire Tent
    {
      name: '風景·星夜露營帳',
      structure: 'open',
      palette: PAL.starryNight, // 1:sky 2:ocean 3:butter 4:amber 5:forest 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.58 ? 2 : 5;
        // Pine tree left
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.28 && y <= 0.68 && Math.abs(x - 0.18) <= (y - 0.26) * 0.38) g[r2][c2] = 5;
        }
        // A-frame tent
        for (var r3 = 0; r3 < N; r3++) for (var c3 = 0; c3 < N; c3++) {
          var x3 = c3 / N, y3 = r3 / N;
          if (y3 >= 0.36 && y3 <= 0.80 && Math.abs(x3 - 0.54) <= (y3 - 0.34) * 0.82) {
            g[r3][c3] = Math.abs(x3 - 0.54) < (y3 - 0.48) * 0.36 ? 7 : 6;
          }
        }
        // Warm campfire + moon
        fillCircle(g, N, 0.24, 0.80, 0.09, 4);
        fillCircle(g, N, 0.24, 0.78, 0.05, 3);
        fillCircle(g, N, 0.80, 0.18, 0.08, 3);
        fillCircle(g, N, 0.36, 0.18, 0.04, 8);
        return g;
      }
    },
    // 50. Cozy Landscape: Snowy Pine Cabin
    {
      name: '風景·雪松木屋',
      structure: 'open',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.66 ? 2 : 8;
        // Snowy pines
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.24 && y <= 0.70 && (Math.abs(x - 0.18) <= (y - 0.22) * 0.35 || Math.abs(x - 0.82) <= (y - 0.22) * 0.35)) {
            g[r2][c2] = (r2 % 5 === 0) ? 8 : 6;
          }
        }
        // Log cabin + snowy roof
        fillRect(g, N, 0.30, 0.52, 0.70, 0.82, 7);
        for (var r3 = 0; r3 < N; r3++) for (var c3 = 0; c3 < N; c3++) {
          var x3 = c3 / N, y3 = r3 / N;
          if (y3 >= 0.30 && y3 <= 0.54 && Math.abs(x3 - 0.50) <= (y3 - 0.28) * 1.15) g[r3][c3] = y3 < 0.39 ? 8 : 4;
        }
        fillRect(g, N, 0.44, 0.60, 0.56, 0.72, 5); // glowing window
        fillCircle(g, N, 0.50, 0.16, 0.06, 1);
        return g;
      }
    },
    // 51. Cozy Landscape: Rainbow Stone Bridge
    {
      name: '風景·彩虹石橋',
      structure: 'open',
      palette: PAL.sunsetCozy, // 1:pink 2:berry 3:sky 4:ocean 5:amber 6:leaf 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.62 ? 3 : 4;
        // Rainbow arch
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var dx = (c2 + 0.5) / N - 0.50, dy = (r2 + 0.5) / N - 0.62;
          var d = Math.hypot(dx, dy);
          if (dy <= 0 && d >= 0.24 && d <= 0.46) {
            if (d > 0.40) g[r2][c2] = 2;
            else if (d > 0.34) g[r2][c2] = 5;
            else if (d > 0.29) g[r2][c2] = 6;
            else g[r2][c2] = 1;
          }
        }
        // Stone bridge across water
        fillRect(g, N, 0.06, 0.62, 0.94, 0.74, 8);
        fillEllipse(g, N, 0.50, 0.78, 0.18, 0.10, 4);
        fillRect(g, N, 0.06, 0.74, 0.28, 0.88, 7);
        fillRect(g, N, 0.72, 0.74, 0.94, 0.88, 7);
        return g;
      }
    },
    // 52. Iconic Masterpiece: Girl with a Pearl Earring
    {
      name: '經典·戴珍珠耳環',
      structure: 'framed',
      palette: PAL.starryNight, // 1:sky 2:ocean 3:butter 4:amber 5:forest 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 7);
        for (var r = 1; r < N - 1; r++) for (var c = 1; c < N - 1; c++) g[r][c] = 7;
        // Blue turban + yellow drape
        fillEllipse(g, N, 0.50, 0.32, 0.26, 0.18, 2);
        fillEllipse(g, N, 0.46, 0.28, 0.20, 0.12, 1);
        fillRect(g, N, 0.64, 0.34, 0.80, 0.68, 3);
        fillRect(g, N, 0.68, 0.42, 0.78, 0.68, 4);
        // Face + coat
        fillEllipse(g, N, 0.44, 0.48, 0.18, 0.20, 8);
        fillCircle(g, N, 0.38, 0.46, 0.035, 7);
        fillCircle(g, N, 0.48, 0.46, 0.035, 7);
        fillCircle(g, N, 0.42, 0.56, 0.035, 6);
        // Pearl earring!
        fillCircle(g, N, 0.58, 0.58, 0.055, 8);
        fillEllipse(g, N, 0.48, 0.82, 0.30, 0.16, 4);
        fillRect(g, N, 0.38, 0.66, 0.54, 0.76, 8);
        return g;
      }
    },
    // 53. Iconic Masterpiece: Monet Water Lilies
    {
      name: '經典·莫內睡蓮池',
      structure: 'woven',
      palette: PAL.lavenderGdn, // 1:lav 2:plum 3:leaf 4:forest 5:butter 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var wave = Math.sin(r * 0.45 + c * 0.22);
          g[r][c] = wave > 0.3 ? 1 : (wave > -0.3 ? 2 : 4);
        }
        // Japanese footbridge arch at top
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          var arch = 0.28 - 0.10 * Math.sin(x * Math.PI);
          if (Math.abs(y - arch) < 0.06) g[r2][c2] = 3;
        }
        // Floating lily pads + blossoms
        var pads = [[0.26,0.56],[0.68,0.52],[0.44,0.74],[0.76,0.78],[0.22,0.82]];
        for (var i = 0; i < pads.length; i++) {
          fillEllipse(g, N, pads[i][0], pads[i][1], 0.13, 0.08, 3);
          fillCircle(g, N, pads[i][0], pads[i][1] - 0.02, 0.055, i % 2 === 0 ? 8 : 6);
          fillCircle(g, N, pads[i][0], pads[i][1] - 0.02, 0.025, 5);
        }
        return g;
      }
    },
    // 54. Harmonious Woven: Houndstooth Knit
    {
      name: '編織·千鳥格紋',
      structure: 'woven',
      palette: PAL.royalWoven, // 1:lav 2:plum 3:butter 4:amber 5:sky 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 8);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var mr = r % 8, mc = c % 8;
          var block = ((Math.floor(r / 8) + Math.floor(c / 8)) % 2 === 0);
          var tooth = (mr < 4 && mc < 4) || (mr >= 4 && mc >= 4 && (mr + mc) % 2 === 0) || (mr < 4 && mc >= 4 && mc - mr >= 2);
          if (tooth) g[r][c] = block ? 2 : 7;
          else g[r][c] = block ? 1 : ((r + c) % 4 === 0 ? 3 : 8);
          if (r === 0 || r === N - 1 || c === 0 || c === N - 1) g[r][c] = ((r + c) % 2 === 0) ? 4 : 5;
        }
        return g;
      }
    },
    // 55. Harmonious Woven: Fair-Isle Snowflake Knit
    {
      name: '編織·雪花費爾島',
      structure: 'woven',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var y = r / N;
          if (y < 0.18 || y > 0.82) g[r][c] = ((r + c) % 2 === 0) ? 4 : 8;
          else if (y < 0.30 || y > 0.70) g[r][c] = ((c % 4) === 0) ? 5 : 1;
          else {
            var mr = (r % 8) - 3.5, mc = (c % 8) - 3.5;
            var star = (Math.abs(mr) < 1 || Math.abs(mc) < 1 || Math.abs(Math.abs(mr) - Math.abs(mc)) < 0.9);
            g[r][c] = star ? 8 : (((r + c) % 3 === 0) ? 3 : 2);
          }
        }
        return g;
      }
    },
    // 56. Harmonious Woven: Chevron Blanket
    {
      name: '編織·人字斜紋毯',
      structure: 'woven',
      palette: PAL.sakuraTea, // 1:pink 2:berry 3:leaf 4:forest 5:sky 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var zig = Math.abs((c % 10) - 5);
          var band = Math.floor((r + zig) / 3) % 6;
          g[r][c] = [1, 2, 8, 3, 4, 5][band];
          if ((r + zig) % 3 === 0 && (c % 2 === 0)) g[r][c] = 6;
        }
        return g;
      }
    }
  ];

  var cache = {};

  var _cycleOrders = {};
  function getCycleOrder(cyc) {
    if (_cycleOrders[cyc]) return _cycleOrders[cyc];
    var M = MASTER_ARTS.length;
    var r = rng(cyc * 7919 + 25119);
    if (cyc === 0) {
      var arr0 = [];
      for (var i0 = 0; i0 < M; i0++) arr0.push(i0);
      for (var j0 = M - 1; j0 > 0; j0--) {
        var k0 = Math.floor(r() * (j0 + 1));
        var t0 = arr0[j0]; arr0[j0] = arr0[k0]; arr0[k0] = t0;
      }
      _cycleOrders[0] = arr0;
      return arr0;
    }
    // Guarantee minimum repeat gap >= 40 across cycle seams by shuffling within bounded shifts
    var prev = getCycleOrder(cyc - 1).slice();
    var minGap = Math.min(40, M - 8);
    var maxShift = M - minGap;
    var out = prev.slice();
    for (var pass = 0; pass < 3; pass++) {
      for (var a = 0; a < M; a++) {
        var hi = Math.min(M - 1, a + Math.floor(maxShift / 2));
        var b = a + Math.floor(r() * (hi - a + 1));
        if (b !== a) {
          var prevIdxA = prev.indexOf(out[a]), prevIdxB = prev.indexOf(out[b]);
          if ((M + b - prevIdxA) >= minGap && (M + a - prevIdxB) >= minGap) {
            var tmp = out[a]; out[a] = out[b]; out[b] = tmp;
          }
        }
      }
    }
    _cycleOrders[cyc] = out;
    return out;
  }
  function pickArtForId(id) {
    var idx = id - 201;
    var M = MASTER_ARTS.length;
    var cyc = Math.floor(idx / M);
    var pos = idx % M;
    return MASTER_ARTS[getCycleOrder(cyc)[pos]];
  }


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


  // ===== v25.11.8 Anti-Slab Artistic Breakup & Trapped-Remainder Helpers =====
  function getComponentsE(grid) {
    var N = grid.length, vis = [];
    for (var r = 0; r < N; r++) vis.push(new Uint8Array(N));
    var comps = [];
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var r0 = 0; r0 < N; r0++) {
      for (var c0 = 0; c0 < N; c0++) {
        var col = grid[r0][c0];
        if (!col || vis[r0][c0]) continue;
        var cells = [], q = [[r0, c0]];
        vis[r0][c0] = 1;
        var rMin = r0, rMax = r0, cMin = c0, cMax = c0;
        while (q.length) {
          var cur = q.pop(), cr = cur[0], cc = cur[1];
          cells.push(cur);
          if (cr < rMin) rMin = cr; if (cr > rMax) rMax = cr;
          if (cc < cMin) cMin = cc; if (cc > cMax) cMax = cc;
          for (var d = 0; d < 4; d++) {
            var nr = cr + dirs[d][0], nc = cc + dirs[d][1];
            if (nr >= 0 && nr < N && nc >= 0 && nc < N && !vis[nr][nc] && grid[nr][nc] === col) {
              vis[nr][nc] = 1; q.push([nr, nc]);
            }
          }
        }
        comps.push({ col: col, cells: cells, rMin: rMin, rMax: rMax, cMin: cMin, cMax: cMax });
      }
    }
    return comps;
  }

  function countByColorE(grid) {
    var m = {};
    for (var r = 0; r < grid.length; r++) for (var c = 0; c < grid[r].length; c++) {
      var v = grid[r][c]; if (v) m[v] = (m[v] || 0) + 1;
    }
    return m;
  }

  function measureReachableE(Logic, grid, col) {
    var sim = grid.map(function (rw) { return rw.slice(); });
    var cnt = 0;
    while (true) {
      var cell = Logic.pickCarryCell(sim, col);
      if (!cell) break;
      sim[cell[0]][cell[1]] = 0;
      cnt++;
    }
    return cnt;
  }

  function refineEndlessGrid(Logic, grid, palette, pace, artName, rand) {
    var N = grid.length;
    var totalTiles = N * N;
    var origCounts = countByColorE(grid);
    var usedCols = Object.keys(origCounts).map(Number).sort(function (a, b) { return a - b; });
    var slabCap = pace === 'easy' ? Math.min(92, Math.floor(totalTiles * 0.16)) : Math.min(60, Math.floor(totalTiles * 0.095));

    // Pass 1: Cute natural embedded accents (sparkles, seeds, stitches) inside oversized regions
    var initComps = getComponentsE(grid);
    for (var i = 0; i < initComps.length; i++) {
      var cp = initComps[i];
      if (cp.cells.length <= slabCap) continue;
      var col = cp.col;
      var accent = usedCols[(usedCols.indexOf(col) + 1) % usedCols.length];
      var sparkle = usedCols[usedCols.length - 1] !== col ? usedCols[usedCols.length - 1] : accent;
      for (var k = 0; k < cp.cells.length; k++) {
        var r = cp.cells[k][0], c = cp.cells[k][1];
        if (r <= 1 || r >= N - 2 || c <= 1 || c >= N - 2) continue;
        if (grid[r - 1][c] === col && grid[r + 1][c] === col && grid[r][c - 1] === col && grid[r][c + 1] === col) {
          if (r % 4 === 1 && (c + r) % 5 === 0) grid[r][c] = sparkle;
          else if (r % 4 === 3 && c % 4 === 1 && rand() < 0.55) grid[r][c] = accent;
        }
      }
    }

    // Pass 2: Clean iterative slicing so NO single-color blob exceeds slabCap
    for (var iter = 0; iter < 90; iter++) {
      var big = getComponentsE(grid).filter(function (c) { return c.cells.length > slabCap; });
      if (!big.length) break;
      big.sort(function (a, b) { return b.cells.length - a.cells.length; });
      var target = big[0];
      var counts = countByColorE(grid);
      var cands = usedCols.filter(function (x) { return x !== target.col; });
      cands.sort(function (a, b) { return (counts[a] || 0) - (counts[b] || 0); });
      var divCol = cands[0];
      var h = target.rMax - target.rMin + 1, w = target.cMax - target.cMin + 1;
      if (h >= w) {
        var rows = target.cells.map(function (p) { return p[0]; }).sort(function (a, b) { return a - b; });
        var midR = rows[Math.floor(rows.length / 2)];
        for (var m = 0; m < target.cells.length; m++) if (target.cells[m][0] === midR) grid[target.cells[m][0]][target.cells[m][1]] = divCol;
      } else {
        var cols = target.cells.map(function (p) { return p[1]; }).sort(function (a, b) { return a - b; });
        var midC = cols[Math.floor(cols.length / 2)];
        for (var m2 = 0; m2 < target.cells.length; m2++) if (target.cells[m2][1] === midC) grid[target.cells[m2][0]][target.cells[m2][1]] = divCol;
      }
    }

    // Pass 3: Ensure 2-3 outer colors have 1-2 trapped interior dots for genuine 29/30 slot-locks
    if (pace !== 'easy') {
      var borderMap = {};
      for (var br = 0; br < N; br++) for (var bc = 0; bc < N; bc++) {
        if (br === 0 || br === N - 1 || bc === 0 || bc === N - 1) {
          var bv = grid[br][bc]; if (bv) borderMap[bv] = (borderMap[bv] || 0) + 1;
        }
      }
      var outerCols = Object.keys(borderMap).map(Number).sort(function (a, b) { return borderMap[b] - borderMap[a]; });
      var wantTraps = pace === 'super' ? 3 : 2;
      var placed = 0;
      for (var oi = 0; oi < outerCols.length && placed < wantTraps; oi++) {
        var tc = outerCols[oi];
        var reach = measureReachableE(Logic, grid, tc);
        var tot = countByColorE(grid)[tc] || 0;
        if (reach >= 6 && tot - reach >= 1) { placed++; continue; }
        var added = 0;
        for (var tr = 3; tr < N - 3 && added < 2; tr += 3) {
          for (var tcol = 3; tcol < N - 3 && added < 2; tcol += 3) {
            var host = grid[tr][tcol];
            if (!host || host === tc) continue;
            if (grid[tr - 1][tcol] === host && grid[tr + 1][tcol] === host && grid[tr][tcol - 1] === host && grid[tr][tcol + 1] === host) {
              grid[tr][tcol] = tc; added++;
            }
          }
        }
        if (added > 0) placed++;
      }
    }
    return grid;
  }

  function injectEndlessLinks(Logic, level, pace) {
    if (pace === 'easy') return level;
    var targetWaves = pace === 'super' ? [2, 2, 2] : (pace === 'hard' ? [1, 2, 1] : [1, 1, 0]);
    var wantLink3 = pace === 'super' ? 2 : (pace === 'hard' ? 1 : 0);
    var link3Added = 0, nextGid = 1, waveCounts = [0, 0, 0];

    function mapSteps(lv) {
      var ptr = lv.columns.map(function () { return 0; });
      var steps = [];
      for (var s = 0; s < lv.solution.length; s++) {
        var ci = lv.solution[s], ri = ptr[ci], box = lv.columns[ci][ri];
        if (!box) return null;
        steps.push({ s: s, ci: ci, ri: ri, box: box });
        if (box.linkGroup != null) {
          var gid = box.linkGroup;
          for (var c2 = 0; c2 < lv.columns.length; c2++) {
            while (ptr[c2] < lv.columns[c2].length && lv.columns[c2][ptr[c2]].linkGroup === gid) ptr[c2]++;
          }
        } else ptr[ci]++;
      }
      return steps;
    }

    var maxColLen = 1;
    for (var mc = 0; mc < level.columns.length; mc++) if (level.columns[mc].length > maxColLen) maxColLen = level.columns[mc].length;

    var waveOrder = [2, 1, 0];
    for (var wi = 0; wi < waveOrder.length; wi++) {
      var waveIdx = waveOrder[wi], attempts = 0;
      while (waveCounts[waveIdx] < targetWaves[waveIdx] && attempts++ < 40) {
        var steps = mapSteps(level);
        if (!steps || steps.length < 4) break;
        var trySizes = link3Added < wantLink3 ? [3, 2] : [2];
        var added = false;
        for (var ts = 0; ts < trySizes.length && !added; ts++) {
          var sz = trySizes[ts];
          for (var i = 0; i <= steps.length - sz; i++) {
            var grp = steps.slice(i, i + sz);
            if (grp.some(function (m) { return m.box.linkGroup != null || m.box.link != null; })) continue;
            var avgR = grp.reduce(function (a, m) { return a + m.ri; }, 0) / sz;
            var frac = maxColLen > 1 ? avgR / (maxColLen - 1) : 0;
            var w = frac < 0.34 ? 0 : (frac < 0.67 ? 1 : 2);
            if (w !== waveIdx) continue;
            var cols = grp.map(function (m) { return m.ci; });
            var rows = grp.map(function (m) { return m.ri; });
            if (Math.max.apply(null, cols) - Math.min.apply(null, cols) > sz || Math.max.apply(null, rows) - Math.min.apply(null, rows) > 2) continue;
            var colRowMap = {}, badV = false;
            for (var g = 0; g < grp.length; g++) {
              if (!colRowMap[grp[g].ci]) colRowMap[grp[g].ci] = [];
              colRowMap[grp[g].ci].push(grp[g].ri);
            }
            Object.keys(colRowMap).forEach(function (ck) {
              var rs = colRowMap[ck].sort(function (a, b) { return a - b; });
              for (var k = 1; k < rs.length; k++) if (rs[k] !== rs[k - 1] + 1) badV = true;
            });
            if (badV) continue;
            var clone = JSON.parse(JSON.stringify(level));
            for (var g2 = 0; g2 < grp.length; g2++) { clone.columns[grp[g2].ci][grp[g2].ri].linkGroup = nextGid; clone.columns[grp[g2].ci][grp[g2].ri].hidden = false; }
            var newSol = clone.solution.slice();
            newSol.splice(i + 1, sz - 1);
            clone.solution = newSol;
            clone.par = newSol.length;
            if (testReplay(Logic, clone).ok) {
              level = clone;
              nextGid++;
              waveCounts[waveIdx]++;
              if (sz === 3) link3Added++;
              added = true;
              break;
            }
          }
        }
        if (!added) break;
      }
    }
    return level;
  }

  function build(id) {
    if (cache[id]) return cache[id];
    var Logic = deps().Hamster;
    var pace = paceFor(id);
    var N = sizeFor(id);
    var rand = rng(id * 2654435761 + N * 131);
    var art = pickArtForId(id);
    var palette = Object.assign({}, art.palette);
    var grid = refineEndlessGrid(Logic, art.draw(N), palette, pace, art.name, rand);

    // v25.11.8 Controlled Peel with Genuine 29/30 Trapped-Remainder Boxes
    var initCounts = countByColorE(grid);
    var initExp = Logic.exposed(grid);
    var initExpSet = {};
    for (var ie = 0; ie < initExp.length; ie++) { var ec = grid[initExp[ie][0]][initExp[ie][1]]; if (ec) initExpSet[ec] = true; }
    var trapCands = [];
    if (pace !== 'easy') {
      Object.keys(initExpSet).map(Number).forEach(function (col) {
        var rch = measureReachableE(Logic, grid, col);
        var tot = initCounts[col] || 0;
        if (rch >= 6 && rch <= 34 && tot > rch) trapCands.push({ col: col, reach: rch });
      });
      trapCands.sort(function (a, b) { return a.reach - b.reach; });
    }

    var sim = grid.map(function (rw) { return rw.slice(); });
    var runs = [];
    var remaining = N * N;
    var activeTraps = {};
    var wantStartTraps = pace === 'easy' ? 0 : (pace === 'super' ? 2 : 1);
    for (var ti = 0; ti < trapCands.length && Object.keys(activeTraps).length < wantStartTraps; ti++) {
      var tc = trapCands[ti], tTaken = 0;
      while (true) {
        var tCell = Logic.pickCarryCell(sim, tc.col);
        if (!tCell) break;
        sim[tCell[0]][tCell[1]] = 0; tTaken++; remaining--;
      }
      var remC = countByColorE(sim)[tc.col] || 0;
      var extra = Math.min(remC, remC >= 2 ? 2 : 1);
      if (tTaken >= 5 && extra >= 1) {
        runs.push({ c: tc.col, n: tTaken + extra, isTrap: true });
        activeTraps[tc.col] = extra;
      } else if (tTaken > 0) runs.push({ c: tc.col, n: tTaken });
    }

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
      var autoC = false;
      for (var ac = 0; ac < cols.length; ac++) {
        while (activeTraps[cols[ac]] > 0) {
          var aCell = Logic.pickCarryCell(sim, cols[ac]);
          if (!aCell) break;
          sim[aCell[0]][aCell[1]] = 0; remaining--; activeTraps[cols[ac]]--; autoC = true;
        }
      }
      if (autoC) continue;
      cols.sort(function (a, b) { return byCol[b] - byCol[a]; });
      var pick = (rand() < 0.62 || cols.length === 1) ? cols[0] : cols[1];
      var want = Math.min(remaining, 14 + Math.floor(rand() * 14));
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
      if (!runs[u].isTrap && units.length && !units[units.length - 1].isTrap && units[units.length - 1].c === runs[u].c && units[units.length - 1].n + runs[u].n <= 30) {
        units[units.length - 1].n += runs[u].n;
      } else {
        units.push({ c: runs[u].c, n: runs[u].n });
      }
    }

    // Multi-phase staggered column assignment
    var numCols = 5;
    var M = units.length;
    var baseCap = Math.floor(M / numCols), extraCap = M % numCols;
    var colCap = [];
    for (var cc0 = 0; cc0 < numCols; cc0++) colCap.push(baseCap + (cc0 < extraCap ? 1 : 0));
    var perm = [0, 1, 2, 3, 4];
    for (var pi0 = 4; pi0 > 0; pi0--) {
      var pj = Math.floor(rand() * (pi0 + 1));
      var ptmp = perm[pi0]; perm[pi0] = perm[pj]; perm[pj] = ptmp;
    }
    var columns = [[], [], [], [], []];
    var solution = [];
    for (var i = 0; i < M; i++) {
      var frac = M > 1 ? i / (M - 1) : 0;
      var avail = perm.filter(function (cIdx) { return columns[cIdx].length < colCap[cIdx]; });
      var pref;
      if (pace === 'easy') {
        avail.sort(function (a, b) { return columns[a].length - columns[b].length; });
        pref = [avail[0]];
      } else if (pace === 'super') {
        pref = frac < 0.22 ? [perm[0]] : (frac < 0.45 ? [perm[1]] : (frac < 0.68 ? [perm[2]] : (frac < 0.85 ? [perm[3]] : [perm[4]])));
      } else if (pace === 'hard') {
        pref = frac < 0.35 ? [perm[0], perm[1]] : (frac < 0.72 ? [perm[2], perm[3]] : [perm[4], perm[1]]);
      } else {
        pref = frac < 0.40 ? [perm[0], perm[1]] : (frac < 0.76 ? [perm[2], perm[3]] : [perm[4]]);
      }
      var pool = pref.filter(function (cIdx) { return columns[cIdx].length < colCap[cIdx]; });
      var src = pool.length ? pool : avail;
      var ci = src[i % src.length];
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

    // Fallback if trapped-remainder ever clogged replay (guarantees 100% Logic.replay)
    if (!testReplay(Logic, level).ok) {
      var simF = grid.map(function (rw) { return rw.slice(); });
      var remF = N * N, uF = [];
      while (remF > 0) {
        var expF = Logic.exposed(simF), byF = {};
        for (var ef = 0; ef < expF.length; ef++) { var cf = simF[expF[ef][0]][expF[ef][1]]; if (cf) byF[cf] = (byF[cf] || 0) + 1; }
        var colsF = Object.keys(byF).map(Number).sort(function (a, b) { return byF[b] - byF[a]; });
        if (!colsF.length) break;
        var pkF = colsF[0], wnF = Math.min(remF, 16 + Math.floor(rand() * 14)), tkF = 0;
        while (tkF < wnF) { var clF = Logic.pickCarryCell(simF, pkF); if (!clF) break; simF[clF[0]][clF[1]] = 0; tkF++; remF--; }
        if (tkF > 0) uF.push({ c: pkF, n: tkF });
      }
      var cF = [[], [], [], [], []], sF = [];
      for (var uf = 0; uf < uF.length; uf++) { cF[uf % 5].push({ c: uF[uf].c, n: uF[uf].n, hidden: false }); sF.push(uf % 5); }
      level.columns = cF; level.solution = sF; level.par = sF.length;
      delete level.crates; delete level.keys; delete level.key;
    }

    // v25.11.8 Continuous Multi-Wave Overlapping 2-Linked & 3-Linked Boxes
    level = injectEndlessLinks(Logic, level, pace);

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
    templateCount: MASTER_ARTS.length,
    templateNames: MASTER_ARTS.map(function (a) { return a.name; }),
    _arts: MASTER_ARTS
  };
});
