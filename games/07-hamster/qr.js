/**
 * Lightweight self-contained ISO/IEC 18004 QR Code generator (Byte mode, ECC Level M, Versions 1-6).
 * Zero external dependencies. Renders crisp scannable QR codes onto HTML5 Canvas for iPhone Camera & WeChat.
 */
(function (root) {
  'use strict';
  var EXP = new Array(512);
  var LOG = new Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecCount) {
    var gen = rsGenerator(ecCount);
    var res = data.slice();
    for (var i = 0; i < ecCount; i++) res.push(0);
    for (var j = 0; j < data.length; j++) {
      var coef = res[j];
      if (coef !== 0) {
        for (var k = 0; k < gen.length; k++) {
          res[j + k] ^= gfMul(gen[k], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version specs for ECC Level M: [ver, size, dataCodewords, ecPerBlock, blocks, alignPositions]
  var SPECS = [
    { ver: 1, size: 21, totalData: 16, ecPerBlock: 10, blocks: 1, align: [] },
    { ver: 2, size: 25, totalData: 28, ecPerBlock: 16, blocks: 1, align: [6, 18] },
    { ver: 3, size: 29, totalData: 44, ecPerBlock: 26, blocks: 1, align: [6, 22] },
    { ver: 4, size: 33, totalData: 64, ecPerBlock: 18, blocks: 2, align: [6, 26] },
    { ver: 5, size: 37, totalData: 86, ecPerBlock: 24, blocks: 2, align: [6, 30] },
    { ver: 6, size: 41, totalData: 108, ecPerBlock: 16, blocks: 4, align: [6, 34] }
  ];

  function toUtf8Bytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function buildCodewords(bytes, spec) {
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    pushBits(0x4, 4); // Byte mode
    pushBits(bytes.length, 8);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    var maxBits = spec.totalData * 8;
    var term = Math.min(4, maxBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);
    var data = [];
    for (var j = 0; j < bits.length; j += 8) {
      var b = 0;
      for (var k = 0; k < 8; k++) b = (b << 1) | bits[j + k];
      data.push(b);
    }
    var pad = [0xec, 0x11];
    var pi = 0;
    while (data.length < spec.totalData) {
      data.push(pad[pi % 2]);
      pi++;
    }
    // Split into blocks (for V1-V6 Level M, all blocks are equal length!)
    var blockLen = spec.totalData / spec.blocks;
    var dataBlocks = [];
    var ecBlocks = [];
    for (var bi = 0; bi < spec.blocks; bi++) {
      var slice = data.slice(bi * blockLen, (bi + 1) * blockLen);
      dataBlocks.push(slice);
      ecBlocks.push(rsRemainder(slice, spec.ecPerBlock));
    }
    var interleaved = [];
    for (var d = 0; d < blockLen; d++) {
      for (var b1 = 0; b1 < spec.blocks; b1++) interleaved.push(dataBlocks[b1][d]);
    }
    for (var e = 0; e < spec.ecPerBlock; e++) {
      for (var b2 = 0; b2 < spec.blocks; b2++) interleaved.push(ecBlocks[b2][e]);
    }
    return interleaved;
  }

  function formatBits(mask) {
    // ECC Level M = 00, format = (00 << 3) | mask
    var data = mask & 7;
    var rem = data << 10;
    var gen = 0x537;
    for (var i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= gen << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function makeMatrix(text) {
    var bytes = toUtf8Bytes(String(text || ''));
    var spec = null;
    for (var s = 0; s < SPECS.length; s++) {
      if (bytes.length + 2 <= SPECS[s].totalData) { spec = SPECS[s]; break; }
    }
    if (!spec) spec = SPECS[SPECS.length - 1];
    var N = spec.size;
    var mat = [];
    var isFunc = [];
    for (var r = 0; r < N; r++) {
      mat.push(new Array(N).fill(0));
      isFunc.push(new Array(N).fill(false));
    }
    function setFunc(r, c, val) {
      if (r < 0 || c < 0 || r >= N || c >= N) return;
      mat[r][c] = val ? 1 : 0;
      isFunc[r][c] = true;
    }
    function finder(r0, c0) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var rr = r0 + dr, cc = c0 + dc;
          if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue;
          var on = (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(rr, cc, on);
        }
      }
    }
    finder(0, 0);
    finder(0, N - 7);
    finder(N - 7, 0);
    // Timing patterns
    for (var t = 8; t < N - 8; t++) {
      setFunc(6, t, t % 2 === 0);
      setFunc(t, 6, t % 2 === 0);
    }
    // Alignment patterns
    var pos = spec.align;
    for (var ai = 0; ai < pos.length; ai++) {
      for (var aj = 0; aj < pos.length; aj++) {
        var ar = pos[ai], ac = pos[aj];
        if ((ar === 6 && ac === 6) || (ar === 6 && ac === N - 7) || (ar === N - 7 && ac === 6)) continue;
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            var d = Math.max(Math.abs(dr), Math.abs(dc));
            setFunc(ar + dr, ac + dc, d !== 1);
          }
        }
      }
    }
    // Dark module + reserve format areas
    setFunc(N - 8, 8, 1);
    for (var f = 0; f < 9; f++) {
      if (f !== 6) { setFunc(8, f, 0); setFunc(f, 8, 0); }
    }
    for (var f2 = 0; f2 < 8; f2++) {
      setFunc(8, N - 1 - f2, 0);
      setFunc(N - 1 - f2, 8, 0);
    }

    // Place data bits (mask 0: (r + c) % 2 === 0)
    var codewords = buildCodewords(bytes, spec);
    var bitIdx = 0;
    var totalBits = codewords.length * 8;
    var up = true;
    for (var col = N - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < N; step++) {
        var row = up ? (N - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var cc2 = col - dx;
          if (isFunc[row][cc2]) continue;
          var bit = 0;
          if (bitIdx < totalBits) {
            bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          if ((row + cc2) % 2 === 0) bit ^= 1; // mask 0
          mat[row][cc2] = bit;
        }
      }
      up = !up;
    }

    // Write format info for mask 0
    var fmt = formatBits(0);
    for (var i = 0; i <= 5; i++) setFunc(8, i, (fmt >> (14 - i)) & 1);
    setFunc(8, 7, (fmt >> 8) & 1);
    setFunc(8, 8, (fmt >> 7) & 1);
    setFunc(7, 8, (fmt >> 6) & 1);
    for (var i2 = 9; i2 < 15; i2++) setFunc(14 - i2, 8, (fmt >> (14 - i2)) & 1);
    for (var j1 = 0; j1 < 8; j1++) setFunc(8, N - 1 - j1, (fmt >> j1) & 1);
    for (var j2 = 0; j2 < 7; j2++) setFunc(N - 7 + j2, 8, (fmt >> (14 - j2)) & 1);
    setFunc(N - 8, 8, 1);

    return mat;
  }

  function drawQR(ctx, text, x, y, size, darkColor, lightColor) {
    var mat = makeMatrix(text);
    var N = mat.length;
    var quiet = 2;
    var total = N + quiet * 2;
    var cell = size / total;
    ctx.save();
    ctx.fillStyle = lightColor || '#FFFFFF';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = darkColor || '#1E1108';
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        if (mat[r][c]) {
          ctx.fillRect(
            Math.floor(x + (c + quiet) * cell),
            Math.floor(y + (r + quiet) * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
    ctx.restore();
    return mat;
  }

  root.HamsterQR = { makeMatrix: makeMatrix, draw: drawQR };
})(typeof globalThis !== 'undefined' ? globalThis : window);
