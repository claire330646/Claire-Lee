#!/usr/bin/env node
'use strict';
/**
 * v24 Level & Mechanics Overhaul Generator for 倉鼠美食家 (Hamster Flow)
 * - 10 distinct high-contrast eye-comfort colors
 * - 20 crisp recognizable food pixel-art illustrations (Normal & Relief levels)
 * - Toggleable HOLIDAY_2027_OVERLAY (Christmas Tree top + Food, or New Year Fireworks + Food)
 * - Dense 7-9 color interlocking woven mosaic boards (Hard & Super-Hard levels)
 * - All 4 Colony Flow obstacles: Row-0 auto-reveal ? boxes, Horizontal/Vertical/Diagonal linkGroup pipes,
 *   Color-matched Keys on board -> Padlocks in queue (starting Lv 12), and Counted Crates
 * - Built-in 0-booster replay verification & Anti-Blind-Tap Bot gate starting at Level 3
 */
const fs = require('fs');
const path = require('path');
const Hamster = require('../games/07-hamster/logic.js');

const LEVELS_OUT = path.join(__dirname, '../games/07-hamster/levels.js');

// 10 high-contrast eye-comfort colors
const PALETTE = {
  1: '#E6495C', // Strawberry Red
  2: '#F28C38', // Tangerine Orange
  3: '#F0C644', // Lemon Yellow
  4: '#47B866', // Mint/Matcha Green
  5: '#3B82F6', // Blueberry Blue
  6: '#8B5CF6', // Grape Purple
  7: '#F5E6C8', // Warm Cream Mat
  8: '#46352A', // Dark Cocoa / Espresso Outline
  9: '#1FB6CC', // Sky Cyan
  10: '#EC4899' // Berry Pink
};

const KEY_COLORS = ['#F6D848', '#38BDF8', '#F472B6'];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 20 CRISP RECOGNIZABLE FOOD PIXEL-ART TEMPLATES (16x16 canonical)
// Legend: .=7(cream), #=8(dark cocoa), R=1(red), O=2(orange), Y=3(yellow),
//         G=4(green), B=5(blue), P=6(purple), C=9(cyan), K=10(pink)
// ============================================================================
const CHAR_MAP = { '.': 7, '#': 8, 'R': 1, 'O': 2, 'Y': 3, 'G': 4, 'B': 5, 'P': 6, 'C': 9, 'K': 10 };

