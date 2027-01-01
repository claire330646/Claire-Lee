/**
 * Hamster Gourmet v25.11.11 — Endless Levels (Lv.201+)
 * Deterministic 28x28 to 32x32 Colony Flow!-tier boards with:
 *  - Warm, comfortable, non-neon 2-shade gradient palettes (minDE76 >= 38.5, minDE2000 >= 25, max 2 per hue family)
 *  - 108 distinct recognizable templates with deterministic long-gap shuffled cycling (cute foods, cute animals, cozy landscapes, iconic masterpieces, harmonious woven/knit)
 *  - 4 diverse strategic board structures: open multi-color silhouettes, nested frame-inside-frame onion rings,
 *    interlocking woven pockets, and selective multi-layer frames
 *  - 1-2 strategic wooden shutter crates (including color-locked bindColor crates!)
 *  - 2-3 exact-cell-hex keys
 *  - 10-level cadence: ending 0 super, ending 1 & 5 breathers, 3 & 8 hard (zero consecutive hard/super)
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
    },
    // ===== v25.11.10 WAVE 2 EXPANSION: +52 BRAND-NEW ORIGINAL TEMPLATES (TOTAL 108) =====
    // 57. Food: Strawberry Daifuku
    {
      name: '美食·草莓大福',
      structure: 'open',
      palette: PAL.sakuraTea, // 1:pink 2:berry 3:leaf 4:forest 5:sky 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.62 ? ((r + c) % 4 === 0 ? 6 : 5) : 3;
        fillRect(g, N, 0.10, 0.78, 0.90, 0.88, 4);
        fillEllipse(g, N, 0.50, 0.62, 0.34, 0.24, 8);
        fillEllipse(g, N, 0.50, 0.66, 0.30, 0.16, 1);
        fillEllipse(g, N, 0.50, 0.38, 0.17, 0.18, 2);
        fillEllipse(g, N, 0.50, 0.22, 0.10, 0.05, 4);
        fillCircle(g, N, 0.44, 0.36, 0.028, 6);
        fillCircle(g, N, 0.56, 0.40, 0.028, 6);
        fillCircle(g, N, 0.38, 0.64, 0.035, 7);
        fillCircle(g, N, 0.62, 0.64, 0.035, 7);
        return g;
      }
    },
    // 58. Food: Takoyaki Boat
    {
      name: '美食·章魚燒',
      structure: 'open',
      palette: PAL.autumnHarv, // 1:butter 2:amber 3:pink 4:berry 5:blue 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.55 ? 5 : 8;
        fillEllipse(g, N, 0.50, 0.68, 0.42, 0.20, 7);
        fillEllipse(g, N, 0.50, 0.64, 0.37, 0.15, 2);
        var xs = [0.28, 0.50, 0.72];
        for (var i = 0; i < 3; i++) {
          fillCircle(g, N, xs[i], 0.46, 0.14, 2);
          fillEllipse(g, N, xs[i], 0.39, 0.11, 0.06, 7);
          fillRect(g, N, xs[i] - 0.08, 0.40, xs[i] + 0.08, 0.44, 1);
          fillCircle(g, N, xs[i], 0.36, 0.035, 6);
        }
        fillRect(g, N, 0.70, 0.14, 0.76, 0.38, 1);
        fillCircle(g, N, 0.22, 0.24, 0.06, 3);
        fillCircle(g, N, 0.34, 0.20, 0.05, 4);
        return g;
      }
    },
    // 59. Food: Cream Puff
    {
      name: '美食·奶油泡芙',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.65 ? ((r + c) % 5 === 0 ? 3 : 5) : 6;
        fillRect(g, N, 0.12, 0.78, 0.88, 0.88, 8);
        fillEllipse(g, N, 0.50, 0.62, 0.34, 0.18, 2);
        fillEllipse(g, N, 0.50, 0.54, 0.36, 0.10, 8);
        fillEllipse(g, N, 0.50, 0.40, 0.32, 0.18, 2);
        fillEllipse(g, N, 0.50, 0.34, 0.22, 0.08, 1);
        fillCircle(g, N, 0.42, 0.30, 0.03, 8);
        fillCircle(g, N, 0.58, 0.32, 0.03, 8);
        fillCircle(g, N, 0.50, 0.22, 0.07, 4);
        fillCircle(g, N, 0.57, 0.20, 0.04, 6);
        return g;
      }
    },
    // 60. Food: Mango Shaved Ice
    {
      name: '美食·芒果刨冰',
      structure: 'open',
      palette: PAL.starryNight, // 1:sky 2:ocean 3:butter 4:amber 5:forest 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.65 ? 1 : 2;
        fillEllipse(g, N, 0.50, 0.48, 0.32, 0.28, 3);
        fillEllipse(g, N, 0.50, 0.30, 0.20, 0.16, 8);
        fillRect(g, N, 0.30, 0.44, 0.40, 0.54, 4);
        fillRect(g, N, 0.54, 0.40, 0.66, 0.50, 4);
        fillRect(g, N, 0.42, 0.52, 0.54, 0.62, 4);
        fillCircle(g, N, 0.50, 0.16, 0.06, 6);
        fillEllipse(g, N, 0.59, 0.18, 0.06, 0.04, 5);
        fillEllipse(g, N, 0.50, 0.72, 0.36, 0.15, 2);
        fillRect(g, N, 0.32, 0.80, 0.68, 0.89, 7);
        return g;
      }
    },
    // 61. Food: Blueberry Pie
    {
      name: '美食·藍莓派',
      structure: 'onion',
      palette: PAL.starryNight,
      draw: function (N) {
        var g = makeGrid(N, 8);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = ((r + c) % 4 === 0) ? 1 : 8;
        fillCircle(g, N, 0.50, 0.50, 0.42, 4);
        fillCircle(g, N, 0.50, 0.50, 0.34, 2);
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          if (Math.hypot((c2 + 0.5) / N - 0.5, (r2 + 0.5) / N - 0.5) <= 0.33) {
            if ((r2 % 5 === 0) || (c2 % 5 === 0)) g[r2][c2] = 3;
            else if ((r2 + c2) % 3 === 0) g[r2][c2] = 1;
          }
        }
        fillCircle(g, N, 0.50, 0.50, 0.09, 6);
        fillEllipse(g, N, 0.58, 0.46, 0.06, 0.04, 5);
        return g;
      }
    },
    // 62. Food: Matcha Mille-Crepe
    {
      name: '美食·抹茶千層',
      structure: 'open',
      palette: PAL.meadowSky, // 1:leaf 2:forest 3:sky 4:ocean 5:berry 6:butter 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.68 ? 3 : 4;
        fillRect(g, N, 0.10, 0.78, 0.90, 0.88, 7);
        for (var layer = 0; layer < 8; layer++) {
          var y0 = 0.28 + layer * 0.062;
          fillRect(g, N, 0.18, y0, 0.82, y0 + 0.032, layer % 2 === 0 ? 1 : 8);
          fillRect(g, N, 0.18, y0 + 0.032, 0.82, y0 + 0.062, 2);
        }
        fillEllipse(g, N, 0.50, 0.24, 0.16, 0.08, 8);
        fillCircle(g, N, 0.50, 0.18, 0.07, 5);
        fillCircle(g, N, 0.36, 0.24, 0.045, 6);
        fillCircle(g, N, 0.64, 0.24, 0.045, 6);
        return g;
      }
    },
    // 63. Food: Honey Toast
    {
      name: '美食·蜂蜜吐司',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.64 ? 5 : 6;
        fillRect(g, N, 0.16, 0.30, 0.84, 0.84, 7);
        fillRect(g, N, 0.22, 0.36, 0.78, 0.78, 2);
        fillRect(g, N, 0.28, 0.42, 0.72, 0.72, 1);
        fillRect(g, N, 0.38, 0.46, 0.62, 0.64, 8);
        fillCircle(g, N, 0.34, 0.34, 0.08, 4);
        fillCircle(g, N, 0.66, 0.34, 0.08, 3);
        fillEllipse(g, N, 0.50, 0.28, 0.10, 0.05, 6);
        return g;
      }
    },
    // 64. Food: Tanghulu Skewer
    {
      name: '美食·糖葫蘆',
      structure: 'open',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          g[r][c] = ((r + c) % 6 === 0) ? 2 : 1;
          if (Math.abs((r / N) - (1 - c / N)) < 0.04) g[r][c] = 7;
        }
        var pts = [[0.24, 0.76], [0.41, 0.59], [0.58, 0.42], [0.75, 0.25]];
        for (var i = 0; i < pts.length; i++) {
          fillCircle(g, N, pts[i][0], pts[i][1], 0.12, i % 2 === 0 ? 4 : 3);
          fillCircle(g, N, pts[i][0] - 0.04, pts[i][1] - 0.04, 0.035, 8);
        }
        fillCircle(g, N, 0.22, 0.24, 0.07, 5);
        fillCircle(g, N, 0.78, 0.76, 0.08, 6);
        return g;
      }
    },
    // 65. Food: Omurice
    {
      name: '美食·蛋包飯',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = (r + c) % 2 === 0 ? 5 : 3;
        fillEllipse(g, N, 0.50, 0.54, 0.42, 0.34, 8);
        fillEllipse(g, N, 0.50, 0.54, 0.34, 0.22, 1);
        fillEllipse(g, N, 0.50, 0.62, 0.30, 0.10, 2);
        // Ketchup heart in center
        fillCircle(g, N, 0.45, 0.49, 0.06, 4);
        fillCircle(g, N, 0.55, 0.49, 0.06, 4);
        fillEllipse(g, N, 0.50, 0.55, 0.08, 0.06, 4);
        // Side broccoli
        fillCircle(g, N, 0.22, 0.34, 0.08, 6);
        fillCircle(g, N, 0.78, 0.34, 0.08, 6);
        fillRect(g, N, 0.14, 0.80, 0.86, 0.88, 7);
        return g;
      }
    },
    // 66. Food: Crepe Cone
    {
      name: '美食·可麗餅',
      structure: 'open',
      palette: PAL.sunsetCozy, // 1:pink 2:berry 3:sky 4:ocean 5:amber 6:leaf 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = c / N, y = r / N;
          g[r][c] = y < 0.5 ? 3 : 4;
          if (y >= 0.40 && y <= 0.90 && Math.abs(x - 0.50) <= (0.92 - y) * 0.62) {
            g[r][c] = (Math.floor((x + y) * 14) % 2 === 0) ? 5 : 7;
          }
        }
        fillEllipse(g, N, 0.50, 0.36, 0.28, 0.16, 8);
        fillCircle(g, N, 0.36, 0.30, 0.09, 2);
        fillCircle(g, N, 0.64, 0.30, 0.09, 1);
        fillCircle(g, N, 0.50, 0.22, 0.09, 2);
        fillEllipse(g, N, 0.58, 0.18, 0.07, 0.04, 6);
        return g;
      }
    },
    // 67. Food: Pineapple Cake
    {
      name: '美食·鳳梨酥',
      structure: 'frame',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 6);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = ((r + c) % 4 === 0) ? 5 : 6;
        fillRect(g, N, 0.16, 0.20, 0.84, 0.82, 2);
        fillRect(g, N, 0.22, 0.26, 0.78, 0.76, 1);
        for (var r2 = Math.floor(N * 0.26); r2 <= Math.floor(N * 0.76); r2++) {
          for (var c2 = Math.floor(N * 0.22); c2 <= Math.floor(N * 0.78); c2++) {
            if ((r2 + c2) % 6 === 0 || (r2 - c2 + 60) % 6 === 0) g[r2][c2] = 2;
          }
        }
        fillEllipse(g, N, 0.50, 0.44, 0.14, 0.10, 4);
        fillEllipse(g, N, 0.50, 0.32, 0.12, 0.05, 6);
        fillRect(g, N, 0.12, 0.84, 0.88, 0.92, 8);
        return g;
      }
    },
    // 68. Food: Apple Pie
    {
      name: '美食·蘋果派',
      structure: 'onion',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = ((r % 4 === 0) || (c % 4 === 0)) ? 8 : 5;
        fillCircle(g, N, 0.50, 0.50, 0.42, 7);
        fillCircle(g, N, 0.50, 0.50, 0.36, 2);
        fillCircle(g, N, 0.50, 0.50, 0.28, 4);
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          if (Math.hypot((c2 + 0.5) / N - 0.5, (r2 + 0.5) / N - 0.5) <= 0.28) {
            if (r2 % 4 === 0 || c2 % 4 === 0) g[r2][c2] = 1;
          }
        }
        fillCircle(g, N, 0.50, 0.50, 0.08, 3);
        fillEllipse(g, N, 0.58, 0.46, 0.06, 0.04, 6);
        return g;
      }
    },
    // 69. Food: Grape Parfait
    {
      name: '美食·葡萄聖代',
      structure: 'open',
      palette: PAL.lavenderGdn, // 1:lav 2:purple 3:leaf 4:forest 5:butter 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.65 ? ((r + c) % 5 === 0 ? 3 : 5) : 4;
        fillRect(g, N, 0.30, 0.46, 0.70, 0.78, 8);
        fillRect(g, N, 0.34, 0.52, 0.66, 0.62, 1);
        fillRect(g, N, 0.34, 0.64, 0.66, 0.74, 2);
        fillRect(g, N, 0.44, 0.78, 0.56, 0.88, 7);
        fillRect(g, N, 0.30, 0.86, 0.70, 0.92, 7);
        fillEllipse(g, N, 0.50, 0.42, 0.24, 0.12, 8);
        var gp = [[0.40, 0.30], [0.50, 0.26], [0.60, 0.30], [0.45, 0.20], [0.55, 0.20]];
        for (var i = 0; i < gp.length; i++) fillCircle(g, N, gp[i][0], gp[i][1], 0.065, i % 2 === 0 ? 2 : 1);
        fillEllipse(g, N, 0.62, 0.18, 0.07, 0.04, 3);
        fillCircle(g, N, 0.34, 0.22, 0.05, 6);
        return g;
      }
    },
    // 70. Food: Club Sandwich
    {
      name: '美食·三明治',
      structure: 'open',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.68 ? 3 : 4;
        fillRect(g, N, 0.14, 0.24, 0.86, 0.34, 7);
        fillRect(g, N, 0.18, 0.28, 0.82, 0.38, 8);
        fillRect(g, N, 0.16, 0.38, 0.84, 0.46, 1);
        fillRect(g, N, 0.18, 0.46, 0.82, 0.54, 5);
        fillRect(g, N, 0.18, 0.54, 0.82, 0.62, 6);
        fillRect(g, N, 0.16, 0.62, 0.84, 0.70, 2);
        fillRect(g, N, 0.14, 0.70, 0.86, 0.82, 8);
        fillRect(g, N, 0.14, 0.78, 0.86, 0.86, 7);
        fillCircle(g, N, 0.50, 0.16, 0.07, 5);
        return g;
      }
    },
    // 71. Food: Cheesecake Wedge
    {
      name: '美食·起司蛋糕',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.68 ? 5 : 8;
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.34 && y <= 0.76 && x >= 0.16 && x <= 0.84) {
            if (y < 0.44 && x > 0.16 + (0.44 - y) * 3.0) g[r2][c2] = 2;
            else if (y >= 0.44) g[r2][c2] = 1;
          }
        }
        fillRect(g, N, 0.16, 0.74, 0.84, 0.84, 7);
        fillCircle(g, N, 0.38, 0.34, 0.08, 4);
        fillCircle(g, N, 0.54, 0.36, 0.065, 3);
        fillEllipse(g, N, 0.64, 0.34, 0.07, 0.04, 6);
        return g;
      }
    },
    // 72. Food: Peach Soda
    {
      name: '美食·蜜桃氣泡飲',
      structure: 'open',
      palette: PAL.sakuraTea,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.72 ? 5 : 3;
        fillRect(g, N, 0.28, 0.28, 0.72, 0.86, 8);
        fillRect(g, N, 0.32, 0.34, 0.68, 0.58, 1);
        fillRect(g, N, 0.32, 0.58, 0.68, 0.82, 2);
        fillRect(g, N, 0.38, 0.40, 0.48, 0.50, 8);
        fillRect(g, N, 0.52, 0.50, 0.62, 0.60, 8);
        fillCircle(g, N, 0.44, 0.68, 0.04, 6);
        fillCircle(g, N, 0.58, 0.72, 0.035, 8);
        fillRect(g, N, 0.58, 0.10, 0.64, 0.36, 4);
        fillCircle(g, N, 0.30, 0.28, 0.10, 6);
        fillCircle(g, N, 0.30, 0.28, 0.06, 1);
        return g;
      }
    },
    // 73. Food: Pineapple Bun
    {
      name: '美食·甜甜菠蘿包',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.68 ? 5 : 6;
        fillEllipse(g, N, 0.50, 0.56, 0.38, 0.28, 2);
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var dx = ((c2 + 0.5) / N - 0.50) / 0.36, dy = ((r2 + 0.5) / N - 0.46) / 0.22;
          if (dx * dx + dy * dy <= 1 && r2 < N * 0.58) {
            g[r2][c2] = ((r2 + c2) % 5 === 0 || (r2 - c2 + 50) % 5 === 0) ? 7 : 1;
          }
        }
        fillRect(g, N, 0.22, 0.58, 0.78, 0.68, 8);
        fillRect(g, N, 0.34, 0.60, 0.66, 0.66, 1);
        fillRect(g, N, 0.14, 0.82, 0.86, 0.90, 4);
        return g;
      }
    },
    // 74. Food: Shrimp Tempura
    {
      name: '美食·鮮蝦天婦羅',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.65 ? 5 : 7;
        fillEllipse(g, N, 0.50, 0.54, 0.42, 0.32, 8);
        fillEllipse(g, N, 0.32, 0.44, 0.16, 0.12, 6);
        fillEllipse(g, N, 0.48, 0.50, 0.24, 0.13, 1);
        fillEllipse(g, N, 0.46, 0.54, 0.18, 0.08, 2);
        fillEllipse(g, N, 0.74, 0.42, 0.11, 0.09, 4);
        fillCircle(g, N, 0.78, 0.36, 0.06, 3);
        fillCircle(g, N, 0.24, 0.68, 0.08, 7);
        fillCircle(g, N, 0.24, 0.68, 0.05, 2);
        return g;
      }
    },

    // ===== 14 NEW CUTE ANIMALS =====
    // 75. Animal: Baby Sea Otter
    {
      name: '萌寵·海獺寶寶',
      structure: 'open',
      palette: PAL.starryNight, // 1:sky 2:ocean 3:butter 4:amber 5:forest 6:berry 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = (r % 4 === 0) ? 2 : 1;
        fillEllipse(g, N, 0.50, 0.56, 0.34, 0.32, 4);
        fillEllipse(g, N, 0.50, 0.62, 0.24, 0.22, 8);
        fillCircle(g, N, 0.24, 0.32, 0.09, 7);
        fillCircle(g, N, 0.76, 0.32, 0.09, 7);
        fillCircle(g, N, 0.38, 0.42, 0.045, 7);
        fillCircle(g, N, 0.62, 0.42, 0.045, 7);
        fillEllipse(g, N, 0.50, 0.48, 0.06, 0.04, 7);
        // Yellow scallop shell in paws
        fillCircle(g, N, 0.50, 0.68, 0.13, 3);
        fillCircle(g, N, 0.34, 0.66, 0.06, 7);
        fillCircle(g, N, 0.66, 0.66, 0.06, 7);
        return g;
      }
    },
    // 76. Animal: Smiling Dolphin
    {
      name: '萌寵·微笑海豚',
      structure: 'open',
      palette: PAL.oceanBerry, // 1:sky 2:ocean 3:pink 4:berry 5:butter 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var y = r / N;
          g[r][c] = y < 0.66 ? 1 : (y < 0.74 ? 8 : 2);
        }
        fillCircle(g, N, 0.80, 0.20, 0.11, 5);
        fillEllipse(g, N, 0.48, 0.48, 0.32, 0.20, 2);
        fillEllipse(g, N, 0.46, 0.54, 0.24, 0.10, 8);
        fillEllipse(g, N, 0.20, 0.52, 0.10, 0.05, 2);
        fillEllipse(g, N, 0.54, 0.30, 0.09, 0.10, 2);
        fillEllipse(g, N, 0.78, 0.60, 0.11, 0.07, 2);
        fillCircle(g, N, 0.34, 0.44, 0.04, 7);
        fillCircle(g, N, 0.38, 0.50, 0.04, 3);
        return g;
      }
    },
    // 77. Animal: Fluffy Alpaca
    {
      name: '萌寵·草泥馬',
      structure: 'open',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.68 ? 3 : 1;
        fillEllipse(g, N, 0.34, 0.20, 0.07, 0.14, 8);
        fillEllipse(g, N, 0.66, 0.20, 0.07, 0.14, 8);
        fillEllipse(g, N, 0.50, 0.44, 0.28, 0.24, 8);
        fillRect(g, N, 0.34, 0.60, 0.66, 0.88, 8);
        // Colorful scarf
        fillRect(g, N, 0.30, 0.64, 0.70, 0.74, 5);
        fillRect(g, N, 0.30, 0.70, 0.70, 0.76, 6);
        fillCircle(g, N, 0.40, 0.42, 0.045, 7);
        fillCircle(g, N, 0.60, 0.42, 0.045, 7);
        fillEllipse(g, N, 0.50, 0.50, 0.06, 0.04, 7);
        fillCircle(g, N, 0.20, 0.78, 0.06, 2);
        fillCircle(g, N, 0.80, 0.78, 0.06, 2);
        return g;
      }
    },
    // 78. Animal: Baby Giraffe
    {
      name: '萌寵·長頸鹿',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.72 ? 5 : 6;
        fillRect(g, N, 0.38, 0.10, 0.44, 0.26, 7);
        fillRect(g, N, 0.56, 0.10, 0.62, 0.26, 7);
        fillCircle(g, N, 0.41, 0.10, 0.045, 2);
        fillCircle(g, N, 0.59, 0.10, 0.045, 2);
        fillEllipse(g, N, 0.50, 0.42, 0.28, 0.22, 1);
        fillRect(g, N, 0.36, 0.58, 0.64, 0.90, 1);
        fillCircle(g, N, 0.42, 0.70, 0.06, 2);
        fillCircle(g, N, 0.58, 0.80, 0.06, 2);
        fillCircle(g, N, 0.50, 0.30, 0.05, 2);
        fillEllipse(g, N, 0.50, 0.52, 0.20, 0.10, 8);
        fillCircle(g, N, 0.38, 0.40, 0.045, 7);
        fillCircle(g, N, 0.62, 0.40, 0.045, 7);
        fillCircle(g, N, 0.28, 0.48, 0.045, 3);
        fillCircle(g, N, 0.72, 0.48, 0.045, 3);
        return g;
      }
    },
    // 79. Animal: White Seal Pup
    {
      name: '萌寵·小海豹',
      structure: 'open',
      palette: PAL.oceanBerry,
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.64 ? 1 : 2;
        fillEllipse(g, N, 0.50, 0.74, 0.44, 0.14, 1);
        fillEllipse(g, N, 0.50, 0.56, 0.34, 0.28, 8);
        fillCircle(g, N, 0.38, 0.48, 0.05, 7);
        fillCircle(g, N, 0.62, 0.48, 0.05, 7);
        fillEllipse(g, N, 0.50, 0.55, 0.06, 0.04, 7);
        fillCircle(g, N, 0.30, 0.56, 0.05, 3);
        fillCircle(g, N, 0.70, 0.56, 0.05, 3);
        fillCircle(g, N, 0.22, 0.22, 0.08, 5);
        fillEllipse(g, N, 0.78, 0.72, 0.10, 0.05, 4);
        return g;
      }
    },
    // 80. Animal: Pink Flamingo
    {
      name: '萌寵·粉紅紅鶴',
      structure: 'open',
      palette: PAL.sakuraTea,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.68 ? 5 : 3;
        fillEllipse(g, N, 0.52, 0.56, 0.28, 0.20, 1);
        fillEllipse(g, N, 0.56, 0.58, 0.20, 0.12, 2);
        fillRect(g, N, 0.34, 0.26, 0.44, 0.56, 1);
        fillCircle(g, N, 0.38, 0.24, 0.10, 1);
        fillRect(g, N, 0.20, 0.22, 0.30, 0.28, 7);
        fillCircle(g, N, 0.36, 0.22, 0.03, 7);
        fillRect(g, N, 0.46, 0.72, 0.52, 0.92, 2);
        fillRect(g, N, 0.58, 0.72, 0.64, 0.92, 2);
        fillCircle(g, N, 0.80, 0.22, 0.09, 6);
        fillRect(g, N, 0.12, 0.56, 0.18, 0.88, 4);
        return g;
      }
    },
    // 81. Animal: Baby Sloth
    {
      name: '萌寵·樹懶寶寶',
      structure: 'open',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.30 ? 1 : 3;
        fillRect(g, N, 0.06, 0.22, 0.94, 0.32, 7);
        fillCircle(g, N, 0.16, 0.16, 0.10, 2);
        fillCircle(g, N, 0.84, 0.16, 0.10, 2);
        fillEllipse(g, N, 0.50, 0.56, 0.34, 0.28, 7);
        fillEllipse(g, N, 0.50, 0.56, 0.26, 0.20, 8);
        fillEllipse(g, N, 0.36, 0.54, 0.09, 0.06, 7);
        fillEllipse(g, N, 0.64, 0.54, 0.09, 0.06, 7);
        fillCircle(g, N, 0.50, 0.60, 0.05, 7);
        fillCircle(g, N, 0.32, 0.64, 0.04, 5);
        fillCircle(g, N, 0.68, 0.64, 0.04, 5);
        fillCircle(g, N, 0.24, 0.82, 0.07, 6);
        return g;
      }
    },
    // 82. Animal: Onsen Capybara
    {
      name: '萌寵·小水豚',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.62 ? 6 : 5;
        fillEllipse(g, N, 0.50, 0.58, 0.36, 0.28, 2);
        fillEllipse(g, N, 0.50, 0.66, 0.30, 0.18, 7);
        fillCircle(g, N, 0.26, 0.36, 0.08, 7);
        fillCircle(g, N, 0.74, 0.36, 0.08, 7);
        fillRect(g, N, 0.34, 0.50, 0.44, 0.54, 7);
        fillRect(g, N, 0.56, 0.50, 0.66, 0.54, 7);
        fillEllipse(g, N, 0.50, 0.60, 0.09, 0.06, 7);
        // Yuzu citrus on head!
        fillCircle(g, N, 0.50, 0.24, 0.11, 1);
        fillEllipse(g, N, 0.58, 0.16, 0.06, 0.04, 6);
        fillEllipse(g, N, 0.22, 0.78, 0.12, 0.05, 8);
        fillEllipse(g, N, 0.78, 0.78, 0.12, 0.05, 8);
        return g;
      }
    },
    // 83. Animal: Baby Blue Whale
    {
      name: '萌寵·藍鯨寶寶',
      structure: 'open',
      palette: PAL.oceanBerry,
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.66 ? 1 : 2;
        // Water spout
        fillRect(g, N, 0.47, 0.14, 0.53, 0.34, 8);
        fillCircle(g, N, 0.38, 0.18, 0.07, 8);
        fillCircle(g, N, 0.62, 0.18, 0.07, 8);
        fillEllipse(g, N, 0.48, 0.56, 0.36, 0.24, 2);
        fillEllipse(g, N, 0.44, 0.64, 0.28, 0.12, 8);
        fillCircle(g, N, 0.30, 0.54, 0.045, 7);
        fillCircle(g, N, 0.36, 0.60, 0.04, 3);
        fillEllipse(g, N, 0.82, 0.46, 0.10, 0.08, 2);
        fillCircle(g, N, 0.18, 0.22, 0.08, 5);
        return g;
      }
    },
    // 84. Animal: Little Raccoon
    {
      name: '萌寵·小浣熊',
      structure: 'open',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.55 ? 3 : 2;
        fillCircle(g, N, 0.24, 0.24, 0.11, 7);
        fillCircle(g, N, 0.76, 0.24, 0.11, 7);
        fillEllipse(g, N, 0.50, 0.54, 0.36, 0.30, 8);
        fillEllipse(g, N, 0.34, 0.50, 0.13, 0.09, 7);
        fillEllipse(g, N, 0.66, 0.50, 0.13, 0.09, 7);
        fillCircle(g, N, 0.36, 0.50, 0.035, 6);
        fillCircle(g, N, 0.64, 0.50, 0.035, 6);
        fillCircle(g, N, 0.50, 0.62, 0.06, 7);
        fillCircle(g, N, 0.28, 0.66, 0.05, 5);
        fillCircle(g, N, 0.72, 0.66, 0.05, 5);
        return g;
      }
    },
    // 85. Animal: Chipmunk
    {
      name: '萌寵·花栗鼠',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 6);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.58 ? 5 : 6;
        fillCircle(g, N, 0.28, 0.24, 0.10, 2);
        fillCircle(g, N, 0.72, 0.24, 0.10, 2);
        fillEllipse(g, N, 0.50, 0.52, 0.34, 0.30, 2);
        fillRect(g, N, 0.46, 0.22, 0.54, 0.44, 7);
        fillEllipse(g, N, 0.32, 0.60, 0.14, 0.12, 1);
        fillEllipse(g, N, 0.68, 0.60, 0.14, 0.12, 1);
        fillCircle(g, N, 0.38, 0.46, 0.045, 7);
        fillCircle(g, N, 0.62, 0.46, 0.045, 7);
        fillCircle(g, N, 0.50, 0.54, 0.045, 4);
        // Acorn
        fillCircle(g, N, 0.50, 0.78, 0.10, 7);
        fillEllipse(g, N, 0.50, 0.72, 0.11, 0.05, 8);
        return g;
      }
    },
    // 86. Animal: Sea Turtle
    {
      name: '萌寵·小海龜',
      structure: 'open',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = ((r + c) % 5 === 0) ? 4 : 3;
        fillEllipse(g, N, 0.26, 0.34, 0.12, 0.08, 1);
        fillEllipse(g, N, 0.74, 0.34, 0.12, 0.08, 1);
        fillEllipse(g, N, 0.28, 0.74, 0.10, 0.08, 1);
        fillEllipse(g, N, 0.72, 0.74, 0.10, 0.08, 1);
        fillCircle(g, N, 0.50, 0.22, 0.11, 1);
        fillCircle(g, N, 0.45, 0.20, 0.03, 7);
        fillCircle(g, N, 0.55, 0.20, 0.03, 7);
        fillEllipse(g, N, 0.50, 0.56, 0.28, 0.26, 2);
        fillEllipse(g, N, 0.50, 0.56, 0.16, 0.15, 6);
        fillCircle(g, N, 0.16, 0.18, 0.05, 8);
        fillCircle(g, N, 0.84, 0.82, 0.05, 5);
        return g;
      }
    },
    // 87. Animal: Fluffy Sheep
    {
      name: '萌寵·綿羊雲朵',
      structure: 'open',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.62 ? 3 : 1;
        var puffs = [[0.32, 0.36], [0.50, 0.28], [0.68, 0.36], [0.28, 0.56], [0.72, 0.56], [0.50, 0.68]];
        for (var i = 0; i < puffs.length; i++) fillCircle(g, N, puffs[i][0], puffs[i][1], 0.16, 8);
        fillEllipse(g, N, 0.50, 0.52, 0.20, 0.18, 7);
        fillCircle(g, N, 0.43, 0.50, 0.035, 8);
        fillCircle(g, N, 0.57, 0.50, 0.035, 8);
        fillCircle(g, N, 0.38, 0.58, 0.04, 5);
        fillCircle(g, N, 0.62, 0.58, 0.04, 5);
        fillCircle(g, N, 0.82, 0.18, 0.09, 6);
        fillCircle(g, N, 0.18, 0.80, 0.06, 2);
        return g;
      }
    },
    // 88. Animal: Mini Unicorn
    {
      name: '萌寵·獨角獸',
      structure: 'open',
      palette: PAL.royalWoven, // 1:lav 2:purple 3:butter 4:amber 5:sky 6:forest 7:cocoa 8:ivory
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = ((r * 7 + c * 11) % 13 === 0) ? 3 : (r < N * 0.6 ? 5 : 2);
        // Spiral horn
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.08 && y <= 0.32 && Math.abs(x - 0.50) <= (y - 0.06) * 0.32) g[r2][c2] = (r2 % 3 === 0) ? 4 : 3;
        }
        fillEllipse(g, N, 0.50, 0.54, 0.30, 0.26, 8);
        fillCircle(g, N, 0.30, 0.36, 0.11, 1);
        fillCircle(g, N, 0.70, 0.36, 0.11, 1);
        fillCircle(g, N, 0.24, 0.54, 0.10, 2);
        fillCircle(g, N, 0.76, 0.54, 0.10, 2);
        fillCircle(g, N, 0.40, 0.50, 0.045, 7);
        fillCircle(g, N, 0.60, 0.50, 0.045, 7);
        fillEllipse(g, N, 0.50, 0.62, 0.14, 0.08, 1);
        return g;
      }
    },

    // ===== 10 NEW COZY LANDSCAPES =====
    // 89. Scene: Aurora Snowfield
    {
      name: '風景·極光雪原',
      structure: 'open',
      palette: PAL.lavenderGdn,
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = c / N, y = r / N;
          var w1 = 0.28 + 0.10 * Math.sin(x * 8);
          var w2 = 0.44 + 0.08 * Math.cos(x * 7);
          if (y < 0.62) g[r][c] = Math.abs(y - w1) < 0.08 ? 3 : (Math.abs(y - w2) < 0.07 ? 1 : 2);
          else g[r][c] = 8;
        }
        fillRect(g, N, 0.34, 0.56, 0.66, 0.78, 7);
        fillRect(g, N, 0.44, 0.62, 0.56, 0.72, 5);
        fillEllipse(g, N, 0.18, 0.62, 0.10, 0.14, 4);
        fillEllipse(g, N, 0.82, 0.62, 0.10, 0.14, 4);
        return g;
      }
    },
    // 90. Scene: Sunflower Field
    {
      name: '風景·向日葵田',
      structure: 'open',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var y = r / N;
          g[r][c] = y < 0.42 ? 3 : (y < 0.70 ? 1 : 2);
        }
        fillCircle(g, N, 0.80, 0.18, 0.10, 6);
        var fls = [[0.24, 0.52], [0.52, 0.48], [0.78, 0.56], [0.36, 0.74], [0.66, 0.76]];
        for (var i = 0; i < fls.length; i++) {
          fillCircle(g, N, fls[i][0], fls[i][1], 0.12, 6);
          fillCircle(g, N, fls[i][0], fls[i][1], 0.055, 7);
        }
        fillCircle(g, N, 0.22, 0.20, 0.09, 8);
        return g;
      }
    },
    // 91. Scene: Tropical Island
    {
      name: '風景·熱帶小島',
      structure: 'open',
      palette: PAL.starryNight,
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.58 ? 1 : 2;
        fillCircle(g, N, 0.22, 0.22, 0.11, 3);
        fillEllipse(g, N, 0.52, 0.74, 0.36, 0.18, 3);
        fillEllipse(g, N, 0.52, 0.78, 0.30, 0.10, 4);
        fillRect(g, N, 0.48, 0.34, 0.56, 0.68, 7);
        fillEllipse(g, N, 0.36, 0.34, 0.16, 0.07, 5);
        fillEllipse(g, N, 0.66, 0.34, 0.16, 0.07, 5);
        fillEllipse(g, N, 0.52, 0.24, 0.14, 0.07, 5);
        fillCircle(g, N, 0.52, 0.36, 0.05, 6);
        fillEllipse(g, N, 0.80, 0.24, 0.10, 0.05, 8);
        return g;
      }
    },
    // 92. Scene: Waterfall Valley
    {
      name: '風景·瀑布溪谷',
      structure: 'open',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = c / N, y = r / N;
          if (y < 0.26) g[r][c] = 3;
          else if (x < 0.34 || x > 0.66) g[r][c] = y < 0.52 ? 1 : (y < 0.78 ? 2 : 7);
          else g[r][c] = y > 0.74 ? 4 : ((r % 3 === 0) ? 8 : 3);
        }
        fillCircle(g, N, 0.50, 0.78, 0.14, 8);
        fillCircle(g, N, 0.20, 0.16, 0.08, 6);
        fillCircle(g, N, 0.80, 0.36, 0.06, 5);
        return g;
      }
    },
    // 93. Scene: Sakura Tram
    {
      name: '風景·櫻花電車',
      structure: 'open',
      palette: PAL.sakuraTea,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.74 ? 5 : 3;
        // Sakura canopy
        fillCircle(g, N, 0.20, 0.20, 0.18, 1);
        fillCircle(g, N, 0.50, 0.14, 0.16, 1);
        fillCircle(g, N, 0.80, 0.20, 0.18, 1);
        fillCircle(g, N, 0.34, 0.22, 0.09, 2);
        fillCircle(g, N, 0.66, 0.22, 0.09, 2);
        // Vintage tram
        fillRect(g, N, 0.24, 0.36, 0.76, 0.78, 2);
        fillRect(g, N, 0.28, 0.42, 0.72, 0.60, 8);
        fillRect(g, N, 0.34, 0.46, 0.46, 0.56, 5);
        fillRect(g, N, 0.54, 0.46, 0.66, 0.56, 5);
        fillCircle(g, N, 0.50, 0.68, 0.06, 6);
        fillRect(g, N, 0.14, 0.80, 0.86, 0.88, 7);
        return g;
      }
    },
    // 94. Scene: Sunset Castle
    {
      name: '風景·古堡夕陽',
      structure: 'frame',
      palette: PAL.sunsetCozy,
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.35 ? 3 : (r < N * 0.68 ? 1 : 6);
        fillCircle(g, N, 0.50, 0.34, 0.14, 5);
        fillRect(g, N, 0.26, 0.40, 0.40, 0.78, 8);
        fillRect(g, N, 0.60, 0.40, 0.74, 0.78, 8);
        fillRect(g, N, 0.38, 0.50, 0.62, 0.78, 8);
        // Roofs
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          if (y >= 0.20 && y <= 0.40 && (Math.abs(x - 0.33) <= (y - 0.18) * 0.55 || Math.abs(x - 0.67) <= (y - 0.18) * 0.55)) g[r2][c2] = 2;
        }
        fillRect(g, N, 0.46, 0.60, 0.54, 0.78, 7);
        fillCircle(g, N, 0.33, 0.52, 0.04, 4);
        fillCircle(g, N, 0.67, 0.52, 0.04, 4);
        return g;
      }
    },
    // 95. Scene: Lavender Field
    {
      name: '風景·薰衣草田',
      structure: 'open',
      palette: PAL.lavenderGdn,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var y = r / N, x = c / N;
          if (y < 0.38) g[r][c] = 8;
          else if (y < 0.50) g[r][c] = 3;
          else g[r][c] = (Math.floor((x - 0.5) * 16 / (y - 0.32)) % 2 === 0) ? 1 : 2;
        }
        fillCircle(g, N, 0.22, 0.18, 0.10, 5);
        fillRect(g, N, 0.60, 0.26, 0.80, 0.44, 8);
        fillRect(g, N, 0.58, 0.20, 0.82, 0.28, 6);
        fillRect(g, N, 0.67, 0.32, 0.73, 0.44, 7);
        return g;
      }
    },
    // 96. Scene: Bamboo Grove
    {
      name: '風景·竹林小徑',
      structure: 'open',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 3);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = c / N, y = r / N;
          g[r][c] = y < 0.66 ? 3 : 6;
          if (Math.abs(x - 0.18) < 0.06 || Math.abs(x - 0.34) < 0.05 || Math.abs(x - 0.66) < 0.05 || Math.abs(x - 0.82) < 0.06) {
            g[r][c] = (r % 6 === 0) ? 8 : ((x < 0.26 || x > 0.74) ? 2 : 1);
          }
        }
        // Warm stone lantern in center
        fillRect(g, N, 0.44, 0.54, 0.56, 0.82, 7);
        fillRect(g, N, 0.40, 0.48, 0.60, 0.56, 7);
        fillRect(g, N, 0.46, 0.58, 0.54, 0.68, 6);
        fillCircle(g, N, 0.50, 0.22, 0.08, 8);
        return g;
      }
    },
    // 97. Scene: Night Ferris Wheel
    {
      name: '風景·摩天輪夜色',
      structure: 'onion',
      palette: PAL.starryNight,
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = (c + 0.5) / N - 0.50, y = (r + 0.5) / N - 0.44;
          var d = Math.hypot(x, y);
          g[r][c] = ((r * 5 + c * 9) % 17 === 0) ? 8 : 2;
          if (Math.abs(d - 0.32) < 0.045) g[r][c] = 3;
          else if (d < 0.32 && (Math.abs(x) < 0.03 || Math.abs(y) < 0.03 || Math.abs(Math.abs(x) - Math.abs(y)) < 0.03)) g[r][c] = 1;
        }
        fillCircle(g, N, 0.50, 0.44, 0.08, 6);
        var cabs = [[0.50, 0.12], [0.82, 0.44], [0.50, 0.76], [0.18, 0.44], [0.72, 0.22], [0.28, 0.22], [0.72, 0.66], [0.28, 0.66]];
        for (var i = 0; i < cabs.length; i++) fillCircle(g, N, cabs[i][0], cabs[i][1], 0.06, i % 2 === 0 ? 6 : 4);
        fillRect(g, N, 0.30, 0.80, 0.70, 0.90, 7);
        return g;
      }
    },
    // 98. Scene: Autumn Maple Bridge
    {
      name: '風景·秋日楓橋',
      structure: 'open',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) g[r][c] = r < N * 0.58 ? 8 : 5;
        fillCircle(g, N, 0.18, 0.26, 0.16, 4);
        fillCircle(g, N, 0.82, 0.26, 0.16, 2);
        fillCircle(g, N, 0.30, 0.20, 0.11, 1);
        fillCircle(g, N, 0.70, 0.20, 0.11, 4);
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var x = c2 / N, y = r2 / N;
          var arch = 0.52 + 0.36 * (x - 0.5) * (x - 0.5);
          if (y >= arch && y <= arch + 0.12) g[r2][c2] = 4;
          else if (y >= arch - 0.08 && y < arch && c2 % 4 === 0) g[r2][c2] = 7;
        }
        fillRect(g, N, 0.06, 0.78, 0.94, 0.90, 6);
        return g;
      }
    },

    // ===== 10 NEW HARMONIOUS WOVEN / KNIT PATTERNS =====
    // 99. Woven: Scottish Tartan
    {
      name: '編織·蘇格蘭格',
      structure: 'woven',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 6);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var rBand = r % 10, cBand = c % 10;
          if (rBand === 0 || cBand === 0) g[r][c] = 1;
          else if (rBand <= 3 && cBand <= 3) g[r][c] = 4;
          else if (rBand <= 3 || cBand <= 3) g[r][c] = 3;
          else if (rBand === 6 || cBand === 6) g[r][c] = 8;
          else g[r][c] = (r + c) % 2 === 0 ? 6 : 5;
        }
        return g;
      }
    },
    // 100. Woven: Honeycomb Knit
    {
      name: '編織·蜂巢針織',
      structure: 'woven',
      palette: PAL.autumnHarv,
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var hr = Math.floor(r / 6);
          var cc = (c + (hr % 2) * 3) % 6;
          var rr = r % 6;
          if (rr === 0 || cc === 0) g[r][c] = 7;
          else if (rr === 1 || cc === 1) g[r][c] = 2;
          else if ((hr + Math.floor((c + (hr % 2) * 3) / 6)) % 3 === 0) g[r][c] = 8;
          else g[r][c] = ((r + c) % 3 === 0) ? 3 : 1;
        }
        return g;
      }
    },
    // 101. Woven: Wave Cable Knit
    {
      name: '編織·波浪毛衣',
      structure: 'woven',
      palette: PAL.oceanBerry,
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var w = Math.floor(r + 2.5 * Math.sin(c * 0.65));
          var m = ((w % 8) + 8) % 8;
          g[r][c] = m < 2 ? 1 : (m < 4 ? 2 : (m === 4 ? 8 : (m < 7 ? 3 : 5)));
        }
        return g;
      }
    },
    // 102. Woven: Sakura Embroidery
    {
      name: '編織·櫻花刺繡',
      structure: 'woven',
      palette: PAL.sakuraTea,
      draw: function (N) {
        var g = makeGrid(N, 8);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var rr = r % 8, cc = c % 8;
          var d = Math.abs(rr - 4) + Math.abs(cc - 4);
          if (d === 0) g[r][c] = 6;
          else if (d <= 2) g[r][c] = ((Math.floor(r / 8) + Math.floor(c / 8)) % 2 === 0) ? 1 : 2;
          else if (rr === 0 || cc === 0) g[r][c] = 3;
          else g[r][c] = (r + c) % 2 === 0 ? 8 : 5;
        }
        return g;
      }
    },
    // 103. Woven: Nordic Fair Isle
    {
      name: '編織·北歐馴鹿紋',
      structure: 'woven',
      palette: PAL.oceanBerry,
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var band = Math.floor(r / 6) % 3;
          var rr = r % 6, cc = c % 6;
          if (rr === 0) g[r][c] = 8;
          else if (band === 0) g[r][c] = (Math.abs(rr - 3) + Math.abs(cc - 3) <= 2) ? 4 : 2;
          else if (band === 1) g[r][c] = ((rr + cc) % 2 === 0) ? 5 : 1;
          else g[r][c] = (rr === 3 || cc === 3) ? 8 : 6;
        }
        return g;
      }
    },
    // 104. Woven: Cozy Striped Blanket
    {
      name: '編織·彩色條紋毯',
      structure: 'woven',
      palette: PAL.sunsetCozy,
      draw: function (N) {
        var g = makeGrid(N, 1);
        var seq = [1, 2, 8, 3, 4, 5, 6, 7];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var band = Math.floor(r / 3) % seq.length;
          g[r][c] = (r % 3 === 1 && c % 4 === 0) ? 8 : seq[band];
        }
        return g;
      }
    },
    // 105. Woven: Argyle Sweater
    {
      name: '編織·阿蓋爾菱格',
      structure: 'woven',
      palette: PAL.royalWoven,
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var rr = r % 10, cc = c % 10;
          var d = Math.abs(rr - 5) + Math.abs(cc - 5);
          if (rr === cc || rr + cc === 10) g[r][c] = 8;
          else if (d <= 3) g[r][c] = ((Math.floor(r / 10) + Math.floor(c / 10)) % 2 === 0) ? 2 : 3;
          else g[r][c] = (Math.floor(r / 10) % 2 === 0) ? 1 : 5;
        }
        return g;
      }
    },
    // 106. Woven: Cross-Stitch Floral
    {
      name: '編織·十字繡花布',
      structure: 'woven',
      palette: PAL.meadowSky,
      draw: function (N) {
        var g = makeGrid(N, 8);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var rr = r % 7, cc = c % 7;
          if ((rr === 3 && Math.abs(cc - 3) <= 2) || (cc === 3 && Math.abs(rr - 3) <= 2)) {
            g[r][c] = (rr === 3 && cc === 3) ? 6 : 5;
          } else if (rr === 0 && cc === 0) g[r][c] = 2;
          else if (Math.abs(rr - 3) === 2 && Math.abs(cc - 3) === 2) g[r][c] = 1;
          else g[r][c] = (r + c) % 2 === 0 ? 8 : 3;
        }
        return g;
      }
    },
    // 107. Woven: Indigo Shibori
    {
      name: '編織·藍染絞り',
      structure: 'onion',
      palette: PAL.starryNight,
      draw: function (N) {
        var g = makeGrid(N, 2);
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var rr = (r % 12) - 6, cc = (c % 12) - 6;
          var d = Math.floor(Math.hypot(rr, cc));
          g[r][c] = d <= 1 ? 3 : (d === 2 ? 8 : (d === 3 ? 1 : (d === 4 ? 2 : ((r + c) % 2 === 0 ? 1 : 2))));
        }
        return g;
      }
    },
    // 108. Woven: Patchwork Quilt
    {
      name: '編織·拼布被毯',
      structure: 'woven',
      palette: PAL.oceanBerry,
      draw: function (N) {
        var g = makeGrid(N, 8);
        var blk = Math.max(8, Math.floor(N / 3));
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var br = Math.floor(r / blk), bc = Math.floor(c / blk);
          var lr = r % blk, lc = c % blk;
          if (lr === 0 || lc === 0) g[r][c] = 7;
          else if ((br + bc) % 3 === 0) g[r][c] = (lr < lc) ? 3 : 4;
          else if ((br + bc) % 3 === 1) g[r][c] = (lr + lc < blk) ? 1 : 2;
          else g[r][c] = ((lr + lc) % 2 === 0) ? 5 : 6;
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
    var r = rng(cyc * 7919 + 251110);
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
    // Guarantee minimum repeat gap >= 60 across cycle seams by shuffling within bounded shifts
    var prev = getCycleOrder(cyc - 1).slice();
    var minGap = Math.min(60, M - 8);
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
    // v25.11.12: approved 10-level cadence (ending 0 super, ending 1 & 5 easy breathers, 3 & 8 hard, never two hard/super adjacent)
    var d = id % 10;
    if (d === 0) return 'super';
    if (d === 1 || d === 5) return 'easy';
    if (d === 3 || d === 8) return 'hard';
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

    // v25.11.10: '?' mystery boxes assigned deterministically after multi-wave links (2 on hard, 3 on super)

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

    // v25.11.12 every-tap difficulty: use TUNED when it matches current 10-level hard/super link requirements; otherwise keep fresh build + injectEndlessLinks
    var tuned = (pace !== 'easy' || TUNED[id]) ? tuneEndlessLevel(Logic, level) : null;
    if (tuned && (pace === 'hard' || pace === 'super')) {
      var Dchk = root.HamsterDifficulty || (typeof require === 'function' ? require('./difficulty.js') : null);
      if (Dchk && Dchk.linkStats) {
        var ls = Dchk.linkStats(tuned);
        if (ls.w.some(function (x) { return !x; }) || !ls.l3) tuned = null;
      }
    }
    if (tuned) level = tuned;
    if (!tuned) level = injectEndlessLinks(Logic, level, pace);

    // v25.11.10 Permanent Rule: 2-3 '?' mystery boxes on Hard/Super (2 on hard, 3 on super, 1 on normal, 0 on easy), strictly non-linked
    var wantHidden = (pace === 'super') ? 3 : (pace === 'hard' ? 2 : (pace === 'normal' ? 1 : 0));
    if (wantHidden > 0) {
      var hCands = [];
      for (var hr = 1; hr <= 5; hr++) {
        for (var hc = 0; hc < level.columns.length; hc++) {
          var hb = level.columns[hc][hr];
          if (hb && hb.linkGroup == null && !hb.link) hCands.push({ ci: hc, ri: hr, b: hb });
        }
      }
      var hUsedCol = {}, hUsedRow = {}, hPlaced = 0;
      for (var hi = 0; hi < hCands.length && hPlaced < wantHidden; hi++) {
        if (hUsedCol[hCands[hi].ci] || hUsedRow[hCands[hi].ri]) continue;
        hCands[hi].b.hidden = true;
        hUsedCol[hCands[hi].ci] = true;
        hUsedRow[hCands[hi].ri] = true;
        hPlaced++;
      }
      for (var hi2 = 0; hi2 < hCands.length && hPlaced < wantHidden; hi2++) {
        if (!hCands[hi2].b.hidden && !hUsedRow[hCands[hi2].ri]) {
          hCands[hi2].b.hidden = true;
          hUsedRow[hCands[hi2].ri] = true;
          hPlaced++;
        }
      }
    }

    cache[id] = level;
    return level;
  }

  // Precomputed tuned queues for the verified endless range (keeps loading fast).
  var TUNED = {
    201: ["G3333333444444433333334444444377667766776677667766776677437333334444444333333345544643633333414444113333335555464363333344114143333333555547437333334441144333333355554743733333333313333333333553363464444444441444444444444446446444344444144444444464444744744444444414444444444444474474444444221222244454744446446444422222222221144444441644644412222222222111144411174474411222222222211111411147437331128822222221111111113633631112882222222111111111464363111222222222211111111147437331128888888821111141114743733388888888888811134411164363333888888888881133444416436333333222222222333333333734744444444444444444444444474666666677777776666666777777766666667777777666666677777776666666777777766666667777777666666677777776666666777777766666667777777666666677777776666666777777766666667777777","6.23,7.23,7.21,6.20,7.26,8.7,6.2,1.42,1.2,3.1,4.13,4.13|5.7,1.9,1.35,3.22,6.2,6.2,7.22,7.1,4.20,4.13,4.13,4.13,4.9|8.12,6.25,8.8,3.23,7.22,3.14,6.2,3.40,2.29,3.20,2.11,4.13,4.13|5.10,6.10,4.13,2.5|6.30,8.8,2.28,3.11,7.4,4.13,4.13,4.6,6.1,4.13,4.13,4.13","214201202002203021224240101411234324240141403011414401","0","",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#76C672","7":"#24603C","8":"#FAF9F5"},"keys":[{"r":26,"c":15,"col":0,"color":"#76C672"}],"crates":[{"r":16,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":4}]}],
    202: ["G1122112211221122112211221122111221122112211221122112211121667477666666666666764766212266744476152726576744476622126674334761666666743347661211667343347666666743343766112166734433477777743344376621226673444334344343344437662212674344333334433333443476121167433333333443333333347611216743333333339333333334762122667444444444444444444766221267433333333353333333347612116743333333335333333334761121674333333333533333333476212267433888883353888883347622126733333333999933333333761211774444449994499944444467112188884449999449999444888821227778444999999999944486772212667444499999999994444766121166674444999999994444766611216666744449999994444766662122666667744444444446766666226677777777774444666667777777666666677777776666666777777766666667777777666666677777776666666777777766666667777777","9.3,7.28,4.18,6.17,7.2|4.26,4.20,9.13,6.17,3.17,3.17,3.17,6.17,2.2,6.17,6.17.2,6.17.2|4.12,9.37,7.37,7.14|4.15,1.33,1.39,2.30,4.12,1.2,5.2.1,6.17.1|4.35,2.42,7.42,8.20,5.4,6.17,6.17,3.17,3.17,3.17,3.17,3.24","411333434422200310421404144141344113101","412,200","1.8.1.9,1.1.3.1,1.4.1.7,0.2.2.2,2.1.2.3",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#76C672","7":"#24603C","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":8,"c":22,"col":4,"color":"#F6A6B8","lockRow":12},{"r":2,"c":26,"col":2,"color":"#224B7D"}],"crates":[{"r":16,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":6}]}],
    203: ["G4424433342244333422433334224466556655665566556655665566226122444211224442112444421522511244221112442211124421151157112221771122417712222176116771231177712211777122177677637711173377111733711117357753371157333711673337117335335433777344337773443777734633644377334443773344437734464462443334224433342243333425445224334422243344222433422522512244421122444211244442162261124422111244221112442116116711222177112221771222217511577122117771221177712217757753771117337711173371111736776337117733371177333711733633643377734433777344377773453354437733444377334443773445445244333422443334224333342644622433442224334422243342262261224442112244421124444215225112442211124422111244211511571122217711222177122221761167712211777122117771221776776556655665566556655665566577333711773337117733371173333","6.19,6.1,1.9,5.11,4.21,3.30,1.9,2.13,7.13,2.13,7.13.3|4.26,4.15,1.7,5.25,4.8,7.13,2.13,2.39,7.26,4.1.3,2.41,7.39|6.13.1,5.13.1,4.20,1.48,1.12.2,1.16,6.1|6.10,1.21,6.8,3.30,3.67.2,1.9.2,7.13,7.13,3.1,2.26|4.29,4.13,1.15,5.1","2410221101300333420011131120304330002411","9,401","0.2.0.5,1.1.1.2,1.1.3.1,1.2.4.2,1.11.1.4",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#76C672","6":"#24603C","7":"#FAF9F5"},"keys":[{"r":14,"c":25,"col":0,"color":"#FAF9F5","lockRow":9},{"r":21,"c":23,"col":4,"color":"#B82B40","lockRow":1}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":4}]}],
    204: ["G1122112211221122112211221122133333344444443333333444444123243134444444332147344444412333733444444444333334444442133333344444444433333444444213333334444555555333344444412333333444455555533334444441244444433356655665444333333214444443335665566544433333321444444355555665556643333331244444455555566556666333333124444445555555556666633333321444444555555666666663333332144444455555556666666333333123333335555555666666644444412333333455555776666634444442133333344766666666733444444213333334477777777773344444412333333444777777773334444441233333344477777777333444444213333334444777777333344444421444444333377777744443333331244444433333377444444333333124444443333337744444433333321444444333333774444443333332144444433377777777444333333124444443337777777744433333312112211221122112211221122112","4.47,4.19.1,4.26.1,3.17,3.15,5.1,3.17|2.40,4.27,4.12,1.2|6.6,6.52,7.35,3.17,3.19.2,5.11.2|4.78,7.29,1.10,7.2,5.19|4.26,4.13,2.15,1.45,3.17,3.17,3.17,3.17,3.17,3.17,3.17,5.39,3.26","300144411223432402002044444413434","201,403","1.1.3.1,2.0.3.0,0.3.0.5,3.2.3.4,4.8.4.11",{"palette":{"1":"#F2D250","2":"#B46A14","3":"#76C672","4":"#24603C","5":"#C496E2","6":"#522878","7":"#FAF9F5"},"keys":[{"r":16,"c":17,"col":2,"color":"#522878","lockRow":1},{"r":26,"c":17,"col":4,"color":"#FAF9F5","lockRow":3}],"crates":[{"r":12,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":4}]}],
    205: ["G2222222322222322222223222222227393232682232262722322222222222223222223222222232222222222222322222322222223222222222222232222232222222322222222222223222223222222232222222222222333333322222223333333333333322222223376377622222222222232222222373371117222222222223222222273333111766222222222322222226333361155572222222232222276633355555556222222227766775555555555544622332667555555555554444444572222655555555444944444444457332265544444444494444444445622227444444444449444444444562222744444444444944444444447222265555555555555555555555722226555555555555555555555562222788888888888888888888886333378888888888888888888888722222222233333332222222333333322222223333333222222233333332222222333333322222223333333222222233333332222222333333322222223333333222222233333332222222333333322222223333333","7.1,3.17,3.2,2.13,2.13,2.13|4.20,3.30,3.30,4.15,3.23,3.28,3.24,9.5,8.23,2.13,1.8,2.13,2.13,2.13,2.13,2.13,2.13|5.17,5.26,5.3,2.13,8.1|6.5,7.25,5.21,8.21,2.13,2.13,2.53|5.23,4.45,6.19,2.13,2.13,2.13,2.13,2.13,2.13,2.13,2.13,2.13,2.13","411121101131434023311114443402240140144101144323","304,405","",{"palette":{"1":"#224B7D","2":"#F6A6B8","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":23,"c":20,"col":3,"color":"#F6A6B8","lockRow":4},{"r":24,"c":17,"col":4,"color":"#F6A6B8","lockRow":5}],"crates":[{"r":12,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2},{"r":12,"c":12,"h":4,"w":4,"n":72,"kind":"crate","global":true}]}],
    206: ["G1122112211221122112211221122155555556666665555555556666125223666566666515435666566612515647765666655555677765662155677777656655555677777656215677777776556655677777776512567777777566886667777777651256777777888888888877777765215677778888888888888877776521656778888888888888888776551266563333333333333333336555126656888888888888888888655521656888877788888877788886552165688887777888877778888655125633337778733337877733336512568888777778888777778888652156888887777888877778888865215563333777333333777333365612556888888888778888888886561255688338888877888833888656215556833888888888883388656621666568888888888888888655551255555633333333333333655555156666656888888888888566666665555555644444444444456666666555555564444444444445666666655555556666666555555566666665555555666666655555556666666","8.47,2.37,1.39,8.33,6.10,5.17,5.15|4.24,6.27,4.2,8.25,8.2,7.17,7.17|3.20,6.14,5.17,5.17,5.17,5.17|3.48,6.32,6.8,6.5,6.5,7.15,5.17|8.36,6.39,8.45,6.8,5.17,7.17,5.17,7.17,7.17,7.17,6.10","00404113233412014224324441204411334300","102,300","0.4.0.5,4.3.4.6,2.1.3.1,1.3.1.6,0.2.4.2",{"palette":{"1":"#F2D250","2":"#B46A14","3":"#F6A6B8","4":"#B82B40","5":"#76C672","6":"#24603C","7":"#4C352A","8":"#FAF9F5"},"keys":[{"r":14,"c":24,"col":1,"color":"#F6A6B8","lockRow":2},{"r":21,"c":21,"col":3,"color":"#FAF9F5"}],"crates":[{"r":8,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":6}]}],
    207: ["G1111111222222211111112222222132447544554455442344554455216116712222222111111122222421411111222222211111112222242141111122222221111111222225215111112222222111111122222521511111111112211111111111141242222222222777722222222224214111112233333333331122222521511111277777777777712222252151111177777777777777222224214111177777777777777772222421411177777777777777777722252252223333663333366333332225215111777766777776677777111411411777777777777777777772242141117733772266117733772225215111773372226611173377222521511177777222211117777722242141111333333233133333321114122222777777777777777777222121113333333333333333333333222111777777777777777777777722211111112222777777111122222221111111222222211111112222222111111122222221111111222222211111112222222111111122222221111111222222211111112222222","4.9,2.35,4.2,3.1|7.43,7.18,2.26,7.25,2.3,1.13,1.13,1.13,1.13,1.13,1.13,1.13,3.1|7.22,7.6,3.21,2.11,3.24,1.13,1.13,4.2|7.32,2.24.1,2.29,4.12.2,2.31,5.13,1.13,1.13,1.13,1.13,1.13,2.2,4.2,1.13,5.12,1.27|7.24.1,2.21,3.23,6.14.2,2.32,2.25,1.13,4.4","13334411401023422422122301134313331111321343303","201,0","3.12.3.14,4.4.4.5,2.0.2.2,1.1.1.4,3.9.3.12",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#76C672","5":"#24603C","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":3,"c":25,"col":2,"color":"#224B7D","lockRow":1},{"r":21,"c":24,"col":0,"color":"#F6A6B8"}],"crates":[{"r":8,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    208: ["G5566556655665566556655665566514462444392222222219888888564417984339222222211988888856444444333922222211198888886542444333392222211119888887654444333339222211111988887756444333333922211111198887775644333333392211111119887777654333333339211111111987777765333333333911111111197777775699999999999999999999999999568888888879666666665944444465888888877966666665594444446588888877796666665559444444568888877779666665555944444356888877777966665555594444336588877777796665555559444333658877777779665555555944333356877777777965555555594333335677777777765555555556333333659999999999999999999999999965444444443922222222198888885644444443392222222119888888564444443339222222111988888865444443333922222111198888876544443333392222111119888877564443333339222111111988877756556655665566556655665566556","9.25,3.29,8.22,1.29,7.19,7.23,1.28,9.27,2.1,8.1|8.25,8.25,8.6,2.29,3.9,5.13,4.13,2.1,7.1,4.13.3,5.13.3|2.26,7.30,2.14,1.9,4.20,5.13,5.13,4.13,4.13,4.3,5.22|8.21.1,6.31.1,6.33,6.9,3.18.2|3.22,3.9,6.19,9.33,1.2.2,9.14.2,5.13,5.13,4.13,4.6","1043034312201012000204143144124224220011122","208,2","0.8.0.9,1.3.1.6,4.1.4.2,4.6.4.8,2.1.2.4",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A"},"keys":[{"r":12,"c":25,"col":2,"color":"#B82B40","lockRow":8},{"r":18,"c":5,"col":0,"color":"#76C672","lockRow":2}],"crates":[{"r":4,"c":4,"h":4,"w":4,"n":72,"kind":"crate","global":false,"bindColor":5}]}],
    209: ["G3344334433443344334433443344311111122222221111111222222341111112265432111111125523234111111254822217111115555224311111122222227711171555522431111112277722771177755552234111111117777777777711551113422222222227777777712222222431111112227777777777122222243111111777777777777777222223411111177772228811177722222341111112222222881111122222243111111222222281111112222224322222222222228222222222222341111111111118811111111111134111111222222881111112222224311111122222288111111222222431111112222558855111121111132222225555555855556666222221222225555555585555666661111122222555555555555566666111111111115555555555556666222222111111122555555555611222222211111112222222111111122222221111111222222211111112222222111111122222221111111222222211111112222222111111122222221111111222222211111112222222","4.32,5.9,1.24,2.13,1.1,2.13,2.13,2.13,2.13,2.13,2.13,2.18|5.20,1.33.2,3.2,1.25,1.28,1.1,6.1|1.22.1,3.24.1,1.33,3.8.2,1.33,7.13,2.13,2.13,8.1|5.15,6.19,1.27,7.13,2.13,7.13|5.35,8.16,1.22,1.25,2.13,2.13,2.13,7.13,7.11,2.13,2.13,2.13,2.13,2.13,2.13","01232214324131400442202304403413444004444000120","10,6","4.1.4.2,3.1.3.4,0.2.2.2,0.11.3.2,3.4.3.5",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#24603C","8":"#4C352A"},"keys":[{"r":7,"c":26,"col":0,"color":"#224B7D","lockRow":10},{"r":16,"c":26,"col":0,"color":"#224B7D","lockRow":6}],"crates":[{"r":4,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    210: ["G1122112211221122112211221122166666676666676666666766666126745667614267666126676666612666644466666766666644466662166644448666676666684444666216644333846667666648333446612664433384666886664833344771277443338444488444483334466216644434844448844448434446621666555585555885555855556661266665558555588555585556666126666455855558855558554666621666455585555885555855546662177755554555555555555555666126664444884444444884444477712666555588555555588555556662166655555599999999555555666216665555999998899999555566612666553399999889999335556661266665339999999999933556666216666559999999999999955777721777765599999999999955666661266666655333333333355666666166666667444449944444677777776666666777744444466667777777666666677777776666666777777766666667777777666666677777776666666777777766666667777777","5.19,2.31,2.4,1.8,7.23,7.26,4.19.1,4.13.1,7.27,9.30,3.13,2.1|9.24,3.13,6.13,6.18,6.13,1.2|5.33,4.10,8.36,6.13,6.13,6.13|4.24,1.29,8.8,9.12,2.1,6.38|5.25,5.36,5.19.2,7.13.2,4.18.2,4.9,6.13,3.12,6.13,6.13,6.13,6.8.3,6.13.3,6.13,6.13,6.13,6.13","0230300004400010331111444444444444222220133","100,201,408","3.2.1.4,2.2.4.16,4.7.4.14,4.15.0.8,2.1.0.0",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":13,"c":23,"col":1,"color":"#B46A14"},{"r":16,"c":22,"col":2,"color":"#B46A14","lockRow":1},{"r":23,"c":20,"col":4,"color":"#76C672","lockRow":8}],"crates":[{"r":16,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":6},{"r":4,"c":20,"h":4,"w":4,"n":72,"kind":"crate","global":true}]}],
    211: ["G6677667766776677667766776677621122443344221122443344221671551243553421551243553421567155124355342155124355342157621122443344221122443344221762222244444422222244444422267444442222224444442222224446743344221122443344221122443763553421551243553421551243576355342155124355342155124356743344221122443344221122443674444422222244444422222244476222224444442222224444442227621122443344221122443344221671551243553421551243553421567155124355342155124355342157621122443344221122443344221762222244444422222244444422267444442222224444442222224446743344221122443344221122443763553421551243553421551243576355342155124355342155124356743344221122443344221122443674444422222244444422222244476222224444442222224444442227621122443344221122443344221671551243553421551243553421567667766776677667766776677667","2.41,7.21,3.13,2.11,3.2,1.8,1.24|2.55,2.23,1.26,5.5,3.18,4.15,5.4,5.4,4.15,5.12,4.15|2.31,7.32,5.14,5.2,6.25,6.30,2.13,2.11,3.4,3.8,4.60|2.17,1.16,3.6,5.12,5.8,3.6,3.12,4.15,4.15|3.3,5.12,3.8,1.8,4.15,4.15,4.15,4.15,5.8,2.15,4.21","1022420202442113313311241400033444201124333214124","","",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#76C672","7":"#24603C"},"noKeys":1,"crates":[{"r":4,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    212: ["G6677667766776677667766776677111111122222221111111222222211111112222222111111122222221111111222222211111112222222113333122222221111111255552213433332222222111111151675523213333311111111111158255555333333332222222222225555555533333333222211111122555555553333333322221111112255555555333333332222111111225555555513383332222211111122255585512238331111112222221111558522222822222222222222222222822211181111111111111111111181111118111222222211111112228222333333333333333333333333333333333333333333333333333333334455555555555555444444444444445555555555511544444444444444555555555211111444444444444455555555221111114444444444445555555522111111444444444444555555522211111124444444442222221111112222221111112222222222111111222222111111222222222211111122222211111122222222221111112222221111112222","7.15,1.27,2.32,2.22,1.1,2.27,2.36,2.22,3.13,5.13|6.15,1.27,2.33,2.27,2.21,1.2,2.1|8.11,4.26,4.25,1.34,1.6,3.13,3.13,5.13,5.13,3.20|4.26,1.34,1.28,3.13,3.13,3.13,2.1|1.22,1.22,1.19,3.13,5.13,5.13,5.13,5.13,5.20","2013223211440040010300123043223404224421341","204,400","4.7.4.8,0.2.1.2,4.1.4.3,2.8.4.2,1.2.1.5",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#4C352A"},"keys":[{"r":2,"c":26,"col":2,"color":"#224B7D","lockRow":4},{"r":19,"c":14,"col":4,"color":"#66B0DF"}],"crates":[{"r":4,"c":4,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    213: ["G1111111222222211111112222222188778877887788778877887788218111112222222111111122222721711111289122661111112567272171111122a21255111111222228218111112a2222551111a1222228218111332aa22166111aa1111117127223333a34425522aaa2222227217113333334444aaa1aa1222228218113333334444aaaa1112222282181333333344333333311222227217133333aa3aaaaaaaaa1222227217133333aa3aaaaaaaaa1222228228233333a99aaaaa99aa2222228218133333a99aaaaa99aa1111117117133333aa3aaaaaaaaa12222272171333333a3aaaaaaaa11222228218134443323aaaaaaa111222228218144444334444444444122222721714444422aaaaaaaa11122222721714444411a333333a11111111812824444422334334332222222282181144422233333333111222227217111412222333333111122222721111111222222211111112222222111111122222221111111222222211111112222222111111122222221111111222222211111112222222","3.14,7.3,8.4,3.15,8.1|10.24,1.60,7.10,1.24,8.10,7.4,8.4,3.9,1.76,10.33,7.1,2.49|7.12,8.4,3.9,1.8,10.19,4.39,6.1,10.1|3.25,8.13,7.4,7.2,1.36,5.4.2,5.2,5.1,1.2|3.19.1,10.18.1,9.9,3.9,6.4.2,1.7.2,1.1,2.26,2.39,4.12,2.26,2.78.3,2.13.3","3141111230023011334411331023224424443422101","402,207","2.2.2.4,1.4.1.6,1.0.1.3",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A","10":"#FAF9F5"},"keys":[{"r":13,"c":7,"col":4,"color":"#F6A6B8","lockRow":2},{"r":12,"c":25,"col":2,"color":"#224B7D","lockRow":7}],"crates":[{"r":8,"c":4,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    214: ["G2222222111111122222221111111222622211111112222222111111122222221111111222222211111112227222111111122222221111111227772211133112242222171111122272521133111222222277711112222222133311122222221711111111111133322221111111222222211111133332223111111122222221111113333222211111112222222111111333322221111111222222211111133332222111111122222221111113333322211111112222222111111333332221111111222222222222233333311222222217111112222272333333422222227771111222277733333344444442171111122222721333334444442211111112222222113333444422221111111222227771111344222222111111122227777711111222277771111111777777777772211177777722222177777777777727777777777772277777777777755557777777777721777777775555555555777777772177777775555555555557777777211111112555555555555777777221111111255555555555512222222","1.34,1.31,3.31,2.13|4.7,7.31,7.24,3.33.1,3.1,2.13,2.13,2.13,2.13,2.7,2.19,2.13,2.13,2.13,2.3|4.7,5.32,5.18,7.33,7.5.1,1.25,1.24,2.13,2.13,2.13|6.1,1.35,1.32,1.27,7.5,7.5,2.13,2.26,1.12,2.13|4.7,7.29,5.1,1.32,1.5,2.13,2.13,2.7","4330012421212323041322021221144413333141113114","101,303","2.6.2.7,3.0.3.1,2.5.2.8,3.4.3.7,4.2.4.5",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F2D250","4":"#B46A14","5":"#C496E2","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":26,"c":18,"col":1,"color":"#C496E2","lockRow":1},{"r":21,"c":22,"col":3,"color":"#FAF9F5","lockRow":3}],"crates":[{"r":4,"c":8,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    215: ["G2222222222222222222222222221211111181111111111118111111221291312112391315111211111122111111211111111111121111112211111121111111111112111111221111112111111761111211111122111111677111711716671111112282222682262782286228622228221111613331711221133317111122111613333119999113333161112211171133344999944333116111221171444444444444444444171122171544488444444448844451612217155558844444444885555171221161155885555555588551171122117144488444444448844417112217155448844444444444455161221161555555555555555555161122116114455555555555544117112216154444444444444444445161228725554444444444444455526822176155555555555555555516712121199999955555555999999222211999999999999999999999999221111999999999999999999992222111111122222221111111222222211111112222222111111122222221111111222222211111112222222","6.4,9.26,4.15,2.33,6.3,7.1,2.8,6.2,2.4,6.2,8.1,7.3,8.1,6.3,1.13,6.3,6.1,1.37|4.21,8.2,7.3,5.22,2.1,2.4,5.21,1.13,1.13,1.13,1.13,2.1,4.6,1.13|4.27,2.32,2.29,9.40,2.36,2.1,7.12,4.6,3.20,5.2,1.13,1.13,1.13,1.13|5.23,6.1,7.1,8.2,6.1,4.33,5.22,1.13,2.2,5.1,1.13|7.2,8.2,8.2,7.1,8.18,6.2,1.13,3.3,6.1,1.13,1.13,1.13,1.13,1.13","23122331400200322400031400101000414231223111113004441422044130224244330","400,0","",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":26,"c":26,"col":4,"color":"#224B7D"},{"r":25,"c":23,"col":0,"color":"#224B7D"}],"crates":[{"r":12,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1},{"r":12,"c":8,"h":4,"w":4,"n":72,"kind":"crate","global":true}]}],
    216: ["G1111111211111211111112111111111111121111121111111211111111133112111112111111121331111333333111111211111112133311133443311111121111111333333113344331111188881111133443311333333222218888111112334332213333211118888882222133333111111121111888888111213313111111112111888888881121111111111111211888888888812111111111111121182888888281211111111111112121222211272221111111222222222123122122222111111111111112212413211777177777771111112521228221122222111111111112222122222212222221111111112222212222221122222211111111222221222222112222221111111222222122222211222222211111222222212222222122222222115222222221222222211211111126555535566666665555555666666655333336666666555555566666665533433666666655555556666666555333566666665555555666666655533356666666555555566666665555555666666655555556666666","7.11,3.12,3.15,8.1|8.31,1.46,3.12,1.43,1.14,6.17|4.1,8.3,5.1,6.17,6.17,6.17,2.17,2.17,2.17,2.17,2.17|3.18,3.14,5.40,1.42,1.42,1.45,1.39,1.2|8.12,1.35,5.28,4.8,6.17,2.17,2.17.1,2.17.1,2.48","0334342343012141302311122224222240344","2,408","1.2.2.2,0.0.1.0,3.1.3.4,3.4.3.6,3.1.4.1",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#76C672","6":"#24603C","7":"#4C352A","8":"#FAF9F5"},"keys":[{"r":4,"c":10,"col":0,"color":"#66B0DF","lockRow":2},{"r":13,"c":20,"col":4,"color":"#224B7D","lockRow":8}],"crates":[{"r":8,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    217: ["G1111111222222211111112222222111111122222221111111222222211161112222222111111122222221211111222222211111512222222111111122222221111111222222217111112222222111111122222221111111222256655611112222222222222216554343435562111111122222266433343334333551111112222263434343434343434611111222263433343334333433345111122263434343434343434343461112226433343334333433343335111226434343434343434343434361111533343334333433343334336221154343434343434343434343522116343334333433343334333452211643434343434343434343436221153334333433343334333433622111634343434343434343434622211115333433343334333433622222222263434343434343434611111222222537777777777773611111122222226777777777777611111112222222155665566556621111111222222211111112222222111111122222221111111222222211111112222222111111122222221111111","7.9,3.12,7.15.2,4.21,2.23,1.13,1.13,4.4,1.13,1.13,1.12|3.26,5.6,4.35,5.11,2.36.2,4.10,2.34,1.13,1.13,1.13|6.16,6.7,6.12,5.8,3.28,3.9,1.13,1.13,1.13|2.21.1,2.24.1,3.2,2.23,2.1|3.59,3.39,4.33,7.1,2.29,2.21,1.13,1.13,4.2,1.13,1.13,1.13","043411122224100024330114414410013024024442200","201,405","0.0.1.0,0.0.2.0,1.6.1.9,2.3.2.6,2.5.2.8",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F2D250","4":"#B46A14","5":"#76C672","6":"#24603C","7":"#FAF9F5"},"keys":[{"r":19,"c":20,"col":2,"color":"#F2D250","lockRow":1},{"r":3,"c":26,"col":4,"color":"#224B7D","lockRow":5}],"crates":[{"r":8,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    218: ["G5555555555555555555555555555544444444444444444444444444544444444444444444444444444445555555555227227225555555555555655544425242722555444444455555554442273426255544444445555555555257367225555555555444444444422722722444444444455555554442222272255543444445554445444227222225554444444554444444422722722555444444455444444442272272255544444445554445444111117115554444444444444444411711111444444444455555555551171171155544444555555555444117117115555444544555555544411111711555455544455555554441171111155544444445555555444117117115554444444555555544411711711555444444455555554441111171155544444441111111222177777712112222222111111127777777777771222222211111112777777777777122222221111111222277777711112222222111111122222221111111222222211111112222222111111122222221111111222222211111112222222","7.2,4.23,5.27,5.30,2.13,1.13,6.2|3.1,5.26,4.30,4.21,2.13,2.13,1.13,1.13,1.13,1.9,2.16|7.12.1,7.23.1,4.20,6.1,5.29,5.11,1.13,7.1.2,2.13,1.13,4.2.3,2.13.3|7.25,4.32,4.9,4.24,4.25,5.30,3.2.2,2.13.2,5.2,2.13|5.22,4.31,4.24,5.28,2.10,1.13,2.13,1.13,1.13,1.13","0233033343121404014212202444221124440111110323","207,104","1.0.1.2,0.5.0.6,2.5.2.8,0.1.4.1,4.6.4.9",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F2D250","4":"#76C672","5":"#24603C","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":24,"c":16,"col":2,"color":"#FAF9F5","lockRow":7},{"r":25,"c":26,"col":1,"color":"#224B7D","lockRow":4}],"crates":[{"r":12,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":4}]}],
    219: ["G5555555666666655555556666666522112211221122112211221122652555556666666555555566666165155555666665555555556666616515555566665666655555666662652555556665666666555566666265255555566886666885555555515616666663333333333336666661661666668888888888888866666266266668858288888812658666626626668168884447448888886661661666888844444744448888666166166333344443333444433336626626688884443333334448888662652558888443333333344888855155155888444334444334448886616515588844433444433444888662652558884443344443344488866265255888844333443334488886616515553334443333334443336661651555888844444744448888555256266668888333333338888666626626666688888333388888666661661666666888888888888666666166166666668888888888666666626626666666666888866666666662662112211221122112211221122166666666666666666666666666666","3.15,2.9,7.3,6.2|3.12,2.2,6.36,3.9,6.36,6.25,6.26,2.2,4.13.1,4.13.2,4.13.2,8.13,8.13,8.13|5.39,5.22,6.25,1.22,1.4,1.2,8.13.1,8.13,4.13,4.13,4.18,8.23|3.20,5.28,6.31,6.31,1.23,3.9,6.29,6.19,5.2,8.13,8.13,5.2|5.19,2.26,2.14,5.2,3.15,8.13,8.13","23440123243323304211111313333021344124112221012","105,207","0.1.0.2,4.1.4.3,2.1.2.3,0.0.0.1,2.3.2.5",{"palette":{"1":"#F2D250","2":"#B46A14","3":"#F6A6B8","4":"#B82B40","5":"#76C672","6":"#24603C","7":"#4C352A","8":"#FAF9F5"},"keys":[{"r":10,"c":25,"col":1,"color":"#24603C","lockRow":5},{"r":20,"c":22,"col":2,"color":"#FAF9F5","lockRow":7}],"crates":[{"r":8,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":6}]}],
    220: ["G1122112211221122112211221122111221122112211221122112211121666667477817666666677187212266666757747766666667577722126666677777766666666777771211666667776667766666677777112166666776777997776667667721227677666799999999767677662212679976733333333337679976121179999799999999999379999711216999979999999999936999972122993993999999999993999399221299339398899999889399339912119933939889999988939933991121993393555555555553993399212299339399999999999399339922129933939999944999939933991211993396933994493393793399112199339693399999339379339921229933967999999999977933992212793997673333333376799396121179997666777997776767999711216799766666677666776799762122667766666666666666667766226677667777777777777777777777666666677777444466666777777766666667777777666666677777776666666777777766666667777777","9.21,1.31,9.50|9.9,4.4,1.24,7.13,3.26,6.12.2,5.13.2,3.21.2,6.20,2.13,2.13,2.13,2.13,9.4,7.13,7.13|9.28,4.4,6.20,7.13,9.12,7.13,6.24,7.13,7.13,7.13,7.13|6.24,6.22,9.16.1,8.10,4.2,1.1,2.20|6.32,9.38,9.12.1,1.17,9.9,3.31,6.9,1.1,7.13,7.13,7.13.3,7.9.3","330042042111112222111111111222223444444443333","100,403,112","2.6.2.8,0.0.4.0,0.2.1.2,1.1.3.1,3.5.3.6",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#76C672","7":"#24603C","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":13,"c":25,"col":1,"color":"#FAF9F5"},{"r":1,"c":26,"col":4,"color":"#66B0DF","lockRow":3},{"r":4,"c":1,"col":1,"color":"#224B7D","lockRow":12}],"crates":[{"r":8,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":6},{"r":12,"c":4,"h":4,"w":4,"n":79,"kind":"crate","global":false,"bindColor":7}]}],
    221: ["G7555155575551555755515557555433223322332233223322332233543755574447555744475557444254247574444475746444757444427124474441444744414447444143443475744444757444447574444374375557444755574447555744425425555574755555747555557472572551555755515557555155575354355555747555557475555574735437555744475557444755574442542475744444257444447574444271244744414447444144474441434434757444447574444435744443743755574447555744465557444254255555747555557475555574725725515557555155575551555753543555557475555574755555747354375557444755574447555744425424757444447574444475744442712447444144474441444744414344347574444475744444757444437437555744475557444755574442542555557475555574755555747257255155575551555755515557535435555574755555747555557473543223322332233223322332233254447574444475744444757444447","5.68,3.3,4.20,4.33,7.13,4.23,5.7,7.13,7.13|2.21,2.1,5.28,5.16,5.7,7.13|2.17,2.11,5.33,3.1,4.15,4.1,5.7,7.13,7.13,7.13|1.11,3.28,3.20,4.33,4.23,4.41,4.24|6.2,5.24,1.6,5.29,1.7,5.7,4.4,4.31,4.8,7.13,7.13,5.20,7.13,7.13,5.11","42424440333210144303423444020140244143101022202","100","",{"palette":{"1":"#F2D250","2":"#76C672","3":"#24603C","4":"#C496E2","5":"#522878","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":26,"c":25,"col":1,"color":"#24603C"}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":5}]}],
    222: ["G112211221122112211221122112217775778777778777777787577712777557877777877777778557771277753577777787777777545777217775125577778777775517577721777559585777877775a5955777127775999556788777655999588812888599995667788665999957772177759999966655666999995777217775995556665566655599577712777555555666556665555557771277555555566655666555555577217755555556665566655555557721888555599666666699555557771277775559966666669955557888127777aa55566666666555aa7777217777633335555555533336777721777777aaaaaa55aaaaaa777777127777778aaaaaaaaaaaa78777771277777787aaaaaaaaaa7787777721777777888aaaaaaaa77788888821888888777aaaaaaaa888777777127777787777aa99aa77787777771777777788888a99a7777788888887777777888888aa7777778888888777777784444444444447888888877777778444444444444788888887777777888888877777778888888","1.39,8.43,4.24,7.31,7.52,3.1,9.14,5.27|3.8,7.35,7.46,7.27,5.7,5.17,5.17,5.17,6.26|2.36,10.16.1,9.12,6.17,6.17,8.1,10.1,5.17,5.24|10.12.1,7.32,10.14,8.44,8.15,7.23,8.2,7.1|9.1,9.15,10.20,7.32,4.1","20200424440103331331132121111432002202","105,303","1.1.3.1,2.5.2.7,2.2.3.2,1.1.1.4,0.6.0.7",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A","10":"#FAF9F5"},"keys":[{"r":13,"c":16,"col":1,"color":"#B46A14","lockRow":5},{"r":16,"c":26,"col":3,"color":"#76C672","lockRow":3}],"crates":[{"r":16,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":7}]}],
    223: ["G2222222111111122222221171111222624211111112222222774671122697221111111222222744444612699966111111122262274444461227964471111112222226554447122266444671667766276555447112222744445655555575555567111111174444555555555555557222211116444455555555555555722221111174999995555999995722222111117499999955999999562222211111699889995599889996222221111659988999559988999472222111165999999955999999946222222227559999995599999944611112222755599995535999944471111221265555555444455554447111123226555555444444555444611112222755555444444445544461111227226555444444444454461111122222655544444444445447111111111117555444444445547222222111111165544444444557222222211111112755544445557122222221117667766755555567766776222117888888888888888888888872211167766776677667766776672221111111222222211111112222222","9.2,7.17,4.1,2.22|4.39,9.27,1.37,6.27,1.59,9.12,5.44,5.36,5.4,7.1,2.20,2.7.3|7.28,7.10,9.18,9.12,6.17,8.5.2,8.1.2,1.12,9.10,2.22,2.22.3|4.17.1,1.47,5.43,8.14,6.12.2,7.2,2.22,2.22,2.22|3.2,8.10,4.26.1,4.32,1.1","1441122114330223232410113333141102022","107,209","1.1.3.1,0.0.4.0,1.0.1.2,0.1.0.3,0.2.0.3",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":9,"c":21,"col":1,"color":"#B46A14","lockRow":7},{"r":5,"c":17,"col":2,"color":"#224B7D","lockRow":9}],"crates":[{"r":8,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    224: ["G7788778877887788778877887788711111199999991111111999999781111119149719111111195684978111111999999911111119999998711111199999991111111999999871111119999999111111199999978111111999999911111119999997899999911222222222299111111879999992299999999992211111187999922999999999999992211117899929999955555555999992111789929999555555555555996621187929995555533333355555669218729995555553333335555559992782999444444333333444444999278299444444433333344444449928729994444444333344444449992872111444444443344444444111278299995555555555555555999927812111155555555555555111129871299999955555555559999992987992999999999999999999992117899922999999999999999922111789999922999999999999221111187999999122229999222291111118799999911111222299999111111789999991111111999999911111178778877887788778877887788778","1.30,1.17,3.14,4.12,1.46,9.17,9.17,9.17,9.17,9.17|1.41,5.26,9.17,9.17,9.17,9.17,7.1|5.35,3.16,7.20,9.17,9.17|1.23,2.50,2.12,4.2,9.17,9.17,8.1|5.21,8.27,4.44,6.5,7.35,8.26,1.4,9.17,9.17,5.1,9.20","1034434402004142320444012210113303004134","200,1","4.5.4.7,3.3.3.5,4.1.4.4,4.0.4.1,3.0.3.1",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#24603C","7":"#C496E2","8":"#522878","9":"#FAF9F5"},"keys":[{"r":17,"c":21,"col":2,"color":"#F2D250"},{"r":17,"c":25,"col":0,"color":"#66B0DF","lockRow":1}],"crates":[{"r":12,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":9}]}],
    225: ["G1112221112121112221112121114422222222111222222222111222452222221111111222222211111155222222122211122222222211125421112221112121112221112121242222277722111222766337711245227666333712222766334377225511766634377111776663377711522277666777711227777777711144222777777711122227777111114522222211111112222222111111552222221111111222222211111152222221111111112221111111114411111111176663377211111111452222222276663437772222222255222222127766633777222211125421112221177777777221112121242222221221177772222222111245222222111611122222773371115522766337712212227666343711512766334377112221766633377244776663377715111277767777714527777777711112222777777711552227777111111222222211111152222221111111112221111111114422222211111112222222111111452222221111111222222211111155222222111111122222221111115","3.11,2.28,6.7,2.29,7.15,7.21,2.30,3.6,1.13,1.1,1.2|6.10,2.28,4.1,2.25,2.34,2.21,3.3,1.13,1.13,1.13,1.13|5.28,2.26,6.9,7.15,2.27,2.20,1.13,1.13,2.3,1.13|3.7,7.31,5.1,3.5,1.13,1.13,7.4,1.13,1.13,1.13,1.13,1.13|6.14,4.23,7.24,4.2,7.4,2.10,1.13,1.13,1.13,1.13,1.12","4020223330240410111111044032212233112043333144404303204","304,300","",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C"},"keys":[{"r":25,"c":26,"col":3,"color":"#66B0DF","lockRow":4},{"r":26,"c":5,"col":3,"color":"#224B7D"}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1},{"r":4,"c":4,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    226: ["G1122112211221122112211221122166766676667666766676667666126677667766776677667766776612776677667766776677667766772167666766676467666766676667216676667666766676667666766612667766776677667766776677661277667766776677667766776677216766676567666766676667666721667666766676667666766676661266776677667766776677667766127766776677667766776677667721676367666766676667666766672166766676667666766676667666126677667766776677667766776612776677667766776677667766772167666766676667666766676667216676667666766676667666766612667766776677667766776677661277667766776677667766776677216766676667666766676667666721667666766676667666766676661266776677667766776677667766127766776677667766776677667721676667666766676667666766672166766676667666766676667666126677667766776677667766776612112211221122112211221122112","7.13,7.13,7.13,7.13,7.13,6.9,5.1,7.13,7.13|6.106,6.59,1.21,6.19,6.11,6.12,7.57|6.47,2.32,2.21,6.33,1.34,3.1,4.1,7.13|6.25.1,7.13.2,7.13.2,6.12,7.18|6.79,7.8,7.13.1,7.13,7.13,6.9","141212222404400143323001040002211","0,300","1.4.1.6,2.0.2.1,2.1.2.3,0.1.1.1,0.1.0.3",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":5,"c":26,"col":0,"color":"#4C352A"},{"r":14,"c":26,"col":3,"color":"#4C352A"}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":6}]}],
    227: ["G4444444444444444444444444444433333333333333333333333333443112211221122112211221122344133333333333333333333333314139969999999999999999999993213996985912796999999999919312392aaaaaaaaa9955555555599312399aaaaaaaaa9955555555599321399aaaaaaaaa99555666555993213663333333336655566665566312399aaaaaaaaa9955566655599312399aaaaaaaaa9955555555599321399aaa444aaa9955555555599321399aaa444aaa99999999999993123993334443339999999999999312399aaa444aaa66888888888663213993333333339988888888899321399aaaaaaaaa9988778888899312399aaaaaaaaa9987777844899312399aaaaaaaaa9988778444499321399aaaaaaaaa9988888444899321399aaaaaaaaa9988888888899312399aaaaaaaaa99888888888993123999999969999999999999999324133333333333333333333333324432112211221122112211221123443333333333333333333333333344444444444444444444444444444","8.11,3.9,5.35,3.6,10.13,9.13,9.13,2.1,9.13,9.13.1|3.24,4.28,2.33,5.14,6.24,1.30,1.19,9.13,3.12,5.2,9.13.1,9.13,9.41|3.42,8.31,4.9,2.12,7.1,2.1,10.7,10.6|8.14,4.7,4.12,10.22,9.13,10.13,3.1,10.13,3.2|3.32,3.18,4.33,3.22,5.3,7.8,10.13,9.13,9.13,10.13,10.13,10.4","241414331101420042142130041343401303344422231000211","1,108","3.0.3.2,1.9.1.12,1.3.1.5,1.2.3.2,4.4.4.6",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A","10":"#FAF9F5"},"keys":[{"r":22,"c":23,"col":0,"color":"#24603C","lockRow":1},{"r":16,"c":25,"col":1,"color":"#4C352A","lockRow":8}],"crates":[{"r":12,"c":8,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":9}]}],
    228: ["G2222222322222322222223222222242132232863232712222322222222222223222223222222232222222222222322222332222223222222222222322222233222222322222222222332222233332222233222222222233323333333222233323333333333333222999933333333222222223333322299992223333322222222992992229999222992992222222299299222999922299299222222229929922299992229929942222222991999999999999991994422222299199999999999999199442255552212222222222222212244555555999999999999999999994455555522222222222222222222455555559999999999999999999955555555999999999889999999995555555522222222288222222222555555559999999998899999999955555555999999999889999999995555666699999999988999999999777766669999999998899999999977776666666777777766666667777777666666677777776666666777777766666667777777666666677777776666666777777766666667777777","9.22,3.30,2.78,8.1|6.35,9.5,5.17|9.40.1,8.12,3.39,6.8,3.2,7.1,2.61|9.30.1,9.24,6.4,4.11.2,2.13,5.13,5.9.3,2.22.3|9.53,6.18,7.64,9.36.2,1.8.2,2.13,5.20,2.82,2.13","420441332103213343420442022","405,406","2.1.2.2,2.4.2.6,1.0.4.0,0.1.2.1,2.3.2.4",{"palette":{"1":"#224B7D","2":"#F6A6B8","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":19,"c":26,"col":4,"color":"#B46A14","lockRow":5},{"r":16,"c":23,"col":4,"color":"#F6A6B8","lockRow":6}],"crates":[{"r":20,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    229: ["G1122112211221122112211221122173537377757377735373777573123656663765666736566637656612555555555555555555555555552136466637646667364666376466217646157364642376466673646612364664376462673646663764661273437377747377734373777473217747377734373777473777343721764666736466637646667364661244444444444444444444444444127656667365666376566673656621364661376466673646563764662176466673646663764666736466127747377734373777473777343712734373777473777343737774732136466637646667364666376466214444444444444444444444444412364666376466673646663764661276466673646663764666736466213646663764666736466637646621734373777473777343737774731277573777353737775737773537127656667365666376566673656621555555555555555555555555552176566673656663765666736566123656663765666736566637656612112211221122112211221122112","4.29,7.14.1,7.4,7.13,3.13,7.15,3.13,7.2,6.13,3.13,6.13,7.3|7.39,2.34.1,2.21,1.26,5.31.2,4.30.2,7.1,3.13,7.3,6.13,6.13,6.13|7.14,1.29,4.23,5.17,7.3,6.13,6.13,6.13,6.13,3.13|7.12,5.34,1.1,1.1,3.15,6.48|7.22,4.32,6.13,6.13,7.3,6.13,6.13,3.13,3.13,7.5","101124120231432001100040404444324102421211223033","301,205","3.0.3.2,4.0.4.2,0.4.0.5,2.9.4.4,2.3.2.4",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#24603C","7":"#4C352A"},"keys":[{"r":10,"c":26,"col":3,"color":"#F2D250","lockRow":1},{"r":18,"c":2,"col":2,"color":"#24603C","lockRow":5}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":6}]}],
    230: ["G6677667766776677667766776677611112222211111222221111122671111222221836122222156712267153122222111112222211111227611112222211111222221111122762222111112211111111222221167222211111212222111122222116722221111112444421112222211762222111112444444211222221176222211122444444442211222116711111225544444444552211122671111244554444444455442112276111254455444444445544521227611255445544444444554455212671245544554444444455445542167244554452244444422544554427624455422112222221122455441764445221112111111111122544467444211111222221111121124446444211111122222111112221244444421222221111122222111124444421111111111111111111111244111222222222222222222222222211118888888888888888888822221188888888888888888888888822111333333333333333333333322211111112228888888811122222221111111222222211111112222222","8.11.1,8.15,4.5,6.2,1.15,2.23,1.15,1.60|5.11.1,6.33,7.31,4.54,1.45,2.3|2.44,7.1,2.11,2.4,2.41,1.60|5.22,4.37,2.10,8.16.2,2.69,8.1.3,1.25.3|5.11,1.15,8.10,4.28,2.32.2,3.22.2,3.2","444433332222013000000011122314","105,205,200","4.2.4.3,4.0.2.3,3.4.1.5,4.0.1.5,3.1.2.0",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#FAF9F5"},"keys":[{"r":18,"c":22,"col":1,"color":"#66B0DF","lockRow":5},{"r":20,"c":20,"col":2,"color":"#66B0DF","lockRow":5},{"r":25,"c":21,"col":2,"color":"#F6A6B8"}],"crates":[{"r":8,"c":12,"h":4,"w":4,"n":83,"kind":"crate","global":false,"bindColor":1},{"r":12,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    231: ["G4111111222222211111112222222441111112353722311111122587824511111122222233311111222222285111111222223333311112228888841111112222244444111888888888411111122222444441888888888885111111111114444411111888888852222222222244444222222228888411111122222888881111222222284111111222288888881112222222451111112222888888811122222225511111122223333333111222222254111111222233333331112222222442222222222333333322222222224511111111118888888111111111155111111222288888881112222222541111112222888888811122222224411111122228888888111222222245111111222333333333112222222551111112223333333331122222225411116111133333333311111111141226662222888888888222222222116666662228888888881122222221666666622288888888811222222216666666677777777777772222222166666666777777777777722222221666666627777777777777222222216666111222222211111112222222166222221111111222222211111112","8.19,4.10,1.32,7.8,1.38,1.27,7.2|8.24,8.16,4.10,1.36,2.14,2.14,2.14,2.14,2.14,2.14,2.14,2.17|3.10,1.29,6.14,2.14,2.14,8.2|5.18,8.5,8.15,1.26,3.22,3.1,1.19,6.18,2.14,2.14,2.14,2.14|3.15,8.33,4.19,1.31,7.31,3.11,1.3,6.14,2.14,2.14,2.14,2.14,2.14,2.14","344434033320402013001411314243113434240133244114211","100,203","",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#24603C","7":"#4C352A","8":"#FAF9F5"},"keys":[{"r":27,"c":16,"col":1,"color":"#66B0DF"},{"r":19,"c":27,"col":2,"color":"#224B7D","lockRow":3}],"crates":[{"r":4,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    232: ["G222222211111112222222111111122222222117361122222221a11581222222221a111912222222115513122222222aaa1111a2222221555511222222221a1111aaa222225555511222222221111111a222222155551122222222111111122222a215551112111111122222221111aaa222222211111111222222211111a1222222211111111222222214111112222222111177112222222443111122222221111771122222224433111222222211177771222222444331112222222111778712222244443331122222221277887711111444433332111111122788887111144444333321111111227888877114444493333311111112288888811144444993333311111128888888714444499933333111111288888887444444999333333111112222992224444449999333333111127779977444444999993333338888777777744444449999933333338887777777788888887777777888888877777766888888877777778888888777776668888888777777788888887777776688888887777777888888877777777888888877777778888888788888887777777888888877777778","3.10,10.15,2.38,7.37,6.1,8.26,2.33,1.14,1.14,1.14,1.14,1.14,9.1,1.14,1.13|3.15,2.35.1,7.31,7.35,2.26.2,5.1,8.24,2.10,2.2,4.14,4.14,4.19,3.2|9.4.1,2.30,8.37.2,7.15,2.27,2.13,1.14,1.14,1.14,8.1|3.11,6.7,3.20,4.14,1.14,1.14,1.14,1.14|5.18,8.36,9.23,10.1","131130212044002110021341313110200223200033240100","108,400","1.2.4.2,2.4.2.7,3.1.3.3,3.3.3.4,2.3.2.6",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A","10":"#FAF9F5"},"keys":[{"r":22,"c":17,"col":1,"color":"#4C352A","lockRow":8},{"r":27,"c":27,"col":4,"color":"#24603C"}],"crates":[{"r":16,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    233: ["G1111111111111111111111111111125544554455445544554455445542752277227722772277227722772477427722772277227722772277225714111111111111111111111111151257722227722227722227722227422574722767712211221732722774724772222711221712221772222752141111112222217122222111111511512121222222171222222121214115121212111221712211121212141141212217771217121777122121511411112211771171177112211115125722722222277277222222227742752277111111171711111111772477427722222227717722222277225714111122117711711771122111151257722217771217121777112227422575712211122171221111711774724772222222221712222222222752141111112222217122222111111511512121212222171222212121214115121212121222262212121212141141212121212121612121212121511421112111211121112111211125125722772277227722772277227742752277227722772277227722772477445544554455445544554455445711111111111111111111111111111","2.36.1,2.62,4.2,2.32,1.42,2.14.2,2.3.2,1.33.2|4.26.1,4.4,1.39,4.1,7.3,7.11,7.11,7.16,7.12,7.9|2.47,5.33,5.8,1.20,2.15,3.1,1.28.3,7.18.3,7.64,7.8|2.34,2.24,5.5,5.4,5.1,1.37,4.2,1.39,5.2,1.2|4.12,4.6,6.3,2.2,1.30,1.18,2.13,1.9","002233422431303134320030424424214113131112","205,400","4.1.4.2,4.1.4.4,3.1.3.3,3.4.3.7,0.1.0.3",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F2D250","4":"#76C672","5":"#24603C","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":10,"c":20,"col":2,"color":"#66B0DF","lockRow":5},{"r":26,"c":19,"col":4,"color":"#224B7D"}],"crates":[{"r":8,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    234: ["G3336333336333336333336333336333333333333333333333333333333777677777677777677777677777677777777777777777777777777777744464444464444464444464444464424411273474344444444444444445556555556555556555556555556555555555555555555555555555555111611111611111611111611111611111111111111111111111111111122262222262222262222262222262222222222222222222222222222223336333336333336333336333336333333333333333333333333333333777677777677777677777677777677777777777777777777777777777744464444464444464444464444464444444444444444444444444444445556555556555556555556555556555555555555555555555555555555111611111611111611111611111611111111111111111111111111111122262222262222262222262222262222222222222222222222222222223336333336333336333336333336333333333333333333333333333333777677777677777677777677777677777777777777777777777777777744464444464444464444464444464","6.11,6.10,3.24,7.27,2.2,7.31,1.13,4.14,5.14,5.14,7.3,5.14,5.22,4.38|2.28,2.24,7.35,1.2|6.20,6.10,3.35,6.10,1.27,5.14,4.14|6.14,7.38,1.39,2.24,2.30,7.27,3.32,3.26,1.27,5.14,4.14,5.14,4.14,4.14|3.30,3.12,3.2,4.14","2300332314002211230303343403020420303330010","310,311","2.3.2.6,2.1.2.4,3.8.3.9,1.0.4.0,2.0.2.3",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#24603C","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":18,"c":26,"col":3,"color":"#24603C","lockRow":10},{"r":17,"c":23,"col":3,"color":"#F2D250","lockRow":11}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":7}]}],
    235: ["G1111111222222211111112222222111111112222222111111122822221111111122225665566111225222211111111225555555555612922222111111112555555555555522222221111111125555555555555222222211111111226555555555512222222122222221699966666999611111112222222215666666666665111111122222222156666666666651111111222222221166666666665211111112222222266333333333336511111122242226333333333333333611111222222225333333333333361111112111111159999999999999622222211111111664444444444465222222111111164444444444444446227221111111154444444444444622222211111111566444444444566222222111111157777777777777775222221111115777777777777777776222212222226777777777777777611111222122259999888888899995111112222222588888888888888851111122222258888888888888888861111222222268888888888888886111112222222256655665566556611111122222222111111122222221111111211111112222222111111122222221","5.26,1.22,5.17,6.3,8.28,3.13,3.4,9.6,6.7,1.32,9.1,2.13|9.10,7.34,4.23,6.24,5.8,9.11,7.1|3.9,8.25,1.36,6.1,4.22,4.3,8.1,8.1,2.13,2.13,2.13,2.13,2.13,2.13|3.13,7.13,5.13,6.4,5.1,2.13,2.13,2.13,2.13|1.33,5.12,1.35,1.22,1.31,1.22,6.25,4.1,1.3,2.13,1.1,2.13,6.12,2.13,2.13,2.13,2.13,2.11","100413212210414241322002044441200003344222242430434240333444","103,209","",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#FAF9F5"},"keys":[{"r":27,"c":27,"col":1,"color":"#66B0DF","lockRow":3},{"r":27,"c":20,"col":2,"color":"#224B7D","lockRow":9}],"crates":[{"r":16,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1},{"r":8,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    236: ["G778877887788778877887788778877111111222222211111112222222781111112238471211111127a43228811111122222124211111222222287111111222212444211112222222771111112222124442111122222227811111122212aaaaa211122222228822222211112aaaaa2112111111187222222122222aaa11221111111177222221299999999999921111111782222212999999999999921111118822222129999999999999211111187222221266996555599662111111772222212669965555996621111117811111266699655555566621222288111112666666555555666212222871111126666665555556662122227711111266666655555566621222278111126666666555555666621222881111266666665555556666212228711112666666655555566662122277221126666666555555666621111781122666666665555556666622118122aaaaaaaaaaaaaaaaaaaaaaa221113333333333333333333333333211111aaaaaaaaaaaaaaaaaaaaa2221111111122222221111111222222211111111222222211111112222222122222221111111222222211111112","5.16,7.8,1.24,1.24,3.25,10.27,1.17,6.14,2.14,6.13,6.4,7.1,4.1,2.17|9.12.1,1.32.1,9.32,2.14,8.1|10.15,7.29,8.36,4.7.2,6.14.2,3.2,9.4,2.14,2.14,2.14,2.14|1.23,6.14,6.14,2.14,2.14,2.14,2.14,4.1,2.14,2.14|10.16,1.37,1.27,1.30,5.33,1.19,5.13,6.14,6.14,2.14,2.14,2.14,7.1","022021403444000444012043430014433222034222340313300","406,407","4.5.4.8,1.2.1.3,2.7.0.5,4.3.4.5,0.4.0.7",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A","10":"#FAF9F5"},"keys":[{"r":2,"c":20,"col":4,"color":"#66B0DF","lockRow":6},{"r":21,"c":22,"col":4,"color":"#B46A14","lockRow":7}],"crates":[{"r":12,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    237: ["G11111112222222111111122222221144334433443344334433443344311411111222222211111112222223113111112262222111116122222241131111166166621166666622222411411166921476616666665662223114111668aaaaa666aaaaa66621131232266633333336333333366622422322666aaaaaaa6aaaaaaa6662242242266aaaaaaaa6aaaaaaaa662232242266aaaaaaaaaaaaaaaaa662232232225533333777773333355222422322266aaaa7777777aaaa66222422422266aaa787777787aaa66222321411166aa77777777777aa66111311311166aa77779997777aa66222411311166aa77799999777aa66222411411166aa77799999777aa66222311411166aa77799999777aa66222311311166aa88888988888aa66222411311166aaa888888888aaa66111412422266aaaa8888888aaaa66222322422266aaaaaa888aaaaaa6622232232226666666666666666666222422322255555555555555555552224224222555555555555555555522232242222222222222222222222222322334433443344334433443344334211111112222222111111122222221","3.19,3.28,7.30,10.14,6.14,6.14,6.14,6.14,10.14|3.15,4.14,2.24,2.35,2.29,5.38,1.28,10.14,10.14,6.14,7.1|7.15,4.39,8.32,10.14,5.1,6.14|7.11,1.25,2.25,1.28,2.33,2.38,1.36,2.11,1.5,5.4,9.19,10.14,10.14,2.1,10.23,6.14|3.14,1.2,9.1,6.21","0121120331131331333334423002300311100034213234","310,203","0.2.0.5,2.2.2.5,3.8.3.11,4.0.4.1,0.5.0.7",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A","10":"#FAF9F5"},"keys":[{"r":22,"c":15,"col":3,"color":"#24603C","lockRow":10},{"r":22,"c":21,"col":2,"color":"#FAF9F5","lockRow":3}],"crates":[{"r":4,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    238: ["G1122112211221122112211221122115556444655564446555644465551255564446535644465556444655522555644465556444655564446555216666665666666656666666566661146555644465556444655564446512465556444655564446555644465224655564446555644465556444652166646656617266566266665666611555644465556444655564446555125556444655564446555644465552255564446555644465556444655521666666566666665661666656666114655564446555644465556444651247555744475557444755574446522465556444655564446555644465216666665664666656676666566661155564446555644465556444655512555644465556444655564446555225556444655564446555644465552166666656666666566666665666611465556444655564446555644465124655564446555644465556444652246555644465556444655564446521666666566666665666666656666115556444655564446555644465551255564446555644465556444655522555644465556444655564446555211221122112211221122112211221","7.8,5.21,1.56.2,3.1.2,6.38.2,1.2.3|5.63,4.38,2.58,5.28,5.16,6.38,4.33.3,6.83,6.83|4.19.1,4.37,4.73|5.47.1,5.45,6.23|5.29,5.2","1211100220141041331","400,2","0.1.4.1,1.0.1.2,0.1.1.1,1.1.3.1,1.1.4.1",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":7,"c":25,"col":4,"color":"#F2D250"},{"r":20,"c":23,"col":0,"color":"#B46A14","lockRow":2}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":5}]}],
    239: ["G2222228222222222222222822222221111818111111111111181811112211181518111111111118151811122111815518111111111815518111221181555518111111181555517112211715355518788778155535181122147163355611111116553361811221181633355666666655333617112211816335555555555555336171122127153555555555555555351891221815666666666466666666651712217156666666664666666666517122181566666a6664666a66666518122181666666666646666666666181221715555599555555995555551712217155555995555559955555518122715555aaaaaa5553aaaaa5555182218155aaaaaaaaaa3aaaaaa55181221715a33aaaaa99a3aaa33aa5171221715a33aaaaa99a3aaa33aa5181221181aaaaaaaaaaa3aaaaaaa1711221171aaaaaaa9aaa9aaaaaaa181122111813333339999933333318111288887886aaaaaa4aaaaaa677777788888888776666aaa666687777777888888887777766666888877777778888888877777778888888777777788888888777777788888887777777877777778888888777777788888887","7.16.1,5.28,5.26,7.1,9.1,5.11,1.14,1.3,1.13|6.34,2.23.1,2.23,8.27,5.40,3.8,8.28,2.1,8.1,8.6,8.3,1.14,1.14,1.14|4.6,7.29,2.24,10.38,3.17,3.9,8.25,7.8,7.3,8.1,8.9,1.14,1.25|6.23,3.9,6.11,5.14,1.14,8.3,1.14,7.2|9.8,10.35.2,7.26.2,6.34,10.30,9.11,8.2,1.14,7.7,8.2,2.1,8.5,1.14,1.5","21113412221221420343244011133443301202344410011420241420","207,205","0.5.0.6,1.0.4.0,2.0.4.0,2.4.2.6,1.9.1.12",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A","10":"#FAF9F5"},"keys":[{"r":19,"c":23,"col":2,"color":"#FAF9F5","lockRow":7},{"r":19,"c":4,"col":2,"color":"#F2D250","lockRow":5}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    240: ["G1111111211111211111112111112111111112111112111111121111121111111121111121111111211111211111111211111211111112111112111111112111112111111121111121111111121144444444411211111211111111244444444444441222222122222224444555555544441111112111111444553352646554441111121111144152457777755551441111211114445557777777775554441112111444555777711177775554431121114455577711111117775554311222444557771111111117775543312114455577111111111117755533211144557771111111111177755332111445577111111111111177553321888888888888888888888888888886666666666666666665555555555566666666666666666655555555555666666666666112226555555555556666666666622211115555555555555555555552222111115555555555555555555522221111155555555551111111222222211111112222222111111112222222111111122222221111111122222221111111222222211111111222222211111112222222122222221111111222222211111112","4.15,2.39,1.63,1.16,1.58,5.72,8.29|7.16,2.38,1.54,7.16.2,1.50,3.2.3,1.54.3|4.4,6.60,7.16.2,6.2.2,4.14|3.10,2.16,2.2,5.66|4.17.1,4.16.1,2.41,1.55","41441132230000110002133","4,0,300","3.3.0.3,1.1.2.0,3.2.1.0,3.0.1.2,3.1.4.3",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#4C352A"},"keys":[{"r":3,"c":26,"col":0,"color":"#66B0DF","lockRow":4},{"r":20,"c":4,"col":0,"color":"#B46A14"},{"r":11,"c":27,"col":3,"color":"#66B0DF"}],"crates":[{"r":12,"c":12,"h":4,"w":4,"n":77,"kind":"crate","global":false,"bindColor":1},{"r":12,"c":20,"h":4,"w":4,"n":77,"kind":"crate","global":true}]}],
    241: ["G7788778877887788778877887788776665555222221112222255556667866555221111122211111225556688655521112222222222211125556875552111222111111122211125557755211222114444444112221125578521122214433333334412221125885211221433334443333412211258721122143344444444433412211277212214334443333344433412212782122143444366a6634443412212882121433443666a6663443341212872121433436a65a56a63433412127712214344366aaaaa66344341221782aa14a99366aaaaa66399a41aa28812214344366aaaaa66344341221872121433436a65a56a6343341212772121433443666a6663443341212782122143444366a6634443412212882122143344433333444334122128721122143344444444433412211277521122143333444333341221125785211222144333333344122211258855211222114444444112221125587555211122211111112221112555776555211122222222222111255567866555221111122211111225556688666555522222111222225555666877887788778877887788778877887","2.40,2.26,8.42,6.11,4.14,3.16,3.16|5.16,6.12,1.30,5.34,2.18,1.36,1.13,9.4,5.4|4.30,7.30,4.17,7.26,6.12,2.32,6.18|4.23,5.18,10.4,8.14,2.31,2.35,1.41,10.13,1.30,10.14,3.66|1.8,6.11,4.36","2332211240202013331313331110440002133","","",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A","10":"#FAF9F5"},"noKeys":1,"crates":[{"r":8,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    242: ["G1122112211221122112211221122113333334444444333333344444441233333344414433333333444444422333333444443444333334444444213333334444347774333344424441133333344434777774333444444412333333333334777433333334444224443444444447773444444433332144346666666666666666666433311443455555555555555555554333124434777777777777777777743332244345555555555555555555433321443477777777777777777774333114434555555555555555555543331233347777777777777777777434422333455555555555555555554344213334777777777777777777743441133345555555555555555555434412333477777777777777777774344223334555555555555555555543442133347777777777777777777434411443455555555555555555554333123334777777777777777777743332344435555555555555555555444433333333444444433333334444444333333334444444333333344444443333333344444443333333444444433333333444444433333334444444344444443333333444444433333334","5.34,2.4,3.28,7.14,7.4,4.14,4.14,4.14,4.14|6.8,6.11.2,2.1.2,7.15,5.8,4.14,4.14,4.14,4.14|5.51,1.25.1,2.32.1,7.49,7.19,3.38,5.15,4.14|3.24,1.13,7.14,3.24,3.33,3.24,3.16,3.1,3.2|7.32,3.33,5.29,5.15,4.14,4.14,4.14,4.14,4.14,4.14,4.14,4.1","122020301433334423223140344444230110414010104","400,101","0.3.0.5,1.3.1.5,0.0.3.0,3.5.3.8,3.3.3.6",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#76C672","6":"#24603C","7":"#FAF9F5"},"keys":[{"r":19,"c":23,"col":4,"color":"#76C672"},{"r":19,"c":19,"col":1,"color":"#76C672","lockRow":1}],"crates":[{"r":8,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":4}]}],
    243: ["G1111111222222211111112222222118843887788778877883788778871185591122222221149111222222711711111222222211111112222228117111112222222111111122222281181111122222221111111222222711811111282211281111182111117127222224444224442244442222282171111444442444441444442222811811111444424444414444222227118111994449994449994449922271171119999999999999999999222811711199999999999999999992228128222533355533555333555322272181115999555995559995559111711711155555555555555555552228117111555555555555555555522281181113333333333333333333222711811133333333333333333332227117111555555555555666666622281171115555555555556666666111812822255555555555566666662227218111555555555555666666622271111115555555555556666666222211111111222222211111112222222111111112222222111111122222221111111122222221111111222222211111111222222211111112222222122222221111111222222211111112","5.30,5.17,2.35,2.28,8.4,9.38,8.1,8.3,2.38,7.3,1.47|8.14,4.10.1,4.10.1,2.26,6.16.2,9.6.2,5.2.2,2.35,2.26,7.14,7.14|5.23,9.15,4.13,4.15,2.28,4.1,1.14,1.56.3,1.56.3|6.19,8.2,8.1,8.9,1.70|5.13,3.30,3.19,5.35,8.4,4.1","02020102434414100132320101140143220320","103,7","3.1.3.4,2.1.2.3,0.4.0.9,0.0.4.0,1.7.2.2",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#FAF9F5"},"keys":[{"r":15,"c":23,"col":1,"color":"#F2D250","lockRow":3},{"r":7,"c":26,"col":0,"color":"#224B7D","lockRow":7}],"crates":[{"r":20,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    244: ["G1111111222222211111112222222111111112222222111111122222221111111122222221111111222222211111111222222211111112222222111111112772222111111127722221111111122772221111111772222211111111222772211111177222222122222221111771222227711111112222222211111772222772111111122222222111111772277221111111222222221111111777722211111112222222211111122772222111111122223333111111877778221111111222333333111117788772211111112113333332222778888771222222214433333344477888888774444444443433334447731111114774174234448444414773388888844774244444444444477438888888444774444444444444444388888888444444444444444444443888888884444444444444444444438887788844444444455555556666688877888566666665555555566666888778885666666655555555666668887788856666666555555556666666555555566666665555555566666665555555666666655555555666666655555556666666566666665555555666666655555556","7.50,2.45,2.35,1.28,1.38,1.41,1.11,6.12|8.17,2.30,2.20,1.36,1.49,2.2.1,8.1|6.27,7.17,6.12,8.30,8.20,1.2.1,4.18,5.14,4.18,4.18|3.26,6.13,2.7,2.3,3.7,5.18,5.18,5.18,4.18.2,4.23.2|6.17,2.32,6.12,3.2,5.18,4.18","212443100011330010303422232404423322213","404,301","4.0.4.3,0.6.0.7,2.3.2.6,2.7.2.9,0.0.0.1",{"palette":{"1":"#F6A6B8","2":"#B82B40","3":"#F2D250","4":"#B46A14","5":"#76C672","6":"#24603C","7":"#4C352A","8":"#FAF9F5"},"keys":[{"r":23,"c":27,"col":4,"color":"#24603C","lockRow":4},{"r":16,"c":18,"col":3,"color":"#F6A6B8","lockRow":1}],"crates":[{"r":4,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    245: ["G4455445544554455445544554455441111119999999111111199999994511111199999991111111999999955111111999999911111113333999541111119999999111111133333994411111199999991111111333339945111111999999911111113333999554555554244444555555543344445455221522244445389155444444444555352222244455555554444444454555599999444555555544444445545555938934445555555444444454555559989944455555554444444467767667677676676776766767767767676767676766767676767676767676766767676766767676776767676676776766767667677676676766677677677677676676676676676677667767766766766776776676677666776776677667667766776776677677667766776676677667766776677766776677667766677667766776676677666776677666776677766776667776677766776667766677666776777666776667766677766777666777766677766677666777666777667777666777666776667776667776667766677766677766667776667776676666777666777666677766677776","1.15,4.17,6.13,2.2,3.2|9.20,6.28,6.33,6.30,4.44,6.18,2.9,3.22,7.16,7.16,7.16,5.16,7.16,5.16,5.16|6.12,9.14,1.15,7.16,7.16,7.16,8.1,5.16,7.16|1.20,6.28,4.31,6.29,6.36,6.11,9.43,8.2,7.16,7.16,7.16,1.2,5.25|1.28,7.16,9.1,7.34","3101113333211303211342334222111310111423002324","401,200","",{"palette":{"1":"#66B0DF","2":"#B82B40","3":"#F2D250","4":"#76C672","5":"#24603C","6":"#C496E2","7":"#522878","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":27,"c":1,"col":4,"color":"#522878","lockRow":1},{"r":27,"c":27,"col":2,"color":"#C496E2"}],"crates":[{"r":4,"c":8,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":6},{"r":16,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":7}]}],
    246: ["G7333133373331333733313337333127333337273633372733333727333227333723273337272733372627332427372263273722472737222227312227232122272221252722212227222737222227372222273722222732273337222733372227333722273327333337273333372733333727333733313337333133373331333733312733333727333337273333372733322733372227333722273337222733222737222227372222273722222731222722212227222122272221222722273722222737222227372222273227333722273337222733372227332733333727333337273333372733373331333733313337333133373331273333372733333727333337273332273337222733372227333722273322273722222737222227372222273122272221222722212227222122272227372222273722222737222227322733372227333722273337222733273333372733333727333337273337333133373331333733313337333127333337273333372733333727333227333722273337222733372227332227372222273722222737222227312227222122272221222722212227","7.30,1.3,7.16,2.14,2.14,2.14,2.14,2.14,2.14,2.14,2.14,2.14,4.1,5.1|7.24,7.10,3.32,3.20,2.14,1.1,2.14,2.14,2.14,2.14,2.14,1.2,2.14|7.10,2.11|7.40,7.22,3.24,3.38,3.23,7.12,3.25,3.30,1.2,3.24,3.36,2.14,2.14,1.3,2.14,2.14,1.2,2.14|1.14.1,3.32.1,7.17.2,3.33.2,1.3,6.3,1.2,4.1","23403033443333133130411310030303030040110111300141312","2,100","2.1.3.1,3.14.3.16,0.11.0.12,0.0.0.1,1.4.3.0",{"palette":{"1":"#224B7D","2":"#F6A6B8","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":4,"c":4,"col":0,"color":"#FAF9F5","lockRow":2},{"r":15,"c":4,"col":1,"color":"#B82B40"}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":3}]}],
    247: ["G1111111222272211111112222222111111112227462111111122222221111111122264721111111222222211111111222274611111776622222111111112222746111175555722221111111122226471117555555622211111111277664466775555557222122222227888884888555555571112222222278888848888555555611122222222688888488885555556111222222226833333433335555611112222222217433334333347661111122222222164333333333461111111222222221683333333338611111112111111127844844444487222222211111111278333333333872222222111111112683333338338622222221111111126833333333386222222211111111278333333333872222222111111112783338333338722222221111111126844444444486222222212222222168444444444861111111222222221784444444448711111112222222211684444444872111111122222222116844444448721111111222222221178444444486211111112222222211788888888862111111122222222111677667766221111111211111112222222111111122222221","3.15.1,1.36,2.31,2.45,3.31,5.39,7.21,6.22|8.17.1,2.34,2.45,1.39,8.15|3.20,1.45,1.46,1.7,2.17,6.18|4.4,2.41,2.38,3.12,4.68|1.45,1.39,8.33,7.18","231110134024202322334100400","405,204","3.2.3.3,2.3.2.5,2.1.2.3,1.1.1.4,1.1.3.1",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#76C672","7":"#24603C","8":"#FAF9F5"},"keys":[{"r":17,"c":18,"col":4,"color":"#F6A6B8","lockRow":5},{"r":9,"c":3,"col":2,"color":"#224B7D","lockRow":4}],"crates":[{"r":8,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    248: ["G1122112211221122112211221122113333343444444333333334344441237734643444443182123464344422338346643444433333346643444213334666643444333334666643441133346866643333333466686434412333468866644444446668864344224434688866566566566888643332144346888555556555558886433311443468565555565555565864333124346655655555655555655664332243465556555556555556555643321443465565555565555565564333114345557777755555777775554331233466777777776777777776643422334557777887757778877755434213345577778877577788777554341133455577777755577777755543412334555555588888885555555434223345555558887788885555554342133345555588877888855555434411444345555888888888555543333124444345558888888885554333332233333346666888886666433333323444444444666666666334444444333333334444444633333344444443333333344444443333333444444433333333444444433333334444444344444443333333444444433333334","4.24,4.59,5.14,3.70,5.14,5.14,5.69.3,5.24|6.22.1,4.25,7.17.2,4.53.2,6.31.2,8.53,8.1.3,3.35|8.19.1,7.24,4.5,5.14,3.48,3.26|6.17,2.34,2.2,6.18,8.1|7.17,1.19,4.27,2.4,1.18,1.2,7.10,4.1,3.10","14143344404213431004002422023001","107,2","3.0.3.1,4.3.4.4,0.0.0.3,3.1.3.4,3.2.3.3",{"palette":{"1":"#F2D250","2":"#B46A14","3":"#76C672","4":"#24603C","5":"#C496E2","6":"#522878","7":"#4C352A","8":"#FAF9F5"},"keys":[{"r":12,"c":19,"col":1,"color":"#C496E2","lockRow":7},{"r":19,"c":25,"col":0,"color":"#24603C","lockRow":2}],"crates":[{"r":8,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":3}]}],
    249: ["G1111111222222211111112222222118877887788778877887788778871181111122222221111111222222711711111222266666661112222228117111112266644333666122222281181111166544443334446622222711811116655544433444456621117127222664555444335445556622282171116444557443344555546222811811664444554433445554466227118116334444554344555444462271171663333444521155442443662811716633933342211144433336628128266443333222222233333366272181665555551111111444444661711715655444422211114444446528117156444444322111555494465281181564442333421144555554652711811564333344543344455565227117115633334455443344455652281171115633444554437444465111812822256644455544333446652227218111156664555443336665222271171111155666554446665522222811711111225566666665512222228118111112222555555511122222271181111122222221111111222222712778877887788778877887788778211111112222222111111122222221","5.23,1.30,7.18,1.41,4.17|2.48,4.25,5.8,1.30,6.18,4.14.1,1.16.1,4.12,9.1,3.32,6.66|2.44,8.32,8.20,5.19,1.5,2.18|2.38,2.2,1.30,1.42,4.19,5.46|4.33,7.36,2.11,4.12,9.1,3.34","414010323203233401111344421121201","205,105","2.0.2.3,0.2.1.2,2.1.2.3,0.1.4.1,1.1.2.1",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#FAF9F5"},"keys":[{"r":12,"c":23,"col":2,"color":"#F6A6B8","lockRow":5},{"r":23,"c":16,"col":1,"color":"#B82B40","lockRow":5}],"crates":[{"r":4,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    250: ["G1122112211221122112211221122116557554445575544455755444551244651343462512434455144344522344544333445443334454433344213344433733444337334443373341173343377733433777334337773312773337757733377577333775773225773775557737755577377555772155777554557775545577755455711455755444557554445575544455124455544344555443445554434452234454433344544333445443334421334443373344433733444337334117334337773343377733433777331277333775773337757733377577322577377555773775557737755577215577755455777554557775545571145575544455755444557554445512445554434455544344555443445223445443334454433344544333442133444337334443373344433733411733433777334337773343377733127733377577333775773337757732257737755577377555773775557721557775545577755455777554557114557554445575544455755444551244555443445554434455544344522344544333445443334454433344211221122112211221122112211221","3.2,5.16|3.33,3.25.1,7.23.1,1.33,2.58.2,5.80.3,4.16|3.44,7.42,1.26,7.69.2,3.72.2,4.16.3|5.16,4.48,6.3|5.42,4.32,4.64,7.31,5.14,4.20,5.16","312223414414144411003","2,400,401","1.6.4.3,0.0.2.1,1.0.3.1,1.3.2.2,1.3.2.1",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#B46A14","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":11,"c":12,"col":0,"color":"#B46A14","lockRow":2},{"r":23,"c":27,"col":4,"color":"#FAF9F5"},{"r":26,"c":26,"col":4,"color":"#B82B40","lockRow":1}],"crates":[{"r":8,"c":20,"h":4,"w":4,"n":83,"kind":"crate","global":false,"bindColor":5},{"r":4,"c":12,"h":4,"w":4,"n":83,"kind":"crate","global":true}]}],
    251: ["G3344334433443344334433443344332222111112222211111222221113422221914122222183312292211144222291891222221411129992111432229991112222211111229221113311119222211111222221111122234222222222222222222222222222441111111111111111111111111114322221111122299911112222211133222211111229999911122222111341177222221444444422111177224411772222244444444321111772243177772224444444443311177772331777724444444444433331777723477777444444444444333337777744777744444444444443333337777437777776666666666666667777773377777766555666665556677777737777777665556888655566777777777777776666668886666667777777322882266666688866666622881131118811566666888666665998899111111115555558885555559999991111111199999991111111999999911111111999999911111119999999111111119999999111111199999991111111199999991111111999999911111111999999911111119999999199999991111111999999911111119","9.23,4.30,9.25,5.20,3.2,1.14,1.14|2.36,2.19,8.6,4.2,1.14,1.14,1.14,1.14|9.25,3.32,3.3,2.25,9.17,8.5,4.36,7.14,1.14,7.14,1.14,1.14,7.10,1.14,1.14,1.14|2.27,8.14,9.13,2.24,2.10,9.10,5.6,9.2,1.14,1.19|6.26,6.38,3.18,4.24,7.14,1.14,7.14,7.14,1.14,7.14","123230022124432424331030244424224422201300121211333","407,209","",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#24603C","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":27,"c":6,"col":4,"color":"#66B0DF","lockRow":7},{"r":27,"c":2,"col":2,"color":"#66B0DF","lockRow":9}],"crates":[{"r":16,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    252: ["G1122112211221122112211221122116666667527777666666677776771266666677777776666666777774722664444444444444444444444477216644444444444444444444444771166555555555555555555555557812665555555555555555555555577227774444444444444444444446662127575444333444444444445666611677754433333474333344456666127777754333334443333445666662277777543333344433334456666621777777443338444333344666666117777775555555555555556666661266666674444744444444777777722666666744444333484447777777216666667744433333444677777771166666677444333334446777777712666666777443333344667777777226666667777444344466677777772166666677774444444666777777711777777666664444477776666666127777776666644444777766666662277777766666644477777666666621777777666666555777776666666117777776666666577777766666661277777766666665777777666666622777777666666677777776666666211221122112211221122112211221","4.32,4.3,7.18,1.18,7.18,7.18,7.18,7.18,7.18,7.18|4.43,6.40,4.24,5.44,6.30,6.13,4.2|5.32,1.18,7.18|4.32,2.40,8.3,2.18,6.43,3.19,6.31,4.35,6.1,7.18,7.18,1.20,7.28|6.54,3.37,6.1","411333133321413031000233203100000343","0,8","2.0.2.2,2.1.4.1,0.2.4.2,3.10.3.11,0.2.3.2",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#FAF9F5"},"keys":[{"r":11,"c":22,"col":0,"color":"#B46A14"},{"r":16,"c":27,"col":0,"color":"#24603C","lockRow":8}],"crates":[{"r":8,"c":8,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":7}]}],
    253: ["G3344334433443344334433443344331111111111111511111111111113412327164311555551411111111144111111111155555561111111111431111111111558885611111111113311115555115588856116666111134111555555155585561666666111442255588555555555666688666224322558888551155511668888662233225558855511171116668866622342226666666661715666666662224422266666666667556666666622243222222668886675588866222222332222226688866755888662222223411111166888667558886611111144111111666666675566666111111431111111666677777666611111113311111111111175711111111111134111111111115555511111111111441111111111555555511111111114311111111155555555511111111133222222222666666666222222222388888888888888888888888888888555555566655555555565666666655555555666655555556556666666555555556666555555565566666665555555566666655566555666666655555555666666666555556666666566666665555555666666655555556","2.17,8.14,5.25,6.26,6.16,2.30.2,7.1.2,3.12.2,4.31,4.2,1.14,1.14,1.14|8.35,2.11.1,2.10.1,5.30,5.22,5.14,3.27,6.24,1.14,1.14,1.14,1.2,1.14,1.14.3,1.38.3|5.38,7.14,6.16,5.9,6.36,1.14,1.14,1.14,6.1|6.24,5.14,5.23,6.28,5.9|6.24,8.21,4.3,1.14,1.26","0101201430012321140032143212212103400114021","404,10","2.0.2.1,1.7.1.8,0.1.0.4,1.3.1.5,1.4.1.7",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#24603C","8":"#4C352A"},"keys":[{"r":12,"c":27,"col":4,"color":"#224B7D","lockRow":4},{"r":16,"c":27,"col":0,"color":"#66B0DF","lockRow":10}],"crates":[{"r":4,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    254: ["G4747474747474747474747474747472211221122112211221122112217423737373737373737373737373144133333333333333333333333332441444444444444444444444444424324334433443344374433473344134244444444444444774447444441441333333333333333733773333324414444444444444444747444444244244444464441444477747774441442334433443344334777777744314414444444444444447757777444244133333333333333377733333332442444444444444444333444444414424444247777777777774454444144134433477777777777743344332441444444777777777774444444424424444447777777777744444444144233333377777777777333333331441444444434444444334444444424314433443744334437743344334234244444447444444477444444441442333333373333333773333333314414444444444444444444444444244144444444444444444444444442432433443344334433443344334313423747374737473747374737473147112211221122112211221122112747474747474747474747474747474","3.12,1.30,1.14,2.12,1.8,2.4,3.6,3.4,4.14,4.14,4.14|2.18,3.28,3.42,7.21,7.28,1.1,4.14,4.14,4.14,4.14,4.14,4.14,4.14|5.2,2.18,7.35,7.31,3.2,4.14,4.14,4.14,3.4,3.12,4.14,4.14|7.34,3.28,3.6.1,4.14.1,4.14,7.4,7.1,4.14|6.1,3.23,3.18,2.1,4.14,4.14,3.2,4.14,4.14.2,4.14.2,4.14,4.14,4.14,4.14,4.13","123414012103010420203141413443121042221214402302421030444","10,3","1.4.1.5,0.0.3.0,2.3.2.6,2.1.3.1,4.1.4.4",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#4C352A","7":"#FAF9F5"},"keys":[{"r":6,"c":25,"col":0,"color":"#B82B40","lockRow":10},{"r":22,"c":18,"col":0,"color":"#FAF9F5","lockRow":3}],"crates":[{"r":4,"c":20,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":4}]}],
    255: ["G1111111222222211111112222222117766776677667766776677667761171111122222221111111222222611611111225222211111512222227116111115555552115555552222271171115555555551555555555222611711155588888555888885552116126225553333333533333335552272262255588888885888888855522722722558782811858678268855226227225588888888888888888552262262224433333333333333344222722622255884444544445488552227227222553344454444544335522262171115588445888884448855111611611155884548888844488552227116111558854488888445885522271171115588444888884548855222611711155884445444454488552226116111558844544445444885522271161115588454444544448855111712722255888888888888888552226227222558888888888888885522262262225555555555555555555222722622244444444444444444442227227222444444444444444444422262272222222222222222222222222622667766776677667766776677667211111112222222111111122222221","5.27,6.6,2.27,7.9,7.4,3.17,8.16,7.2|6.4,7.2,1.33,2.28,1.2,6.1|6.4,7.4,3.16,2.30,1.45,4.16,4.16,8.16,4.16,4.26,8.16|5.36,1.31,6.19,2.29,7.33,5.31,1.13,2.44,8.16,8.16,4.16,4.16,5.13|5.20,6.16,6.4,5.15,2.37,2.2,8.16,8.35","3043330034020421114242302331303332222322144104","","",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#FAF9F5"},"noKeys":1,"crates":[{"r":4,"c":16,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2},{"r":4,"c":8,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":8}]}],
    256: ["G6677667766776677667766776677666677667766776677667766776676762222211111112222222111211777722222111111122222221121216767222221111111222222212131266662222211111112222222213121767622222111111122111221331217777111112222222214551133312267671111122222221454433331122666611111222221154445411333127676111112222145454444511112277771111122214544445441222222676711111221548454444512222226666111122154584445451222222276762222115444854445122212212777722215444548445111111211316767221545444454499954441333166662154444544849955544443331767619445444458555555444499317777194444544555555554449999167679945444555555555549999999666619944555555555559999999917676219955555555559999999991277771211555555559999999991122676711221555599999999911122226666111121511111111111222222276761111121222222222221222222777776677667766776677667766776766776677667766776677667766776","4.19,8.2,1.6,5.14,1.25,2.14,5.3,2.36|1.33,7.64.1,1.25.1,7.5,4.17,2.14,5.14,5.14,5.14,1.3,8.4,5.7,2.14|1.45,6.37,9.29,4.10,1.1,2.14,5.14,5.14|4.16,6.33.2,1.28.2,1.1,9.32,1.7,2.14|3.22,6.28,7.39,4.14,6.10,4.15,1.1,2.14,2.56","2112143420434433120002121112124031104314400","111,300","0.4.0.7,2.3.2.6,0.1.4.1,2.4.2.7,4.0.4.2",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#B82B40","4":"#F2D250","5":"#B46A14","6":"#76C672","7":"#24603C","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":4,"c":25,"col":1,"color":"#66B0DF","lockRow":11},{"r":16,"c":22,"col":3,"color":"#66B0DF"}],"crates":[{"r":12,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":2}]}],
    257: ["G1717171717171717171717171717176655665566556655665566556657162222271717333337171722222517522222271733333337172222226715224422271334443317222442261762244227173334333717224422571622222217173333371712222225175222222717133333171722222267151717171717171717171717171617671717171717171717171717175716171717171717171717171717151757333717171722271717173337671533333317122222221713333336176334333317222422271333343357163344331712244422171334433517533433371712242217173334336715333333171722222717133333361763333317171227221717133333571617171717171717171717171715175717171717171717171717171767151722171717173717171712271617672227171717333717171722275716222222171333333317122222251752244222173334333712224422671522442217133444331712244226176222222717133333171722222257162222221717333337171222222517556655665566556655665566556717171717171717171717171717171","3.25,7.47,7.26,3.8,1.18.1,7.18,1.18,1.18|2.30,7.28,7.28,7.19,7.12,2.12.1,2.21,1.18|3.34,5.45,2.38,7.12|2.41,6.29,3.54,7.15,5.7,1.18,3.12,1.18.2|2.19,6.23,1.18,4.7,4.21,1.18,4.5,4.4,1.18.2,1.18,1.21","3210113300212343104444304203140434014","412,400","4.4.4.7,1.1.3.1,3.0.3.2,4.7.4.10,3.0.3.3",{"palette":{"1":"#66B0DF","2":"#F6A6B8","3":"#B82B40","4":"#F2D250","5":"#76C672","6":"#24603C","7":"#FAF9F5"},"keys":[{"r":12,"c":18,"col":4,"color":"#66B0DF","lockRow":12},{"r":16,"c":26,"col":4,"color":"#B82B40"}],"crates":[{"r":4,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":1}]}],
    258: ["G1122112211221122112211221122115555556555556555555565555551255555565555565555555655555522555588855555655559558885455215558888885756553258888885551155886668855565555588655885512558866688555655555886558866226688666886666666668865588552155888666666666666666658885511555888666666666666666888555125555855555555555555555855552251556666666667666666666555521555566666666676666666665555116666666688666766886666665551255566666886667668866666666622555666666666676666666666555215556666666669996666666665551155522332229999999443344455512555663366999889999633666555225556666669998899996666665552155556666699999999966666666611666656666699888996666655555125555566666699999666666555552255555656666667666666555555523333333445555555555534444444333333334444444333333344444443333333344444443333333444444433333333444444433333334444444344444443333333444444433333334","4.32,6.41,6.84,1.8,5.18,8.7,5.36,5.21|6.33,4.3,3.8,6.45,4.1.2,6.39,5.1|8.15.1,8.12.1,9.7,2.1.2,9.1.2,5.18,5.18,5.18,5.54|8.24,7.7,3.32,4.36,1.29,3.36,2.35,2.8,1.1|9.35,8.13,6.9,5.18,5.18,3.1.3,5.18.3","332333331400013102111422220404043401","401,2","1.2.1.5,0.0.3.0,4.2.4.4,3.1.3.3,1.5.1.6",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#4C352A","9":"#FAF9F5"},"keys":[{"r":8,"c":21,"col":4,"color":"#B46A14","lockRow":1},{"r":20,"c":27,"col":0,"color":"#B46A14","lockRow":2}],"crates":[{"r":4,"c":4,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":5}]}],
    259: ["G1777117711221122112217721777116165566555555555555566556161262655665555533355555665563622666556655555333555556655646216465566555553335555566556361172755776666533355555775577712566556655655555555556655665226656656666666666666656666662156655655555565556556655556511566556566666655556656566565127775577555556555555577557772256655655555565555555655556521566556555555333555556555565115656655666653335666655665651256655665555333335555665566522777557755554444455557755777216665566555333333355566556661166655665553333333555665566612666556655533333335556655666226665566553333333335566556662177755775544444444455775577711666666663333333333366666666126665566633333333333566666662266655666333333333335666666621666556633333333333336666666117775577444444444444477667771266655663333333333333666666622666556633333333333336666666216661166333333333333366216661","5.26,5.34,6.18|3.39,5.22,5.32|3.51,4.29,5.39,3.36,3.12,6.18.2,6.18.2,6.18,3.2|5.51.1,1.43,6.18,7.18,6.18,7.18,6.18|5.69.1,2.38,6.18,1.2,6.18,6.18,6.18,6.18,6.18,7.23,6.23","2242124012323230034341444344244","405,2","2.4.2.7,4.3.4.6,2.2.2.4,1.2.2.2,3.2.3.5",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F2D250","4":"#B46A14","5":"#76C672","6":"#24603C","7":"#FAF9F5"},"keys":[{"r":13,"c":20,"col":4,"color":"#24603C","lockRow":5},{"r":16,"c":24,"col":0,"color":"#76C672","lockRow":2}],"crates":[{"r":16,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":5}]}],
    260: ["G7788778877887788778877887788771112211111111111111111221117811273221111111111111228721188112a436211111111111264662118711266666211111111126666621177112563665211111112566365211781125633665211111256633652118811256333665222225663336521187112663333666656666333366211771125533555555a5555553355211781126666666666a6666666666211881126666666666a666666666621187112666666666aaa66666666621177111266666666aaa66666666211178112666669966aaa69966666621188112666669966aaa6996666662118711266666666aaaaa6666666621177112555555aaaaaaaaa5555552117811255555aaaaaaaaaaa55555211881125555aaaaa99aaaaaa5555211871112555aaaaa99aaaaaa555211177111255533333343333335552111781111255aaaaaa4aaaaaa55211118811111255aaaaaaaaaaa55211111878888887766aaaaaaa6687777777788888887777766666888877777778888888872222222222222777777788888888722222222222227777777877777778888888777777788888887","1.33,5.15,3.12,10.6,7.1|1.43,10.24,10.18.1,1.43,7.34,1.17,8.9,7.40,7.17,10.44,5.13,5.4,2.16|5.15.1,3.24,3.2|1.12,7.1,10.1|1.24,8.41,5.20,8.32,4.4.2,8.6.2,9.12.2,5.4,2.64,5.6,5.2,6.80,6.80.3,6.11.3,2.11","10414441111113410100124411244334440","300,413,103","0.2.0.3,4.0.4.8,0.3.1.6,1.3.4.11,0.0.4.1",{"palette":{"1":"#66B0DF","2":"#224B7D","3":"#F6A6B8","4":"#B82B40","5":"#F2D250","6":"#B46A14","7":"#76C672","8":"#24603C","9":"#4C352A","10":"#FAF9F5"},"keys":[{"r":20,"c":17,"col":3,"color":"#FAF9F5"},{"r":15,"c":16,"col":4,"color":"#B46A14","lockRow":13},{"r":14,"c":27,"col":1,"color":"#66B0DF","lockRow":3}],"crates":[{"r":4,"c":12,"h":4,"w":4,"n":80,"kind":"crate","global":false,"bindColor":6},{"r":16,"c":12,"h":4,"w":4,"n":72,"kind":"crate","global":true}]}],
    261: ["270,6,271,6,334,5,335,4,398,5,461,4,462,5,463,3,464,5,525,3,527,4,528,6,581,6,582,8,583,3,584,4,585,8,597,4","7.11,5.3,7.1,3.41,3.83,3.70,3.48,3.1,2.36,3.1,2.26|6.15,3.89,6.39,3.42,5.4,3.3.2,1.48.2|4.22,4.12,6.4|4.16,8.18.1,4.12.1,5.7,5.6,7.4|4.35,4.23,3.40,3.50,1.18,2.18,1.18,2.36","423113300101302040410244444000031","202,201"],
    262: ["66,3,132,6,474,7,706,4","1.52,4.37,3.37,8.1,6.35,8.17|1.23,4.32,4.1|1.15,3.39,8.39,8.5,3.33,7.30.2,7.1,5.16|2.53.1,7.16,6.23,6.18,1.21.2,2.36.2,3.1,5.32|7.24.1,1.34,1.9,2.64,5.32,2.4.3,5.80.3,5.40","03334311220200012224044332244","402,5"],
    263: ["65,7,66,7,67,2,68,6,69,6,70,7,71,2,72,2,73,6,74,2,75,7,76,5,77,6,79,7,80,2,81,5,82,6,86,6","4.30,4.17,7.29,2.34,5.1,5.1|8.12,4.6,2.7,6.29,6.1,1.18,3.17,1.90,1.76|4.40,8.21,2.76,5.1,8.16,4.12,5.5|7.39,8.12,8.23,6.5|4.23,5.13,2.41,6.31,4.32,5.43,2.9,3.18,1.54,3.18","204222304442340410011144443201112311","100,1"],
    264: ["","7.7,7.4,5.64,7.2,8.3,2.18,4.25|1.30,6.25,1.17|6.33,7.7,5.37,5.47,7.7,5.46,6.18|6.44,4.38,5.75,5.41,7.31,6.13,2.52|7.9,1.12,6.41,7.6,8.90,8.58","321343322022200000120414334344","401,305"],
    265: ["1092,6,1156,1,1220,5,1284,5,1347,1,1348,6,1349,6,1409,6,1410,1,1411,5,1412,1,1413,5,1414,5,1415,6,1416,1,1429,1,1430,5,1434,6","1.19,5.76,5.66,5.5,3.54,4.2|5.30,2.47,2.47,4.18|7.21,1.20,1.12,5.42,6.36,4.35,4.1,3.36|1.26,7.42,5.81,5.39,5.1,3.36,3.46|1.15,1.12,6.35","2324112142432000331020223303","0,302"],
    266: ["149,4,347,2,1051,6","1.14,4.21,4.17,8.2,3.8,5.54|2.28,3.13,6.14,2.3,5.32,5.32,8.1,5.80|1.12,1.8,6.28,3.13,2.50,4.1.1,5.48,5.16|8.49,8.32,6.61,8.32,3.8.1|1.18,3.19,6.38,8.27,2.28,2.65,8.2,6.1,2.1,5.16,3.8","4323321002223041441404411414421242010","406,0"],
    267: ["524,1,587,1,588,2,651,2,652,2,714,2,716,1,777,1,838,2,839,1,840,2,841,1,844,2","7.12,1.35,2.41,7.12.2,1.73.2,1.87.2,2.38,1.7,4.18.3,8.72.3,4.38|7.21.1,7.16.1,7.22|3.15,1.81,1.86,2.43,1.40,2.32,1.2,4.36,2.7,8.1|3.12,4.18|3.32,8.3","120002220022223102403402","300,400"],
    268: ["65,1,66,7,67,6,68,6,69,2,73,7,74,6,75,1,76,6,80,6,81,1,82,1,84,7,88,2,89,1,90,7,92,7,129,2","8.14,6.12,7.34|8.16,2.77,2.34,7.32,5.63,7.15,5.7,1.31,1.14,3.90,3.54|8.33,6.48,6.12,6.17,8.29,5.14,7.5.1,3.18.1|8.25,1.47,2.3,3.55|8.15,2.12,2.2,3.72","23221411004132201111211144233","105,0"],
    269: ["","2.15,5.79,7.29,5.1|1.40,5.10,7.21,6.80,6.85,6.42,8.36|1.14,5.74,5.48|1.18,2.31,4.18,8.18.1,8.18,8.76|2.20,2.12,7.24,4.71.1,4.20","430220204111011114333334","404,105"],
    270: ["521,5,583,4,584,4,647,5,649,6,712,5,713,5,776,6,777,6,840,6,841,4,853,5,903,6,917,4,967,5,979,4,980,4,982,6","2.14,6.42,4.28,6.41.2,5.4,8.69,1.84|5.43,2.36,2.20.1,2.20.2,6.43.2,6.57,5.6.3,6.1.3,1.21,1.45|2.47,4.11.1,4.14,6.52,2.24|5.19,5.22,6.5|2.27.4,6.57.4,6.34.4,5.14","11432142200003100021131","0,301,300"],
    272: ["65,6,66,2,67,2,68,5,72,7,73,6,74,6,75,7,79,5,80,5,81,7,82,2,83,4,84,5,85,6,86,7,90,2,91,4","8.41,3.18,1.18|2.37,5.43,5.7,3.36,1.37,3.90,3.36,3.44|2.13,7.46,6.60,6.4|5.19,2.17,4.33,4.81,4.80,4.74,4.12,5.4|8.19,7.17,8.14","43433423332031121001111231","100,106"],
    273: ["65,3,66,4,67,3,71,4,73,7,74,1,91,7,92,1,129,4,130,3,131,3,135,7,136,1,137,7,138,1,155,4,156,3,199,4","4.23,1.90,4.12|7.19,3.17,3.17,4.5|8.19,3.34,4.10,2.54,6.36,5.18,2.2,2.4,5.54|8.13.1,8.30,8.26,6.21,5.54,6.1,5.18|8.26.1,4.5,1.30,7.24,1.28,4.12,7.20,1.88,1.8,2.7,6.1,5.74","1134424400204443143222243233312244","2,301"],
    274: ["71,7,145,2","8.77,8.34,5.46,6.1|6.41,7.39,8.3,8.2,8.2,3.36,8.1,3.18|7.26,7.10,7.1|8.51,2.34,2.8,1.36,8.12|8.47,1.29,1.68,1.62,1.35,3.36,1.1,3.90,3.54","20300331130424141444111124344","100,400"],
    275: ["65,2,66,7,70,2,71,7,72,7,73,8,74,6,75,7,76,3,77,3,81,8,82,8,83,6,84,7,86,2,88,6,89,8,90,2","3.19,5.51,7.18,3.4,1.36|8.21,3.34,4.36,1.18,4.40,1.18,2.1,1.54|5.17,7.33,6.64,6.42,2.33,6.30,2.38,7.34|5.23,3.14,6.5,3.2,1.48|8.32,8.29,2.80,2.21,2.5","3102222232224003414411111140033","400,207"],
    276: ["65,8,66,7,67,7,68,7,69,7,70,6,71,2,72,6,73,7,74,7,75,8,77,7,78,8,79,1,80,7,82,6,83,8,89,2","2.31,3.44,7.8,8.1,5.18|2.49.1,6.48.1,8.2,5.36,5.90|7.52,7.12,7.12,2.5,8.77,1.53|2.42,7.16,4.18,8.2,5.36|2.38,8.34,8.44,8.25,8.1,4.25,8.1,8.1,5.79","30022222244143434440330011414","402,100"],
    277: ["395,8,397,4,398,5,399,6,400,5,401,5,457,6,458,8,466,4,467,5,520,6,521,4,522,4,529,8,530,6,532,8,583,5,586,4","1.41,4.31,4.5,2.27|1.30,8.40,1.13,8.39,8.65,1.12|4.41,4.31,1.17,8.36,6.3,5.30.2,2.18,2.18,3.18,2.18.3,1.12.3,3.18|4.23.1,8.41.1,1.22,6.25.2,8.45.2,3.18,8.4|4.17,8.36,4.15,1.12,2.54,3.25","0221133442221410122322224414300","206,202"],
    278: ["65,7,66,6,67,5,68,5,69,4,70,4,74,7,75,5,76,8,77,4,78,6,79,7,80,6,84,6,86,5,90,7,92,5,129,4","3.15,4.47,4.2,2.42,8.22,5.5,4.2,4.1,1.90,4.1|3.36,3.12,4.4|3.27,5.32,2.74,3.9,5.5,1.59|3.12,8.20,6.24,8.2,2.51,2.6,7.45|3.49,3.21,5.8,6.21,3.12,1.90,1.54","412422003003333410433002000444212","302,0"],
    279: ["260,7","1.21,7.5,6.65,2.5.1,5.80,5.80|1.12,4.8,2.81,4.2.1,5.36|1.28,8.39,7.43,7.23,6.73,4.4,5.48|1.18,2.43,1.3|4.58,6.25,8.37,6.4,8.26,8.1,5.32","233112203200124444422441001","400,403"],
    280: ["650,3,714,3,777,3,848,2,1098,7,1102,7,1103,2,1104,3,1105,3,1109,3,1110,2,1162,7,1163,2,1165,7,1167,7,1168,2,1174,6,1227,2","1.14,1.12,1.15,7.41,3.20|1.12,7.73,7.73,7.41,2.60,7.73,7.4,8.16,8.1|6.39,6.10,7.1|3.39,7.62,7.84|6.6,8.18,4.18,8.18,8.36,4.36,4.18,8.13.1,4.47.1","0021111300230411342441441441","401,106"],
    281: ["65,7,66,7,67,5,68,1,69,5,73,5,74,1,75,7,76,4,77,1,78,1,79,5,81,1,82,7,84,8,85,4,90,5,91,7","2.16,5.2,4.27,8.1,6.16,3.32,8.1,6.46,6.8,3.80,3.39|8.28,5.15,7.39,7.33,4.5,3.32,5.3|5.20,5.39,5.2,3.64|8.21,4.41,8.42,8.2|7.24,5.2,4.33,8.16,4.44,2.43,1.34,2.8.1,1.41.1,8.1","01433440024141441413210000032200140","303,106"],
    282: ["393,3,455,1,456,3,457,2,458,2,459,3,464,2,467,1,468,1,469,3,470,3,514,2,518,1,519,2,520,3,521,1,522,2,524,5","8.12,8.1|2.42,5.18,8.12,8.11,6.20|8.26.1,2.17,1.49,3.2,1.35,6.36|5.43,8.20.1,3.72,3.37,2.6.2,8.3,7.18,7.90,7.54|8.18,3.80,3.57,3.36,1.41,3.6.2,1.7.2,8.1.3,7.30.3","312334114444022222311330334","103,100"],
    283: ["65,3,66,5,67,3,68,5,69,5,73,7,74,7,75,7,76,5,80,5,81,3,82,3,84,2,88,3,89,7,91,2,129,7,130,2","2.19,8.60,8.5.1,1.90.1,1.36,1.40|7.57,3.55,8.19|4.54,2.6,1.54|2.33,5.58,8.65|2.73,8.85,1.54,8.1,1.36","3132140304144400220","0,5"],
    284: ["65,2,91,7,92,2,156,3,591,2,604,3,641,7,667,7,705,3,706,3,728,7,729,2,730,7,731,3,769,2,770,2,772,3,773,7","2.41,1.90,1.18.1,7.1,6.18|8.19,7.36,3.45,1.14.1,1.12,8.4,5.54,8.2.2|2.31,3.69,3.9,7.31,7.1,7.4.2,5.73|2.23,2.8,5.18,8.1,6.18,8.2,5.18|2.60,8.45,8.2,5.18,6.18,5.36,1.27,5.18,6.16","0231121002244133444433323110024442","401,407"],
    285: ["","6.13,2.45,4.30,1.19,1.8|1.29,2.37,1.8,5.25,4.12,8.60,8.90.3,8.90.3,8.10|5.13,3.52.1,3.27,4.26,1.13|4.40.1,4.12,3.3,8.30,4.6,3.12,1.9.2|1.43,3.25,2.33,6.24,4.8.2,2.18.2,3.26,2.2,4.2","2000224333332110444342110411411","108,3,100"],
    286: ["1345,7,1346,8,1347,4,1370,4,1371,3,1409,3,1410,5,1412,4,1413,8,1433,5,1435,7,1473,7,1475,3,1476,3,1477,8,1496,5,1500,4,1539,5","7.15,4.16,8.13,1.5|4.46,5.31,5.1|8.18,3.29,7.39,1.69,1.83,2.18,1.8|7.13,3.41,1.62,1.5,1.4,2.18,2.18,2.36,5.2.1,2.30.1|8.38,5.32,1.78,1.69,1.4,2.18,2.18,1.4,5.1,2.18","020330221444413222443433430312443","204,101"],
    287: ["138,1,258,6","8.9,2.19,2.13,7.27,7.1|8.4,5.38,2.11,5.7,5.1,3.80|8.14,1.44,6.26,1.34,2.1,6.20,1.56,7.27,6.11,2.2,5.8,7.38,7.2,3.48|2.7,8.8,1.29,6.10,2.6,2.1,3.32|8.31,8.20,8.5,1.48,7.39,1.1,2.2,5.7,3.80,3.33","442022322222334132012141424420032233041414","208,100"],
    288: ["65,7,66,2,67,3,68,2,69,1,70,2,71,1,72,3,73,2,74,3,75,2,76,3,77,1,78,6,79,7,82,1,83,6,84,3","2.39,2.29,2.12,8.1,1.34,8.12,5.61|2.16,2.7,5.18,4.36|1.22,2.22,6.75,7.36,3.60,2.12,6.5,2.5,5.18,5.54,5.72|2.12,8.63,8.2|1.32,6.87,6.12,7.17,7.5,8.1,8.1,4.22","002222213434442000244111442232020","402,100"],
    289: ["1097,1,1161,4,1162,1,1163,4,1164,6,1165,6,1166,1,1225,4,1226,6,1227,1,1228,6,1230,6,1234,4,1237,1,1238,4,1289,4,1290,6,1291,1","8.16.2,6.16,1.84,3.48|8.12.1,4.56.2,3.78,3.1,2.18,3.1,2.54|8.12.1,1.45,4.40,3.35,7.18|8.35,8.14,3.32,3.2,2.18,7.27|6.64,1.9,3.39,3.1,2.36,3.1,2.18,7.18,2.52","33122040203401424411114443334","304,405"],
    290: ["653,3,661,2,1233,7,1234,3,1295,8,1296,3,1297,7,1298,5,1359,7,1362,8,1473,3,1474,8,1475,3,1479,3,1480,5,1494,7,1499,2,1500,5,1537,8,1538,2,1539,8,1543,5,1544,7,1556,5,1557,2,1563,3,1564,7","8.40,1.16,6.80,1.16,6.16|2.27,5.64,3.24,5.58,5.3|8.19,8.14.1,3.35,5.67,5.38|7.31.1,5.72,2.32,5.62,5.1,6.35,1.16,1.86|7.29,5.3,6.16","2131223214033100004433313","1,4"],
    291: ["1493,6,1692,7,1805,3","8.39,8.1,6.32,1.17,6.1,6.1,4.85,4.84|5.5,3.68,8.6|2.20,5.12,2.38,8.8,3.42,7.33,3.30,6.33,3.68,4.34,3.1,4.51|5.27,7.30,5.17,1.42,8.4,1.6|2.30,5.40,5.18,3.36,2.2","4423344222242311030223000222201300","100,207"],
    292: ["65,5,66,1,67,5,68,6,69,5,73,6,74,5,75,6,76,6,77,6,81,5,82,6,83,4,85,1,89,4,90,1,91,5,92,4,130,5","2.57,3.57,2.6|7.43.1,7.13.1,7.13,8.54,6.65,6.6,3.59|8.51,5.76,5.7|1.13,4.85,4.40,7.25.2|5.28,1.20,1.36.2,4.15.2,3.38,2.2.3,3.95.3,3.57","443133121321000444211","0,1"],
    293: ["655,6,656,5,657,5,658,7,719,7,722,5,723,5,782,6,783,5,786,6,787,7,846,5,847,6,848,6,849,7,850,6,851,7,852,6,911,5","8.1,1.74,8.2,1.43,6.7,2.19,4.24|6.13.1,6.6,8.3,1.52,8.2,1.49,8.2,1.25|3.20.1,3.13,1.79,1.47,3.14,1.70,5.7,2.38,4.19|3.21,7.34,3.13,6.4,8.11,1.4,2.54|5.13,5.8,1.40,1.92,2.19,4.19","331222431110000112324414441332022003","106,304"],
    294: ["","3.29,5.17,3.63|3.22,5.43,4.47|8.74,8.58,2.22,4.38|1.4,2.78,2.96,1.24,2.80,1.16,2.1,4.95|6.30,1.76,2.36,1.12","0041333332444232230131","306,200"],
    295: ["65,6,66,6,67,1,71,1,72,6,76,6,77,1,78,6,79,1,80,1,81,1,82,6,86,2,87,2,91,5,92,1,93,2,131,6,135,2","5.29.1,8.78,3.19,7.19|8.32.1,5.24,8.2,3.43|8.57,8.43,8.1,7.30|2.25,1.20,8.2,3.76|2.19,1.84,1.35,2.14,1.51,6.57,8.11,3.19,3.95,3.76","2214444443130002233441441","400,103"],
    296: ["1217,4,1218,5,1219,1,1220,3,1222,1,1240,3,1241,4,1242,5,1243,2,1244,4,1245,3,1281,1,1282,1,1283,4,1284,3,1304,5,1305,2,1306,1,1309,5","2.29,6.95,6.19|2.13.1,7.19,7.19,6.57,7.23|2.15.1,5.93,5.71,4.48,3.20,4.13,1.33,3.5,1.81,1.5|8.33,2.19,5.48,5.48|8.33,3.45,5.22,5.5,4.4,6.46","332324423224220422100112441","101,209"],
    297: ["65,8,66,8,67,8,68,8,69,2,73,1,74,1,75,2,76,1,77,2,81,8,82,1,83,2,84,2,85,1,89,7,92,7,129,2,130,8","7.40.1,6.28.1|6.21,8.36,1.71,1.38.3,3.95.3,1.3|7.28,8.53.2,2.74,2.32,3.95,3.38|6.49,6.37,7.13.2,6.60.2|2.88,1.5,3.57","33014122211122244","100,200"],
    298: ["909,1,1044,7,1627,5","8.48,8.32,8.4,1.43,7.22,1.43,3.2,2.19,3.2,2.38,2.19,2.95|8.22,5.3,3.36,1.68,1.44,8.2,2.6|8.14,5.50,7.35,8.3|8.10,1.35,8.3|8.6,3.14,3.1,7.1,1.68,2.76,1.1,3.1,2.95","00122213311140040404440040204340101","300,400"],
    299: ["65,4,66,3,67,3,68,2,69,3,70,7,72,7,73,2,74,4,75,3,76,1,77,4,78,4,79,7,80,1,81,2,83,3,84,7,85,2","8.4,7.37,4.4,3.7,7.4,2.4|2.24,1.29,1.2,5.76,5.57,5.53|2.18,4.73,4.1,3.30,4.2,3.44,7.31,1.31,1.3,5.95|8.60,2.1,6.19,5.19,6.48|1.30,1.22,4.47,3.39,2.46,2.1","414224400222220003142333341012211","207,300"],
    300: ["","5.28,6.2,8.1,8.28,8.2,3.17,8.20.2,3.34.2,1.3.2,3.17,8.7,1.12,8.9,8.2,3.17,1.4,3.34,1.1,3.17|1.15,5.22,8.41,8.8,2.2,5.12,8.29,5.12,8.22,1.3|5.29,5.17,6.2,8.10,1.1,8.2,8.2,3.17,2.1,2.1,3.17,8.22,2.2,3.17,3.76|6.1,6.1,3.17,8.2.1,3.17,1.1,6.1,1.2,1.2,2.2|1.21,8.38,8.38,8.29,2.13,2.1.1,6.1,5.12,1.1,8.2,1.1,2.3,6.1,6.7,8.14.3,3.51.3,8.19,5.12,1.4,1.10","4102434140130413332041003200144440332224223401424422144030020000112242","9,406,101"],
    302: ["516,1,643,8,707,2,708,3,771,3,772,8,836,1,900,2,901,2,1156,1,1157,2,1158,8,1221,3,1222,1,1283,3,1286,1,1537,2,1538,8,1546,3","3.20,2.52,2.49,1.2,7.43.1|8.74,1.39,2.71,2.35,2.5,5.19,5.18.1|3.13,4.24,1.3,7.38|3.52,3.13,8.27,1.80,5.19,7.19,5.19,7.38,5.19|4.71,2.80,1.19","332000421341134133333122100","401,307"],
    303: ["596,2,857,1","3.17,1.30,7.4,2.1,7.10,7.2,3.5,3.1,5.28|7.28,7.4,5.17,7.3,5.17,3.11,7.2,4.14|8.9,1.40,2.77,1.34,2.81,1.75,2.29,2.17,5.17,3.2,4.9,5.17,5.17|3.26,7.4,1.25,1.1,7.1,8.13,4.2,8.1,6.21,8.1,5.34,7.13,5.17|4.50,7.10,5.17,4.38,4.35,7.3,3.14,5.17","432122222003232024411110133340333433222121444030300","309,402"],
    304: ["72,7,138,5,541,3","7.7,3.8,8.4,2.1,1.96|7.29,7.5,5.41,3.4.1,2.58.1|7.4,8.35,2.33,5.1,8.2,2.44,2.66,2.34,2.80,1.16,1.96,1.32,1.81|7.5,8.28,5.8,8.42,8.21,8.2.2,2.34.2,8.2,2.1|3.29,3.8,3.4","103242112433302314322322022322002","201,207"],
    305: ["1750,4,1802,5,1860,3","7.11.1,4.5,1.9,5.3,2.33,2.96,8.20,2.6,8.20|7.24,7.16.1,1.24,5.36,1.5,5.6.2,2.43.2,7.3,8.80,8.90|4.13,1.52,4.11|4.20,4.9,2.45,5.31,2.41,5.1,3.86,3.54,3.1,8.20|4.30,7.9,7.8","431221401132103331040333003300111","307,2"],
    306: ["","3.41,2.19,1.7,2.19,1.11,2.19,1.17,2.19,1.16,1.16,2.95|8.54,8.13,3.23,2.19,1.8,2.19,1.7,2.19,1.26,2.19|1.85,1.16,2.19,1.28,2.19,1.13,1.37.1|1.12,2.19,8.25,1.4,2.19,1.16,2.19,1.13.1,2.26|8.13,1.24,1.11,2.19,2.19,2.19","101420000033220022341133111144240433112003","308,303"],
    307: ["405,2,406,4,470,1,782,1,783,2,784,8,846,3,847,3,848,4,910,3,911,1,912,8,1302,1,1487,3,1550,2,1551,4,1552,8,1611,2,1614,4","8.45,8.17,2.45|1.12,3.39,8.3,2.45,1.12,3.3|4.42,2.41,4.20,2.65,2.46.2,3.1.3,7.25,6.17,6.27|1.18,2.29,3.31,3.30.2,2.83.2,2.81,2.2.3,2.2|1.14.1,2.74.1,2.43,1.15,7.34","024214111003132322344222312","305,300"],
    308: ["65,4,66,3,67,3,68,5,69,7,73,7,74,6,75,6,76,4,81,6,82,5,83,3,84,2,86,5,90,4,91,3,92,7,129,2,131,4","8.15,7.59,7.3|8.51,2.37,2.7,1.95,1.19.2,2.4.2,1.95,1.38|3.23,4.51,2.74,2.83,2.41,4.4,1.57|8.14.1,3.30.1,4.6,5.60,5.3|3.23,6.56,3.13","443412012220233111110322","102,1"],
    309: ["65,4,66,2,67,7,68,4,72,2,73,7,74,2,75,4,76,7,80,7,81,6,82,4,85,6,89,3,90,2,92,4,93,8,129,7,130,2","6.39,8.76,1.10,5.76,5.76|1.36,1.50,8.2,8.1,8.1|1.20,4.12,8.1,5.57,7.2,5.19,5.46.1|3.52,6.13,2.57,7.47,7.24,5.38,7.3.1|1.27,8.44,4.37,7.31,4.13,8.47,8.4","310404444233241343322010102213","201,200"],
    310: ["1218,8,1219,1,1220,1,1221,5,1237,2,1238,2,1239,8,1240,5,1286,8,1305,5,1347,1,1348,8,1349,2,1351,5,1364,2,1365,7,1366,1,1367,2,1411,1","3.89,1.50,5.38,1.1,7.50,7.23.2,3.24,8.3,6.95,6.62,4.19|8.25,1.76,1.32,1.5.2,5.12,4.19,3.16,3.9,4.54|2.32,3.50,8.1|8.13,2.22,3.40|2.14.1,2.19.1,5.34,8.34","1341000140011223340110000211","200,10"],
    311: ["65,5,66,7,67,2,68,4,69,5,73,7,74,6,75,2,76,4,77,5,78,2,82,4,83,6,84,7,85,6,86,4,90,5,91,6,92,2","4.15,2.5,3.69,1.95,3.18,1.95,1.76|7.30,4.41,7.20,7.1.1,1.37.1|4.21,8.49,4.4|5.43,2.33,5.6,3.40|6.51,5.39,2.81,2.71,7.2,1.19","420233444103110300002441","1,6"],
    312: ["","8.13,3.15,1.69,1.37|8.13,1.60,5.19,2.57,5.19|8.21,3.13,2.43,5.19|3.20.1,8.36,1.35,1.35,8.19.3,5.95|8.25.1,8.27,1.85,8.15.2,1.69.2,3.18.2,3.14.3,5.70","33432434000011111222334","102,0"],
    313: ["966,1,967,4,968,4,978,1,982,4,983,5,984,5,1029,1,1030,5,1031,5,1032,1,1033,4,1045,4,1046,1,1047,5,1048,1,1049,5,1094,4,1113,8","8.19,8.4,5.32,8.1|1.39,8.1,5.30,5.48,2.38,7.19,5.6|3.52,8.2,2.95|8.30,4.54,4.20,8.14,8.1,2.38,7.19,7.29,2.57|8.44,3.17,1.38,1.31,1.6,5.65,5.90,8.2,2.20","33342440104041441311112233303344","1,407"],
    314: ["66,3,67,6,69,5,70,7,71,6,73,4,74,6,75,5,77,7,82,3,83,4,85,7,86,4,87,3,90,5,91,5,130,3,131,4,132,6","3.91,8.84,8.5,1.19,8.2,2.31|4.87,8.2,2.57,8.3,2.19,8.3,2.19,1.19|6.92,3.2,1.57|5.92,2.19,3.2|7.91,8.84,8.4,2.19,8.3,8.3,1.52","321404034411111110000242344","301,1"],
    315: ["","8.24,8.9,5.17,2.34.2,5.17.2,2.51.2,5.17|1.40,1.13,8.20,3.61,3.26|1.76,1.30.1,1.23.1,8.13,3.44,3.33,1.12,2.17,5.17.3,2.34.3|8.20,8.16,8.16,3.46,1.12,5.17,2.17,2.34,2.61|1.17,3.30,1.13,5.17,5.17","21222324343311101000202243334343","403,0,300"],
    316: ["138,2,148,2,211,3,213,4,277,7,649,5,652,6,658,3,661,2,713,4,714,7,722,5,723,6,724,7,777,3,778,4,779,5,780,2,781,6","7.41,5.33,5.34,5.51,2.10,2.2.1,6.1.1,8.56|6.17,5.37,2.6,5.74,6.21,3.79,3.3,5.1|4.20,3.48,8.95,8.38|4.21,3.45,1.13,2.1,6.1,5.2,2.1,6.1,8.19|1.17,1.13,2.21,5.49,5.26,3.41,1.23","43101304040411442201122333314333010","202,203"],
    317: ["651,4,652,7,653,3,657,3,658,4,659,5,713,7,714,5,721,3,722,4,723,5,724,5,776,4,777,5,778,7,785,7,786,3,790,3,840,4","1.2,2.40,8.20,2.60,8.20,2.20,8.60,2.25,8.20,8.36|3.24,1.80,2.20,8.20,1.1,8.20,1.1|3.23,1.44,1.83,1.2|5.53,1.54,1.52,1.84|4.47,7.47,1.3","4132234321311110001000020040","203,0"],
    318: ["65,1,66,6,67,2,68,2,69,7,73,1,74,6,75,1,76,2,77,1,81,7,82,1,83,6,84,6,85,2,89,7,90,7,129,2,131,4","8.34,4.1.1,3.58.1|2.12,4.79,5.40,8.58,3.51,8.1,3.17,8.3,3.17,3.17|6.78,1.83,4.2,3.34|2.49,2.12,4.67,1.68,1.7,5.59,5.15|7.72,1.8,4.2,3.17","331422330411331111113144220","102,0"],
    319: ["1303,2,1615,7,1616,1","7.25,8.10,1.31,8.9,8.3,8.6|7.17,1.33,2.79,7.33,5.1,3.51,3.85|5.40,4.1,2.74,1.1,2.1,4.65,4.2,5.1,3.15|6.9,5.3,1.41,1.32,2.30,6.1,2.5,4.36,6.26,3.17,6.1|5.60,5.66,1.43,5.8","0420010114432332333332200124332311212","205,207"],
    320: ["271,2,334,2,335,2,336,8,337,8,396,2,402,8,646,2","2.39,2.2,5.38,5.29,1.2,7.10,3.19,3.78|8.15,2.43,4.55|4.13,7.32,2.50,7.20|4.34.1,8.62,4.13,7.71,1.35,7.15,1.70,1.88,1.30,1.3|2.32.1,1.37,4.21,2.4,2.1","11343132223330333003044000420","402,307"],
    321: ["324,6,326,5,327,4,328,7,329,4,331,7,332,6,333,5,338,4,339,7,341,7,342,4,343,5,344,5,346,6,390,5,391,6,392,7,393,4,394,6","4.14,8.35,5.93,5.83,5.39|4.14,4.14,7.27|2.20,1.20,1.80|4.14,8.89,8.84,8.66,8.2,8.1,8.2,1.36,2.20,2.31|6.25,5.78,5.59,8.76,8.2","11010000434434332323233343","200,302"],
    322: ["","4.30,2.26,2.20,3.49,2.6.2,3.49.2,6.29.2,6.6,6.6,4.2,8.38|7.9,4.20,2.23,5.9,6.10,2.3,2.2,2.2,6.2,1.2,2.4,2.2,2.3,1.3,1.4|1.23,5.15,5.9,6.80,3.14,1.43,1.4,2.1,6.2,8.38,2.4,1.1,4.8,8.92|7.5.1,7.13,4.14,1.16,5.40,4.9,1.11,5.46,4.8,6.2,4.8,2.8.3,6.12.3|7.19.1,7.16,4.13,2.8,1.3,6.2,1.2,6.17,2.1,6.1,8.57","331333430133402200212021423113414411110122220311244244100232","308,0"],
    323: ["212,3,269,1,323,4","1.13,6.30,6.16,6.4,8.2,5.19,8.1,5.19|1.30,1.16,8.41,8.10,5.38,6.1,5.38,8.1,5.57|8.44.1,8.29.1,2.21,1.9,3.43,2.7,3.92,4.56,3.27,6.5,8.2,5.95,5.73|1.20,7.8,7.7.2,3.1,2.17,2.8,5.38|1.45,7.33,7.7.2,1.1","412230032224224120133101001142330011222","203,212"],
    324: ["","5.27,5.21.1,3.36,8.17,3.48,8.20,4.14,5.24|6.22.1,8.24,4.19,5.15,3.46,1.20,4.18,1.74|3.49,4.10,8.12,6.9,3.46,6.15|6.30,4.22,8.14,5.8,5.1,3.40.2,3.15.2,5.12,1.100,1.40,8.15|4.21,6.17,3.36,6.24,3.43","301041222100341401103323243333342101","105,5"],
    325: ["65,3,66,3,67,3,68,8,69,2,73,3,74,2,75,8,76,3,77,3,81,3,82,2,83,2,84,3,85,8,86,3,88,2,90,6,93,3,94,6","2.30,8.102,5.20|1.86,8.6,5.33|1.29,3.83,6.81,8.2|2.41,2.90,8.1|1.39,3.27,3.16,4.60,5.20,4.18,5.40,5.100,5.100","3402242413004424341441","100,404"],
    326: ["65,4,66,2,67,4,68,1,72,3,73,2,74,3,75,4,76,1,77,3,81,3,82,2,83,1,84,4,85,1,86,2,87,2,91,3,92,4,93,1","3.17,2.8,4.52,5.20,5.60,5.100,5.100,5.20|8.32,8.24,1.21,6.51,7.51,1.8,7.98,2.47,7.12|3.30,3.14,6.6,2.5,5.40,5.51|8.51,8.15,8.6|1.32,8.46,8.2,4.5","243111111241112030004030002242","7,0"],
    327: ["214,4,215,4,216,7,278,7,279,8,280,4,326,7,342,4,345,7,389,4,390,6,409,4,454,7,469,6,473,7,518,7,526,6,582,3,587,4,589,6","8.5,6.51,1.27,4.5,3.1,5.44,6.1,5.44|7.29,7.15,4.45.1,4.1,8.2,5.22|4.16,8.1,3.92,6.52,6.97.1,8.51,3.60.2,8.22.2,3.26.2,8.3,8.1.3,6.1.3,5.63|1.29,3.58,7.17,2.52,6.3|8.39,3.39,6.2,4.1,3.6,4.1","1123300222140422133244443000110022","103,104"],
    328: ["587,5,588,4,589,3,649,4,650,4,651,4,652,5,653,3,661,3,662,2,712,5,714,4,715,2,716,3,717,5,725,4,726,3,727,5,775,3,776,5","2.45,2.13,2.1|7.39,4.37,2.1|6.64,7.14,4.53,3.95,2.4|7.14,4.88,3.35,5.14,4.1,3.41,3.6,8.40,1.40,8.20,1.20,8.18|5.53,2.1,4.10,3.91,3.32,8.40,1.20,5.6,1.68","02132142024333334444430331333244","308,404"],
    329: ["","2.14,8.30,8.16,8.33|2.24,1.32,5.52,1.24,5.35,8.29.1,5.43.1,8.14,3.100,6.26,3.77|8.38,2.28,2.12,6.1|8.45,8.30,1.36,5.60,6.20|2.18,8.21,1.24,5.33,1.12,5.51,5.46","140313102111404444331231402112","303,104"],
    330: ["","8.52,8.25,1.18,7.19,2.20,7.38,3.19,2.28|1.42,8.13,7.19,3.19,3.19|1.25,8.18,2.49,1.19|1.32,2.41.1,2.18,3.19,2.18,3.19,7.76,3.19,8.21,8.17.3,7.70.3|1.24.1,2.68,3.19,1.19,2.16.2,2.13.2,1.13.2,8.3,3.19,7.38","2030344332313330200300444441110231","2,100,305"],
    332: ["","3.87,3.24,3.16,5.76,5.19|6.14,4.9,3.10,3.9|4.15,7.30,3.62,5.19,6.20,8.25|8.50,4.10,6.6,8.69,3.35,4.7,1.9,5.19|4.2,1.47,2.42,1.61,7.31,8.4,7.28,2.39,3.11,5.57,5.62","3122220313330044224444440133310444","404,410"],
    333: ["","7.23,1.22,3.84,3.48,6.15,4.16,5.52,6.47,8.20,2.70|6.31,6.3,7.24|1.16,6.17,6.2,5.53,5.44,1.14,5.40,1.34|4.83,3.19,3.2|1.29,7.3,5.71,5.36,5.43,8.63","400220033220222010440414032140","300,7"],
    334: ["","5.14,7.3,1.62,6.1,3.20,6.1,4.82|5.22,8.14,5.20|8.30,7.99,7.74,7.62,2.44,1.50,6.43,2.92,6.37|6.28,7.74,5.19|6.37,8.34,3.62","1432232220122220000013404","3,207"],
    335: ["93,3,277,5,596,7","7.37,5.1,1.72|3.51,3.4,7.3,2.47,5.54,7.4|8.49,8.2,8.10,2.47,7.2,2.53,2.62,2.51,2.44,1.24,2.12,1.96,1.96,1.36|8.22,8.6,3.4,7.7,7.1|8.33,8.15,8.10,2.64,7.5","243404313111321220222421240232222","206,212"],
    336: ["528,3,588,3,589,3,590,2,591,3,593,2,594,3,649,3,650,3,651,3,653,3,654,3,655,3,656,2","7.21,2.21,3.38,2.1,8.22,2.9|7.15,7.17,6.22|7.16,2.54,5.9,5.1,3.47,3.59,3.38,3.39,2.1,6.22,8.22|7.28,2.60,3.41,2.55,5.35,2.44,5.7,3.12,8.22,3.11,8.22,8.54|7.38,7.15,5.18,8.22,6.22,8.22,8.22","430232333302140222232330022204443143143","311,100"],
    337: ["398,3,399,3,400,3,401,3,462,3,463,3,464,3,527,3,528,3,1231,3,1232,3,1295,3,1296,3,1473,3","2.15,3.80,2.16.2,6.57,8.99.3,6.95.3,6.21|2.21,2.47.1,2.13.2,1.30.2,3.91,3.14|2.35.1,1.30,3.31,1.22,3.81,1.17|2.20,1.30,7.7,7.47,1.18|2.27,1.6,3.40,2.14","114443332232203001014200","0,300"],
    338: ["65,7,66,7,67,1,68,7,69,1,73,1,74,1,75,7,76,1,77,4,78,1,79,7,80,6,81,8,83,1,84,4,85,8,89,7,90,4,93,6","4.37,6.50,1.54,6.41,1.7,7.2|4.30,2.5,5.20,3.45|2.14,6.54,7.42,1.23,7.79,7.37,3.20,5.60|2.19,2.14,8.26,6.6,6.7,7.26,7.4,5.51|8.44,6.38,7.37,2.12,5.100,5.20","34314024020032322203312110244433","4,201"],
    339: ["","2.64,8.33,8.9|8.8,7.6,6.99|8.40.1,2.43.1,6.42,7.48,8.3,2.1.2,6.2,5.95,5.95|8.60,8.10,7.12,7.10,6.50,2.83.2,4.32,6.1|8.15,7.38,7.12,4.65,4.4,5.44","302220430421333143314223424","100,102"],
    340: ["1093,1,1094,2,1099,1,1100,1,1101,8,1106,2,1107,7,1108,8,1113,2,1114,7,1157,8,1158,7,1159,6,1162,1,1163,4,1165,4,1170,2,1172,7,1173,8,1176,1","4.23,6.49,8.26,4.32,2.22,1.80,1.91,1.2,5.33|8.14,4.34,2.4|7.78,2.47,6.14.1,2.35,1.3,5.80,3.20,3.20,3.16|7.28,8.15,7.4.1|4.20,8.15,8.23,6.45,8.14,1.95,2.2,3.40","4434400223140021240040422212002","202,406"],
    341: ["1034,5,1045,1,1473,3,1474,3,1475,5,1498,3,1499,1,1500,1,1501,5,1502,1,1537,5,1538,5,1539,1,1540,3,1561,1,1562,7,1563,3,1564,5,1566,3,1602,8","7.25,7.26,3.34,2.1,3.69,3.6,1.3,6.40,8.1|2.33,3.34,3.73,8.40,1.101,1.45,8.76,8.14,8.3,6.20,8.1,6.49|2.22,1.6,8.1,4.20,4.41,6.100|5.20.1,3.37,5.37|7.14,2.17.1,5.15","04430301140011201110101122202211","6,203"],
    342: ["65,7,66,6,67,4,70,6,71,7,72,7,75,1,76,4,77,6,80,6,81,1,82,8,85,1,86,4,87,7,90,4,91,7,129,6,130,8,133,1","3.19,4.84,4.50,7.41,4.83,7.13,3.13,1.4|3.28,1.16.1,8.30.1,3.13,5.57,4.6,5.19|2.21,6.27,3.15,5.95,7.3|1.22,8.46,3.14.2,8.12.2,2.9.2,5.38,7.2.3|6.21,2.40,1.20,1.2,8.3,2.11,5.76,8.2,5.69.3","14200000014334332110444422110243","300,5"],
    343: ["130,3,131,2,132,7,133,3,134,3,154,7,155,3,156,3,157,7,194,3,195,7,196,7,198,3,218,7,219,3,221,7,258,2,260,2,261,7,283,3","7.20,7.15,8.45,2.9,5.20,1.20,1.20,5.20,1.20,5.15,1.20|3.37,7.26.1,2.87.1,7.14,8.16,1.100,1.82|7.14,8.102,3.81,8.73|6.25,7.14,8.2|7.35,3.28,2.35,6.29","3144410004231220200300000111","4,106"],
    344: ["65,1,66,1,67,7,68,7,69,1,70,7,74,1,75,7,76,2,77,7,81,1,82,2,84,2,85,7,89,2,90,1,92,5,93,1,94,2,130,7","7.14,5.27.2,1.8,3.40,3.40,3.100,3.80|8.50,2.7.2,1.42,8.10|5.14.1,8.72,8.1|7.47,7.14,5.14.1,2.70,6.98,1.7,3.69|7.23,5.51,1.44,2.82","33044441233112002010033","200,0"],
    345: ["65,7,66,6,67,7,68,6,69,6,73,1,74,6,75,7,76,6,77,7,78,7,82,4,83,1,84,6,85,6,86,6,87,7,88,1,89,1,91,7","1.20.1,1.33,3.22|2.42.1,4.94,8.60.2,8.18,4.1,3.22,2.8,3.66|7.79,7.27,8.44,1.27.2,2.35.2,4.1.3,3.44.3|6.53,2.83,5.47,4.5,3.88,3.43|2.22,4.39,4.1","34012242113311240031313","103,201,107"],
    346: ["65,1,66,6,67,6,68,4,72,4,73,4,74,1,75,6,76,4,80,1,81,1,82,1,83,6,84,6,85,4,86,6,87,1,88,4,91,1,92,4","8.14,6.1,4.26,7.8,3.3|8.19,8.26,7.48,2.20,2.60,3.20,3.36,2.100,2.82|1.58,1.16,1.11|8.17,6.88,4.40,6.17,4.34|8.14,6.44,4.76,7.36,6.7,7.83,3.20","23143430434302024141141101101","0,304"],
    347: ["","4.22,1.20,3.90,3.41,5.36,5.95,8.49,8.13,8.2,2.20,8.2,2.40|1.35,1.26,1.15,1.14|7.53,3.2,2.40,4.7|4.49,8.1,6.20,2.20,8.16,2.55|7.44,5.94,6.20,1.29,4.8.1,6.46.1","1100000120403044002233300123443","403,300"],
    348: ["782,5,1302,4","5.9,8.6,2.6,3.35,4.44,3.12,1.100,1.100|8.17,4.35,2.2,3.37,4.40|5.10,6.9,2.4,1.80,4.1|5.3,2.17,2.2,4.34|8.12,6.10,3.102,4.50,2.69,6.9,2.36,3.47,5.6,2.1,4.54,2.1,1.24","24044444442340311441110003322420004","302,412"],
    349: ["785,6,840,5,849,7,850,4,855,5,904,5,905,5,906,7,916,4,917,6,918,6,919,6,968,4,969,4,970,7,980,5,981,4,982,6,983,7,1032,3","3.63,6.83,5.71,4.5,5.2|8.14,8.26,7.2,1.40,7.2,1.16,2.50|8.17,7.42,7.44,5.80,4.35,7.2|8.14,5.47,4.35,5.20,6.94,2.20,5.3.1,1.40.1|7.29,4.3,5.87,6.33,6.5","023120033222444334231400113111","104,303"],
    350: ["66,6,91,1","7.9,1.36,6.5,8.1,1.34,5.37,1.60,3.19,5.1,3.38,1.1,3.95,3.27|7.23,7.10,1.32,2.39,1.37,5.31,8.1,3.19|8.24,7.10,1.30,8.29,8.2,2.36|7.51,7.34,6.47,6.10,8.11,3.95|8.37,7.15,6.9,8.4,5.4,5.2,3.19","3423314222000221431100011440000441103030","105,100"],
    352: ["","3.25,5.10,6.15,2.38,5.33|4.44,4.14,7.60,6.26,7.74|3.24,3.52,1.10,3.22|6.27,2.25,4.1,5.41,7.20,5.19,5.16,5.14,2.7,6.38,6.14,2.6,7.80|4.25,4.31,6.8,2.2,1.38,2.59,1.53,1.22,4.31","244004444042313333330334311323314201","104,407"],
    354: ["65,4,66,2,67,6,68,4,69,4,70,4,71,6,72,4,73,8,74,6,75,2,76,6,77,2,78,6,79,4,80,2,82,4,83,8,85,6,86,8","3.16,5.22.1,3.17.1,8.1,2.38,6.42,6.48,6.8,8.2,1.20|3.25,8.78,8.1,1.20,8.1,1.20|3.26,2.2,7.80|4.14,6.81,2.41,4.79,2.98,1.20,8.3,1.20|5.29,5.65,2.4,2.1.2,1.102.2","400000330312043313111122433004","402,100"],
    356: ["456,7,521,6","2.31,5.40,5.27,1.5,6.39,2.31,8.2,8.1,4.36,3.57,4.3,3.95|1.20,7.5,2.7,4.91,4.76,4.1,3.19,3.86|7.59,1.14,6.19,7.2,8.30,6.6,6.4,4.68,2.2|2.21,1.19,1.7|5.47,5.5,8.25,8.5,3.19","0003021204222412220343110100044110201","100,7"],
    357: ["65,3,66,3,67,7,68,7,69,7,73,3,74,2,75,2,76,7,78,2,79,3,80,7,81,8,82,3,83,8,84,2,85,8,87,2,89,3,90,7","3.25,2.26.2,6.36|2.25.1,2.14,3.13.2,6.1,4.22,6.1,5.40,6.1,5.40,5.100,5.99|8.25,7.42.1,8.17,1.43,6.87,1.5,6.60,6.3|2.18,7.31,1.14|2.14,6.32,8.16,3.34,8.16,6.32,1.52,4.40","0223444441312420422241111113121","101,205"],
    358: ["653,5,654,2,655,1,656,2,657,4,658,3,659,1,716,3,717,1,718,4,719,5,721,2,722,4,723,3,724,4,780,1,781,5,782,3,783,1,785,5","2.19,2.17|2.14,5.67,5.4|6.33,4.48,3.85,3.4,7.35|2.14,1.48,1.80,1.48,1.5.2,5.77|6.34,6.14.1,4.94.1,1.39,2.21.2,4.4.2,7.80,8.20.3,7.80.3,8.20,8.20","00444133233231324441242","409,100"],
    359: ["","2.47,5.81,6.3,5.1,8.60,8.31|1.42,1.14,1.23|1.32,6.52,4.3,6.32,5.32,1.14|1.18.1,4.47,4.38,6.35,5.102,5.79,2.46,5.29,7.20,7.72|1.24.1,6.46,4.1","124432302203320331040230313","101,0"],
    360: ["716,4,717,1,718,6,722,3,723,4,778,3,780,5,781,1,786,1,787,5,788,6,789,5,841,6,842,3,843,5,852,4,853,4,905,1,917,3,982,6","1.7,3.36,4.14,8.8,3.100,2.40,6.1,2.20|1.29,3.94,5.26,3.41,4.18,6.38,3.38,8.1,7.17,3.4.3,2.21.3|4.24.1,1.22.1,1.15,3.81,6.3|4.39,3.41,4.26,3.53|8.3,6.25,4.14,1.14.2,3.39.2,1.29.2,8.2,2.40,8.1","121111331444010402203300114400241","0,107,400"],
    362: ["281,4,282,4,283,4,344,7,345,1,346,1,347,7,408,1,409,7,410,7,411,1,473,7,474,4,1161,1,1162,1,1225,4,1226,4,1231,3,1285,7,1290,1","7.63,3.86,3.1,2.40,2.27|8.14,4.6,3.73,3.1,3.1|8.15,4.39,3.1|8.56,8.14,1.52,3.2,2.20|7.38,4.53,1.55,1.56,3.95,6.20,6.20,6.20,6.16,2.80,2.60","33124431404024141434344240010","0,101"],
    363: ["65,4,66,4,67,3,68,7,69,3,73,3,74,7,75,3,76,4,77,7,78,8,82,7,83,2,84,4,85,6,86,6,87,4,91,7,93,3,131,8","2.47.1,2.35.1,3.38,8.81,8.61,3.12.2,4.25.2,6.5.2,1.35|2.26,2.43,1.34,7.5|6.30,6.13,7.95,5.80.3,2.4.3,1.12,5.100,5.60|2.10,2.1,5.61|4.24,8.54,2.20,8.13","021440400201031222422313","300,205"],
    364: ["73,5,75,3,83,3,85,3,93,1,129,3,130,5,136,3,137,1,138,5,139,3,146,1,147,3,148,5,149,1,150,5,156,1,157,1,195,3,201,5","6.14,1.92,1.28,2.20,8.20,2.40,8.20.1,2.20.1,8.20|6.26,6.14,3.83,1.7,8.63|6.19,6.15,5.41,3.81,4.33,5.77,4.10,2.20,2.35|6.34,6.14,4.47|6.34,4.63,5.12,8.20,1.2","431242221123203040440000012212","1,8"],
    366: ["","1.8,2.19,8.43,2.19,1.14,2.19,8.12,2.95|3.14,1.41,8.9,1.11,1.53,1.12,1.9|1.7,1.11,2.19,1.30,1.7,2.19,1.9,2.19,2.19,1.12,2.19|3.12,3.9,8.51,2.19,2.19,1.14,1.3,2.19,1.18|3.46,1.60,1.13,2.19,1.18,2.19,2.19,1.15,1.7,2.19,2.19,1.15,2.42","433113432300224444344012033224424120032221114004","412,410"],
    367: ["774,3,837,7,838,3,901,2,902,4,912,4,965,4,966,2,967,4,975,2,976,7,1028,2,1029,3,1031,2,1039,3,1040,7,1044,7,1103,3,1109,4,1165,2","4.57,4.10,7.5,2.2|2.82,5.20,6.20,5.40,6.40,5.80,6.20,6.27,5.80,5.23|3.52,8.19.1,7.8|3.17.1,7.52,2.52,2.88,2.4|8.44,2.74,2.85,2.23","4220302304431411111101113","403,100"],
    368: ["","5.33.4,5.4,8.23,8.25,6.25.2,6.26.3,6.26,6.25.1,2.20.1,6.25,5.1|2.15,2.15,8.16,1.18,4.24,6.21,5.16,2.14,4.14,6.11,8.9|6.20.4,8.24,6.19,6.15.2,6.21.3,6.22,6.20,5.24.1,6.20,1.23,4.14|2.19,6.19,5.25,2.19,2.24,2.25,1.17,2.24,1.15,1.3|5.17,2.20,6.15,6.26,1.26,6.22,1.25,1.16,1.23,1.16","002020222020204343434343434343434121211111111130","100,300"],
    369: ["65,1,66,7,67,2,68,7,69,2,70,4,71,1,72,2,73,1,74,1,75,4,76,7,77,4,78,7,79,2,80,7,81,2,83,4,85,6,88,2","7.35,1.17,4.33,6.101,7.3|1.49,2.82,7.5,5.20,7.1|1.23,8.16,6.7,4.76,4.76,6.6,7.1,5.60|8.86,8.19,3.56,2.1,2.1,2.1,5.43|7.25,2.74,2.3,3.4.1,5.20.1,5.80","020200222331214411330413224343","100,400"],
    370: ["134,5,604,7","7.91,8.15,8.12,2.100,2.20,2.71|8.19.4,1.23.4,5.23.4,5.2.2,8.4,1.9,2.80|3.10.1,1.59.1,5.39,1.37.2,7.44.2,1.32,7.33,7.19,7.1|8.11,4.49,1.15|8.50,3.2,3.16,7.84,8.28,5.1,8.10.3,4.14.3,4.1","4022441441401323242113040020","208,300,302"],
    372: ["65,4,66,4,67,2,68,2,69,2,70,2,71,4,75,7,76,7,77,7,78,2,79,7,83,2,84,2,85,8,86,4,87,4,89,7,90,8,91,5","8.26,5.9,4.45,4.13,2.83|8.23,8.14,1.92,8.12,3.60,6.40,8.1,3.20,3.100|5.30,8.19,2.17,2.7,3.80,3.45|8.17,2.51,7.77,7.52,1.47,7.7,8.3|5.17,8.2,6.15","201333331100304201211441123122","400,105"],
    373: ["524,3,525,4,526,5,527,5,528,3,529,5,530,4,531,3,585,5,586,4,587,3,588,4,589,3,590,4,591,5,592,1,593,5,594,4,597,3,648,1","1.16,4.26,7.23,8.20|3.50,5.78,5.75,5.6,8.20|4.31,2.14,3.11.2,4.7.2,2.31.2,7.88,7.14.3,8.100.3,8.55|1.32,6.40,8.20,6.14|2.15.1,1.14.1,7.51,5.53,7.43,5.77","024444421110232003331122","208,300"],
    374: ["345,1,409,5,410,2,473,6,474,7,537,6,538,1,597,7,598,6,599,1,600,2,601,5,660,2,661,7,662,5,663,2,664,1,723,5,724,6,725,7","2.14,1.76,1.98,1.83,3.20,4.20,3.20,4.58|6.20,1.37,1.41,5.5,7.1,1.44,7.3|2.35,2.21,2.16,7.28,1.46,5.24,1.88|2.28,2.14,6.4,1.4,3.36.1|8.28,1.92,2.19,7.1.1","232222441131111002240300000134","302,0"],
    376: ["260,6,261,7,276,6,277,6,278,1,279,7,281,7,282,1,322,1,323,7,324,5,340,1,341,8,342,8,343,5,344,5,345,6,346,6,347,1,349,7","7.31,7.14,1.14|1.14,8.42,6.94,5.80,5.5,8.48,4.20|1.24,8.86,8.2,4.40,2.20,4.20,2.42|7.26,8.54,6.38,8.81,8.2,4.100,4.19|1.21,5.33,5.54","004014134133131221122222333","205,200"],
    377: ["65,2,66,2,67,3,68,3,69,7,70,2,71,2,72,3,73,3,74,6,76,6,77,7,78,2,79,8,80,8,81,3,82,6,84,2,85,3,91,7","2.46,2.21,2.12,8.97,8.2,8.2,5.60|2.34,2.26,1.36|3.67,1.40,1.12,5.74|7.36,7.14,7.15,6.6,1.2,8.1,5.100|2.43,6.52,6.74,6.69,1.4,4.20,5.20,4.20,4.19","011333244014420330444404002332","2,201"],
    379: ["595,7,596,5,649,2,650,6,657,7,658,6,659,2,660,5,661,6,662,5,712,2,713,5,724,7,726,7,727,2,776,2,777,6,785,7,786,5,788,6","2.4,5.32,2.4,5.46,7.52|1.34,2.3,2.8,5.75,1.18,6.2,8.42|6.30,5.86,5.33,2.45,7.31,6.82,6.3,4.5,8.80,4.2|6.52,6.39,2.12,5.49,1.14,4.60|2.3,5.33,5.5,8.40","33211221133000044023223214422211","203,206"],
    380: ["195,1,283,5,541,7","7.29.1,5.42,5.34,7.49,8.47,8.58,3.5,2.80,3.3.3,8.1.3,2.100|4.31,4.14.1,5.6.4,5.9.4,8.47.4,1.40.2,8.43.2,1.43.2,1.15,7.6,3.46|4.11,3.46,3.48,7.1,2.93|4.9,8.42|4.20,4.6","1400432211301002110000202","109,203,301"],
    382: ["65,2,66,5,67,2,68,3,72,3,73,7,74,7,75,2,76,5,77,5,82,2,83,3,84,7,85,3,86,2,87,7,88,5,90,3,92,5,94,7","5.19,8.31,5.4|4.46,7.42,2.89,4.81,2.6,1.60,6.53|4.34,3.65,5.52,7.28,7.3,1.44|8.14,4.21,5.1|8.48,2.98,7.2,1.20,1.20,6.3,1.100.1,1.40.1","12243041111032211344044422","104,103"],
    383: ["653,5,657,5,658,4,714,6,715,5,716,5,722,6,723,6,724,5,777,1,778,5,779,6,780,4,781,4,785,6,786,6,787,5,790,4,845,6,849,1","7.50,7.24|7.15,5.100,4.8|4.15,4.19|4.15,5.81,1.90,5.15,6.101,6.54,6.27,6.7,8.50,2.45|4.52.1,4.20.1,5.55,4.1.2,6.46.2,4.2.2,8.88.3,8.22.3,2.22","0424311333233430413433","1,302"],
    384: ["","6.34,4.60,5.2,2.40,2.43,8.14.1,2.1|8.6,2.36,8.6,2.38,5.2,1.20,5.38,8.14.1|4.45,5.2,8.34,2.1,3.20|4.34,8.6,2.33,5.2,8.6,2.35,8.26,3.40,1.20.2,3.20.2,1.20,3.20,1.78|8.16,5.4,2.51,8.10,2.48,4.46,4.52,4.1","040244002031133113334411210430433332423","106,309"],
    386: ["65,5,66,1,67,7,68,2,69,5,70,7,71,7,72,2,73,2,74,1,75,2,76,5,77,7,81,7,82,5,83,1,85,1,88,2,89,5,90,1","8.36,5.21,2.1,7.1|5.59,5.1,7.70,5.1,1.72,1.12,2.3,6.60,3.40,6.15|8.45,7.2,7.2|8.15,4.44,7.16|7.31,8.27,2.23,8.21,4.73,4.47,2.52,2.4,3.100,3.40,3.90","0444414411331412101311102424404","200,105"],
    387: ["65,6,66,7,67,2,68,2,69,2,73,7,74,7,75,7,76,7,77,2,78,2,79,7,80,2,81,8,82,2,83,2,84,7,85,6,92,6,94,7","1.21,6.87,2.34.1,8.79,6.7,4.15.2,5.62.2|2.42.1,2.58,6.1|1.60,6.39,5.20,4.20,5.20,4.20,5.20,4.20,5.60,5.80|7.17,2.44,6.100|7.23,1.27,7.48","440301234103222212222020","100,201"],
    388: ["1345,1,1346,7,1347,2,1372,2,1373,1,1374,2,1409,6,1410,6,1411,2,1412,7,1435,1,1436,1,1437,7,1438,1,1473,7,1474,7,1475,2,1476,1,1477,2,1499,6","7.14.1,1.39.1|7.26,7.14|7.34,2.29,6.33,7.14|7.14,6.36,1.54,1.15.2,6.81.2,2.87.2,5.60,8.20,5.28.3,8.51.3|7.45,7.19,6.41,1.1,6.78,6.46,6.5,8.40,5.100","42212433034444341443323","406,307"],
    389: ["134,1,222,7,588,5","4.19,4.9,3.2|4.27,4.13,8.49,3.17,8.3,8.1,2.20|4.12,7.52,3.62,3.9,8.1,7.31,5.39,1.68,2.40,7.1,1.1,2.46|5.45,3.10.1,8.45.1,8.7,8.2,2.20,8.1.2,2.80.2,2.100|4.18,5.38,1.44,7.42,1.32,7.17,5.1","014230212123013424212444222331143232","404,211"],
    392: ["393,6,394,4,395,6,396,4,455,5,456,5,458,4,459,6,460,5,461,4,465,5,466,6,519,6,520,5,521,5,522,4,524,4,525,6,529,4,775,3","5.14,8.43,3.32|4.21,4.15,8.77,4.14,8.77,8.31,1.20,1.40,2.20.1,2.82|4.46,4.17,5.6,3.93,3.36,2.20,2.20,1.40,2.20,1.20,1.15.1|4.28,4.14,5.31,8.40,6.6|6.33,6.4,8.49","2311100043334412122122122223111","400,209"],
    393: ["65,6,66,2,67,1,68,2,72,2,73,1,76,7,77,7,81,6,83,7,86,6,87,5,91,1,92,2,93,2,129,1,130,6,131,7,136,5,141,6","8.2,3.88,3.88|8.35,1.99,1.59,5.55,3.88,6.2.3,3.40.3|8.86,8.14,3.22|8.46,6.57,6.3,3.22|2.18.1,8.62.1,2.38.2,1.41.2,7.59.2","431111423122000331","0,200"],
    394: ["206,2,207,2,208,1,209,1,267,8,269,4,271,7,272,4,274,8,275,2,276,1,331,7,340,2,342,7,405,4,406,4,407,8,470,1,471,8,472,7","1.20,8.4,4.25,2.52,2.101,3.20,6.20,3.60,3.18|7.77,2.87,8.19|1.14,2.84,2.50,2.44,4.4,2.99,2.4,6.33|1.15,8.45,1.17|1.14,2.53,4.41,7.4","034344112202312400202000202","403,5"],
    396: ["1089,2,1090,3,1095,6,1117,1,1118,1,1153,6,1154,6,1155,3,1159,2,1180,2,1181,6,1182,1,1217,1,1218,3,1219,1,1223,3,1224,2,1240,2,1246,3,1281,6","1.33,3.52,6.2,4.41|5.19,5.34,5.21,6.40,6.27,3.77,3.93,4.100,4.80,4.60|8.24,8.18,2.40,3.52,6.3,4.20|8.52,1.5,3.5|2.29,1.32,7.65","21424412131002111113132200","300,302"],
    397: ["65,2,66,4,68,4,69,4,70,2,74,3,75,4,76,2,77,8,78,4,82,2,83,6,84,2,85,4,86,8,90,4,91,2,92,6,94,8,129,3","1.29,2.22,6.32,4.56,6.34,8.91,3.51,1.33,7.39,7.8,5.20,5.100,5.60|1.21,1.16,8.4,3.13,3.6,6.2,5.20,5.20,7.20,8.1,5.80|1.14,6.5,3.2|4.23,2.33,6.54,8.1|2.32,5.20,8.2,8.3,5.57","300100000131134421114112001100230044","400,200"],
    398: ["91,7,202,2,413,3","8.9,7.1|8.23,1.43.1,3.34,4.87,4.46,6.12,3.48,1.6,5.76,1.1,5.38|8.15,1.29.1,8.16,1.43.2,3.33.2,1.7.2,3.1,5.38,5.72|8.4,2.81|7.35,6.49,6.9,7.31,4.4,4.2,7.3,2.13,5.19,2.1.3,5.95.3","1211411441331424240444110112242","0,208"],
    399: ["","7.19,8.17,1.38,2.49,1.95,1.44,2.37,1.54|7.25,7.33,3.54,4.100|8.22,1.84,2.34,1.77,1.29,2.38,3.20|7.21,1.49,1.1|8.14,8.34,4.36","1200002000343022222314114","103,202"],
    400: ["","4.11.5,3.27.5,1.21,2.16.3,1.23.3,1.19,1.27.1,1.24.1,1.14.1,1.26,1.27|2.14,2.21,2.16,2.25,1.24,5.20,2.26,5.25,7.18,1.25,7.16|1.22,1.23,1.17,4.24,8.25,8.24,7.22,4.16,3.20,8.20,2.4|1.16.6,1.21.6,1.25,2.19.4,1.27.4,1.18,1.14.2,2.17.2,2.17.2,1.26|2.19,5.14,2.14,2.14,4.18,3.14,1.19,8.13,5.10,7.7","000000043333332411111111111422222222244444442","100,200,300"],
    402: ["396,2,397,2,398,1,399,6,458,5,459,1,460,1,461,6,462,5,521,2,522,2,523,6,524,1,525,5,526,6,585,1,587,4,588,5,649,2,650,4","4.14,8.17,2.36,6.6,6.4,3.27|4.14,5.17,8.7,5.20,8.2,1.82,1.1,2.33,2.32|8.20,2.86,1.36,1.93,1.36,5.10,2.5,3.20,7.20,3.100,3.60,7.30|6.30,6.3,4.14|4.14,6.11,1.34,1.81,1.5,5.4","043112221122441413110120042322220420","404,105"],
    403: ["","3.25,1.24,5.41,1.24,3.9,5.61,5.20,6.20,1.30,5.15,4.4,8.20|4.16.1,3.26.1,1.26,5.52,6.73,2.8,3.16,5.15,1.2,3.16,3.16,3.16|4.22,4.2,8.20,2.16,6.26|2.2,1.14,4.8,8.40,4.8,8.58|2.20,2.22,6.43,2.4,8.40,5.14.2,5.14.2,6.20.2,2.8,1.16.3,4.4.3,6.12,1.16","41000044211100033440011224411133024410013423","200,300"],
    404: ["","5.16,5.14,4.8,4.38,5.2,8.38,8.19,1.8,1.3|3.5,3.9,1.43,2.16,5.16,4.9,8.38,4.2,8.38,1.2,8.57|4.45,4.9,2.11,4.5,4.17.1,8.95.1,8.49|3.12,5.8,1.47,1.40,1.31,2.38,2.10,2.9,4.20,2.13|3.18,3.15,5.8,1.25,4.14,4.9,8.95","1431314102300313320344002201130111103434422","4,0"],
    406: ["","2.41,1.35,1.27,2.28|2.23,8.81,8.80,8.73,4.36,8.3,2.39,3.92|2.31,8.32,1.18|1.45,1.18,4.52,3.20,6.21,5.19|4.35,1.27,4.51,8.82,1.15","03022444411101113333240311","2,104"],
    407: ["","4.20,6.9,1.20,5.20,2.38,1.29,1.24,6.9|5.20,5.24,6.40,6.17,8.51|4.30,5.28,5.29,5.16,2.47,5.9,5.13,2.56,8.95,8.95|4.46,4.14.1,1.23,2.42,1.26,6.14,4.14,4.3,2.5|4.3,6.46,1.10,4.9.1,5.1,1.29","4320441000034311332020222230432213321","205,304"],
    408: ["77,5,78,5,79,3,80,3,81,5,82,7,131,3,132,7,133,7,134,7,135,5,136,7,140,3,141,5,142,8,144,3,145,2,147,7,151,3,152,5","2.33.1,2.24.1,8.15,3.35,5.52,3.13,2.26,2.1,1.60|2.14,5.41,7.44,7.21,5.100,7.6.2,6.60,1.40|7.24,3.92,8.2,8.2,5.48,8.6.2,5.39.2,2.3,1.20,1.20,6.20.3,1.27.3|2.43,8.65,2.2|2.14,2.12","302200000141312112214110022322","107,202"],
    409: ["395,7,396,5,397,7,398,6,402,5,403,6,404,7,458,5,468,6,470,5,520,8,521,7,522,3,529,8,530,5,531,6,532,6,533,3,534,7,583,8","3.12,5.27,8.5,2.40,6.4,6.1.1,1.28|3.15,4.14,3.4,7.3,1.20,2.33.1|4.31,8.48,5.92,4.14,4.23,7.2|6.21,7.35,4.18,3.1,1.40,2.40|4.24,5.78,5.26,7.34,8.34,7.63,5.44,3.3,8.49,8.56,6.17,2.20,5.5","1324322444321044444044400233314201110","305,406"],
    412: ["732,3,1438,2","1.16,6.9,3.96,2.33|2.28,8.50,2.18,6.9,2.3,8.91,8.2,5.57|1.25,6.42,6.10,6.2,3.44,4.60,4.8,5.19|1.29,3.26,4.2,5.19,8.5.1,5.95,5.95,5.30|1.3,3.1,8.2.1,5.95","1121202000211324321332211433343","302,0"],
    413: ["131,1,157,2,577,4","3.29.1,3.13,1.51,3.1,6.40,7.40,7.3|3.19.1,4.68,2.24,2.2,2.1,5.19,8.1,5.19,5.95,5.60|8.4,8.13|8.42,4.9,1.34,6.33,2.48.2,8.1,5.19.3,8.1.3,5.38|3.24,6.3,8.33,8.30.2,1.101.2,1.38,7.33,1.34,1.1","030033340414320104414333114110211","102,200"],
    414: ["1537,3,1693,6,1820,5","7.26,8.86,7.18,6.46,6.16,8.1,3.94,3.1|7.9.1,5.21,5.8,3.30,8.4.2|7.13.1,2.33,2.30,2.1,1.38.2,1.95,1.17|7.12,5.32,5.2,8.34,3.32,3.64,2.1,1.95|8.87,3.33,8.43,8.2","000331120133104443203303021422","400,206"],
    416: ["670,2","4.64,4.16,7.22,7.2,5.42|1.22,1.7,8.4,7.1,6.35,6.1,5.76,6.1,5.95.1,5.95.1|1.14,1.21,8.3,2.87,6.100,2.6,2.1,5.19|1.32,8.50,7.49|8.29,6.82,2.48","3124440021332012211211221010","204,109"],
    417: ["","8.30,8.14,5.16|5.14,7.1,2.45,6.25,2.91,3.20|6.38,6.28.1,5.8,7.78,6.36,1.65,6.1.2,4.79|6.21.1,7.80,7.80,7.71,1.47,5.19.2|5.18,8.37,3.62","022232333401122111103442","400,100"],
    418: ["65,6,66,6,67,4,68,6,72,4,73,4,74,4,75,7,76,4,77,7,78,7,79,6,80,6,81,7,82,6,84,7,85,4,87,4,88,6,91,3","7.34,3.19,7.29.2,4.1.2,8.88.2,2.20,4.1,2.100.3,2.64.3|7.59,4.33,6.19|4.42,6.42,6.95,4.50,1.40,2.20,1.37|7.46.1,7.14,4.6,2.60|4.45.1,3.60","304013221220022233100","100,200"],
    419: ["657,5,658,6,659,6,662,6,663,5,712,5,714,5,721,4,724,6,726,6,727,4,777,5","7.14.1,6.36,4.3,4.2,1.20,4.2|7.14.1,8.14,4.1,1.80|4.50,5.32,6.83,4.34,5.96,6.1,5.42,2.40,5.5|7.16,8.53,7.19,8.22,2.46|7.29,8.8,6.49,5.47,5.52,5.54,6.5,1.55","4313022222044414422200333112404","207,203"],
    420: ["462,2,463,5,464,4,465,4,522,6,523,3,525,5,526,1,527,2,528,3,529,2,530,6,531,1,532,6,533,1,586,3,587,4,588,5,595,2,596,3","1.17,5.40,5.50,3.35,3.42,3.26,3.4.3|3.98,3.48,3.3,5.3.2,6.3.2,1.49.2,3.2,2.4,8.19.3|4.4,5.52,5.54,5.42,5.14,2.59,7.22,8.22,7.67,8.88|2.22,4.42|1.30.1,1.23.1,6.40","430010022120202141312222210","206,5,209"],
    422: ["65,5,68,5,75,5,78,3,84,3,87,3,94,8,133,5,138,3,147,5,152,8,157,8,201,8,207,5,210,3,262,8,263,3,264,5,273,5,328,3","8.28,8.27,8.14,3.50,3.22,3.3,1.20,2.20,1.20,2.60,1.80|8.20,5.14,3.44,2.40,2.20,3.5,1.28|5.29,5.20.1,3.44.1,5.15,3.54,5.17,1.20,1.40,1.20,2.60,1.20,2.44|5.27,3.39,5.14|8.17,8.27,3.2","00233212243001412021212000000242121","101,400"],
    423: ["75,3,205,4,395,5","8.9,7.24|8.10,7.23,2.94.2,2.76.2,1.57.2,2.1,2.3.3|8.16,5.6,5.1,3.37,4.11,4.1.3|8.79,8.23,5.39,4.32,3.7,3.1,1.95|8.52.1,8.35.1,8.11,1.38,7.2,1.95,1.57,1.89","34332232102023111441444334","406,305"],
    424: ["65,5,66,6,67,4,68,3,72,3,73,6,74,3,75,5,76,5,80,5,81,4,82,4,83,5,87,6,88,3,90,6,92,3,93,4,94,3,129,6","7.46,7.9,2.66,1.66,2.11,2.2,1.22,1.59|8.21,8.16,3.47,4.63,4.6,5.50,5.54,1.22,5.5.2,2.1.2,1.22|8.15,4.77,3.6,6.5|8.15.1,7.96.1,6.80,6.2|8.15,5.40,3.38,7.47","11424442110302113130001110020","1,0"],
    426: ["","2.30,6.8,5.10,1.16,3.39,1.60,1.11,6.4,3.9,6.4,6.9,5.9,3.14,4.20.1,7.82.1|2.45,4.90,3.61,4.15,4.10,6.1,5.3,1.36,2.23,5.5,2.16,7.57,5.13|2.20,4.11,5.24,5.5,7.19,6.6,5.9,6.40|5.12,5.7,6.8,6.6,5.5,6.4,5.3,6.2,5.1,7.76,5.3|2.3,6.20,6.16,5.8,5.16","410220000011100342422011101112332043333333113104200","300,102"],
    427: ["1284,2","6.41,3.75,3.87,2.26,1.8|1.40,5.41,5.2,4.96,8.99|2.57,3.73,7.26|7.14,1.32,1.3,3.37,4.60,8.20,2.1|7.24,7.18,7.14,3.33,5.38,6.34,5.1,6.4,4.20","44323020004114443333024441311","304,100"],
    428: ["65,7,66,7,67,3,68,3,72,4,73,4,74,4,75,3,76,1,80,1,81,4,82,7,83,3,84,8,85,3,89,4,90,7,92,7,94,6,129,1","7.22,6.21,6.16,8.81,3.37,7.21,7.3.3,1.2.3,5.47|1.20,8.85,4.64,6.18.2,3.22.2,8.44.2,7.2|1.36.1,1.52|1.27.1,1.1,5.80,1.3,5.100,5.100,1.1,5.20|7.37,2.36,2.13,2.13","20101100401042433433333001","5,306"],
    429: ["","4.22,3.94,3.37,8.35,3.4,2.20,6.20,8.1,6.20,2.20,2.20,8.2,2.40|7.51,5.35,8.16,6.41|1.27,7.46,5.35,1.14.1|1.20,4.38,5.99,8.2,4.7.1,4.8|1.36,1.15,8.24,8.3,4.11,5.56,2.20,1.29,2.56","42030004241233414440000003000213414","5,403"],
    430: ["77,4,267,3,282,1,670,7","8.54,8.9,8.8.2,4.24.2,1.37.2|4.19.4,8.58.4,8.39.4,2.8,7.30,2.11,6.6|3.40,4.1,2.10,1.21,7.44,5.95,7.1|2.14.1,2.16,5.38,5.57,5.95,5.26|4.13,6.45,3.15.1,7.88,8.6,1.1.3,5.95.3","14114134002014222223323433","305,0,206"],
    432: ["81,6,1092,7","3.19,2.3,6.2,1.15,4.5,6.11,5.57,6.1|7.55,4.42,2.11,4.2,5.38,3.15,5.49|2.18.1,3.15,2.11,3.9|1.20.1,6.16,3.2,6.14,3.13,2.11,5.76,5.57,5.95|8.31,2.27,3.29,4.51,4.84,8.31,1.23,4.35,8.29,1.2","4432313403404142044400010011343323131","100,106"],
    434: ["1096,5,1097,2,1098,5,1099,3,1100,2,1101,7,1102,5,1106,3,1107,2,1108,7,1109,3,1110,2,1111,5,1165,7,1166,2,1229,3,1234,7,1351,3,1411,5,1412,7","5.16,2.46,3.43,3.34,3.54,3.92,3.44,1.20,8.20,1.20,8.40,1.20|5.21,3.33,2.73,6.14,2.5,1.34,8.20,8.38|6.53,6.23,3.50,7.1|5.28,2.34,5.31,7.93,7.2|5.14,2.1,3.5,7.2","321031100410323200040002001431141","400,1"],
    436: ["66,3,67,5,69,4,70,5,71,7,73,4,74,7,75,6,77,3,78,7,82,4,83,6,85,3,86,5,87,6,93,3,94,4,129,7,130,5,131,6","4.93,8.53,8.3|5.94,3.23,8.89,8.60,8.4,1.20,8.2,1.20,2.20,3.2|7.94,3.68,3.1,2.20,8.9|6.94,3.2,2.72,1.54|8.5,1.20,8.2,2.60,1.40","130220111221144111440412333","0,400"],
    437: ["1094,7,1095,6,1097,7,1113,7,1157,5,1158,6,1159,7,1160,7,1161,5,1162,7,1164,6,1165,5,1170,6,1177,5,1178,7,1222,6,1224,6,1225,6,1226,7,1228,5","2.20,6.92,6.44,5.41,6.9,4.33|2.14,5.38,6.4,5.47,5.63|2.15,5.50,6.49,6.1,7.35|2.47,2.35,2.14|2.27,2.15,7.92,8.20,4.80,8.100,8.39","33400002122111132240444044","200,401"],
    438: ["581,4,582,3,583,3,584,3,642,6,643,4,644,6,645,3,646,4,647,6,648,8,649,4,650,7,651,6,652,2,665,8,667,3,668,6,669,4,670,8","7.30,3.80,3.82,3.67,5.20,1.20,5.60,1.60,3.5|7.26,8.19,4.85,6.93,8.2,1.20|8.41,8.2|8.25,8.6,7.14.2,8.3,8.1,1.20,1.31.3,5.29.3|7.15,4.77.1,2.49.1,4.13.2,2.29.2","31141134032030000001133203","104,3"],
    439: ["65,7,66,4,67,3,68,4,69,3,73,2,74,2,75,7,76,3,77,7,78,4,82,3,83,7,84,4,85,3,86,8,92,4,93,6,94,7,129,8","2.27,8.32,8.84,8.80,8.13,6.5,2.2|2.48,6.38,6.5,2.4|3.30,3.19,7.2|4.36,4.18,7.93,7.5,5.54|2.36,2.46,2.26,1.54,1.15,5.80,1.12,5.100,5.60","1430201001042033442444144303","4,402"],
    440: ["","1.14.5,7.19.5,2.25,7.18.3,2.24.3,7.22,7.17.1,7.26.1,2.20.1,3.27,2.27|7.26,3.20,1.21,3.24,8.21,7.20,2.26,1.27,8.19,2.20,7.1|1.14,8.15,1.15,7.23,2.19,7.18,2.22,3.18,8.17,7.16,2.20|7.21.6,8.26,1.20,2.19.4,3.19.4,1.24,7.18.2,2.20.2,3.24.2,8.24|1.17.6,2.22,1.18,1.22,3.16,8.14,7.15,8.13,2.7,3.4","000000043333331422222222222411111111144444441","200,100,300"],
    442: ["65,6,66,4,67,7,68,6,72,7,73,7,74,4,78,4,79,4,80,7,81,6,82,2,86,7,87,2,88,6,92,6,94,2,129,4,132,4,136,6","7.28,5.23,6.44,3.29,2.1,8.80,1.40,2.1,8.22,1.20,1.40,1.40,1.88|3.28.1,3.20.1,3.22,6.50,5.9.2,2.57,1.20,2.4|4.18,5.13,3.8.2,6.6,8.1|5.31,5.39,5.8|7.44,4.38,7.38,4.16,4.14,4.26,2.45,6.13","30020144444113442034111000000202010","403,104"],
    443: ["594,5,653,2,901,4","3.41,3.81|5.9,8.30|5.10,4.82,2.49,3.37.1,6.8,2.1,1.95|5.10,6.4.1,4.38,4.41.2,2.40,1.76,8.1,1.19,8.4.3,1.19|6.9,6.3,3.59,3.13.2,2.47.2,4.39,4.63,4.1,1.95.3","31202223404434143333224323","400,1"],
    444: ["93,7,257,5","8.33,5.37,5.9|8.49,8.16,2.90|8.22.1,5.11,3.15,7.2,2.96,2.14.2,1.95.2|8.15.1,3.31,3.9,3.2,7.6,2.72,2.43,1.95,1.95|8.12,2.40,7.36,7.9,2.30,1.40","10230023444323112334243234","204,306"],
    446: ["706,1,707,1,709,1,710,1,712,1,716,1,719,1","8.16,1.52,2.15.1,1.6,8.18,5.100.2,5.69.2|8.34,2.25,1.93.1,3.34,1.42|8.37,8.28,1.52,8.21,1.54,2.15,3.20,3.26|8.14,2.25,1.51,2.20,1.1,5.20|8.14,1.62,5.60","122122020220131334244333000","400,0"],
    447: ["388,6,389,3,391,2,395,7,397,7,398,4,399,6,400,2,401,5,402,3,403,4,404,4,405,2,406,5,407,4,408,3,409,6,410,7,460,2,461,3","6.23,5.90,2.23,6.3,1.3,8.19|6.18,2.14,4.23,3.73,7.37,7.2,8.20,1.16,8.20|4.29,5.89,5.58,7.43,5.4,7.32,7.1|7.39,2.36,6.48|4.16,4.4,8.80,1.60,8.20,1.20,1.1,8.60","332010222110314142244442011114400","404,403"],
    448: ["65,7,66,2,67,2,68,2,69,3,73,3,74,2,75,3,76,2,77,3,82,3,83,2,84,3,85,4,86,4,90,7,91,4,93,7,94,2,129,3","4.50,4.15,2.41,3.7|6.21,3.7,5.20,8.40,5.20|1.54,2.52,8.60,5.40,8.1,5.80,5.20,5.63|1.24,6.83,6.89,2.51,1.15.2,7.37.3|7.30.1,3.24.1,3.34,6.7.2,2.32.2,2.7.3","4033313400223111122223202","203,100"],
    449: ["1613,2,1618,4,1619,1,1675,5","2.11,1.17,4.1,7.34,7.2,6.19,6.83|2.15,5.39,4.38,8.37,4.50,8.43,1.11,4.80,7.31,8.51,8.91,6.19,8.4|1.16,5.45,4.46|2.23,2.9.1,5.47,8.43,5.39,1.4,8.43,7.1,7.1|2.10.1,1.4,1.17","3144331113110241103221100331100130","402,0"],
    450: ["202,4,212,2,222,2,265,2,267,5,275,2,277,4,285,5,321,4,322,1,329,4,330,4,331,5,332,1,338,5,339,4,340,2,341,2,342,1,349,5","6.19,5.35,4.43,1.37,3.20.2,8.40.2,3.40.2,8.20,4.1.3,3.28.3|6.34,5.93,6.14,3.60,8.40,8.40|6.34,6.14,2.6|6.14,4.33|6.26,6.15.1,1.91.1,2.97,2.48,4.77,4.5","214010043403440021124101","7,404,201"],
    452: ["857,2,979,1","8.9,3.18,3.8,4.10|7.31,2.34,1.48,1.49,1.48,1.25,5.19,6.14,6.8,4.35,4.39,4.9,4.9,3.2,5.19,3.2,4.20,4.4,5.50|7.14,2.76,7.9,1.1,8.8,8.1,7.17,4.3,4.1,5.19,3.10|8.10,3.3,2.1,5.19,3.1,3.1,3.3,5.57,4.5|7.21,2.33,2.37,1.38,2.28,3.16,4.5,5.19,3.8,4.16,4.6,5.19,8.1,3.8","134221141440141131211202144421411133140442323224041333211","210,302"],
    453: ["1544,2","2.22,5.42,8.18,8.74,6.1,5.45|8.57,6.4,1.8,5.38,1.24,1.12,5.7,3.19|2.14.1,2.9,5.45,6.4,8.24,8.31,8.10,3.62|2.10.1,6.27,6.5,5.42,1.3,5.11|2.33,1.48,8.20,2.9.2,6.6.2,1.33.2,8.22,5.43,5.33,5.5,5.9.3,3.95.3","423010044111133224000442324142114232","0,3"],
    454: ["1475,7,1885,5","7.29,2.43,7.12,5.55,5.2,1.19,5.1,1.19|3.45,8.51,2.36|7.24,2.44,2.4,8.45,3.12,1.38,1.95,1.95|7.44,7.22,8.2|8.79,8.53,6.43,6.10,3.78,8.7,1.17","14300444201132220400300224224","3,404"],
    456: ["","5.18,8.25,3.56|3.19,1.2,2.42,8.35,1.4,1.4,4.60|8.8,2.45,1.34,2.84,1.41,1.27,2.44,2.31,8.21,2.2,4.77|3.26,1.26,5.32,4.100|6.34,8.41,2.37,8.8,2.41","403111223420244421221221132032","302,104"],
    457: ["","7.13,1.16,6.19,5.42,1.15,4.14,6.24,5.12|7.5,3.33,2.44,4.11,5.29,5.11,5.8,6.3,3.11,4.18,6.12,5.6|1.19,2.31,4.28,2.38,4.18,4.4,6.4,5.4,4.5,5.2,5.4,4.1,3.4,8.57|7.9,1.12,6.101,6.6,4.3,3.4|7.19,7.16,1.28,1.13,1.9,3.27,3.18,4.8,3.6,3.6,4.2,3.1,5.1,8.38,3.2,8.38,8.92","140300043422422401111423212401114422233444224401221144304","305,109"],
    458: ["65,2,66,1,67,2,68,1,69,2,70,1,71,2,72,1,73,7,74,1,75,7,76,1,77,7,78,2,79,2,80,7,81,1,85,7,86,2,87,4","8.25,2.35,1.36,8.14.1,6.2.1,1.79,7.3.3,3.100.3,3.47|8.16,7.41,6.26,2.44,1.7,2.7|8.14.2,6.2,4.58,7.4|8.26.2,1.23.2,1.1,2.54|6.26,7.90,8.18,2.14,5.20,3.100,5.32,3.60","410410000222113341444412400","201,101"],
    459: ["769,1,770,2,771,6,772,1,773,2,797,2,798,2,833,1,835,6,836,1,837,2,860,6,861,1,862,1,897,6,898,1,899,6,900,6,924,2,961,2","2.14,5.27,6.2,8.63,7.12,1.86,3.100,3.60|5.35,2.18,2.23,8.9|8.32,7.90,7.45|8.17,6.51,7.49,6.11,7.47,1.67,1.7,3.100|2.14,6.6,3.39","11033304022230311003003344","303,400"],
    460: ["","3.59,2.20,1.19,2.20,1.16,2.20|8.65.1,1.7,2.20,2.20,1.15,2.20,8.18,1.14,2.41|3.22,8.14.1,1.12,2.20,1.11,2.20,2.20.2,2.20.2,2.20.2,2.40,1.45|1.101,1.9,8.18|1.87,1.15,2.20,1.18,2.20,1.18.3,2.100.3","02130113122110022422314444002141","400,3,104"],
    462: ["477,5,478,4,578,2,1026,7","8.50,4.48,7.1,7.1,3.20,4.1,3.20,3.45|1.38,1.29,1.10|2.26,7.62.1,2.18.1,4.50,5.61,6.58,6.4|8.54,8.55,1.2,3.20,8.1,3.100|2.34,7.45,4.51,7.77,4.22,8.1,3.20","322224220104441430330044003130","400,402"],
    463: ["845,5,917,4","6.27.1,4.40,3.21,7.8|6.18.1,6.12,7.37,8.8,8.9.2,7.13,5.83,5.35,3.6|6.9,3.35,5.85,8.13.2,5.47.2|6.40,4.24,3.1,2.38,3.1,2.19,2.19,2.36|6.14,8.33,7.7,5.1,2.95,2.95.3,2.95.3","01302221411140114303333134443","200,400"],
    464: ["524,4,525,3,526,4,527,5,528,6,529,3,530,6,531,5,588,3,589,5,590,3,591,3,592,5,593,4,594,4,595,6,596,5,598,6,655,4,656,6","6.15,1.1,1.1,8.22|3.33,1.15,4.21,1.3|4.38,5.44,5.57,5.49,5.60,1.24|6.27,7.101,5.34,7.35,3.28,5.39,7.70,7.14,2.22,8.44,2.22,2.18|1.15,6.17,8.22,5.5,8.88,8.40","11343133323320222244303133400344","403,0"],
    466: ["513,7,643,5,668,6","7.34,7.28,4.50,6.31,1.9,4.32,2.34,2.38,2.11,2.8|7.15.1,5.34,1.7,8.4,6.14,1.4|7.23.1,8.27,1.26,5.15,1.7,8.44,8.1,3.57|2.49,4.50,7.1,2.50.2,4.3,8.4,3.95,3.21|8.41,1.15.2,1.8,3.38,6.1,3.95","402122233000324100203101044122430433","104,307"],
    467: ["65,1,66,4,67,3,68,4,69,1,73,3,74,1,75,3,76,1,77,4,81,1,82,3,83,4,84,3,85,3,86,4,91,1,93,1,129,4,131,3","1.21,6.9,8.2,5.40,5.60,8.1,5.20,5.100|1.26.1,7.22,8.78,3.7|6.42,4.63,1.35.1,3.101,8.43,3.39,7.14,6.6,8.1,5.40|1.57,3.22,8.1,5.36|7.19,2.49,2.8,8.2,5.60","222222301223104422004014400303","400,1"],
    468: ["65,3,66,8,67,2,68,3,69,7,73,3,74,7,75,2,76,2,77,2,78,3,79,7,80,8,81,3,82,7,83,2,84,3,85,7,86,7,88,8","2.25,3.47,6.40,6.37,1.48.2,1.14,6.2,5.20.3,6.1.3,5.20|7.35.1,2.19,6.47,1.50,6.54.2,1.1.2,6.2,5.40,5.100|8.51.1,8.23,3.19,3.4,4.20,5.20,5.40|7.46,6.62,6.1,5.40|2.54,4.40,3.2","10112300102034433110100022242","300,402"],
    469: ["588,3,589,3,590,3,591,3,593,3,649,3,650,3,652,3,653,3,654,3,655,6,656,6,658,3","6.64,3.38,3.92,2.7|2.41,2.64,3.3,3.1,2.2,2.1,5.20,8.40|7.14.1,2.56,5.20,2.1,8.40,8.20|7.18.1,7.14,7.24,8.40,8.67.2|7.80,2.73,3.102,3.43,3.11,5.28.2","043104404112122212311140334","303,102"],
    470: ["1473,5,1476,3,1477,4,1498,3,1501,3,1502,7,1538,4,1539,5,1540,7,1563,5,1564,4,1604,5,1626,7,1627,3,1628,4,1629,7,1665,4,1666,3,1669,5,1670,7","8.16,1.38,1.24,2.40|8.14.4,8.14.4,7.38.4,5.35,7.25,4.5,1.5,2.20.3,1.4.3,2.20,7.3|8.21,3.20,1.33,1.84,1.93,1.50,2.20,1.5,2.20|3.24.1,8.17,5.5|4.18.1,1.37,3.25,5.32,5.1.2,1.85.2,4.49.2,7.2,2.20,2.62","2341221441040312222111322004414","408,2,301"],
    472: ["138,3,139,6,148,6,203,5,265,3,329,5,332,3,396,6,460,5,524,6,585,5,588,2,649,5,652,3,715,6,716,5,779,3,780,2,786,2,787,6","7.44,2.41,2.1,3.42,8.20,3.5|1.14,5.54,5.6.1,8.80.1|1.18,6.21,5.99,5.26,2.4,3.1,8.20|6.32,3.90,5.1,3.40,8.20,4.20|1.14,3.39,5.83,5.51,1.25,4.27,2.3,8.83","022444411220333300023322441404","100,305"],
    474: ["65,3,66,1,67,7,68,4,69,3,70,1,71,3,72,1,73,4,74,3,75,7,76,1,91,4,92,7,93,7,94,4,129,4,130,6,132,3,133,1","3.23,1.71,1.32,6.32,1.49,6.41,4.36,8.4,5.20|4.23,7.36,7.9,1.46,1.68,7.23,7.4,5.40,5.73|4.20,7.14,3.32,3.36,8.1,2.31|8.32,8.48,8.1,5.100|8.24,8.14,2.40,8.1","13400021001101022324140022413311","6,5"],
    476: ["65,4,66,1,67,1,68,1,69,1,70,4,71,4,72,4,73,4,75,4,76,1,81,1,82,4,83,1,84,1,85,8,86,1,88,4,91,8,94,4","1.30,8.24,2.84,2.35,3.18,8.6.1,7.2|8.32,1.36,8.13,8.1,5.20.1,5.100,5.94|3.23,1.14,8.51,2.41,5.60,7.40|3.25,3.5,7.20|1.23,4.45,4.36,1.17,2.38,2.85,8.1,7.4,7.1","2100004434442432210132244114101","4,300"],
    477: ["","7.9,4.4,6.45,1.22,2.91,5.11,5.3,4.5|4.5,6.11,1.42|8.15,5.8,1.48,4.10|7.9,3.19,4.5,3.19,3.19,3.19,4.4,4.22,4.10.1,3.95.1,3.89|2.46,4.25,6.7,4.7,4.7,4.3,3.19,4.15,3.19,3.76,4.9,3.57,3.95","24304333031332200440140104403442444343","6,308"],
    478: ["596,5,647,1,651,1,660,1,664,5,710,1,716,5,729,5,774,1,781,5,786,1,793,8,845,1,850,8,902,5,921,5,966,8,985,1,1035,5,1411,1","1.56.1,1.42.1,1.61,2.20.2,8.4,3.62|4.37,7.32,8.73,8.1.2,2.80.2,1.8|4.76,4.34|1.54,8.3|1.74,8.4,7.36,5.88,7.18,7.67,2.40,1.1,2.33.3,3.20.3","4011444423100344441020","300,301"],
    479: ["398,3,462,3,1231,3,1232,3,1295,3,1296,3,1359,3,1360,3,1473,3,1474,3,1490,3,1502,3,1537,3,1538,3,1539,3,1544,3,1545,3,1549,3,1555,3,1560,3","2.95,3.51,2.20,2.26|7.47,3.88,2.19,3.20,8.40|1.24,3.63,6.60,6.19,8.46|1.34,1.25,2.33,7.7,2.15,3.32,3.39,1.16,8.20.1,6.80.1|1.20,1.19,3.51,1.15","433443300011332314022133122","200,102"],
    480: ["710,7,730,2,774,5,794,4,837,4,858,2,859,2,901,4,902,5,903,5,921,7,922,7,923,5,964,1,965,7,966,4,967,2,985,1,986,4,988,2","1.51,2.42|7.26.4,4.20.4,7.19.4|7.38.2,8.40,6.40,8.80,6.20,8.100,8.20|4.30.2,5.66.2,2.72,2.93,2.5,6.43.3,8.15.3|4.15,2.47,7.19.1,4.14.1,1.13,2.96","1440044243322222233","302,206,201"],
    482: ["280,1,281,4,282,7,283,4,344,1,345,1,346,7,347,3,408,3,409,7,410,4,411,7,473,1,474,1,1095,4,1158,1,1159,7,1161,4,1162,4,1223,3","3.77,8.43,1.7,2.20,6.20,6.20,2.20,8.1,2.20|7.14,3.22,1.74,8.1.1,2.29.1|7.50,7.18,4.10,3.33,8.1|7.14,3.83,3.14,8.2|4.89,3.34,1.38,1.44,8.49,8.2,6.20,2.20,6.15,2.100,2.20","213204423243140140003004442444001","401,302"],
    483: ["91,7,139,3,278,2,285,1,1246,4","8.50,6.46,6.16,5.20,6.1,5.60|2.17,4.62,4.1,3.39,8.12,5.80|7.39.1,7.26.1,8.9,7.12,7.1,3.26,3.1|2.25,6.54,2.16,1.49.2,7.38.2,6.47.2|2.17,1.49,6.48,1.14,1.1.3,5.100.3,5.48","2313113012324444022000021144","402,0"],
    484: ["65,6,66,6,67,7,68,3,69,3,70,5,71,6,75,7,76,3,77,5,78,3,79,7,80,7,81,5,85,6,86,8,87,5,93,5,94,6,129,3","4.55,3.37,2.2,1.60|3.33,1.20,2.1,1.40,2.1,1.60,2.1,1.60|7.52.1,8.54,2.44,6.8,6.5,1.62|3.57,3.43,5.52.1,6.39,3.5|3.53,2.53,2.84,2.2,1.20,2.1,1.20","33220342204141111131100444422","100,405"],
    486: ["65,1,66,1,67,1,68,7,69,8,70,7,71,7,72,1,73,7,74,1,75,8,76,3,77,1,78,3,79,7,80,1,81,7,82,8,83,7,84,8","7.18.1,1.10.2,8.51|7.14.1,4.56,3.50,3.7.2,8.7,2.60,2.60|7.19,4.34,8.92,3.93,8.34,2.60,5.83,2.78|1.45,1.17,1.38|7.19,8.54,7.25","3324422411231210221121","205,106"],
    487: ["65,1,66,1,67,6,68,5,69,6,73,5,74,6,75,5,76,5,77,1,81,1,82,4,83,1,86,1,87,6,88,4,89,4,90,5,91,6,94,5","2.20,3.60,3.20.1,3.40,2.22,3.100,3.40,3.65|1.24,2.20.1,4.6|1.34,1.14,4.50,5.41,5.1|6.70,7.43,7.8|7.26,5.38,8.82,5.34,4.80,7.3,4.21,8.57,5.5","322422144434444001130020040","0,6"],
    488: ["65,7,66,3,67,3,68,7,69,3,70,7,71,2,72,8,73,3,74,3,75,2,76,7,77,3,78,7,79,7,84,2,85,8,87,2,89,7,90,3","3.31,2.70,2.54,2.54|7.35,1.40,5.20,1.100,1.40,5.20.3,1.60.3,5.16,1.69|8.39,8.29.1,8.48.2,3.35.2,7.28.2|8.22.1,2.78,2.78|8.17,3.3,2.38","22400004123311111141","104,100"],
    489: ["923,5,1050,6,1053,7","2.27,2.18,8.17,5.44,4.42|5.45,7.43,4.2,7.1,3.52|2.12,4.89,4.1,3.80,1.1,3.100|8.25,2.9,6.46|2.13,1.49,8.33,7.37,6.35,1.46,1.73,6.83,6.1","0300002343441444244122121421","200,102"],
    490: ["","1.16.6,1.25.6,1.24,1.27.4,1.23.4,1.25,2.21.2,1.22.2,1.25.2,1.25,1.27|2.11,8.14,1.25,2.24,1.14,1.20,1.16,1.17,1.22,5.25,1.23|2.23.5,7.29.5,1.20,1.17.3,2.13.3,1.22,2.5.1,1.19.1,1.26.1,1.18|1.19,1.21,2.15,2.19,1.15,4.19,1.25,3.21,1.21,3.27|4.15,4.22,3.28,4.18,3.16,8.14,2.12,6.20,4.8,1.6","22222214000000033333333334111111111144444444","300,0,400"],
    492: ["","8.28,3.34,3.58,8.32|8.21,2.15,5.37,8.14,5.53,5.51,5.46,1.20,1.60|8.30,8.37,8.16,6.44,4.16,6.33,6.30,4.16|2.20,6.87,5.45,3.32,2.17.1,1.52.1|4.32,2.14,2.14,1.20","220104330322221132211141101443","300,400"],
    493: ["","6.55,4.9,1.23,1.39,1.18|4.30.1,4.14,5.21,5.24,5.32,1.2,8.95,5.2.3,8.95|4.20.1,1.10,2.31,1.20,2.48,5.23,2.32,1.20,2.38,2.5.3|4.46,5.20,5.28,6.40,2.34,6.14.2,6.9.2,6.17.2,5.10,1.3,8.51|4.3,1.26,4.15,4.2","43102321022101433332204012231141133","101,201"],
    494: ["1025,2,1026,2,1027,1,1052,7,1053,2,1054,7,1089,3,1090,7,1117,1,1118,1,1153,3,1154,1,1155,2,1180,7,1181,3,1182,8,1217,3,1245,2,1246,1,1281,3","8.15,3.14,2.5,6.32|1.23,7.36,7.28,2.46,5.93,5.3,4.20|1.69,6.20,4.20,6.20,4.80|8.78,2.73,5.33,2.33,5.35,2.2,5.1,4.60,6.20|3.34,8.27,3.25,5.79","40411014132433333122221133300","200,201"],
    496: ["72,7,794,5","5.17,3.35,3.9,3.9|5.5,7.37,7.11,2.96,2.39,2.2|5.7,7.6,2.79,2.13,1.20,1.100,1.100|5.4,5.11.1,2.45,8.33,8.37,8.25,2.1,1.40,1.56|5.9.1,8.46,2.92,1.40","30333000131222411134433221223","200,308"],
    497: ["529,1,530,6,592,8,593,3,594,1,595,6,653,1,655,3,656,1,657,8,658,6,659,8,660,3,721,8,722,6,723,1,724,6,725,3,787,8,790,3","8.28,8.21,8.47|8.16,1.91,2.14,1.3,5.19,7.100,7.27|2.14,3.33,6.31,6.1,3.94,3.101,5.40|2.14,2.14,6.5|2.20,1.73,6.39,1.51,3.84,1.17,1.2,3.3,3.2,7.20","001441340224242422244331144111","106,406"],
    498: ["65,3,66,3,67,2,68,2,72,2,73,3,74,3,76,2,77,6,81,2,82,3,83,3,84,2,85,3,90,6,91,2,92,2,93,6,94,3,129,2","2.50,3.1,8.37,8.49|2.23.1,3.80,4.8|2.17.1,3.87,8.54,6.18|6.56,4.9,5.20,8.4,5.20,1.49,5.40,5.100.3,5.100.3,5.54|4.40,4.14,3.8,8.2,1.20.2,5.20.2,8.2.2,5.40,8.2","43112240000443344213333433","0,309"],
    499: ["65,7,66,5,67,6,68,2,69,2,73,6,74,5,75,7,76,5,77,6,81,5,82,7,83,2,85,2,86,2,90,5,91,6,92,7,93,4,131,6","8.18,2.47,6.4,3.22|2.25,7.18,5.1,4.87,4.46,7.31,7.4|7.16,5.70,6.65,6.1,3.36|8.15,4.101,4.81,4.5|8.24,8.37,5.5,1.67,3.88,3.88.1,3.22.1","41011113233243402144410022","401,201"],
    500: ["523,6,524,5,586,6","7.37,5.100,6.93,8.14,7.19|8.20,6.91,6.1,5.42,6.1,5.41,2.20|8.14,5.41,6.1,7.3,1.40,5.2,3.57.1,1.100.1|2.21,6.3,5.74,8.28|2.14,5.47,6.3,5.78,6.2,1.17","03411004111133440222221023244","200,106"],
    999: ["773,2,1755,1","7.81,2.9,2.3,8.2.2,6.40.2,8.4,3.95|2.15,5.36,5.23.1,5.3.1,8.2,7.69,3.38,3.19|8.36,1.47,8.1,8.1|2.22,2.10,8.29,8.2,3.38,8.1,7.7,3.19,3.95,3.13|8.41,2.7,1.47,8.3,6.24,1.55,7.35,7.51,1.1","304113022401340444424111213343330303","201,200"]
  };
  function tuneEndlessLevel(Logic, level) {
    var D = root.HamsterDifficulty || (typeof require === 'function' ? require('./difficulty.js') : null);
    if (!D) return null;
    var enc = TUNED[level.id];
    var out = null;
    if (enc) out = D.decodeQueue(level, enc);
    else { var r = D.tuneEndless(level, { budget: 6, T: 12 }); if (r) out = r.lv; }
    if (!out || !testReplay(Logic, out).ok || !Logic.replay(out).ok) return null;
    return out;
  }

  function getLevel(id) {
    var num = Number(id);
    if (!isFinite(num) || num <= 200) return null;
    return build(Math.floor(num));
  }

  return {
    getLevel: getLevel,
    makeLevel: getLevel,
    paceFor: paceFor,
    sizeFor: sizeFor,
    templateCount: MASTER_ARTS.length,
    templateNames: MASTER_ARTS.map(function (a) { return a.name; }),
    _arts: MASTER_ARTS
  };
});
