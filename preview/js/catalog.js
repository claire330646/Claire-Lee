/**
 * 十款遊戲的目錄。已開放的款式 status 為 playable。
 */
(function (root) {
  'use strict';
  var GAMES = [
    { id: 'platform', no: '01', slug: '01-platform', title: '月台疏通', desc: '點擊車輛，沿箭頭滑出月台。', difficulty: '入門', levels: 100, status: 'playable',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="12" width="52" height="40" rx="10" fill="#163a86"/><rect x="10" y="18" width="44" height="28" rx="6" fill="#0e2458"/><rect x="14" y="26" width="18" height="12" rx="3" fill="#ff7b1a"/><rect x="14" y="26" width="18" height="3" rx="1" fill="#ffb45e"/><path d="M36 32h12M42 26l8 6-8 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    { id: 'balls', no: '02', slug: '02-balls', title: '彩球歸位', desc: '把同色同符號的球收集到同一支管子。', difficulty: '入門', levels: 100, status: 'playable',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="8" width="28" height="48" rx="14" fill="#f4fbff" stroke="#00d4c8" stroke-width="3"/><circle cx="32" cy="22" r="6" fill="#ff3b5c"/><circle cx="32" cy="36" r="6" fill="#1ea7ff"/><circle cx="32" cy="50" r="6" fill="#ffd000"/></svg>' },
    { id: 'blocks', no: '03', slug: '03-blocks', title: '磚格工坊', desc: '放入磚塊，同時消除整行與整列。', difficulty: '普通', levels: 0, kind: 'score', status: 'playable',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="22" height="22" rx="5" fill="#22d15e"/><rect x="34" y="8" width="22" height="10" rx="4" fill="#ff7b1a"/><rect x="34" y="22" width="10" height="34" rx="4" fill="#ffd000"/><rect x="8" y="34" width="22" height="22" rx="5" fill="#1ea7ff"/></svg>' },
    { id: 'stroke', no: '04', slug: '04-stroke', title: '摺線工坊', desc: '手指沿線一筆走完，每條線只能走一次。', difficulty: '普通', levels: 100, status: 'playable',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="48" height="48" rx="10" fill="#163a86"/><path d="M14 46 L32 14 L50 46 L14 28 L50 28" fill="none" stroke="#cf8eff" stroke-width="3.5" stroke-linejoin="round"/><circle cx="14" cy="46" r="3.5" fill="#ffd000"/><circle cx="32" cy="14" r="3.5" fill="#ffd000"/><circle cx="50" cy="46" r="3.5" fill="#ffd000"/></svg>' },
    { id: 'shelf', no: '05', slug: '05-shelf', title: '貨架三連', desc: '從貨架拿台灣早餐，三個相同就消除。', difficulty: '普通', levels: 100, status: 'playable',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="10" width="48" height="44" rx="8" fill="#163a86"/><path d="M12 22h40M12 36h40M12 50h40" stroke="#78d4ff" stroke-width="3"/><circle cx="20" cy="28" r="5" fill="#ff7b1a"/><rect x="36" y="24" width="12" height="8" rx="2" fill="#22d15e"/><circle cx="22" cy="42" r="5" fill="#ffd000"/></svg>' },
    { id: 'rings', no: '06', slug: '06-rings', title: '旋紋解鎖', desc: '順時針轉環，缺口對準後由外往內拆。', difficulty: '挑戰', levels: 100, status: 'playable',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="#0e2458"/><circle cx="32" cy="32" r="20" fill="none" stroke="#1ea7ff" stroke-width="6" stroke-dasharray="96 18"/><circle cx="32" cy="32" r="11" fill="none" stroke="#ff7b1a" stroke-width="5" stroke-dasharray="48 14"/><circle cx="32" cy="32" r="3" fill="#ffd000"/></svg>' },
    { id: 'hamster', no: '07', slug: '07-hamster', title: '倉鼠美食家', desc: '點最上層的箱子，倉鼠由外往內搬走同色方塊。', difficulty: '普通', levels: 200, status: 'playable',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="48" height="30" rx="7" fill="#0e2458" stroke="#163a86" stroke-width="2"/><rect x="13" y="13" width="10" height="10" rx="2" fill="#ff7b1a"/><rect x="27" y="13" width="10" height="10" rx="2" fill="#ffd000"/><rect x="41" y="13" width="10" height="10" rx="2" fill="#00d4c8"/><ellipse cx="24" cy="50" rx="9" ry="7" fill="#e09a4a"/><circle cx="19" cy="44" r="3" fill="#e09a4a"/><circle cx="29" cy="44" r="3" fill="#e09a4a"/><rect x="38" y="44" width="14" height="12" rx="2" fill="#ff7b1a"/></svg>' },
    { id: 'repair', no: '08', slug: '08-repair', title: '拼圖修復室', desc: '交換碎片，把插圖拼回原來的樣子。', difficulty: '普通', levels: 8, status: 'soon',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="22" height="22" fill="#2f7de1"/><rect x="34" y="8" width="22" height="22" fill="#e6b325"/><rect x="8" y="34" width="22" height="22" fill="#1f7a6b"/><rect x="36" y="36" width="18" height="18" fill="none" stroke="#e06a3c" stroke-width="3" stroke-dasharray="4 3"/></svg>' },
    { id: 'pixel', no: '09', slug: '09-pixel', title: '像素咖啡館', desc: '照格子裡的數字，為咖啡館圖上色。', difficulty: '輕鬆', levels: 8, status: 'soon',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="10" width="14" height="14" fill="#6b3a2a"/><rect x="26" y="10" width="14" height="14" fill="#f2d2a2"/><rect x="42" y="10" width="12" height="14" fill="#6b3a2a"/><rect x="10" y="26" width="44" height="28" fill="#e06a3c"/><rect x="24" y="34" width="16" height="12" fill="#f7f1e4"/></svg>' },
    { id: 'cats', no: '10', slug: '10-cats', title: '貓咪座位表', desc: '每行、每列、每區各一隻貓，斜角不能相鄰。', difficulty: '挑戰', levels: 8, status: 'soon',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 28 L20 14 L28 26 L36 14 L44 26 L52 14 L52 48 H12 Z" fill="#1f7a6b"/><circle cx="26" cy="36" r="3" fill="#fff"/><circle cx="40" cy="36" r="3" fill="#fff"/><path d="M30 44h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>' }
  ];

  function byId(id) {
    for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i];
    return null;
  }
  function indexOf(id) {
    for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return i;
    return -1;
  }

  root.CATALOG = {
    games: GAMES,
    byId: byId,
    prev: function (id) {
      var i = indexOf(id);
      return i > 0 ? GAMES[i - 1] : null;
    },
    next: function (id) {
      var i = indexOf(id);
      return i >= 0 && i < GAMES.length - 1 ? GAMES[i + 1] : null;
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