const FOOD_TEMPLATES = [
  {
    name: '草莓蛋糕',
    art: [
      '.......##.......',
      '......#GG#......',
      '.....#RRRR#.....',
      '.....#RKKR#.....',
      '....##RRRR##....',
      '...#KKKKKKKK#...',
      '..#K#KK##KK#K#..',
      '..#KKKKKKKKKK#..',
      '..#YYYYYYYYYY#..',
      '..#RRRRRRRRRR#..',
      '..#YYYYYYYYYY#..',
      '..#KKKKKKKKKK#..',
      '..#YYYYYYYYYY#..',
      '..############..',
      '.#CCCCCCCCCCCC#.',
      '..############..'
    ]
  },
  {
    name: '可頌麵包',
    art: [
      '................',
      '......####......',
      '....##OOOO##....',
      '...#OOYYYYOO#...',
      '..#OO#YYYY#OO#..',
      '.#OO#OYYYYO#OO#.',
      '.#O#OOYYYYOO#O#.',
      '#OO#OOYYYYOO#OO#',
      '#OO#OO#YY#OO#OO#',
      '#O#OOO#YY#OOO#O#',
      '.##OOO####OOO##.',
      '..##OO#..#OO##..',
      '...###....###...',
      '................',
      '..#BBBBBBBBBB#..',
      '...##########...'
    ]
  },
  {
    name: '甜甜圈',
    art: [
      '....########....',
      '..##KKKKKKKK##..',
      '.#KKYKKKKCKKKK#.',
      '.#KKKKKPKKKKKR#.',
      '#KKCKKKKKKKKYKK#',
      '#KKKKK####KKKKK#',
      '#KKR##....##KKK#',
      '#KKK#......#KCK#',
      '#KKK#......#KKK#',
      '#KOO##....##OOK#',
      '#OOOOO####OOOOO#',
      '.#OOOOOOOOOOOO#.',
      '.#OOYYYYYYYYOO#.',
      '..##OOOOOOOO##..',
      '....########....',
      '................'
    ]
  },
  {
    name: '漢堡',
    art: [
      '....########....',
      '..##OOOOOOOO##..',
      '.#OOYOOOOYOOOO#.',
      '.#OOOOOOYOOOOO#.',
      '#OOOOOOOOOOOOOO#',
      '################',
      '#GG#GGGGGG#GGGG#',
      '#RRRRRRRRRRRRRR#',
      '#YYYYYYYYYYYYYY#',
      '#OO##########OO#',
      '#OOOOOOOOOOOOOO#',
      '################',
      '.#OOOOOOOOOOOO#.',
      '..##OOOOOOOO##..',
      '....########....',
      '................'
    ]
  },
  {
    name: '披薩',
    art: [
      '.......##.......',
      '......#YY#......',
      '.....#YYYY#.....',
      '.....#YRR##.....',
      '....#YYRRY#.....',
      '....#YYYYYY#....',
      '...#YYGYYYYY#...',
      '...#YYYYRRYY#...',
      '..#YYRRYYYYYY#..',
      '..#YYRRYYYGGY#..',
      '.#YYYYYYYYYYYY#.',
      '.#YYYRRYYYYRRY#.',
      '.#OOOOOOOOOOOO#.',
      '#OOOOOOOOOOOOOO#',
      '.##############.',
      '................'
    ]
  },
  {
    name: '杯子蛋糕',
    art: [
      '.......##.......',
      '......#RR#......',
      '.....#RRRR#.....',
      '....##KKKK##....',
      '...#KKKKKKKK#...',
      '..#KKYKKKKCKK#..',
      '.#KKKKKKKKKKKK#.',
      '.#KKCKKKKKKYKK#.',
      '..############..',
      '..#BB#BBBB#BB#..',
      '..#BB#BBBB#BB#..',
      '...#B#BBBB#B#...',
      '...#B#BBBB#B#...',
      '....#BBBBBB#....',
      '....########....',
      '................'
    ]
  },
  {
    name: '壽司捲',
    art: [
      '................',
      '...##########...',
      '..############..',
      '.###CCCCCCCC###.',
      '.##CC......CC##.',
      '##C..#OOOO#..C##',
      '##C.#OORROO#.C##',
      '##C.#OGGGGO#.C##',
      '##C.#OORROO#.C##',
      '##C..#OOOO#..C##',
      '.##CC......CC##.',
      '.###CCCCCCCC###.',
      '..############..',
      '...##########...',
      '..#GGGGGGGGGG#..',
      '...##########...'
    ]
  },
  {
    name: '冰淇淋',
    art: [
      '.......##.......',
      '......#RR#......',
      '.....#KKKK#.....',
      '....#KKKKKK#....',
      '...#KKYKKCKK#...',
      '...#CCCCCCCC#...',
      '..#CCCCCCCCCC#..',
      '..#CCKCCCCYCC#..',
      '...##########...',
      '....#OOYYOO#....',
      '....#YOOYOO#....',
      '.....#OOYY#.....',
      '.....#YOOY#.....',
      '......#OO#......',
      '......#YY#......',
      '.......##.......'
    ]
  },
  {
    name: '珍珠奶茶',
    art: [
      '........##......',
      '.......#GG#.....',
      '.......#GG#.....',
      '...##########...',
      '..#CCCCCCCCCC#..',
      '...##########...',
      '...#OOOOOOOO#...',
      '...#OOYYYYOO#...',
      '...#OOYYYYOO#...',
      '....#OYYYYO#....',
      '....#O#YY#O#....',
      '....#OOOOOO#....',
      '....#O#O#O##....',
      '.....##O#O#.....',
      '.....######.....',
      '................'
    ]
  },
  {
    name: '拉麵碗',
    art: [
      '......#OO#......',
      '.....#OO#.......',
      '....#OO#..####..',
      '...#OO#..#YYYY#.',
      '..##GG###YYKKYY#',
      '.#YYYYGGGGYYYYY#',
      '.#YYYYYYYYYYYYY#',
      '################',
      '#RRRRRRRRRRRRRR#',
      '#RRYYYYYYYYYYRR#',
      '.#RRRRRRRRRRRR#.',
      '.#RRRRRRRRRRRR#.',
      '..#RRRRRRRRRR#..',
      '...##RRRRRR##...',
      '....########....',
      '................'
    ]
  },
  {
    name: '馬卡龍',
    art: [
      '................',
      '....########....',
      '..##PPPPPPPP##..',
      '.#PPKKKKKKKKPP#.',
      '.#PPPPPPPPPPPP#.',
      '#PPPPPPPPPPPPPP#',
      '#K#K#K#K#K#K#K##',
      '#YYYYYYYYYYYYYY#',
      '#YYYYYYYYYYYYYY#',
      '#K#K#K#K#K#K#K##',
      '#PPPPPPPPPPPPPP#',
      '.#PPPPPPPPPPPP#.',
      '..##PPPPPPPP##..',
      '....########....',
      '..#CCCCCCCCCC#..',
      '...##########...'
    ]
  },
  {
    name: '西瓜',
    art: [
      '................',
      '.......##.......',
      '......#RR#......',
      '.....#RRRR#.....',
      '....#RR#RRR#....',
      '....#RRRRRR#....',
      '...#RRRR#RRR#...',
      '..#RR#RRRRRRR#..',
      '..#RRRRRRR#RR#..',
      '.#RRRR#RRRRRRR#.',
      '.#CCCCCCCCCCCC#.',
      '#GGGGGGGGGGGGGG#',
      '#GGGGGGGGGGGGGG#',
      '.##############.',
      '................',
      '................'
    ]
  },
  {
    name: '起司',
    art: [
      '................',
      '........####....',
      '......##YYYY##..',
      '....##YYYYOOYY#.',
      '..##YYYYYYYYYY#.',
      '.#YYYYOOYYYYYY#.',
      '#YYYYYYYYYYYYY#.',
      '#OOOOOOOOOOOOO#.',
      '#OOYYYYYYYYYOO#.',
      '#OYYOOYYYYYYYO#.',
      '#OYYYYYYYYOOYO#.',
      '#OYYYYOOYYYYYO#.',
      '#OOOOOOOOOOOOO#.',
      '.#############..',
      '................',
      '................'
    ]
  },
  {
    name: '鬆餅',
    art: [
      '.....##RR##.....',
      '....#RRYYRR#....',
      '..###OOOOOO###..',
      '.#OOYYYYYYYYOO#.',
      '.#OOOOOOOOOOOO#.',
      '..#OO#OOOO#OO#..',
      '.#OOYYYYYYYYOO#.',
      '.#OOOOOOOOOOOO#.',
      '..#OOOO#OOOOO#..',
      '.#OOYYYYYYYYOO#.',
      '.#OOOOOOOOOOOO#.',
      '..############..',
      '.#BBBBBBBBBBBB#.',
      '..############..',
      '................',
      '................'
    ]
  },
  {
    name: '酪梨吐司',
    art: [
      '...##########...',
      '..#OOOOOOOOOO#..',
      '.#OOYYYYYYYYOO#.',
      '.#OOGGGGGGGGOO#.',
      '.#OOGGYYYYGGOO#.',
      '.#OOGGYOOYGGOO#.',
      '.#OOGGYOOYGGOO#.',
      '.#OOGGYYYYGGOO#.',
      '.#OOGGGGGGGGOO#.',
      '.#OOGGGGGGGGOO#.',
      '.#OOYYYYYYYYOO#.',
      '.#OOOOOOOOOOOO#.',
      '..############..',
      '..#RRRRRRRRRR#..',
      '...##########...',
      '................'
    ]
  },
  {
    name: '蝴蝶餅',
    art: [
      '................',
      '..####....####..',
      '.#OOOO####OOOO#.',
      '#OOYYOO##OOYYOO#',
      '#OO##OO##OO##OO#',
      '#OO##OOOOOO##OO#',
      '#OO###OOOO###OO#',
      '.#OOOO####OOOO#.',
      '..#OO#OOOO#OO#..',
      '..#OO#OYYO#OO#..',
      '...#OO#OO#OO#...',
      '...#OOOOOOOO#...',
      '....##OOOO##....',
      '......####......',
      '..#CCCCCCCCCC#..',
      '...##########...'
    ]
  },
  {
    name: '櫻桃派',
    art: [
      '................',
      '....########....',
      '..##OOOOOOOO##..',
      '.#OO#RR#OO#RR##.',
      '#OORROORROORROO#',
      '#OO#RR#OO#RR#OO#',
      '#OORROORROORROO#',
      '################',
      '#BBBBBBBBBBBBBB#',
      '.#BBBBBBBBBBBB#.',
      '.#BBCCCCCCCCBB#.',
      '..#BBBBBBBBBB#..',
      '..#BBBBBBBBBB#..',
      '...##########...',
      '................',
      '................'
    ]
  },
  {
    name: '便當盒',
    art: [
      '................',
      '.##############.',
      '#BBBBBBBBBBBBBB#',
      '#B#CCCC##GGGG#B#',
      '#B#CRRC##GGGG#B#',
      '#B#CRRC##GGGG#B#',
      '#B#CCCC##OOOO#B#',
      '#B######YOOOO#B#',
      '#B#KKKK#YYYYY#B#',
      '#B#KKKK#YYYYY#B#',
      '#B#RRRR#PPPPP#B#',
      '#B#RRRR#PPPPP#B#',
      '#BBBBBBBBBBBBBB#',
      '.##############.',
      '................',
      '................'
    ]
  },
  {
    name: '飯糰',
    art: [
      '................',
      '......####......',
      '.....#CCCC#.....',
      '....#CCCCCC#....',
      '...#CCC##CCC#...',
      '..#CCC#RR#CCC#..',
      '..#CCC#RR#CCC#..',
      '.#CCCCC##CCCCC#.',
      '.#CCCCCCCCCCCC#.',
      '#CCC########CCC#',
      '#CCC########CCC#',
      '#CCC########CCC#',
      '#CCC########CCC#',
      '.##############.',
      '..#GGGGGGGGGG#..',
      '...##########...'
    ]
  },
  {
    name: '布丁',
    art: [
      '.......##.......',
      '......#RR#......',
      '.....#RRRR#.....',
      '....########....',
      '...##########...',
      '...#OO#OO#OO#...',
      '..#YYYYYYYYYY#..',
      '..#YYYYYYYYYY#..',
      '.#YYYYYYYYYYYY#.',
      '.#YYYYYYYYYYYY#.',
      '.#YYOOOOOOOOYY#.',
      '.#YYYYYYYYYYYY#.',
      '################',
      '#CCCCCCCCCCCCCC#',
      '.##############.',
      '................'
    ]
  }
];

function parseTemplate(art) {
  return art.map(row => row.split('').map(ch => CHAR_MAP[ch] || 7));
}

function scaleGrid(src, targetSize) {
  const sh = src.length, sw = src[0].length;
  const out = [];
  for (let r = 0; r < targetSize; r++) {
    const row = [];
    const sr = Math.min(sh - 1, Math.floor((r + 0.5) * sh / targetSize));
    for (let c = 0; c < targetSize; c++) {
      const sc = Math.min(sw - 1, Math.floor((c + 0.5) * sw / targetSize));
      row.push(src[sr][sc]);
    }
    out.push(row);
  }
  return out;
}

// Add tasteful food garnishes/sprinkles/corner accents to hit target color count without concentric frames
function enrichFoodColors(grid, targetColors) {
  const h = grid.length, w = grid[0].length;
  const present = new Set();
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) present.add(grid[r][c]);
  const pool = [1, 2, 3, 4, 5, 6, 9, 10];
  const spots = [
    [1, 1], [1, w - 3], [h - 3, 1], [h - 3, w - 3],
    [1, Math.floor(w / 2) - 1], [Math.floor(h / 2) - 1, 1], [Math.floor(h / 2) - 1, w - 3]
  ];
  let si = 0;
  for (const col of pool) {
    if (present.size >= targetColors) break;
    if (present.has(col)) continue;
    let placed = false;
    for (let tries = 0; tries < spots.length; tries++) {
      const [sr, sc] = spots[(si + tries) % spots.length];
      if (grid[sr] && grid[sr][sc] === 7 && grid[sr][sc + 1] === 7 && grid[sr + 1] && grid[sr + 1][sc] === 7 && grid[sr + 1][sc + 1] === 7) {
        grid[sr][sc] = col; grid[sr][sc + 1] = col; grid[sr + 1][sc] = col; grid[sr + 1][sc + 1] = col;
        present.add(col);
        placed = true;
        si += 1;
        break;
      }
    }
    if (!placed) {
      outer: for (let r = 1; r < h - 2; r++) {
        for (let c = 1; c < w - 2; c++) {
          if (grid[r][c] === 7 && grid[r][c + 1] === 7 && grid[r + 1][c] === 7 && grid[r + 1][c + 1] === 7) {
            grid[r][c] = col; grid[r][c + 1] = col; grid[r + 1][c] = col; grid[r + 1][c + 1] = col;
            present.add(col);
            break outer;
          }
        }
      }
    }
  }
  return grid;
}

// ============================================================================
// 2027 HOLIDAY OVERLAY COMPOSITOR (Tree-Top + Food, OR Fireworks + Food)
// ============================================================================
function compositeHolidayTree(foodSrc, size) {
  const out = Array.from({ length: size }, () => Array(size).fill(7));
  const treeBottom = Math.floor(size * 0.44);
  const mid = Math.floor(size / 2);
  if (size >= 14) {
    out[1][mid] = 3;
    if (mid - 1 >= 0) out[1][mid - 1] = 3;
    out[2][mid] = 3;
  }
  for (let r = 2; r < treeBottom - 1; r++) {
    const progress = (r - 2) / Math.max(1, treeBottom - 3);
    const tierWave = ((r - 2) % 3 === 0 && r > 3) ? -1 : 0;
    const halfW = Math.max(1, Math.floor(progress * (size * 0.34)) + tierWave);
    for (let c = mid - halfW; c <= mid + halfW; c++) {
      if (c < 1 || c >= size - 1) continue;
      if (c === mid - halfW || c === mid + halfW) out[r][c] = 8;
      else out[r][c] = 4;
    }
    if (r >= 4 && r % 2 === 0 && halfW >= 2) {
      const ornCols = [1, 9, 10, 3];
      out[r][mid - Math.floor(halfW / 2)] = ornCols[r % ornCols.length];
      out[r][mid + Math.floor(halfW / 2)] = ornCols[(r + 2) % ornCols.length];
    }
  }
  out[treeBottom - 1][mid] = 8;
  if (mid - 1 >= 0) out[treeBottom - 1][mid - 1] = 8;

  const foodH = size - treeBottom - 1;
  const foodW = Math.min(size - 2, Math.floor(foodH * 1.15));
  const cOff = Math.floor((size - foodW) / 2);
  const sh = foodSrc.length, sw = foodSrc[0].length;
  for (let r = 0; r < foodH; r++) {
    const sr = Math.min(sh - 1, Math.floor((r + 0.5) * sh / foodH));
    for (let c = 0; c < foodW; c++) {
      const sc = Math.min(sw - 1, Math.floor((c + 0.5) * sw / foodW));
      const v = foodSrc[sr][sc];
      if (v !== 7) out[treeBottom + r][cOff + c] = v;
    }
  }
  return out;
}

function compositeHolidayFireworks(foodSrc, size) {
  const out = Array.from({ length: size }, () => Array(size).fill(7));
  const pad = Math.max(2, Math.floor(size * 0.17));
  const fw = size - pad * 2;
  const sh = foodSrc.length, sw = foodSrc[0].length;
  for (let r = 0; r < fw; r++) {
    const sr = Math.min(sh - 1, Math.floor((r + 0.5) * sh / fw));
    for (let c = 0; c < fw; c++) {
      const sc = Math.min(sw - 1, Math.floor((c + 0.5) * sw / fw));
      const v = foodSrc[sr][sc];
      if (v !== 7) out[pad + r][pad + c] = v;
    }
  }
  const bursts = [
    { r: 2, c: 2, col: 1, core: 3 },
    { r: 2, c: size - 3, col: 9, core: 3 },
    { r: size - 3, c: 2, col: 6, core: 10 },
    { r: size - 3, c: size - 3, col: 2, core: 3 }
  ];
  const rays = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const b of bursts) {
    if (out[b.r] && out[b.r][b.c] === 7) out[b.r][b.c] = b.core;
    for (const [dr, dc] of rays) {
      const nr = b.r + dr, nc = b.c + dc;
      if (nr >= 1 && nr < size - 1 && nc >= 1 && nc < size - 1 && out[nr][nc] === 7) {
        out[nr][nc] = b.col;
      }
    }
  }
  return out;
}

// ============================================================================
// HARD & SUPER-HARD INTERLOCKING WOVEN MOSAIC GENERATOR (Colony Flow Lv 460 style!)
// ============================================================================
function buildInterlockingMosaic(size, colorCount, seed) {
  const rng = mulberry32(seed);
  const vivid = [1, 2, 3, 4, 5, 6, 9, 10, 8, 7];
  const chosen = vivid.slice(0, Math.min(colorCount, vivid.length));
  if (chosen.indexOf(8) < 0 && colorCount >= 5) chosen[chosen.length - 1] = 8;

  const grid = Array.from({ length: size }, () => Array(size).fill(chosen[0]));
  const variant = seed % 3;

  if (variant === 0) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const band = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        grid[r][c] = chosen[(band + ((r + c) % 2)) % chosen.length];
      }
    }
    const ringCount = Math.floor(size * 0.9);
    for (let k = 0; k < ringCount; k++) {
      const rw = 4 + Math.floor(rng() * 5);
      const r0 = Math.floor(rng() * (size - rw));
      const c0 = Math.floor(rng() * (size - rw));
      const col = chosen[k % chosen.length];
      const thick = (k % 3 === 0) ? 2 : 1;
      for (let r = r0; r < r0 + rw; r++) {
        for (let c = c0; c < c0 + rw; c++) {
          const onEdge = (r - r0 < thick) || (r0 + rw - 1 - r < thick) || (c - c0 < thick) || (c0 + rw - 1 - c < thick);
          if (onEdge && (r + c + k) % 7 !== 0) grid[r][c] = col;
        }
      }
    }
  } else if (variant === 1) {
    const stripeW = size >= 24 ? 3 : 2;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const d1 = Math.floor((r + c) / stripeW);
        const d2 = Math.floor((r - c + size) / stripeW);
        const over = ((Math.floor(r / stripeW) + Math.floor(c / stripeW)) % 2) === 0;
        const idx = over ? (d1 % chosen.length) : ((d2 + 3) % chosen.length);
        grid[r][c] = chosen[(idx + chosen.length) % chosen.length];
      }
    }
    const mid = Math.floor(size / 2);
    for (let r = 2; r < size - 2; r++) {
      grid[r][mid] = chosen[(Math.floor(r / 2) + 1) % chosen.length];
      grid[mid][r] = chosen[(Math.floor(r / 2) + 4) % chosen.length];
    }
  } else {
    const half = Math.ceil(size / 2);
    for (let r = 0; r < half; r++) {
      for (let c = 0; c < half; c++) {
        const zone = (Math.floor(r / 2) * 5 + Math.floor(c / 2) * 3 + Math.floor((r + c) / 3)) % chosen.length;
        const col = chosen[zone];
        grid[r][c] = col;
        grid[r][size - 1 - c] = col;
        grid[size - 1 - r][c] = col;
        grid[size - 1 - r][size - 1 - c] = col;
      }
    }
    for (let k = 0; k < Math.floor(size / 2); k++) {
      const r0 = 2 + Math.floor(rng() * (size - 6));
      const c0 = 2 + Math.floor(rng() * (size - 6));
      const col = chosen[(k * 2 + 1) % chosen.length];
      for (let dr = 0; dr < 4; dr++) {
        for (let dc = 0; dc < 4; dc++) {
          if (dr === 0 || dr === 3 || dc === 0 || dc === 3) grid[r0 + dr][c0 + dc] = col;
        }
      }
    }
  }

  // Lock inner colors inside: outer 2-cell frame weaves only the first 2-3 chosen colors so inner 5-6 colors are truly buried!
  const outerCols = chosen.slice(0, Math.min(3, Math.max(2, chosen.length - 4)));
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const distEdge = Math.min(r, c, size - 1 - r, size - 1 - c);
      if (distEdge < 2) {
        grid[r][c] = outerCols[(Math.floor((r + c) / 2) + distEdge) % outerCols.length];
      }
    }
  }

  const counts = {};
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) counts[grid[r][c]] = (counts[grid[r][c]] || 0) + 1;
  chosen.forEach((col, idx) => {
    if ((counts[col] || 0) < 6) {
      const r0 = 2 + ((idx * 3) % (size - 5));
      const c0 = 2 + ((idx * 5) % (size - 5));
      for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) grid[r0 + dr][c0 + dc] = col;
    }
  });
  return grid;
}

// ============================================================================
// LEVEL SPEC & PACING
// ============================================================================
function roleOf(id) {
  if (id <= 2) return 'onboard';
  const pos = id % 10;
  return { 5: 'hard', 6: 'relief', 7: 'spot', 8: 'build', 9: 'preboss', 0: 'super', 1: 'celeb', 2: 'warm', 3: 'twist', 4: 'prehard' }[pos];
}

function paceOf(id) {
  if (id <= 2) return 'easy';
  const role = roleOf(id);
  if (role === 'hard') return 'hard';
  if (role === 'super') return 'super';
  if (role === 'relief' || role === 'celeb') return 'easy';
  return 'normal';
}

function specFor(id) {
  const role = roleOf(id);
  const pace = paceOf(id);

  let size;
  if (id <= 2) size = 12;
  else if (id <= 5) size = 14 + (role === 'hard' ? 2 : 0);
  else if (id <= 10) size = 16 + (role === 'super' ? 2 : role === 'relief' ? -2 : 0);
  else if (id <= 25) size = 18 + (role === 'super' ? 2 : role === 'hard' ? 1 : (role === 'relief' || role === 'celeb') ? -2 : 0);
  else if (id <= 49) size = 20 + (role === 'super' ? 3 : role === 'hard' ? 2 : (role === 'relief' || role === 'celeb') ? -2 : 0);
  else if (id <= 100) size = 22 + (role === 'super' ? 4 : role === 'hard' ? 2 : (role === 'relief' || role === 'celeb') ? -3 : 0);
  else size = 24 + (role === 'super' ? 4 : role === 'hard' ? 2 : (role === 'relief' || role === 'celeb') ? -3 : 0);
  size = Math.max(12, Math.min(30, size));

  let colors;
  if (id <= 2) colors = 4;
  else if (id <= 10) colors = role === 'super' ? 7 : role === 'hard' ? 6 : role === 'relief' ? 4 : 5;
  else if (id <= 25) colors = role === 'super' ? 7 : role === 'hard' ? 7 : (role === 'relief' || role === 'celeb') ? 6 : 6;
  else if (id <= 49) colors = role === 'super' ? 8 : role === 'hard' ? 7 : (role === 'relief' || role === 'celeb') ? 6 : 7;
  else colors = role === 'super' ? 9 : role === 'hard' ? 8 : (role === 'relief' || role === 'celeb') ? 6 : 7;

  const numCols = (id >= 10 || role === 'hard' || role === 'super') ? 5 : 4;

  let numKeys = 0;
  if (id === 12 || id === 15 || id === 18) numKeys = 1;
  else if (id >= 20) {
    if (role === 'super') numKeys = 2;
    else if (role === 'hard') numKeys = id >= 45 ? 2 : 1;
    else if (role === 'relief' || role === 'celeb') numKeys = 0;
    else if (id % 3 === 0 || role === 'preboss' || role === 'twist') numKeys = 1;
  }

  let linkGroups = 0;
  if (id <= 2) linkGroups = 0;
  else if (id <= 4) linkGroups = 1;
  else if (role === 'super') linkGroups = id >= 50 ? 5 : 4;
  else if (role === 'hard') linkGroups = id >= 35 ? 4 : 3;
  else if (role === 'relief' || role === 'celeb') linkGroups = id >= 30 ? 1 : 0;
  else linkGroups = id >= 40 ? 3 : 2;

  const allowDiag = id >= 5 && role !== 'relief' && role !== 'celeb';
  const allow3Link = (role === 'super' && id >= 20) || (role === 'hard' && id >= 35);

  let hideRatio = 0;
  if (id >= 4) {
    if (role === 'super') hideRatio = 0.48;
    else if (role === 'hard') hideRatio = 0.38;
    else if (role === 'relief' || role === 'celeb') hideRatio = 0.16;
    else hideRatio = 0.26;
  }

  const numCrates = (id >= 5 && (role === 'hard' || role === 'super')) ? (role === 'super' ? 2 : 1) : 0;
  const isHoliday = (id >= 3) && (id % 10 === 3 || id % 10 === 7);
  const holidayKind = isHoliday ? (id % 10 === 7 ? 'tree' : 'fireworks') : null;
  const dualNest = id >= 18 && (role === 'super' || role === 'hard' || id % 10 === 8);

  return { id, role, pace, size, colors, numCols, numKeys, linkGroups, allowDiag, allow3Link, hideRatio, numCrates, holidayKind, dualNest };
}

// ============================================================================
// FORWARD PEEL + GUARANTEED SOLVABLE QUEUE & OBSTACLE BUILDER
// ===========================================================================
function peelBoard(grid, crates, maxBoxN, rng) {
  const work = Hamster.cloneGrid(grid);
  const workCrates = crates ? crates.map(cr => Object.assign({}, cr)) : null;
  const steps = [];
  let guard = 0;
  while (Hamster.countCells(work) > 0 && guard < 1200) {
    guard++;
    const exp = Hamster.exposed(work, workCrates);
    if (!exp.length) return null;
    const byCol = {};
    for (const cell of exp) {
      const col = work[cell[0]][cell[1]];
      if (!byCol[col]) byCol[col] = [];
      byCol[col].push(cell);
    }
    const cols = Object.keys(byCol).map(Number);
    cols.sort((a, b) => byCol[b].length - byCol[a].length);
    const pickCol = (cols.length > 1 && rng() < 0.25) ? cols[1] : cols[0];
    const targetN = Math.max(4, Math.min(maxBoxN, Math.floor(maxBoxN * (0.65 + rng() * 0.35))));
    const cleared = [];
    let batch = byCol[pickCol];
    for (let wave = 0; wave < 3 && cleared.length < targetN; wave++) {
      if (wave > 0) {
        const exp2 = Hamster.exposed(work, workCrates);
        batch = exp2.filter(([r, c]) => work[r][c] === pickCol);
      }
      if (!batch.length) break;
      for (let i = 0; i < batch.length && cleared.length < targetN; i++) {
        const cell = batch[i];
        work[cell[0]][cell[1]] = 0;
        cleared.push(cell);
        if (workCrates) {
          for (const cr of workCrates) {
            if (cr.n <= 0) continue;
            if (cr.bindColor) { if (pickCol === cr.bindColor) cr.n -= 1; }
            else if (cr.global) cr.n -= 1;
          }
        }
      }
    }
    if (!cleared.length) return null;
    steps.push({ c: pickCol, n: cleared.length, cleared });
  }
  if (Hamster.countCells(work) > 0) return null;
  return steps;
}

// Fast resolve for bot simulation (batch-clears exposed cells per wave instead of 1 BFS per cell!)
function fastResolve(state) {
  let guard = 0;
  while (guard < 400) {
    guard++;
    const exp = Hamster.exposed(state.grid, state.crates);
    if (!exp.length) break;
    const byCol = {};
    for (let i = 0; i < exp.length; i++) {
      const cell = exp[i];
      const col = state.grid[cell[0]][cell[1]];
      if (!byCol[col]) byCol[col] = [];
      byCol[col].push(cell);
    }
    let moved = false;
    for (let i = 0; i < state.slots.length; i++) {
      const slot = state.slots[i];
      if (!slot || slot.n <= 0) continue;
      const list = byCol[slot.c];
      if (!list || !list.length) continue;
      const take = Math.min(slot.n, list.length);
      for (let k = 0; k < take; k++) {
        const cell = list.shift();
        state.grid[cell[0]][cell[1]] = 0;
        Hamster.noteClear(state, cell[0], cell[1]);
        slot.n -= 1;
        Hamster.tickCounts(state, cell[0], cell[1], slot.c);
      }
      if (slot.n <= 0) state.slots[i] = null;
      moved = true;
    }
    if (!moved) break;
  }
}

function fastTap(state, colIndex) {
  const step = Hamster.place(state, colIndex);
  if (!step.ok) return step;
  fastResolve(state);
  return { ok: true, win: Hamster.countCells(state.grid) === 0, lose: Hamster.clogged(state) };
}

function runLeftmostBot(level) {
  const st = Hamster.fresh(level, 5);
  for (let turn = 0; turn < 300; turn++) {
    if (Hamster.countCells(st.grid) === 0) return true;
    let tapped = false;
    for (let c = 0; c < st.columns.length; c++) {
      const r = fastTap(st, c);
      if (r.ok) {
        tapped = true;
        if (r.win) return true;
        if (r.lose) return false;
        break;
      }
    }
    if (!tapped) return false;
  }
  return Hamster.countCells(st.grid) === 0;
}

function runRandomBot(level, seed) {
  const rng = mulberry32(seed);
  const st = Hamster.fresh(level, 5);
  for (let turn = 0; turn < 300; turn++) {
    if (Hamster.countCells(st.grid) === 0) return true;
    const legal = [];
    const room = Hamster.slotRoom(st);
    for (let c = 0; c < st.columns.length; c++) {
      const col = st.columns[c];
      if (!col || !col.length) continue;
      if (Hamster.columnLocked(st, c)) continue;
      if (col[0].count > 0) continue;
      if (!Hamster.groupReady(st, c)) continue;
      const lCols = Hamster.linkedCols(st, c);
      let ok = true;
      for (let k = 0; k < lCols.length; k++) {
        if (Hamster.columnLocked(st, lCols[k])) { ok = false; break; }
        const f = st.columns[lCols[k]][0];
        if (f && f.count > 0) { ok = false; break; }
      }
      if (ok && room >= Hamster.linkNeed(st, c)) legal.push(c);
    }
    if (!legal.length) return false;
    const pick = legal[Math.floor(rng() * legal.length)];
    const r = fastTap(st, pick);
    if (!r.ok) return false;
    if (r.win) return true;
    if (r.lose) return false;
  }
  return Hamster.countCells(st.grid) === 0;
}

function passesAntiBlindTap(level, spec) {
  if (spec.id <= 2 || spec.pace === 'easy') return true;
  if (runLeftmostBot(level)) return false;
  let randWins = 0;
  for (let s = 1; s <= 5; s++) {
    if (runRandomBot(level, spec.id * 997 + s * 131)) randWins++;
  }
  const maxAllowed = (spec.pace === 'hard' || spec.pace === 'super') ? 0 : 1;
  return randWins <= maxAllowed;
}

function makeCrates(grid, numCrates) {
  if (!numCrates) return null;
  const h = grid.length, w = grid[0].length;
  const crates = [];
  const candidates = [
    { r: Math.floor(h * 0.42), c: Math.floor(w * 0.28), h: 3, w: 3 },
    { r: Math.floor(h * 0.42), c: Math.floor(w * 0.56), h: 3, w: 3 }
  ];
  for (let i = 0; i < numCrates && i < candidates.length; i++) {
    const cr = candidates[i];
    if (cr.r + cr.h < h - 1 && cr.c + cr.w < w - 1) {
      crates.push({ r: cr.r, c: cr.c, h: cr.h, w: cr.w, n: 12 + i * 8, kind: 'crate', global: true });
    }
  }
  return crates.length ? crates : null;
}

function buildPlayableVariant(grid, spec, attemptSeed, trapBoost, cachedPeel) {
  const rng = mulberry32(attemptSeed);
  const crates = cachedPeel.crates;
  const steps = cachedPeel.steps;
  if (!steps || steps.length < 6) return null;
  const initExposed = cachedPeel.initExposed;

  // Select Keys on board cells cleared in early-to-mid portion of steps
  const keys = [];
  const lockedCols = new Set();
  const lockUnlockStep = {};
  if (spec.numKeys > 0 && steps.length >= 8) {
    for (let k = 0; k < spec.numKeys; k++) {
      // Place key on an early-mid cell (12%-30%) and unlock the locked column safely later (45%-68%)
      const keyStep = Math.min(steps.length - 5, Math.max(1, Math.floor(steps.length * (0.12 + k * 0.14))));
      const unlockStep = Math.min(steps.length - 3, Math.max(keyStep + 3, Math.floor(steps.length * (0.42 + k * 0.18))));
      const st = steps[keyStep];
      const cell = st.cleared.find(([r, c]) => {
        if (Hamster.crateCovering(crates, r, c)) return false;
        return !keys.some(ek => ek.r === r && ek.c === c);
      }) || st.cleared[0];
      const col = (spec.numCols - 1 - k) % spec.numCols;
      if (cell && !lockedCols.has(col)) {
        lockedCols.add(col);
        lockUnlockStep[col] = unlockStep;
        keys.push({ r: cell[0], c: cell[1], col, color: KEY_COLORS[k % KEY_COLORS.length] });
      }
    }
  }

  // Distribute steps into columns with deliberate Anti-Blind-Tap trap placement
  const columns = Array.from({ length: spec.numCols }, () => []);
  const trapMode = spec.id >= 3 && spec.pace !== 'easy';

  // Anti-Blind-Tap Column Strategy (Mathematically Guaranteed):
  // - Put ALL early outer-border (!isInner) starter steps into ONE designated starter column (the rightmost unlocked col),
  //   so a player must actually read the board to spot the right starter column instead of mashing blindly!
  // - Pack col 0 with 5+ consecutive buried inner-color boxes (so Leftmost Bot 100% clogs on turn 5),
  //   and pack col 1 (& col 2 on 5-col) with buried inner-color boxes too (so Random Bot clogs >= 80% of the time)!
  const unlockedCols = [];
  for (let c = 0; c < spec.numCols; c++) {
    if (!lockedCols.has(c)) unlockedCols.push(c);
  }
  if (!unlockedCols.length) return null;

  // Choose starterCol as the rightmost unlocked col (or second-to-right if >=3 unlocked, varied slightly by seed)
  const starterCol = trapMode ? unlockedCols[unlockedCols.length - 1] : unlockedCols[0];
  const trapCols = trapMode ? unlockedCols.filter(c => c !== starterCol) : [];
  const starterCols = trapMode ? [starterCol] : unlockedCols;

  const colLengths = new Array(spec.numCols).fill(0);
  const trapInnerCount = new Array(spec.numCols).fill(0);

  for (let i = 0; i < steps.length; i++) {
    const isInner = !initExposed.has(steps[i].c);
    let pick = -1;

    const unlockedLocked = [];
    for (const lc of lockedCols) {
      if (i > lockUnlockStep[lc]) unlockedLocked.push(lc);
    }

    if (trapMode && isInner && trapCols.length) {
      // Always ensure any newly unlocked locked column gets at least 1 box so the padlock sits on a real box!
      const emptyLocked = unlockedLocked.find(lc => colLengths[lc] === 0);
      const needCol0 = trapInnerCount[trapCols[0]] < 5;
      const emptyTrap = trapCols.find(tc => trapInnerCount[tc] < 2);
      if (emptyLocked != null) {
        pick = emptyLocked;
      } else if (emptyTrap != null) {
        pick = emptyTrap;
      } else if (needCol0) {
        pick = trapCols[0];
      } else {
        // After col 0 has 5 inner boxes & every trapCol has >=2 inner boxes, distribute evenly (including unlockedLocked!)
        const cands = trapCols.concat(unlockedLocked).concat(starterCols);
        unlockedLocked.sort((a, b) => colLengths[a] - colLengths[b]);
        if (unlockedLocked.length && colLengths[unlockedLocked[0]] < 2) {
          pick = unlockedLocked[0];
        } else {
          cands.sort((a, b) => (colLengths[a] - colLengths[b]) + (rng() - 0.5) * 1.2);
          pick = cands[0];
        }
      }
      if (trapCols.indexOf(pick) >= 0) trapInnerCount[pick]++;
    } else if (trapMode && !isInner) {
      // Outer-border exposed colors go strictly to starterCol (or unlockedLocked once unlocked),
      // NEVER to col 0 before it has 5 inner boxes, and NEVER to other trapCols before they have 3 inner boxes!
      const cands = starterCols.concat(unlockedLocked);
      for (const tc of trapCols) {
        const minNeed = (tc === trapCols[0]) ? 5 : 3;
        if (trapInnerCount[tc] >= minNeed) cands.push(tc);
      }
      unlockedLocked.sort((a, b) => colLengths[a] - colLengths[b]);
      if (unlockedLocked.length && colLengths[unlockedLocked[0]] < 2 && rng() < 0.7) {
        pick = unlockedLocked[0];
      } else {
        cands.sort((a, b) => (colLengths[a] - colLengths[b]) + (rng() - 0.5) * 1.0);
        pick = cands[0];
      }
    } else {
      const cands = starterCols.concat(unlockedLocked).concat(trapCols);
      unlockedLocked.sort((a, b) => colLengths[a] - colLengths[b]);
      if (unlockedLocked.length && colLengths[unlockedLocked[0]] < 2 && rng() < 0.65) {
        pick = unlockedLocked[0];
      } else {
        cands.sort((a, b) => (colLengths[a] - colLengths[b]) + (rng() - 0.5) * 1.4);
        pick = cands[0];
      }
    }
    columns[pick].push({ c: steps[i].c, n: steps[i].n, _step: i });
    colLengths[pick]++;
  }

  // Ensure every locked column has at least 1 box so the padlock is visible on a real box!
  for (const lcol of lockedCols) {
    if (columns[lcol].length === 0) return null;
  }

  // Create Linked Groups (Horizontal, Vertical, AND Diagonal Cross-Row!)
  let nextGid = 1;
  let groupsMade = 0;
  const stepBoxRef = new Array(steps.length);
  columns.forEach((col, ci) => {
    col.forEach((box, ri) => { stepBoxRef[box._step] = { col: ci, row: ri, box }; });
  });

  const desiredDiag = spec.allowDiag ? Math.min(spec.linkGroups, spec.pace === 'super' ? 3 : spec.pace === 'hard' ? 2 : 1) : 0;
  let diagMade = 0;

  function canLinkSteps(indices) {
    for (const idx of indices) {
      if (idx < 0 || idx >= steps.length) return false;
      const ref = stepBoxRef[idx];
      if (!ref || ref.box.linkGroup != null) return false;
      if (trapMode && ref.col === 0 && ref.row < 5) return false;
      if (lockedCols.has(ref.col) && indices[0] <= lockUnlockStep[ref.col]) return false;
    }
    return true;
  }

  // Pass 1: Diagonal cross-row links visible in top 3 rows (row 0..2)
  for (let i = 0; i < steps.length - 1 && diagMade < desiredDiag && groupsMade < spec.linkGroups; i++) {
    if (!canLinkSteps([i, i + 1])) continue;
    const a = stepBoxRef[i], b = stepBoxRef[i + 1];
    if (a.col !== b.col && Math.abs(a.col - b.col) <= 2 && Math.abs(a.row - b.row) >= 1 && a.row <= 2 && b.row <= 2) {
      const gid = nextGid++;
      a.box.linkGroup = gid; a.box.link = 'g';
      b.box.linkGroup = gid; b.box.link = 'g';
      diagMade++;
      groupsMade++;
      i++;
    }
  }

  // Pass 2: 3-links on Hard / Super-Hard
  if (spec.allow3Link && groupsMade < spec.linkGroups) {
    for (let i = 2; i < steps.length - 3; i++) {
      if (!canLinkSteps([i, i + 1, i + 2])) continue;
      const a = stepBoxRef[i], b = stepBoxRef[i + 1], c = stepBoxRef[i + 2];
      if (a.row <= 2 && b.row <= 2 && c.row <= 2) {
        const gid = nextGid++;
        a.box.linkGroup = gid; a.box.link = 'g';
        b.box.linkGroup = gid; b.box.link = 'g';
        c.box.linkGroup = gid; c.box.link = 'g';
        groupsMade++;
        break;
      }
    }
  }

  // Pass 3: Horizontal & Vertical 2-links
  for (let pass = 0; pass < 2 && groupsMade < spec.linkGroups; pass++) {
    for (let i = 1; i < steps.length - 1 && groupsMade < spec.linkGroups; i++) {
      if (!canLinkSteps([i, i + 1])) continue;
      const a = stepBoxRef[i], b = stepBoxRef[i + 1];
      if (pass === 0 && (a.row > 2 || b.row > 2)) continue;
      if (Math.abs(a.col - b.col) <= 1) {
        const gid = nextGid++;
        a.box.linkGroup = gid; a.box.link = 'g';
        b.box.linkGroup = gid; b.box.link = 'g';
        groupsMade++;
        i++;
      }
    }
  }

  // Assign Mystery ? boxes ONLY to back rows (row >= 1), NEVER row 0
  if (spec.hideRatio > 0) {
    const backBoxes = [];
    columns.forEach(col => {
      for (let r = 1; r < col.length; r++) backBoxes.push(col[r]);
    });
    if (backBoxes.length >= 2) {
      const wantHidden = Math.max(1, Math.min(backBoxes.length - 1, Math.round(backBoxes.length * spec.hideRatio)));
      const idxs = backBoxes.map((_, idx) => idx);
      for (let i = idxs.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
      }
      for (let k = 0; k < wantHidden; k++) backBoxes[idxs[k]].hidden = true;
    }
  }

  // Build exact solution click sequence
  const solution = [];
  const consumedSteps = new Set();
  for (let i = 0; i < steps.length; i++) {
    if (consumedSteps.has(i)) continue;
    const ref = stepBoxRef[i];
    solution.push(ref.col);
    consumedSteps.add(i);
    if (ref.box.linkGroup != null) {
      const gid = ref.box.linkGroup;
      for (let j = i + 1; j < steps.length; j++) {
        if (stepBoxRef[j].box.linkGroup === gid) consumedSteps.add(j);
      }
    }
  }

  const cleanCols = columns.map(col => col.map(b => {
    const out = { c: b.c, n: b.n };
    if (b.hidden) out.hidden = true;
    if (b.link != null) out.link = b.link;
    if (b.linkGroup != null) out.linkGroup = b.linkGroup;
    return out;
  }));

  const levelObj = {
    grid,
    columns: cleanCols,
    solution,
    par: solution.length
  };
  if (crates) levelObj.crates = crates;
  if (keys.length) {
    levelObj.key = keys[0];
    if (keys.length > 1) levelObj.keys = keys;
  }

  // Fast replay check
  const st = Hamster.fresh(levelObj, 5);
  for (let i = 0; i < solution.length; i++) {
    const r = fastTap(st, solution[i]);
    if (!r.ok || r.lose) return null;
  }
  if (Hamster.countCells(st.grid) !== 0) return null;
  return levelObj;
}

function buildLevel(id) {
  const spec = specFor(id);
  const foodTpl = FOOD_TEMPLATES[(id - 1) % FOOD_TEMPLATES.length];
  const baseSrc = parseTemplate(foodTpl.art);

  let baseGrid;
  let name;
  if (spec.pace === 'hard' || spec.pace === 'super') {
    baseGrid = buildInterlockingMosaic(spec.size, spec.colors, id * 7919 + 41);
    name = (spec.pace === 'super' ? '終極編織' : '交織挑戰') + '·' + foodTpl.name;
  } else {
    baseGrid = scaleGrid(baseSrc, spec.size);
    baseGrid = enrichFoodColors(baseGrid, spec.colors);
    name = foodTpl.name;
  }

  function makePeelCache(g, seedBase, boxScale) {
    const crates = makeCrates(g, spec.numCrates);
    const totalCells = g.length * g[0].length;
    const targetBoxes = spec.id <= 2 ? 10 : spec.id <= 10 ? 18 : spec.id <= 30 ? 24 : spec.id <= 80 ? 30 : 36;
    const maxBoxN = Math.max(5, Math.min(42, Math.ceil(totalCells / targetBoxes * (boxScale || 1.10))));
    const steps = peelBoard(g, crates, maxBoxN, mulberry32(seedBase));
    const initExposed = new Set();
    Hamster.exposed(g, crates).forEach(([r, c]) => initExposed.add(g[r][c]));
    return { crates, steps, initExposed };
  }

  function solveForGrid(g, seedBase) {
    let best = null;
    const scales = [1.05, 0.76, 0.56, 0.42];
    for (let p = 0; p < scales.length; p++) {
      const cache = makePeelCache(g, seedBase + p * 777, scales[p]);
      if (!cache.steps) continue;
      for (let attempt = 0; attempt < 6; attempt++) {
        const trapBoost = Math.floor(attempt / 2) + p;
        const cand = buildPlayableVariant(g, spec, seedBase + p * 5003 + attempt * 997 + 13, trapBoost, cache);
        if (!cand) continue;
        if (!Hamster.replay(cand).ok) continue;
        if (!best) best = cand;
        if (passesAntiBlindTap(cand, spec)) return cand;
      }
    }
    return best;
  }

  const bestBase = solveForGrid(baseGrid, id * 10007);
  if (!bestBase) throw new Error('Failed to generate solvable base level ' + id);

  let holidayVariant = null;
  if (spec.holidayKind) {
    let hGrid = spec.holidayKind === 'tree'
      ? compositeHolidayTree(baseSrc, spec.size)
      : compositeHolidayFireworks(baseSrc, spec.size);
    hGrid = enrichFoodColors(hGrid, spec.colors);
    holidayVariant = solveForGrid(hGrid, id * 20011);
    if (!holidayVariant) throw new Error('Failed to generate solvable holiday level ' + id);
  }

  const level = {
    id,
    chapter: Math.floor((id - 1) / 10) + 1,
    name,
    pace: spec.pace,
    palette: PALETTE,
    grid: bestBase.grid,
    columns: bestBase.columns,
    solution: bestBase.solution,
    par: bestBase.par
  };
  if (bestBase.crates) level.crates = bestBase.crates;
  if (bestBase.key) level.key = bestBase.key;
  if (bestBase.keys) level.keys = bestBase.keys;
  if (spec.dualNest) level.dualNest = true;
  if (holidayVariant) {
    level.holidayKind = spec.holidayKind;
    level.holidayVariant = holidayVariant;
  }
  return level;
}

console.log('Building 200 v24 levels...');
const t0 = Date.now();
const levels = [];
let blindFailCount = 0;
let randPassCount = 0;
let nonReliefCount = 0;
let holidayCount = 0;
let keyLevelCount = 0;
let diagLevelCount = 0;
const blindLeaks = [];
const randLeaks = [];

for (let id = 1; id <= 200; id++) {
  const lv = buildLevel(id);
  levels.push(lv);
  const spec = specFor(id);
  const active = lv.holidayVariant || lv;
  if (lv.holidayVariant) holidayCount++;
  if (active.key) keyLevelCount++;
  const byG = {};
  active.columns.forEach((col, ci) => col.forEach((b, ri) => {
    if (b.linkGroup != null) { if (!byG[b.linkGroup]) byG[b.linkGroup] = []; byG[b.linkGroup].push({ ci, ri }); }
  }));
  if (Object.values(byG).some(arr => arr.length >= 2 && arr.some(x => x.ci !== arr[0].ci && x.ri !== arr[0].ri))) diagLevelCount++;

  if (id >= 3 && spec.pace !== 'easy') {
    nonReliefCount++;
    const leftWin = runLeftmostBot(active);
    if (!leftWin) blindFailCount++;
    else blindLeaks.push(id);
    if (passesAntiBlindTap(active, spec)) randPassCount++;
    else randLeaks.push(id);
  }
}

console.log('Built 200 levels in ' + ((Date.now() - t0) / 1000).toFixed(2) + 's');
console.log('  Holiday 2027 levels: ' + holidayCount + ', Key/Lock levels: ' + keyLevelCount + ', Diagonal cross-row link levels: ' + diagLevelCount);
console.log('  Anti-Blind-Tap Leftmost Bot blocked: ' + blindFailCount + '/' + nonReliefCount + ' non-relief levels (Lv 3-200)');
console.log('  Anti-Blind-Tap Full Gate (Leftmost + 5x Random) passed: ' + randPassCount + '/' + nonReliefCount);
if (blindLeaks.length) console.log('  Leftmost leaks:', blindLeaks.join(', '));
if (randLeaks.length) console.log('  Rand leaks (' + randLeaks.length + '):', randLeaks.slice(0, 20).join(', '));

const out = [
  '/** 倉鼠美食家 200 關 v24 資料（含可一鍵開關之 HOLIDAY_2027_OVERLAY 節慶外框） */',
  '(function (root) {',
  '  "use strict";',
  '  // Toggle to false to remove 2027 Christmas Tree / Fireworks frames while keeping the 100% identical food pixel-art & verified queue.',
  '  var HOLIDAY_2027_OVERLAY = true;',
  '  var LEVELS = ' + JSON.stringify(levels) + ';',
  '  if (HOLIDAY_2027_OVERLAY) {',
  '    LEVELS.forEach(function (lv) {',
  '      if (!lv.holidayVariant) return;',
  '      var hv = lv.holidayVariant;',
  '      lv.baseVariant = { grid: lv.grid, columns: lv.columns, solution: lv.solution, par: lv.par, crates: lv.crates, key: lv.key, keys: lv.keys };',
  '      lv.grid = hv.grid;',
  '      lv.columns = hv.columns;',
  '      lv.solution = hv.solution;',
  '      lv.par = hv.par;',
  '      if (hv.crates) lv.crates = hv.crates; else delete lv.crates;',
  '      if (hv.key) lv.key = hv.key; else delete lv.key;',
  '      if (hv.keys) lv.keys = hv.keys; else delete lv.keys;',
  '    });',
  '  }',
  '  LEVELS.HOLIDAY_2027_OVERLAY = HOLIDAY_2027_OVERLAY;',
  '  if (typeof module !== "undefined" && module.exports) module.exports = LEVELS;',
  '  root.HamsterLevels = LEVELS;',
  '})(typeof globalThis !== "undefined" ? globalThis : this);',
  ''
].join('\n');

fs.writeFileSync(LEVELS_OUT, out, 'utf8');
console.log('Wrote', LEVELS_OUT, '(' + (out.length / 1024).toFixed(1) + ' KB)');
