/* ===== v25-assets.js: Royal-Match-Grade 3D Glossy SVG Icons, 2027 Lunar New Year Catalog, 3D Badges, Coin Packs & Brag Poster ===== */
(function (root) {
  'use strict';

  function L(map) {
    var l = (root.I18n && root.I18n.lang) ? root.I18n.lang() : 'zh-TW';
    return (map && (map[l] || map['zh-TW'] || map.en)) || '';
  }

  /* ---------- 1. Custom 3D Glossy UI Icons (ZERO System Emojis) ---------- */

  /* Canonical infinite-heart icon: identical to 每日獎勵 ladder (ham-inf-heart). */
  function infHeartHtml(px) {
    var s = px || 28;
    return '<span class="ham-inf-heart" style="width:' + s + 'px;height:' + s + 'px" aria-hidden="true"><img src="assets/items/ui_heart_3d.webp?v=25.3.3" alt=""><b><svg class="ham-inf-mark" viewBox="0 0 48 26" aria-hidden="true" focusable="false"><path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="#7F0924" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round" opacity=".38" transform="translate(0 1.3)"/><path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="#FFFDF8" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/></svg></b></span>';
  }

  function ico(kind, sz) {
    var s = sz || 20;
    var a = 'width="' + s + '" height="' + s + '" class="ham-v25-ico is-' + kind + '" aria-hidden="true"';
    if (kind === 'heart') {
      return '<img src="assets/items/ui_heart_3d.webp?v=25.3.2" ' + a + ' alt="" draggable="false">';
    }
    if (kind === 'heartInf') {
      return infHeartHtml(s);
    }
    if (kind === 'coin') {
      return '<img src="assets/items/ui_coin_gold.webp?v=25.3.2" ' + a + ' alt="" draggable="false">';
    }
    if (kind === 'crown') {
      return '<img src="assets/items/ui_crown_3d.webp?v=25.3.2" ' + a + ' alt="" draggable="false">';
    }
    if (kind === 'gift') {
      return '<img src="assets/items/ui_gift_3d.webp?v=25.3.2" ' + a + ' alt="" draggable="false">';
    }
    if (kind === 'flame') {
      return '<img src="assets/items/ui_flame_3d.webp?v=25.3.2" ' + a + ' alt="" draggable="false">';
    }
    if (kind === 'star') {
      return '<img src="assets/icons/cheese_star_3d.webp?v=25.3.2" ' + a + ' alt="" draggable="false">';
    }
    if (kind === 'home') {
      return '<img src="assets/icons/house.png?v=25.3.2" ' + a + ' alt="" draggable="false">';
    }
    if (kind === 'medal1' || kind === 'medal2' || kind === 'medal3') {
      var mc = kind === 'medal1' ? ['#FFF394', '#F59E0B', '#92400E', '1'] : kind === 'medal2' ? ['#F8FAFC', '#94A3B8', '#334155', '2'] : ['#FED7AA', '#D97706', '#7C2D12', '3'];
      return '<svg ' + a + ' viewBox="0 0 32 32"><path d="M10 3 L14 13 H10 L6 3 Z M22 3 L18 13 H22 L26 3 Z" fill="#EF4444" stroke="#991B1B" stroke-width="1.4"/><circle cx="16" cy="19.5" r="10.5" fill="' + mc[1] + '" stroke="' + mc[2] + '" stroke-width="2"/><circle cx="16" cy="19.5" r="7.5" fill="' + mc[0] + '"/><text x="16" y="23.5" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + mc[2] + '">' + mc[3] + '</text></svg>';
    }
    if (kind === 'trophy') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><defs><linearGradient id="vTr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF59D"/><stop offset="55%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#B45309"/></linearGradient></defs><path d="M9 5 H23 V14 C23 18.5 19.8 21.5 16 21.5 C12.2 21.5 9 18.5 9 14 Z" fill="url(#vTr)" stroke="#78350F" stroke-width="2"/><path d="M9 8 H5 C5 13 7 15 9 15 M23 8 H27 C27 13 25 15 23 15" fill="none" stroke="#D97706" stroke-width="2.4"/><rect x="13.5" y="21.5" width="5" height="4.5" fill="#D97706"/><rect x="9" y="25.5" width="14" height="3.5" rx="1.6" fill="#92400E"/></svg>';
    }
    if (kind === 'gift') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><defs><linearGradient id="vGft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF8EC8"/><stop offset="100%" stop-color="#DB2777"/></linearGradient></defs><rect x="5" y="12" width="22" height="16" rx="3.5" fill="url(#vGft)" stroke="#831843" stroke-width="2"/><rect x="4" y="9" width="24" height="5.5" rx="2.5" fill="#FDE047" stroke="#854D0E" stroke-width="1.8"/><rect x="14" y="9" width="4" height="19" fill="#FDE047"/><path d="M16 9 C12 3 7 6 10 9 Z M16 9 C20 3 25 6 22 9 Z" fill="#FDE047" stroke="#854D0E" stroke-width="1.6"/></svg>';
    }
    if (kind === 'star' || kind === 'sparkle') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><path d="M16 3 L19.8 11.2 L28.8 12.2 L22 18.2 L23.8 27 L16 22.5 L8.2 27 L10 18.2 L3.2 12.2 L12.2 11.2 Z" fill="#FBBF24" stroke="#92400E" stroke-width="2" stroke-linejoin="round"/><path d="M16 6.2 L18.5 11.8 L24.5 12.5 L19.8 16.5 L21 22.2 L16 19.2 L11 22.2 L12.2 16.5 L7.5 12.5 L13.5 11.8 Z" fill="#FEF08A" opacity=".78"/></svg>';
    }
    if (kind === 'sound') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><path d="M5 12 H11 L19 6 V26 L11 20 H5 Z" fill="#38BDF8" stroke="#0C4A6E" stroke-width="2" stroke-linejoin="round"/><path d="M23 11 C25.5 13 25.5 19 23 21 M26 8 C30 12 30 20 26 24" fill="none" stroke="#0284C7" stroke-width="2.5" stroke-linecap="round"/></svg>';
    }
    if (kind === 'vibrate') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><rect x="9" y="5" width="14" height="22" rx="4" fill="#A78BFA" stroke="#4C1D95" stroke-width="2"/><rect x="12" y="9" width="8" height="12" rx="1.5" fill="#FFFDF5"/><path d="M5 11 C3.5 14 3.5 18 5 21 M27 11 C28.5 14 28.5 18 27 21" fill="none" stroke="#7C3AED" stroke-width="2.4" stroke-linecap="round"/></svg>';
    }
    if (kind === 'globe') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><circle cx="16" cy="16" r="12.5" fill="#38BDF8" stroke="#0C4A6E" stroke-width="2"/><ellipse cx="16" cy="16" rx="5.5" ry="12" fill="none" stroke="#E0F2FE" stroke-width="1.8"/><path d="M4 16 H28 M6 10.5 H26 M6 21.5 H26" fill="none" stroke="#E0F2FE" stroke-width="1.6"/></svg>';
    }
    if (kind === 'noads') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><circle cx="16" cy="16" r="12.5" fill="#FB7185" stroke="#881337" stroke-width="2.2"/><circle cx="16" cy="16" r="8" fill="#FFFDF5"/><path d="M9.5 9.5 L22.5 22.5" stroke="#E11D48" stroke-width="3.6" stroke-linecap="round"/></svg>';
    }
    if (kind === 'home') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><path d="M6 15 V27 C6 28.1 6.9 29 8 29 H24 C25.1 29 26 28.1 26 27 V15 Z" fill="#FDE68A" stroke="#7C2D12" stroke-width="2"/><path d="M3 16 L16 4 L29 16 Z" fill="#F97316" stroke="#7C2D12" stroke-width="2.2" stroke-linejoin="round"/><rect x="13" y="19" width="6" height="10" rx="3" fill="#B45309" stroke="#7C2D12" stroke-width="1.6"/></svg>';
    }
    if (kind === 'friends') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><circle cx="11.5" cy="11.5" r="5" fill="#FBBF24" stroke="#92400E" stroke-width="1.8"/><circle cx="21" cy="12.5" r="4.5" fill="#FB7185" stroke="#881337" stroke-width="1.8"/><path d="M4 26 C4 20.5 7.5 18 11.5 18 C15.5 18 19 20.5 19 26 Z" fill="#38BDF8" stroke="#0C4A6E" stroke-width="1.8"/><path d="M16 26 C16 21.5 18.5 19.2 21.5 19.2 C24.8 19.2 28 21.5 28 26 Z" fill="#F472B6" stroke="#831843" stroke-width="1.8"/></svg>';
    }
    if (kind === 'lock') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><path d="M10 14 V10 C10 6.7 12.7 4 16 4 C19.3 4 22 6.7 22 10 V14" fill="none" stroke="#94A3B8" stroke-width="3.2" stroke-linecap="round"/><rect x="6" y="13" width="20" height="15" rx="4" fill="#FBBF24" stroke="#92400E" stroke-width="2"/><circle cx="16" cy="20" r="2.2" fill="#78350F"/></svg>';
    }
    if (kind === 'flag') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><path d="M8 5 V28" stroke="#78350F" stroke-width="3" stroke-linecap="round"/><path d="M9 6 C14 4 18 9 25 7 V17 C18 19 14 14 9 16 Z" fill="#F43F5E" stroke="#881337" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 10.5 L15 12 L19 9" fill="none" stroke="#FEF08A" stroke-width="1.8" stroke-linecap="round"/></svg>';
    }
    if (kind === 'clock') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><circle cx="16" cy="16" r="12.5" fill="#FFFDF5" stroke="#D97706" stroke-width="2.4"/><path d="M16 9 V16 L21 19" fill="none" stroke="#B45309" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'calendar') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><rect x="4" y="7" width="24" height="21" rx="4" fill="#FFFDF5" stroke="#B45309" stroke-width="2"/><rect x="4" y="7" width="24" height="7" rx="3" fill="#EF4444" stroke="#991B1B" stroke-width="1.8"/><circle cx="11" cy="19" r="2" fill="#F59E0B"/><circle cx="16" cy="19" r="2" fill="#F59E0B"/><circle cx="21" cy="19" r="2" fill="#F59E0B"/></svg>';
    }
    if (kind === 'task') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><rect x="6" y="5" width="20" height="23" rx="4" fill="#FEF3C7" stroke="#92400E" stroke-width="2"/><rect x="11" y="3" width="10" height="5" rx="2" fill="#F59E0B" stroke="#78350F" stroke-width="1.6"/><path d="M10.5 14.5 L13.2 17.2 L18.5 12" fill="none" stroke="#16A34A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 22 H21" stroke="#B45309" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    if (kind === 'badge') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><circle cx="16" cy="14" r="10.5" fill="#FBBF24" stroke="#92400E" stroke-width="2"/><path d="M11 22 L9 30 L16 26.5 L23 30 L21 22" fill="#E11D48" stroke="#881337" stroke-width="1.6"/><path d="M16 7.5 L18 11.8 L22.5 12.4 L19.2 15.5 L20 20 L16 17.8 L12 20 L12.8 15.5 L9.5 12.4 L14 11.8 Z" fill="#FFFDF0"/></svg>';
    }
    if (kind === 'offline') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><path d="M5 13 C11 7.5 21 7.5 27 13 M9 18 C13 14.5 19 14.5 23 18 M13 23 C14.8 21.5 17.2 21.5 19 23" fill="none" stroke="#0284C7" stroke-width="2.8" stroke-linecap="round"/><circle cx="16" cy="26.5" r="2.2" fill="#0284C7"/></svg>';
    }
    if (kind === 'hammer') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><path d="M14 15 L6 26" stroke="#92400E" stroke-width="4" stroke-linecap="round"/><rect x="12" y="6" width="15" height="9" rx="3" transform="rotate(35 19 11)" fill="#FBBF24" stroke="#78350F" stroke-width="2"/></svg>';
    }
    if (kind === 'share') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><circle cx="23" cy="8" r="4" fill="#38BDF8" stroke="#0C4A6E" stroke-width="1.8"/><circle cx="9" cy="16" r="4" fill="#FBBF24" stroke="#92400E" stroke-width="1.8"/><circle cx="23" cy="24" r="4" fill="#F472B6" stroke="#831843" stroke-width="1.8"/><path d="M12.5 14 L19.5 10 M12.5 18 L19.5 22" stroke="#FFFDF5" stroke-width="2.6" stroke-linecap="round"/></svg>';
    }
    if (kind === 'check') {
      return '<svg ' + a + ' viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#22C55E" stroke="#14532D" stroke-width="2.2"/><path d="M9.5 16.5 L14 21 L22.5 11.5" fill="none" stroke="#FFFDF5" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    return '<svg ' + a + ' viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#FBBF24" stroke="#92400E" stroke-width="2"/></svg>';
  }

  /* ---------- 2. Ornate Royal-Match-Grade 3D Treasure Chests ---------- */
  function chest3dSvg(tier, sz) {
    var s = sz || 64;
    var p = tier === 'bronze'
      ? { body: '#C67B3E', dark: '#7C3F14', rim: '#F3C98B', gem: '#38BDF8', id: 'chB' }
      : tier === 'silver'
      ? { body: '#7C93B8', dark: '#334155', rim: '#F1F5F9', gem: '#EC4899', id: 'chS' }
      : tier === 'deluxe'
      ? { body: '#E11D48', dark: '#881337', rim: '#FFE46B', gem: '#38BDF8', id: 'chD' }
      : { body: '#F59E0B', dark: '#92400E', rim: '#FFF3A6', gem: '#EF4444', id: 'chG' };
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 80 74" class="ham-3d-chest is-' + tier + '" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + p.id + '1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + p.rim + '"/><stop offset="50%" stop-color="' + p.body + '"/><stop offset="100%" stop-color="' + p.dark + '"/></linearGradient>' +
        '<linearGradient id="' + p.id + 'R" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFDF2"/><stop offset="50%" stop-color="' + p.rim + '"/><stop offset="100%" stop-color="#B45309"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="40" cy="67" rx="30" ry="5.5" fill="rgba(40,12,0,.28)"/>' +
      '<rect x="11" y="31" width="58" height="33" rx="8" fill="url(#' + p.id + '1)" stroke="' + p.dark + '" stroke-width="2.6"/>' +
      '<path d="M9 32 C9 14, 71 14, 71 32 Z" fill="url(#' + p.id + '1)" stroke="' + p.dark + '" stroke-width="2.6"/>' +
      '<rect x="8" y="29" width="64" height="7" rx="3.5" fill="url(#' + p.id + 'R)" stroke="' + p.dark + '" stroke-width="2"/>' +
      '<rect x="19" y="18" width="7" height="46" rx="2.5" fill="url(#' + p.id + 'R)" stroke="' + p.dark + '" stroke-width="1.6"/>' +
      '<rect x="54" y="18" width="7" height="46" rx="2.5" fill="url(#' + p.id + 'R)" stroke="' + p.dark + '" stroke-width="1.6"/>' +
      '<rect x="33" y="26" width="14" height="17" rx="4" fill="url(#' + p.id + 'R)" stroke="' + p.dark + '" stroke-width="2"/>' +
      '<polygon points="40,29 44.5,34.5 40,40 35.5,34.5" fill="' + p.gem + '" stroke="#FFFDF5" stroke-width="1.4"/>' +
      '<ellipse cx="32" cy="21" rx="11" ry="3" fill="#FFF" opacity=".55"/>' +
      '<path d="M67 12 L68.8 16 L73 17.8 L68.8 19.6 L67 23.6 L65.2 19.6 L61 17.8 L65.2 16 Z" fill="#FFFBEB"/>' +
    '</svg>';
  }

  /* ---------- 3. Plump Round 3D Glossy Macarons (Hero Stack + Stepper) ---------- */
  function plumpMacaron(cx, cy, rx, ry, topC, botC, creamC, rot) {
    return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (rot || 0) + ')">' +
      '<ellipse cx="0" cy="' + (ry * 0.45) + '" rx="' + rx + '" ry="' + (ry * 0.68) + '" fill="' + botC + '" stroke="#FFFDF5" stroke-width="2"/>' +
      '<ellipse cx="0" cy="0" rx="' + (rx * 1.03) + '" ry="' + (ry * 0.48) + '" fill="' + creamC + '"/>' +
      '<path d="M-' + rx + ' -2 C-' + rx + ' -' + (ry * 1.38) + ', ' + rx + ' -' + (ry * 1.38) + ', ' + rx + ' -2 C' + rx + ' ' + (ry * 0.28) + ', -' + rx + ' ' + (ry * 0.28) + ', -' + rx + ' -2 Z" fill="' + topC + '" stroke="#FFFDF5" stroke-width="2.2"/>' +
      '<ellipse cx="-' + (rx * 0.34) + '" cy="-' + (ry * 0.56) + '" rx="' + (rx * 0.32) + '" ry="' + (ry * 0.2) + '" transform="rotate(-14 -' + (rx * 0.34) + ' -' + (ry * 0.56) + ')" fill="#FFF" opacity=".72"/>' +
    '</g>';
  }
  function macaronHeroSvg() {
    return '<svg class="ham-mac-stack-svg" viewBox="0 0 180 132" aria-hidden="true">' +
      '<defs><radialGradient id="macGlow25" cx="50%" cy="54%" r="50%"><stop offset="0%" stop-color="#FFFDF0" stop-opacity=".95"/><stop offset="60%" stop-color="#FFD1DC" stop-opacity=".55"/><stop offset="100%" stop-color="#FF7EB3" stop-opacity="0"/></radialGradient></defs>' +
      '<circle cx="90" cy="68" r="62" fill="url(#macGlow25)"/>' +
      '<ellipse cx="90" cy="118" rx="54" ry="8.5" fill="rgba(120,30,70,.24)"/>' +
      plumpMacaron(90, 96, 42, 20, '#C4A1FF', '#7B4CE0', '#FFF6FF', 2) +
      plumpMacaron(88, 72, 38, 19, '#7CE8B4', '#29A36B', '#F0FFF7', -5) +
      plumpMacaron(92, 49, 35, 18, '#FFE259', '#D98E04', '#FFFDF0', 6) +
      plumpMacaron(88, 26, 31, 16.5, '#FF85BA', '#D93B78', '#FFF2F8', -7) +
      '<path d="M24 30 L26.5 36 L32.5 38.5 L26.5 41 L24 47 L21.5 41 L15.5 38.5 L21.5 36 Z" fill="#FFFDF0"/>' +
      '<path d="M154 24 L156 29 L161 31 L156 33 L154 38 L152 33 L147 31 L152 29 Z" fill="#FFE66D"/>' +
    '</svg>';
  }
  function macaronStepSvg(n, done, c1, c2) {
    return '<svg viewBox="0 0 44 44" class="ham-mac-step-svg" aria-hidden="true">' +
      '<ellipse cx="22" cy="27" rx="17" ry="10.5" fill="' + c2 + '" stroke="#FFFDF5" stroke-width="2"/>' +
      '<ellipse cx="22" cy="22" rx="17.6" ry="7.2" fill="#FFF9F5"/>' +
      '<path d="M5 20 C5 5, 39 5, 39 20 C39 25.5, 5 25.5, 5 20 Z" fill="' + c1 + '" stroke="#FFFDF5" stroke-width="2"/>' +
      '<ellipse cx="16" cy="13.5" rx="5.5" ry="2.8" transform="rotate(-16 16 13.5)" fill="#FFF" opacity=".7"/>' +
      '<text x="22" y="25.5" text-anchor="middle" font-size="13" font-weight="900" fill="#5C1838" stroke="#FFFDF5" stroke-width="3" paint-order="stroke">' + (done ? '' : n) + '</text>' +
    '</svg>';
  }

  /* ---------- 4. 2027 Lunar New Year (Happy New Year) Complete Catalog ---------- */
  var LNY_ITEMS = [
    // Cottage, Sky & Lawn (5)
    { id: 'lny_couplets', slot: 'home', rarity: 'common', weight: 10, name: { 'zh-TW': '紅金福字春聯', 'zh-CN': '红金福字春联', en: 'Red-Gold Spring Couplets', ja: '紅金福の春聯', ko: '홍금 복 춘련' } },
    { id: 'lny_lights', slot: 'home', rarity: 'common', weight: 10, name: { 'zh-TW': '屋簷暖光串燈', 'zh-CN': '屋檐暖光串灯', en: 'Eaves Warm Fairy Lights', ja: '屋根あったかライト', ko: '처마 따스한 전구' } },
    { id: 'lny_blossom', slot: 'home', rarity: 'common', weight: 9, name: { 'zh-TW': '桃花年花盆', 'zh-CN': '桃花年花盆', en: 'Lucky Peach Blossom Pot', ja: '桃の花お祝い鉢', ko: '복숭아꽃 복 화분' } },
    { id: 'lny_mahjong_lamp', slot: 'home', rarity: 'rare', weight: 7, name: { 'zh-TW': '發財麻將燈箱', 'zh-CN': '发财麻将灯箱', en: 'Lucky Mahjong Lamp', ja: '開運麻雀ライト', ko: '행운 마작 램프' } },
    { id: 'lny_banner2027', slot: 'home', rarity: 'common', weight: 5, name: { 'zh-TW': '2027 金字元寶', 'zh-CN': '2027 金字元宝', en: '2027 Gold Ingots', ja: '2027 金の元宝', ko: '2027 황금 원보' } },
    // Handheld & Headwear (4)
    { id: 'lny_red_envelope', slot: 'hamster', rarity: 'common', weight: 9, name: { 'zh-TW': '燙金福字紅包', 'zh-CN': '烫金福字红包', en: 'Gold Fu Red Envelope', ja: '金箔「福」お年玉袋', ko: '금박 복 세뱃돈 봉투' } },
    { id: 'lny_jp_fan', slot: 'hamster', rarity: 'rare', weight: 7, name: { 'zh-TW': '和風櫻花小摺扇', 'zh-CN': '和风樱花小折扇', en: 'Sakura Gold Folding Fan', ja: '桜ゴールド扇子', ko: '벚꽃 골드 접부채' } },
    { id: 'lny_kr_pouch', slot: 'hamster', rarity: 'rare', weight: 7, name: { 'zh-TW': '韓式福氣錦囊', 'zh-CN': '韩式福气锦囊', en: 'Lucky Silk Pouch', ja: '開運シルク巾着', ko: '복주머니' } },
    { id: 'lny_lion_hat', slot: 'hamster', rarity: 'rare', weight: 7, name: { 'zh-TW': '舞獅金元寶萌頭套', 'zh-CN': '舞狮金元宝萌头套', en: 'Cute Mini Lion Hat', ja: 'ミニ獅子舞かぶりもの', ko: '미니 사자탈 모자' } },
    // Festive Outfits (6)
    { id: 'of_sheep_onesie', slot: 'outfit', rarity: 'legendary', weight: 5, name: { 'zh-TW': '2027 羊咩咩連身裝', 'zh-CN': '2027 羊咩咩连身装', en: '2027 Fluffy Lamb Onesie', ja: '2027 もこもこひつじ装', ko: '2027 복슬복슬 양 잠옷' } },
    { id: 'of_pink_ny_cape', slot: 'outfit', rarity: 'rare', weight: 5, name: { 'zh-TW': '粉紅毛毛披風', 'zh-CN': '粉红毛毛披风', en: 'Pink Floral Fur Cape', ja: 'ピンク花柄ファーマント', ko: '핑크 꽃무늬 털 망토' } },
    { id: 'of_kr_male_hanbok', slot: 'outfit', rarity: 'rare', weight: 6, name: { 'zh-TW': '男生經典三色韓服', 'zh-CN': '男生经典三色韩服', en: 'Classic Male Hanbok', ja: '伝統三色・男韓服', ko: '전통 삼색 남자 한복' } },
    { id: 'of_hanbok_pastel', slot: 'outfit', rarity: 'rare', weight: 6, name: { 'zh-TW': '女生優雅韓服', 'zh-CN': '女生优雅韩服', en: 'Pastel Female Hanbok', ja: 'パステル女韓服', ko: '파스텔 여자 한복' } },
    { id: 'of_jp_male_kimono', slot: 'outfit', rarity: 'rare', weight: 6, name: { 'zh-TW': '日式羽織和服', 'zh-CN': '日式羽织和服', en: 'Male Haori Kimono', ja: '男の羽織袴', ko: '남자 하오리 기모노' } },
    { id: 'of_jp_female_kimono', slot: 'outfit', rarity: 'rare', weight: 6, name: { 'zh-TW': '櫻花振袖和服', 'zh-CN': '樱花振袖和服', en: 'Sakura Furisode Kimono', ja: '桜の振袖着物', ko: '벚꽃 후리소데 기모노' } }
  ];

  var WARDROBE_HEADWEAR = [
    { id: 'hw_berry_beret', cat: 'headwear', price: 350, name: { 'zh-TW': '草莓奶油貝雷帽', 'zh-CN': '草莓奶油贝雷帽', en: 'Strawberry Cream Beret', ja: 'いちごベレー帽', ko: '딸기 크림 베레모' } },
    { id: 'hw_daisy_crown', cat: 'headwear', price: 350, name: { 'zh-TW': '小雛菊花環', 'zh-CN': '小雏菊花环', en: 'Daisy Flower Crown', ja: 'デイジー花かんむり', ko: '데이지 화관' } },
    { id: 'hw_cool_cap', cat: 'headwear', price: 350, name: { 'zh-TW': '潮牌反戴棒球帽', 'zh-CN': '潮牌反戴棒球帽', en: 'Cool Backwards Cap', ja: 'ストリート後ろ被りキャップ', ko: '스트릿 거꾸로 볼캡' } },
    { id: 'hw_croissant_band', cat: 'headwear', price: 350, name: { 'zh-TW': '奶油可頌髮箍', 'zh-CN': '奶油可颂发箍', en: 'Croissant Headband', ja: 'クロワッサンカチューシャ', ko: '크루아상 머리띠' } },
    { id: 'hw_bow_chef', cat: 'headwear', price: 350, name: { 'zh-TW': '蝴蝶結烘焙帽', 'zh-CN': '蝴蝶结烘焙帽', en: 'Ribbon Chef Hat', ja: 'リボンシェフ帽', ko: '리본 셰프 모자' } },
    { id: 'hw_top_hat', cat: 'headwear', price: 350, name: { 'zh-TW': '紳士小禮帽', 'zh-CN': '绅士小礼帽', en: 'Dapper Mini Top Hat', ja: '紳士のミニシルクハット', ko: '신사 미니 실크햇' } },
    { id: 'hw_peach_ribbon', cat: 'headwear', price: 380, name: { 'zh-TW': '桃花紅結髮飾', 'zh-CN': '桃花红结发饰', en: 'Peach Blossom Knot', ja: '桃花リボン飾り', ko: '복숭아꽃 홍매듭' } },
    { id: 'hw_god_hat', cat: 'headwear', price: 450, name: { 'zh-TW': '財神金翅小帽', 'zh-CN': '财神金翅小帽', en: 'Fortune God Hat', ja: '福の神ゴールド帽', ko: '재물신 황금 모자' } },
    { id: 'hw_jokduri', cat: 'headwear', price: 420, name: { 'zh-TW': '寶石小花冠', 'zh-CN': '宝石小花冠', en: 'Jeweled Tiara', ja: '宝石ティアラ', ko: '보석 티아라' } },
    { id: 'lny_lion_hat', cat: 'headwear', price: 350, name: { 'zh-TW': '舞獅金元寶萌頭套', 'zh-CN': '舞狮金元宝萌头套', en: 'Cute Mini Lion Hat', ja: 'ミニ獅子舞かぶりもの', ko: '미니 사자탈 모자' } },
    { id: 'hw_ingot_crown', cat: 'headwear', price: 666, name: { 'zh-TW': '迷你金元寶皇冠', 'zh-CN': '迷你金元宝皇冠', en: 'Mini Gold Ingot Crown', ja: 'ミニ金元宝クラウン', ko: '미니 금원보 왕관' } },
    { id: 'val_sweetheart_crown', cat: 'headwear', valEvent: true, price: 520, name: { 'zh-TW': '甜心寶石皇冠', 'zh-CN': '甜心宝石皇冠', en: 'Sweetheart Ruby Crown', ja: 'スイートハートティアラ', ko: '스위트하트 루비 왕관' } }
  ];


  var WARDROBE_HANDHELD = [
    { id: 'lny_red_envelope', cat: 'handheld', price: 350, name: { 'zh-TW': '燙金福字紅包', 'zh-CN': '烫金福字红包', en: 'Gold Fu Red Envelope', ja: '金箔「福」お年玉袋', ko: '금박 복 세뱃돈 봉투' } },
    { id: 'lny_jp_fan', cat: 'handheld', price: 350, name: { 'zh-TW': '和風櫻花小摺扇', 'zh-CN': '和风樱花小折扇', en: 'Sakura Gold Folding Fan', ja: '桜ゴールド扇子', ko: '벚꽃 골드 접부채' } },
    { id: 'lny_kr_pouch', cat: 'handheld', price: 350, name: { 'zh-TW': '韓式福氣錦囊', 'zh-CN': '韩式福气锦囊', en: 'Lucky Silk Pouch', ja: '開運シルク巾着', ko: '복주머니' } },
    { id: 'val_cupid_wings', cat: 'handheld', valEvent: true, price: 580, name: { 'zh-TW': '珍珠邱比特小翅膀', 'zh-CN': '珍珠丘比特小翅膀', en: 'Pearl Cupid Wings', ja: 'パールキューピッドの羽', ko: '진주 큐피드 날개' } },
    { id: 'val_heart_bow', cat: 'handheld', valEvent: true, price: 450, name: { 'zh-TW': '邱比特愛心弓箭', 'zh-CN': '丘比特爱心弓箭', en: 'Cupid Heart Bow', ja: 'キューピッドの愛の弓矢', ko: '큐피드 하트 활과 화살' } },
    { id: 'val_rose_bouquet', cat: 'handheld', valEvent: true, price: 380, name: { 'zh-TW': '浪漫玫瑰花束', 'zh-CN': '浪漫玫瑰花束', en: 'Romantic Rose Bouquet', ja: 'ロマンチックローズ花束', ko: '로맨틱 장미 꽃다발' } }
  ];

  var WARDROBE_OUTFITS = [
    { id: 'of_sheep_onesie', cat: 'outfit', lnyEvent: true, price: 666, name: { 'zh-TW': '羊咩咩連身裝', 'zh-CN': '羊咩咩连身装', en: 'Fluffy Lamb Onesie', ja: 'もこもこひつじ着ぐるみ', ko: '복슬복슬 양 잠옷' } },
    { id: 'of_pink_ny_cape', cat: 'outfit', lnyEvent: true, price: 420, name: { 'zh-TW': '粉紅毛毛披風', 'zh-CN': '粉红毛毛披风', en: 'Pink Floral Fur Cape', ja: 'ピンク花柄ファーマント', ko: '핑크 꽃무늬 털 망토' } },
    { id: 'of_kr_male_hanbok', cat: 'outfit', lnyEvent: true, price: 520, name: { 'zh-TW': '經典三色男韓服', 'zh-CN': '经典三色男韩服', en: 'Classic Male Hanbok', ja: '伝統三色・男韓服', ko: '전통 삼색 남자 한복' } },
    { id: 'of_hanbok_pastel', cat: 'outfit', lnyEvent: true, price: 520, name: { 'zh-TW': '粉嫩女韓服禮服', 'zh-CN': '粉嫩女韩服礼服', en: 'Pastel Female Hanbok', ja: 'パステル女韓服', ko: '파스텔 여자 한복' } },
    { id: 'of_jp_male_kimono', cat: 'outfit', lnyEvent: true, price: 520, name: { 'zh-TW': '日式羽織和服', 'zh-CN': '日式羽织和服', en: 'Male Haori Kimono', ja: '男の羽織袴', ko: '남자 하오리 기모노' } },
    { id: 'of_jp_female_kimono', cat: 'outfit', lnyEvent: true, price: 520, name: { 'zh-TW': '櫻花振袖和服', 'zh-CN': '樱花振袖和服', en: 'Sakura Furisode Kimono', ja: '桜の振袖着物', ko: '벚꽃 후리소데 기모노' } },
    { id: 'lny_cape', cat: 'outfit', price: 0, adUnlock: 3, name: { 'zh-TW': '毛領唐裝小披風', 'zh-CN': '毛领唐装小披风', en: 'Fur-Trim Tang Cape', ja: '白ファー唐装マント', ko: '털깃 당나라 망토' } },
    { id: 'of_tang_suit', cat: 'outfit', price: 520, name: { 'zh-TW': '繡花紅錦小唐裝', 'zh-CN': '绣花红锦小唐装', en: 'Embroidered Tang Jacket', ja: '刺繍入り紅錦チャイナ服', ko: '자수 홍금 당장' } },
    { id: 'of_prince_tang', cat: 'outfit', price: 520, name: { 'zh-TW': '少爺紅金馬褂', 'zh-CN': '少爷红金马褂', en: 'Young Lord Red Vest', ja: '若様紅金ベスト', ko: '도련님 홍금 마괘' } },
    { id: 'of_stripe_apron', cat: 'outfit', price: 350, name: { 'zh-TW': '條紋小圍裙', 'zh-CN': '条纹小围裙', en: 'Striped Bakery Apron', ja: 'ストライプエプロン', ko: '스트라이프 앞치마' } },
    { id: 'of_street_hoodie', cat: 'outfit', price: 350, name: { 'zh-TW': '酷炫街頭小帽T', 'zh-CN': '酷炫街头小帽T', en: 'Cool Street Hoodie', ja: 'クールストリートパーカー', ko: '쿨 스트릿 후드티' } },
    { id: 'of_caramel_overalls', cat: 'outfit', price: 350, name: { 'zh-TW': '焦糖格子吊帶褲', 'zh-CN': '焦糖格子吊带裤', en: 'Caramel Plaid Overalls', ja: 'キャラメルオーバーオール', ko: '카라멜 체크 멜빵바지' } },
    { id: 'of_tuxedo_bowtie', cat: 'outfit', price: 350, name: { 'zh-TW': '帥氣小西裝領結', 'zh-CN': '帅气小西装领结', en: 'Dapper Mini Tuxedo', ja: 'ハンサムミニタキシード', ko: '멋쟁이 미니 턱시도' } },
    { id: 'of_daisy_dress', cat: 'outfit', price: 350, name: { 'zh-TW': '鵝黃小雛菊洋裝', 'zh-CN': '鹅黄小雏菊洋装', en: 'Yellow Daisy Dress', ja: '黄色いデイジーワンピース', ko: '노란 데이지 원피스' } },
    { id: 'of_berry_dress', cat: 'outfit', price: 350, name: { 'zh-TW': '草莓奶昔蓬蓬裙', 'zh-CN': '草莓奶昔蓬蓬裙', en: 'Strawberry Puff Dress', ja: 'いちごパフドレス', ko: '딸기 쉐이크 퍼프드레스' } }
  ];

  var HOME_DECOR = [
    { id: 'hd_peach_bed', slot: 'yard', price: 350, name: { 'zh-TW': '粉嫩桃花小花壇', 'zh-CN': '粉嫩桃花小花坛', en: 'Peach Blossom Flowerbed', ja: '桃の花ちいさな花壇', ko: '분홍 복숭아 꽃밭' } },
    { id: 'hd_kumquat_pots', slot: 'yard', price: 350, name: { 'zh-TW': '開運金桔盆栽', 'zh-CN': '开运金桔盆栽', en: 'Lucky Kumquat Pots', ja: '開運きんかん鉢植え', ko: '행운 금귤 화분' } },
    { id: 'lny_couplets', slot: 'house', price: 350, name: { 'zh-TW': '紅金福字春聯', 'zh-CN': '红金福字春联', en: 'Red-Gold Spring Couplets', ja: '紅金福の春聯', ko: '홍금 복 춘련' } },
    { id: 'lny_mahjong_lamp', slot: 'yard', price: 888, name: { 'zh-TW': '麻將發財小燈箱', 'zh-CN': '麻将发财小灯箱', en: 'Lucky Tile Lamp', ja: '開運麻雀ライト', ko: '행운 마작 램프' } },
    { id: 'hd_ingot_fountain', slot: 'yard', price: 666, name: { 'zh-TW': '遇水則發噴泉', 'zh-CN': '遇水则发喷泉', en: 'Lucky Water Fountain', ja: '金運の噴水', ko: '행운 분수' } },
    { id: 'lny_ingot_cart', slot: 'yard', price: 420, name: { 'zh-TW': '金元寶招財車', 'zh-CN': '金元宝招财车', en: 'Gold Ingot Coin Cart', ja: '金元宝古銭ワゴン', ko: '금원보 엽전 수레' } },
    { id: 'hd_daruma_doll', slot: 'yard', price: 360, name: { 'zh-TW': '招福達摩不倒翁', 'zh-CN': '招福达摩不倒翁', en: 'Lucky Daruma Doll', ja: '招福だるま', ko: '복 부르는 다루마' } },
    { id: 'hd_lion_buddy', slot: 'yard', price: 888, name: { 'zh-TW': '招財萌萌小舞獅', 'zh-CN': '招财萌萌小舞狮', en: 'Lucky Mini Lion Buddy', ja: '招福ミニ獅子舞くん', ko: '복덩이 미니 사자탈' } },
    { id: 'val_heart_fountain', slot: 'yard', valEvent: true, price: 680, name: { 'zh-TW': '愛心大理石噴泉', 'zh-CN': '爱心大理石喷泉', en: 'Heart Marble Fountain', ja: 'ハート大理石の噴水', ko: '하트 대리석 분수' } },
    { id: 'val_rose_arch', slot: 'yard', valEvent: true, price: 750, name: { 'zh-TW': '玫瑰愛心拱門', 'zh-CN': '玫瑰爱心拱门', en: 'Blooming Rose Heart Arch', ja: '薔薇のハートアーチ', ko: '장미 하트 아치' } }
  ];

  /* ---------- 5. High-Saturation 3D Custom SVG Artwork for All 32 Items ---------- */
  function itemSvg(id) {
    // --- Tab 1: 8 Monthly Lunar New Year Items ---
    if (id === 'lny_couplets') return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="14" width="12" height="40" rx="3" fill="#DC2626" stroke="#FBBF24" stroke-width="2.2"/><rect x="46" y="14" width="12" height="40" rx="3" fill="#DC2626" stroke="#FBBF24" stroke-width="2.2"/><rect x="16" y="4" width="32" height="10" rx="3" fill="#DC2626" stroke="#FBBF24" stroke-width="2"/><polygon points="32,17 43,28 32,39 21,28" fill="#DC2626" stroke="#FDE047" stroke-width="2.2"/><text x="32" y="33" text-anchor="middle" font-size="14" font-weight="900" fill="#FEF08A">福</text><text x="12" y="30" text-anchor="middle" font-size="8" font-weight="900" fill="#FEF08A">新</text><text x="12" y="44" text-anchor="middle" font-size="8" font-weight="900" fill="#FEF08A">春</text><text x="52" y="30" text-anchor="middle" font-size="8" font-weight="900" fill="#FEF08A">吉</text><text x="52" y="44" text-anchor="middle" font-size="8" font-weight="900" fill="#FEF08A">祥</text></svg>';
    if (id === 'lny_lights' || id === 'ny_lights') return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="lgW25" cx="42%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFFDF2"/><stop offset="48%" stop-color="#FFE680"/><stop offset="100%" stop-color="#F59E0B"/></radialGradient></defs><rect x="4" y="8" width="56" height="48" rx="12" fill="#17244d" stroke="#FBBF24" stroke-width="2.2"/><path d="M8 38 L32 16 L56 38" fill="none" stroke="#6B3B16" stroke-width="2.2"/><circle cx="15" cy="33" r="4.8" fill="url(#lgW25)"/><circle cx="23" cy="25" r="4.8" fill="url(#lgW25)"/><circle cx="32" cy="18" r="5.5" fill="url(#lgW25)"/><circle cx="41" cy="25" r="4.8" fill="url(#lgW25)"/><circle cx="49" cy="33" r="4.8" fill="url(#lgW25)"/><circle cx="24" cy="41" r="4" fill="url(#lgW25)"/><circle cx="32" cy="39" r="4.4" fill="url(#lgW25)"/><circle cx="40" cy="41" r="4" fill="url(#lgW25)"/></svg>';
    if (id === 'lny_blossom') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 42 H46 L42 58 H22 Z" fill="#DC2626" stroke="#FBBF24" stroke-width="2.2"/><rect x="15" y="38" width="34" height="6" rx="3" fill="#FBBF24" stroke="#92400E" stroke-width="1.8"/><path d="M32 39 C30 28 24 22 18 16 M32 39 C34 26 42 20 48 14 M32 34 C32 22 33 14 32 8" fill="none" stroke="#78350F" stroke-width="3.2" stroke-linecap="round"/><circle cx="18" cy="16" r="6.5" fill="#FF85B3" stroke="#FFFDF5" stroke-width="1.6"/><circle cx="18" cy="16" r="2.2" fill="#FEF08A"/><circle cx="32" cy="10" r="7" fill="#FF669E" stroke="#FFFDF5" stroke-width="1.6"/><circle cx="32" cy="10" r="2.3" fill="#FEF08A"/><circle cx="47" cy="15" r="6.5" fill="#FFA3C8" stroke="#FFFDF5" stroke-width="1.6"/><circle cx="47" cy="15" r="2.2" fill="#FEF08A"/><circle cx="25" cy="24" r="5" fill="#FFA3C8" stroke="#FFFDF5" stroke-width="1.4"/><circle cx="40" cy="25" r="5" fill="#FF85B3" stroke="#FFFDF5" stroke-width="1.4"/></svg>';
    if (id === 'lny_lanterns') return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lnR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF5A6E"/><stop offset="50%" stop-color="#DC2626"/><stop offset="100%" stop-color="#991B1B"/></linearGradient></defs><line x1="32" y1="4" x2="32" y2="11" stroke="#FBBF24" stroke-width="3"/><rect x="23" y="10" width="18" height="5" rx="2.5" fill="#FBBF24" stroke="#92400E" stroke-width="1.8"/><ellipse cx="32" cy="30" rx="19" ry="16" fill="url(#lnR)" stroke="#FBBF24" stroke-width="2.4"/><ellipse cx="32" cy="30" rx="9" ry="15.5" fill="none" stroke="#FDE047" stroke-width="1.6" opacity=".8"/><rect x="23" y="44" width="18" height="5" rx="2.5" fill="#FBBF24" stroke="#92400E" stroke-width="1.8"/><path d="M29 49 V58 M32 49 V60 M35 49 V58" stroke="#F59E0B" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="24" cy="23" rx="4.5" ry="2.2" transform="rotate(-24 24 23)" fill="#FFF" opacity=".45"/></svg>';
    if (id === 'lny_ingot_cart') return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="30" width="42" height="17" rx="5" fill="#DC2626" stroke="#FBBF24" stroke-width="2.4"/><path d="M16 30 Q31 12 46 30 Z" fill="#FBBF24" stroke="#92400E" stroke-width="2.2"/><ellipse cx="31" cy="22" rx="10" ry="6" fill="#FEF08A" stroke="#B45309" stroke-width="1.8"/><circle cx="19" cy="27" r="5" fill="#FB923C" stroke="#9A3412" stroke-width="1.6"/><circle cx="43" cy="27" r="5" fill="#FB923C" stroke="#9A3412" stroke-width="1.6"/><circle cx="20" cy="51" r="6.5" fill="#F59E0B" stroke="#78350F" stroke-width="2.4"/><circle cx="42" cy="51" r="6.5" fill="#F59E0B" stroke="#78350F" stroke-width="2.4"/><circle cx="20" cy="51" r="2.2" fill="#FEF08A"/><circle cx="42" cy="51" r="2.2" fill="#FEF08A"/></svg>';
    if (id === 'lny_lion_hat') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 42 C10 18, 54 18, 54 42 C54 50, 44 54, 32 54 C20 54, 10 50, 10 42 Z" fill="#DC2626" stroke="#FBBF24" stroke-width="2.6"/><circle cx="16" cy="22" r="7" fill="#FEF08A" stroke="#B45309" stroke-width="2"/><circle cx="48" cy="22" r="7" fill="#FEF08A" stroke="#B45309" stroke-width="2"/><circle cx="32" cy="14" r="6" fill="#FBBF24" stroke="#92400E" stroke-width="2"/><ellipse cx="23" cy="36" rx="5.5" ry="6" fill="#FFFDF5" stroke="#78350F" stroke-width="1.8"/><ellipse cx="41" cy="36" rx="5.5" ry="6" fill="#FFFDF5" stroke="#78350F" stroke-width="1.8"/><circle cx="24" cy="36" r="2.6" fill="#1E1B4B"/><circle cx="40" cy="36" r="2.6" fill="#1E1B4B"/><ellipse cx="32" cy="43" rx="6" ry="3.8" fill="#FBBF24" stroke="#92400E" stroke-width="1.6"/><path d="M12 45 C18 49 46 49 52 45" fill="none" stroke="#FFFDF5" stroke-width="4" stroke-linecap="round"/></svg>';
    if (id === 'lny_tang_cape') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 16 Q32 10 46 16 L56 50 Q32 58 8 50 Z" fill="#DC2626" stroke="#FBBF24" stroke-width="2.6" stroke-linejoin="round"/><path d="M22 18 Q32 24 42 18" fill="none" stroke="#FFFDF5" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="25" r="4" fill="#FBBF24" stroke="#92400E" stroke-width="1.6"/><path d="M12 48 Q32 55 52 48" fill="none" stroke="#FEF08A" stroke-width="3.5" stroke-linecap="round"/></svg>';
    if (id === 'lny_banner2027' || id === 'ny_banner') return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="g27v25" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF7C2"/><stop offset="45%" stop-color="#FFD94A"/><stop offset="80%" stop-color="#F5A623"/><stop offset="100%" stop-color="#FFE680"/></linearGradient></defs><rect x="2" y="10" width="60" height="44" rx="12" fill="#172554" stroke="#FBBF24" stroke-width="2.2"/><text x="32" y="42" text-anchor="middle" font-size="22" font-weight="900" fill="#8B4B00" stroke="#8B4B00" stroke-width="4" transform="translate(0 2.5)">2027</text><text x="32" y="42" text-anchor="middle" font-size="22" font-weight="900" fill="url(#g27v25)" stroke="#FFFBEB" stroke-width="1.1">2027</text><path d="M11 18l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2zM53 16l1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3z" fill="#FFFBEB"/></svg>';

    // --- Tab 2: Wardrobe Headwear (9 items) ---
    if (id === 'hw_berry_beret') return '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="36" rx="24" ry="15" fill="#FF6B9D" stroke="#9D174D" stroke-width="2.4"/><path d="M10 38 Q32 48 54 38" fill="none" stroke="#FFFDF5" stroke-width="5" stroke-linecap="round"/><path d="M32 14 C35 18 39 18 39 18 C39 18 36 22 32 22 C28 22 25 18 25 18 C25 18 29 18 32 14 Z" fill="#22C55E" stroke="#166534" stroke-width="1.6"/><circle cx="22" cy="30" r="2" fill="#FEF08A"/><circle cx="38" cy="28" r="2" fill="#FEF08A"/><circle cx="44" cy="34" r="2" fill="#FEF08A"/></svg>';
    if (id === 'hw_daisy_crown') return '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="36" rx="22" ry="9" fill="none" stroke="#22C55E" stroke-width="5.5"/><g fill="#FFFDF5" stroke="#CBD5E1" stroke-width="1.2"><circle cx="16" cy="34" r="6"/><circle cx="32" cy="28" r="7"/><circle cx="48" cy="34" r="6"/><circle cx="24" cy="38" r="5.5"/><circle cx="40" cy="38" r="5.5"/></g><circle cx="16" cy="34" r="2.6" fill="#FBBF24"/><circle cx="32" cy="28" r="3" fill="#FBBF24"/><circle cx="48" cy="34" r="2.6" fill="#FBBF24"/><circle cx="24" cy="38" r="2.4" fill="#FBBF24"/><circle cx="40" cy="38" r="2.4" fill="#FBBF24"/></svg>';
    if (id === 'hw_cool_cap') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 38 C12 18, 48 16, 50 38 Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="2.4"/><path d="M44 35 L60 39 C60 44, 52 46, 42 43 Z" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="2.2"/><path d="M12 38 H48" stroke="#FBBF24" stroke-width="3.6" stroke-linecap="round"/><path d="M24 26 L29 22 L34 26 L31 32 H27 Z" fill="#FEF08A"/></svg>';
    if (id === 'hw_croissant_band') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 48 C14 22, 50 22, 50 48" fill="none" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round"/><path d="M16 26 C22 14, 42 14, 48 26 C44 32, 20 32, 16 26 Z" fill="#FBBF24" stroke="#92400E" stroke-width="2.4"/><path d="M24 19 L22 29 M32 17 L32 30 M40 19 L42 29" stroke="#B45309" stroke-width="2"/></svg>';
    if (id === 'hw_bow_chef') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 34 C10 24, 18 12, 28 16 C32 10, 44 12, 46 20 C54 20, 54 32, 46 34 Z" fill="#FFFDF5" stroke="#CBD5E1" stroke-width="2.4"/><rect x="18" y="34" width="28" height="14" rx="4" fill="#FFFDF5" stroke="#CBD5E1" stroke-width="2.2"/><path d="M22 42 L32 38 L42 42 L32 46 Z" fill="#F43F5E"/><circle cx="32" cy="42" r="3.2" fill="#FFE4E6"/></svg>';
    if (id === 'hw_top_hat') return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="14" width="28" height="30" rx="4" fill="#1E293B" stroke="#0F172A" stroke-width="2.4"/><rect x="18" y="36" width="28" height="7" fill="#FBBF24" stroke="#92400E" stroke-width="1.6"/><ellipse cx="32" cy="46" rx="24" ry="6" fill="#334155" stroke="#0F172A" stroke-width="2.4"/><path d="M23 18 V32" stroke="#64748B" stroke-width="2.5" stroke-linecap="round" opacity=".6"/></svg>';
    if (id === 'hw_peach_ribbon') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24 L30 34 L12 44 Z M54 24 L34 34 L52 44 Z" fill="#DC2626" stroke="#FBBF24" stroke-width="2.2" stroke-linejoin="round"/><circle cx="32" cy="34" r="8" fill="#FF85B3" stroke="#FFFDF5" stroke-width="2"/><circle cx="32" cy="34" r="3" fill="#FEF08A"/><path d="M28 42 L24 54 M36 42 L40 54" stroke="#FBBF24" stroke-width="2.6" stroke-linecap="round"/></svg>';
    if (id === 'hw_god_hat') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 38 C18 18, 46 18, 46 38 Z" fill="#DC2626" stroke="#FBBF24" stroke-width="2.4"/><rect x="16" y="36" width="32" height="9" rx="4" fill="#FBBF24" stroke="#92400E" stroke-width="2"/><path d="M4 36 C4 30, 14 30, 16 36 C14 42, 4 42, 4 36 Z M60 36 C60 30, 50 30, 48 36 C50 42, 60 42, 60 36 Z" fill="#FDE047" stroke="#B45309" stroke-width="2"/><circle cx="32" cy="29" r="4.5" fill="#FEF08A" stroke="#92400E" stroke-width="1.6"/></svg>';
    if (id === 'hw_ingot_crown') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 42 L14 20 L24 30 L32 14 L40 30 L50 20 L54 42 Z" fill="#FBBF24" stroke="#92400E" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="32" cy="32" rx="9" ry="5.5" fill="#FEF08A" stroke="#B45309" stroke-width="1.8"/><rect x="12" y="42" width="40" height="8" rx="4" fill="#F59E0B" stroke="#78350F" stroke-width="2"/><circle cx="32" cy="46" r="3" fill="#EF4444"/></svg>';

    // --- Tab 2: Wardrobe Outfits (9 items) ---
    if (id === 'of_stripe_apron') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 14 H42 L48 54 H16 Z" fill="#FFFDF5" stroke="#0284C7" stroke-width="2.4"/><path d="M24 14 V54 M32 14 V54 M40 14 V54" stroke="#7DD3FC" stroke-width="3.2"/><rect x="24" y="34" width="16" height="11" rx="4" fill="#38BDF8" stroke="#0369A1" stroke-width="1.8"/></svg>';
    if (id === 'of_street_hoodie') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 16 Q32 8 46 16 L54 34 L46 38 L46 54 H18 V38 L10 34 Z" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 16 Q32 24 40 16" fill="#1D4ED8"/><rect x="23" y="36" width="18" height="10" rx="4" fill="#60A5FA" stroke="#1E3A8A" stroke-width="1.6"/><circle cx="32" cy="28" r="4" fill="#FBBF24" stroke="#92400E" stroke-width="1.4"/></svg>';
    if (id === 'of_caramel_overalls') return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="24" width="28" height="30" rx="6" fill="#D97706" stroke="#78350F" stroke-width="2.4"/><path d="M22 12 V26 M42 12 V26" stroke="#B45309" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="26" r="2.6" fill="#FEF08A"/><circle cx="42" cy="26" r="2.6" fill="#FEF08A"/><path d="M18 36 H46 M32 24 V54" stroke="#FDE68A" stroke-width="2" opacity=".6"/></svg>';
    if (id === 'of_tuxedo_bowtie') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 16 H48 L52 54 H12 Z" fill="#1E293B" stroke="#0F172A" stroke-width="2.4" stroke-linejoin="round"/><polygon points="24,16 40,16 32,38" fill="#FFFDF5"/><path d="M24 22 L32 26 L24 30 Z M40 22 L32 26 L40 30 Z" fill="#EF4444" stroke="#FBBF24" stroke-width="1.4"/><circle cx="32" cy="26" r="2.5" fill="#FBBF24"/><circle cx="32" cy="43" r="2" fill="#FBBF24"/><circle cx="32" cy="49" r="2" fill="#FBBF24"/></svg>';
    if (id === 'of_berry_dress') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 16 H42 L54 52 Q32 58 10 52 Z" fill="#FF85B3" stroke="#BE185D" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 50 Q32 56 52 50" fill="none" stroke="#FFFDF5" stroke-width="4" stroke-linecap="round"/><rect x="22" y="28" width="20" height="5" rx="2.5" fill="#FFFDF5"/><circle cx="32" cy="30.5" r="3.5" fill="#EF4444"/></svg>';
    if (id === 'of_lny_cloak') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 16 Q32 10 46 16 L56 52 Q32 58 8 52 Z" fill="#EF4444" stroke="#FBBF24" stroke-width="2.6"/><path d="M20 18 Q32 24 44 18" fill="none" stroke="#FEF08A" stroke-width="5" stroke-linecap="round"/><text x="32" y="42" text-anchor="middle" font-size="14" font-weight="900" fill="#FEF08A">福</text></svg>';
    if (id === 'of_tang_suit') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 16 H48 L52 54 H12 Z" fill="#DC2626" stroke="#FBBF24" stroke-width="2.4" stroke-linejoin="round"/><rect x="24" y="12" width="16" height="6" rx="2" fill="#B91C1C" stroke="#FBBF24" stroke-width="1.8"/><path d="M32 18 V54" stroke="#FBBF24" stroke-width="2.4"/><path d="M26 26 H38 M26 35 H38 M26 44 H38" stroke="#FEF08A" stroke-width="2.4" stroke-linecap="round"/></svg>';
    if (id === 'of_prince_tang') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 16 H48 L50 54 H14 Z" fill="#991B1B" stroke="#FBBF24" stroke-width="2.6" stroke-linejoin="round"/><rect x="24" y="11" width="16" height="6" rx="2" fill="#FBBF24" stroke="#78350F" stroke-width="1.6"/><path d="M32 17 V54" stroke="#FDE047" stroke-width="2.8"/><circle cx="23" cy="34" r="5" fill="none" stroke="#FBBF24" stroke-width="2"/><circle cx="41" cy="34" r="5" fill="none" stroke="#FBBF24" stroke-width="2"/></svg>';
    if (id === 'of_gold_gala') return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gGala" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF59D"/><stop offset="50%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#D97706"/></linearGradient></defs><path d="M20 14 H44 L54 54 Q32 60 10 54 Z" fill="url(#gGala)" stroke="#92400E" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 16 L32 28 L40 16" fill="#DC2626" stroke="#FFFDF5" stroke-width="1.6"/><circle cx="32" cy="36" r="5" fill="#EF4444" stroke="#FFFDF5" stroke-width="1.8"/></svg>';

    // --- Tab 3: Home & Yard Decor (6 items) ---
    if (id === 'hd_peach_bed') return '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="48" rx="26" ry="10" fill="#86EFAC" stroke="#15803D" stroke-width="2.2"/><rect x="10" y="42" width="44" height="12" rx="6" fill="#FDE68A" stroke="#B45309" stroke-width="2.2"/><circle cx="18" cy="34" r="7.5" fill="#FF85B3" stroke="#FFFDF5" stroke-width="1.8"/><circle cx="32" cy="28" r="8.5" fill="#FF669E" stroke="#FFFDF5" stroke-width="1.8"/><circle cx="46" cy="34" r="7.5" fill="#FFA3C8" stroke="#FFFDF5" stroke-width="1.8"/><circle cx="18" cy="34" r="2.5" fill="#FEF08A"/><circle cx="32" cy="28" r="2.8" fill="#FEF08A"/><circle cx="46" cy="34" r="2.5" fill="#FEF08A"/></svg>';
    if (id === 'hd_kumquat_pots') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 42 H44 L40 58 H24 Z" fill="#DC2626" stroke="#FBBF24" stroke-width="2.2"/><circle cx="32" cy="26" r="16" fill="#22C55E" stroke="#166534" stroke-width="2.2"/><circle cx="24" cy="22" r="4.5" fill="#FB923C" stroke="#FFFDF5" stroke-width="1.4"/><circle cx="36" cy="18" r="4.5" fill="#F59E0B" stroke="#FFFDF5" stroke-width="1.4"/><circle cx="40" cy="29" r="4.5" fill="#FB923C" stroke="#FFFDF5" stroke-width="1.4"/><circle cx="27" cy="32" r="4.2" fill="#FBBF24" stroke="#FFFDF5" stroke-width="1.4"/></svg>';
    if (id === 'hd_firecracker_curtain') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 14 Q32 22 58 14" fill="none" stroke="#FBBF24" stroke-width="4" stroke-linecap="round"/><g fill="#DC2626" stroke="#FBBF24" stroke-width="1.6"><rect x="12" y="18" width="8" height="16" rx="3"/><rect x="28" y="20" width="8" height="18" rx="3"/><rect x="44" y="18" width="8" height="16" rx="3"/></g><path d="M16 34 V46 M32 38 V50 M48 34 V46" stroke="#F59E0B" stroke-width="2.6" stroke-linecap="round"/></svg>';
    if (id === 'hd_star_lamp') return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="29" y="24" width="6" height="32" rx="3" fill="#475569" stroke="#1E293B" stroke-width="2"/><rect x="20" y="52" width="24" height="6" rx="3" fill="#334155" stroke="#1E293B" stroke-width="2"/><circle cx="32" cy="18" r="13" fill="#FEF08A" opacity=".45"/><path d="M23 14 H41 L38 28 H26 Z" fill="#FFFBEB" stroke="#D97706" stroke-width="2.2"/><path d="M32 15 L33.6 19 L37.8 19.5 L34.6 22 L35.5 26 L32 23.8 L28.5 26 L29.4 22 L26.2 19.5 L30.4 19 Z" fill="#F59E0B"/></svg>';
    if (id === 'hd_ingot_fountain') return '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="52" rx="26" ry="8" fill="#FFFDF5" stroke="#D97706" stroke-width="2.4"/><ellipse cx="32" cy="50" rx="20" ry="5" fill="#7DD3FC"/><rect x="27" y="28" width="10" height="22" fill="#FDE68A" stroke="#B45309" stroke-width="2"/><ellipse cx="32" cy="30" rx="16" ry="5.5" fill="#FFFDF5" stroke="#D97706" stroke-width="2"/><path d="M20 24 Q32 8 44 24 Z" fill="#FBBF24" stroke="#92400E" stroke-width="2.2"/><ellipse cx="32" cy="17" rx="7" ry="4" fill="#FEF08A" stroke="#B45309" stroke-width="1.6"/><path d="M18 32 Q12 40 16 49 M46 32 Q52 40 48 49" fill="none" stroke="#38BDF8" stroke-width="2.6" stroke-linecap="round"/></svg>';
    if (id === 'hd_lion_buddy') return '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="56" rx="20" ry="5" fill="rgba(120,30,10,.22)"/><rect x="18" y="38" width="28" height="17" rx="8" fill="#DC2626" stroke="#FBBF24" stroke-width="2.4"/><circle cx="32" cy="27" r="18" fill="#EF4444" stroke="#FBBF24" stroke-width="2.6"/><circle cx="17" cy="15" r="6" fill="#FEF08A" stroke="#B45309" stroke-width="2"/><circle cx="47" cy="15" r="6" fill="#FEF08A" stroke="#B45309" stroke-width="2"/><circle cx="32" cy="10" r="5" fill="#FBBF24" stroke="#92400E" stroke-width="1.8"/><ellipse cx="25" cy="26" rx="4.6" ry="5.2" fill="#FFFDF5" stroke="#78350F" stroke-width="1.6"/><ellipse cx="39" cy="26" rx="4.6" ry="5.2" fill="#FFFDF5" stroke="#78350F" stroke-width="1.6"/><circle cx="26" cy="26" r="2.3" fill="#1E1B4B"/><circle cx="38" cy="26" r="2.3" fill="#1E1B4B"/><ellipse cx="32" cy="33" rx="5.5" ry="3.2" fill="#FBBF24" stroke="#92400E" stroke-width="1.6"/><path d="M18 37 Q32 42 46 37" fill="none" stroke="#FFFDF5" stroke-width="4" stroke-linecap="round"/><circle cx="23" cy="53" r="4" fill="#FEF08A" stroke="#B45309" stroke-width="1.8"/><circle cx="41" cy="53" r="4" fill="#FEF08A" stroke="#B45309" stroke-width="1.8"/></svg>';
    return ico('star', 44);
  }

  /* ---------- 6. 6-Tier Coin Packs ---------- */
  var COIN_PACKS = [
    { id: 'coin_200', price: '$0.99', coins: 200, bonus: '', badge: '', name: { 'zh-TW': '小把金幣', 'zh-CN': '小把金币', en: 'Handful of Coins', ja: 'コインひと握り', ko: '작은 코인 주머니' } },
    { id: 'coin_450', price: '$1.99', coins: 450, bonus: '+12%', badge: '', name: { 'zh-TW': '金幣束口袋', 'zh-CN': '金币束口袋', en: 'Coin Pouch', ja: 'コイン巾着', ko: '코인 복주머니' } },
    { id: 'coin_1200', price: '$4.99', coins: 1200, bonus: '+20%', badge: 'hot', name: { 'zh-TW': '金幣寶箱', 'zh-CN': '金币宝箱', en: 'Coin Treasure Box', ja: 'コイン宝箱', ko: '코인 보물상자' } },
    { id: 'coin_2600', price: '$9.99', coins: 2600, bonus: '+30%', badge: '', name: { 'zh-TW': '豪華金幣箱', 'zh-CN': '豪华金币箱', en: 'Deluxe Coin Chest', ja: '豪華コイン箱', ko: '럭셔리 코인 상자' } },
    { id: 'coin_5600', price: '$19.99', coins: 5600, bonus: '+40%', badge: '', name: { 'zh-TW': '烘焙大金庫', 'zh-CN': '烘焙大金库', en: 'Bakery Gold Vault', ja: 'ベーカリー大金庫', ko: '베이커리 대금고' } },
    { id: 'coin_15000', price: '$49.99', coins: 15000, bonus: '+50%', badge: 'best', name: { 'zh-TW': '皇家黃金庫', 'zh-CN': '皇家黄金库', en: 'Royal Gold Treasury', ja: 'ロイヤル黄金庫', ko: '로열 황금 금고' } }
  ];

  function coinPackSvg(tierIdx) {
    var tierN = Math.max(1, Math.min(6, Math.round(Number(tierIdx) || 1)));
    var src = (tierN === 3 || tierN === 4 || tierN === 6) ? ('assets/items/shop_coins_' + tierN + '_3d.webp?v=25.3.3') : ('assets/items/shop_coin_' + tierN + '.webp?v=25.3.3');
    return '<span class="ham-cp-glow" aria-hidden="true"><img class="ham-cp-3d' + ((tierN === 3 || tierN === 4 || tierN === 6) ? ' is-unified-chest' : '') + '" src="' + src + '" alt="" loading="lazy" decoding="async" draggable="false"></span>';
    if (tierIdx === 0) return '<svg viewBox="0 0 64 56" aria-hidden="true"><circle cx="24" cy="34" r="13" fill="#FBBF24" stroke="#92400E" stroke-width="2.2"/><circle cx="40" cy="30" r="13" fill="#FDE047" stroke="#92400E" stroke-width="2.2"/><circle cx="40" cy="30" r="8" fill="none" stroke="#FFFBEB" stroke-width="1.6"/></svg>';
    if (tierIdx === 1) return '<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M18 22 C12 30, 14 48, 32 48 C50 48, 52 30, 46 22 L40 12 H24 Z" fill="#F59E0B" stroke="#92400E" stroke-width="2.4"/><rect x="22" y="18" width="20" height="5" rx="2.5" fill="#DC2626"/><circle cx="32" cy="35" r="8" fill="#FEF08A" stroke="#B45309" stroke-width="1.8"/></svg>';
    if (tierIdx === 2) return chest3dSvg('gold', 56);
    if (tierIdx === 3) return chest3dSvg('deluxe', 58);
    if (tierIdx === 4) return '<svg viewBox="0 0 64 56" aria-hidden="true"><rect x="10" y="10" width="44" height="38" rx="8" fill="#F59E0B" stroke="#78350F" stroke-width="2.6"/><rect x="16" y="16" width="32" height="26" rx="5" fill="#FEF08A" stroke="#B45309" stroke-width="2"/><circle cx="32" cy="29" r="8" fill="#F59E0B" stroke="#78350F" stroke-width="2"/><circle cx="32" cy="29" r="3" fill="#FFFDF5"/></svg>';
    return '<svg viewBox="0 0 64 56" aria-hidden="true"><rect x="6" y="16" width="52" height="34" rx="8" fill="#F59E0B" stroke="#78350F" stroke-width="2.6"/><path d="M12 18 L18 4 L27 12 L32 3 L37 12 L46 4 L52 18 Z" fill="#FEF08A" stroke="#92400E" stroke-width="2.2"/><circle cx="22" cy="34" r="7" fill="#FEF08A" stroke="#B45309" stroke-width="1.8"/><circle cx="32" cy="32" r="8.5" fill="#FDE047" stroke="#92400E" stroke-width="2"/><circle cx="42" cy="34" r="7" fill="#FEF08A" stroke="#B45309" stroke-width="1.8"/></svg>';
  }

  /* ---------- 7. 4-Category 3D Enamel Mission Badge Wall ---------- */
  var BADGES = {
    monthly: [
      { id: 'm_01', mo: 1, c1: '#FF6B8B', c2: '#DC2626', name: { 'zh-TW': '1月 2027 新年煙火金鼠', 'zh-CN': '1月 2027 新年烟花金鼠', en: 'Jan 2027 New Year Hamster', ja: '1月 2027新年花火ハム', ko: '1월 2027 새해 불꽃 햄스터' }, req: { 'zh-TW': '1月遊玩 1 關解鎖', 'zh-CN': '1月游玩 1 关解锁', en: 'Play 1 level in Jan', ja: '1月に1ステージプレイ', ko: '1월 1스테이지 플레이' } },
      { id: 'm_02', mo: 2, c1: '#FBBF24', c2: '#B91C1C', name: { 'zh-TW': '2月 春節金元寶年糕', 'zh-CN': '2月 春节金元宝年糕', en: 'Feb Lunar Gold Ingot', ja: '2月 春節金元宝', ko: '2월 설날 금원보' }, req: { 'zh-TW': '2月農曆春節限定', 'zh-CN': '2月农历春节限定', en: 'Feb Lunar New Year', ja: '2月春節限定', ko: '2월 설날 한정' } },
      { id: 'm_03', mo: 3, c1: '#FF9EC7', c2: '#DB2777', name: { 'zh-TW': '3月 櫻花野餐馬卡龍', 'zh-CN': '3月 樱花野餐马卡龙', en: 'Mar Sakura Macaron', ja: '3月 桜マカロン', ko: '3월 벚꽃 마카롱' }, req: { 'zh-TW': '3月櫻花季限定', 'zh-CN': '3月樱花季限定', en: 'Mar Sakura Season', ja: '3月桜シーズン限定', ko: '3월 벚꽃 시즌 한정' } },
      { id: 'm_04', mo: 4, c1: '#A78BFA', c2: '#6D28D9', name: { 'zh-TW': '4月 彩蛋布丁兔耳鼠', 'zh-CN': '4月 彩蛋布丁兔耳鼠', en: 'Apr Easter Pudding', ja: '4月 イースタープリン', ko: '4월 부활절 푸딩' }, req: { 'zh-TW': '4月復活節限定', 'zh-CN': '4月复活节限定', en: 'Apr Easter Event', ja: '4月イースター限定', ko: '4월 부활절 한정' } },
      { id: 'm_05', mo: 5, c1: '#FB7185', c2: '#BE123C', name: { 'zh-TW': '5月 暖心草莓蛋糕', 'zh-CN': '5月 暖心草莓蛋糕', en: 'May Strawberry Cake', ja: '5月 いちごケーキ', ko: '5월 딸기 케이크' }, req: { 'zh-TW': '5月暖心季限定', 'zh-CN': '5月暖心季限定', en: 'May Sweet Season', ja: '5月スイーツ限定', ko: '5월 스위트 한정' } },
      { id: 'm_06', mo: 6, c1: '#38BDF8', c2: '#0284C7', name: { 'zh-TW': '6月 仲夏冰淇淋聖代', 'zh-CN': '6月 仲夏冰淇淋圣代', en: 'Jun Summer Sundae', ja: '6月 サマーサンデー', ko: '6월 여름 선데' }, req: { 'zh-TW': '6月初夏限定', 'zh-CN': '6月初夏限定', en: 'Jun Summer Event', ja: '6月サマー限定', ko: '6월 여름 한정' } },
      { id: 'm_07', mo: 7, c1: '#FDE047', c2: '#CA8A04', name: { 'zh-TW': '7月 海邊鳳梨可頌', 'zh-CN': '7月 海边凤梨可颂', en: 'Jul Beach Croissant', ja: '7月 ビーチクロワッサン', ko: '7월 해변 크루아상' }, req: { 'zh-TW': '7月海邊季限定', 'zh-CN': '7月海边季限定', en: 'Jul Beach Event', ja: '7月ビーチ限定', ko: '7월 해변 한정' } },
      { id: 'm_08', mo: 8, c1: '#FB923C', c2: '#C2410C', name: { 'zh-TW': '8月 夏日祭典糖蘋果', 'zh-CN': '8月 夏日祭典糖苹果', en: 'Aug Festival Apple', ja: '8月 夏祭りりんご飴', ko: '8월 여름축제 사과사탕' }, req: { 'zh-TW': '8月夏日祭限定', 'zh-CN': '8月夏日祭限定', en: 'Aug Festival Event', ja: '8月夏祭り限定', ko: '8월 축제 한정' } },
      { id: 'm_09', mo: 9, c1: '#FBBF24', c2: '#92400E', name: { 'zh-TW': '9月 中秋玉兔月餅', 'zh-CN': '9月 中秋玉兔月饼', en: 'Sep Mooncake Bunny', ja: '9月 お月見うさぎ', ko: '9월 추석 월병 토끼' }, req: { 'zh-TW': '9月中秋限定', 'zh-CN': '9月中秋限定', en: 'Sep Mid-Autumn', ja: '9月お月見限定', ko: '9월 추석 한정' } },
      { id: 'm_10', mo: 10, c1: '#F97316', c2: '#6B21A8', name: { 'zh-TW': '10月 萬聖南瓜餅乾', 'zh-CN': '10月 万圣南瓜饼干', en: 'Oct Pumpkin Cookie', ja: '10月 ハロウィンかぼちゃ', ko: '10월 할로윈 호박쿠키' }, req: { 'zh-TW': '10月萬聖節限定', 'zh-CN': '10月万圣节限定', en: 'Oct Halloween', ja: '10月ハロウィン限定', ko: '10월 할로윈 한정' } },
      { id: 'm_11', mo: 11, c1: '#EA580C', c2: '#7C2D12', name: { 'zh-TW': '11月 感恩楓葉蘋果派', 'zh-CN': '11月 感恩枫叶苹果派', en: 'Nov Maple Apple Pie', ja: '11月 メープルアップルパイ', ko: '11월 단풍 애플파이' }, req: { 'zh-TW': '11月感恩季限定', 'zh-CN': '11月感恩季限定', en: 'Nov Thanksgiving', ja: '11月感謝祭限定', ko: '11월 감사절 한정' } },
      { id: 'm_12', mo: 12, c1: '#22C55E', c2: '#B91C1C', name: { 'zh-TW': '12月 聖誕薑餅屋倉鼠', 'zh-CN': '12月 圣诞姜饼屋仓鼠', en: 'Dec Gingerbread Hamster', ja: '12月 クリスマスハム', ko: '12월 크리스마스 햄스터' }, req: { 'zh-TW': '12月聖誕季限定', 'zh-CN': '12月圣诞季限定', en: 'Dec Christmas', ja: '12月クリスマス限定', ko: '12월 크리스마스 한정' } }
    ],
    career: [
      { id: 'c_clears', c1: '#FBBF24', c2: '#B45309', goals: [10, 50, 200], name: { 'zh-TW': '烘焙大師', 'zh-CN': '烘焙大师', en: 'Master Baker', ja: 'ベーカリー達人', ko: '베이커리 마스터' }, req: { 'zh-TW': '累積過關 10/50/200', 'zh-CN': '累积过关 10/50/200', en: 'Clear 10/50/200 levels', ja: '累計10/50/200クリア', ko: '누적 10/50/200 클리어' } },
      { id: 'c_streak', c1: '#FF7EB3', c2: '#BE185D', goals: [1, 5, 15], name: { 'zh-TW': '馬卡龍連勝神手', 'zh-CN': '马卡龙连胜神手', en: 'Macaron Streak Pro', ja: 'マカロン連勝王', ko: '마카롱 연승왕' }, req: { 'zh-TW': '達成7連勝 1/5/15次', 'zh-CN': '达成7连胜 1/5/15次', en: '7-Win Streak 1/5/15×', ja: '7連勝 1/5/15回', ko: '7연승 1/5/15회' } },
      { id: 'c_race', c1: '#60A5FA', c2: '#1D4ED8', goals: [1, 3, 10], name: { 'zh-TW': '可頌漂流冠軍', 'zh-CN': '可颂漂流冠军', en: 'Croissant Race Champ', ja: 'クロワッサン王者', ko: '크루아상 레이스 챔피언' }, req: { 'zh-TW': '可頌賽前3名 1/3/10次', 'zh-CN': '可颂赛前3名 1/3/10次', en: 'Top 3 in Race 1/3/10×', ja: 'レース3位内 1/3/10回', ko: '레이스 TOP3 1/3/10회' } },
      { id: 'c_stars', c1: '#FDE047', c2: '#CA8A04', goals: [30, 150, 500], name: { 'zh-TW': '起司星星王', 'zh-CN': '芝士星星王', en: 'Cheese Star King', ja: 'チーズスター王', ko: '치즈 스타 왕' }, req: { 'zh-TW': '累積星星 30/150/500', 'zh-CN': '累积星星 30/150/500', en: 'Earn 30/150/500 Stars', ja: 'スター 30/150/500個', ko: '별 30/150/500개' } },
      { id: 'c_sets', c1: '#C084FC', c2: '#7E22CE', goals: [1, 3, 6], name: { 'zh-TW': '裝扮大滿貫', 'zh-CN': '装扮大满贯', en: 'Grand Collector', ja: 'コレクション制覇', ko: '컬렉션 그랜드슬램' }, req: { 'zh-TW': '集滿收藏 1/3/6套', 'zh-CN': '集满收藏 1/3/6套', en: 'Complete 1/3/6 sets', ja: 'セット完成 1/3/6個', ko: '세트 완성 1/3/6개' } }
    ],
    social: [
      { id: 's_invite', c1: '#34D399', c2: '#047857', goals: [1, 3, 10], name: { 'zh-TW': '人氣邀請王', 'zh-CN': '人气邀请王', en: 'Popular Inviter', ja: '招待マスター', ko: '인기 초대왕' }, req: { 'zh-TW': '邀請好友 1/3/10位', 'zh-CN': '邀请好友 1/3/10位', en: 'Invite 1/3/10 friends', ja: '友達招待 1/3/10人', ko: '친구 초대 1/3/10명' } },
      { id: 's_gift', c1: '#FB7185', c2: '#BE123C', goals: [1, 10, 30], name: { 'zh-TW': '暖心送禮大使', 'zh-CN': '暖心送礼大使', en: 'Warm Gift Angel', ja: 'ハートお届け大使', ko: '따뜻한 선물 천사' }, req: { 'zh-TW': '送愛心/禮包 1/10/30次', 'zh-CN': '送爱心/礼包 1/10/30次', en: 'Send hearts 1/10/30×', ja: 'ハート送信 1/10/30回', ko: '하트 선물 1/10/30회' } },
      { id: 's_mvp', c1: '#FBBF24', c2: '#B45309', goals: [1, 3, 10], name: { 'zh-TW': '小隊黃金 MVP', 'zh-CN': '小队黄金 MVP', en: 'Squad Gold MVP', ja: 'チーム黄金MVP', ko: '팀 황금 MVP' }, req: { 'zh-TW': '小隊貢獻前3名 1/3/10次', 'zh-CN': '小队贡献前3名 1/3/10次', en: 'Squad Top 3 1/3/10×', ja: 'チーム貢献TOP3 1/3/10回', ko: '팀 기여 TOP3 1/3/10회' } },
      { id: 's_photo', c1: '#38BDF8', c2: '#0369A1', goals: [1, 5, 15], name: { 'zh-TW': '倉鼠攝影師', 'zh-CN': '仓鼠摄影师', en: 'Hamster Photographer', ja: 'ハムスター写真家', ko: '햄스터 포토그래퍼' }, req: { 'zh-TW': '拍照分享 1/5/15次', 'zh-CN': '拍照分享 1/5/15次', en: 'Share photos 1/5/15×', ja: '写真シェア 1/5/15回', ko: '사진 공유 1/5/15회' } }
    ],
    secret: [
      { id: 'x_founder2027', autoUnlock: true, c1: '#FFE259', c2: '#DC2626', name: { 'zh-TW': '2027 開服元老紀念章', 'zh-CN': '2027 开服元老纪念章', en: '2027 Launch Founder', ja: '2027 開設記念バッジ', ko: '2027 오픈 원로 배지' }, req: { 'zh-TW': '2027 新年開服遊玩即贈！', 'zh-CN': '2027 新年开服游玩即赠！', en: 'Played during 2027 launch!', ja: '2027新年リリース記念！', ko: '2027 새해 오픈 기념 증정!' } },
      { id: 'x_comeback', c1: '#A78BFA', c2: '#4C1D95', name: { 'zh-TW': '絕地大逆轉', 'zh-CN': '绝地大逆转', en: 'Miracle Comeback', ja: '奇跡の大逆転', ko: '기적의 대역전' }, req: { 'zh-TW': '僅剩最後 1 空格奇蹟翻盤', 'zh-CN': '仅剩最后 1 空格奇迹翻盘', en: 'Win with 1 slot remaining', ja: '残り1枠で逆転クリア', ko: '마지막 1칸 기적 클리어' } },
      { id: 'x_noboost', c1: '#34D399', c2: '#065F46', name: { 'zh-TW': '無道具神手', 'zh-CN': '无道具神手', en: 'Pure Skill Master', ja: 'ノーアイテム達人', ko: '노아이템 고수' }, req: { 'zh-TW': '全程不用道具連過 5 關', 'zh-CN': '全程不用道具连过 5 关', en: 'Clear 5 levels without boosters', ja: '道具なしで5連勝', ko: '아이템 없이 5연승' } }
    ]
  };

  function badgeSvg(b, earned, tier, sz) {
    var s = sz || 46;
    var rim = !earned ? '#94A3B8' : tier === 3 ? '#FFE46B' : tier === 2 ? '#E2E8F0' : '#F6B87A';
    var rimD = !earned ? '#475569' : tier === 3 ? '#B45309' : tier === 2 ? '#64748B' : '#9A4A10';
    var fill1 = earned ? b.c1 : '#CBD5E1';
    var fill2 = earned ? b.c2 : '#64748B';
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 64 64" class="ham-enamel-badge' + (earned ? ' is-earned' : ' is-locked') + '" aria-hidden="true">' +
      '<defs><linearGradient id="bg_' + b.id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + fill1 + '"/><stop offset="100%" stop-color="' + fill2 + '"/></linearGradient></defs>' +
      '<path d="M21 44 L16 60 L32 53 L48 60 L43 44" fill="' + (earned ? '#DC2626' : '#94A3B8') + '" stroke="' + rimD + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="32" cy="28" r="22" fill="' + rim + '" stroke="' + rimD + '" stroke-width="2.8"/>' +
      '<circle cx="32" cy="28" r="17.5" fill="url(#bg_' + b.id + ')" stroke="#FFFDF5" stroke-width="1.8"/>' +
      (b.mo
        ? '<text x="32" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFDF5" stroke="' + rimD + '" stroke-width="2.5" paint-order="stroke">' + b.mo + 'M</text>'
        : '<path d="M32 15 L35.2 22.8 L43.6 23.6 L37.2 29.2 L39 37.5 L32 33.2 L25 37.5 L26.8 29.2 L20.4 23.6 L28.8 22.8 Z" fill="#FFFDF5" stroke="' + rimD + '" stroke-width="1.4" stroke-linejoin="round"/>') +
      '<ellipse cx="24" cy="18" rx="6" ry="2.6" transform="rotate(-24 24 18)" fill="#FFF" opacity=".55"/>' +
    '</svg>';
  }

  /* ---------- 8. 8/8 Brag Poster PNG Generator (Share Happiness with Friends) ---------- */
  function generateBragPoster(opts, cb) {
    opts = opts || {};
    var W = 720, H = 1040;
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    if (!ctx) { if (cb) cb(null); return; }

    // Rich festive night-gold gradient background
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1B1145');
    bg.addColorStop(0.5, '#581C87');
    bg.addColorStop(1, '#991B1B');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Golden frame
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    // Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.fillText('2027 HAPPY NEW YEAR', W / 2, 86);
    ctx.fillStyle = '#FFFDF5';
    ctx.font = '800 28px system-ui, sans-serif';
    ctx.fillText(L({ 'zh-TW': '倉鼠美食家 · 8/8 新春全套收集達成！', 'zh-CN': '仓鼠美食家 · 8/8 新春全套收集达成！', en: 'Hamster Flow · 8/8 Lunar New Year Set!', ja: 'ハムスター美食家 · 8/8 完全制覇！', ko: '햄스터 미식가 · 8/8 올컬렉션 달성!' }), W / 2, 132);

    // Scene card frame
    ctx.fillStyle = '#2E1065';
    ctx.fillRect(54, 160, W - 108, 430);
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 5;
    ctx.strokeRect(54, 160, W - 108, 430);

    var finish = function (bgImg, heroImg) {
      if (bgImg) {
        ctx.save();
        ctx.beginPath(); ctx.rect(58, 164, W - 116, 422); ctx.clip();
        ctx.drawImage(bgImg, 58, 164, W - 116, 422);
        ctx.restore();
      }
      if (heroImg) {
        ctx.drawImage(heroImg, W / 2 - 110, 340, 220, 220);
      }
      // 8/8 badges strip
      ctx.fillStyle = 'rgba(255,253,245,0.95)';
      ctx.fillRect(54, 616, W - 108, 138);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
      ctx.strokeRect(54, 616, W - 108, 138);
      ctx.fillStyle = '#7C2D12';
      ctx.font = '900 22px system-ui, sans-serif';
      ctx.fillText(L({ 'zh-TW': '8/8 限定珍藏全部集滿 · ' + (opts.nick || '倉鼠大廚'), 'zh-CN': '8/8 限定珍藏全部集满 · ' + (opts.nick || '仓鼠大厨'), en: 'All 8/8 Collectibles Complete · ' + (opts.nick || 'Chef Hamster'), ja: '8/8 限定コレクション達成', ko: '8/8 한정 컬렉션 완성' }), W / 2, 650);
      ctx.font = '700 17px system-ui, sans-serif';
      ctx.fillStyle = '#B45309';
      var namesLine1 = LNY_ITEMS.slice(0, 4).map(function (it) { return L(it.name); }).join(' · ');
      var namesLine2 = LNY_ITEMS.slice(4, 8).map(function (it) { return L(it.name); }).join(' · ');
      ctx.fillText(namesLine1, W / 2, 692);
      ctx.fillText(namesLine2, W / 2, 724);

      // Footer card: Invite Code + Game Link + QR Code
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(54, 778, W - 108, 210);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
      ctx.strokeRect(54, 778, W - 108, 210);

      var code = opts.code || 'HAM-2027';
      var link = opts.link || ('https://claire330646.github.io/Claire-Lee/games/07-hamster/?invite=' + encodeURIComponent(code));
      ctx.textAlign = 'left';
      ctx.fillStyle = '#991B1B';
      ctx.font = '900 26px system-ui, sans-serif';
      ctx.fillText(L({ 'zh-TW': '我的好友分享碼：', 'zh-CN': '我的好友分享码：', en: 'My Friend Code:', ja: '招待コード：', ko: '친구 초대 코드:' }) + code, 80, 832);
      ctx.fillStyle = '#5C2B0C';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillText(L({ 'zh-TW': '掃碼或點擊連結立即免費試玩！', 'zh-CN': '扫码或点击链接立即免费试玩！', en: 'Scan QR or tap link to play free!', ja: 'QR読み取りで今すぐ無料プレイ！', ko: 'QR 스캔하고 바로 무료 플레이!' }), 80, 876);
      ctx.fillStyle = '#0369A1';
      ctx.font = '700 15px monospace';
      ctx.fillText('claire330646.github.io/Claire-Lee/games/07-hamster/', 80, 916);
      ctx.fillStyle = '#D97706';
      ctx.font = '800 18px system-ui, sans-serif';
      ctx.fillText('Hamster Flow · 2027 Lunar New Year', 80, 956);

      // Draw scannable QR code on bottom-right
      try {
        if (root.QRCode && root.QRCode.make) {
          var mat = root.QRCode.make(link);
          var qSize = 152, qx = W - 54 - qSize - 24, qy = 806;
          var cell = qSize / mat.length;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(qx - 6, qy - 6, qSize + 12, qSize + 12);
          ctx.fillStyle = '#1E1B4B';
          for (var r = 0; r < mat.length; r++) {
            for (var c = 0; c < mat.length; c++) {
              if (mat[r][c]) ctx.fillRect(qx + c * cell, qy + r * cell, Math.ceil(cell), Math.ceil(cell));
            }
          }
        }
      } catch (eQr) {}

      try { cb(canvas.toDataURL('image/png')); } catch (eD) { cb(null); }
    };

    var loaded = 0, bgImg = null, heroImg = null;
    var doneOne = function () { loaded++; if (loaded >= 2) finish(bgImg, heroImg); };
    var i1 = new Image(); i1.crossOrigin = 'anonymous';
    i1.onload = function () { bgImg = i1; doneOne(); }; i1.onerror = doneOne;
    i1.src = 'assets/home-meadow.webp';
    var i2 = new Image(); i2.crossOrigin = 'anonymous';
    i2.onload = function () { heroImg = i2; doneOne(); }; i2.onerror = doneOne;
    i2.src = opts.heroSrc || 'assets/hero-hamster-1.webp';
  }


  /* ===== v25.1 glossy 3D art overrides ===== */
  var _uid251 = 0;
  function f2(v) { return (Math.round(v * 100) / 100).toString(); }
  function ancientCoin(cx, cy, r) {
    var u = 'ac' + (++_uid251);
    var h = r * 0.46;
    var sw = Math.max(0.6, r * 0.1);
    function P(x, y) { return f2(cx + x) + ' ' + f2(cy + y); }
    return '<defs>' +
      '<linearGradient id="' + u + 'rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF6B0"/><stop offset="42%" stop-color="#FFD43B"/><stop offset="100%" stop-color="#D48800"/></linearGradient>' +
      '<radialGradient id="' + u + 'face" cx="36%" cy="28%" r="74%"><stop offset="0%" stop-color="#FFFBE0"/><stop offset="48%" stop-color="#FFE066"/><stop offset="100%" stop-color="#F0A000"/></radialGradient>' +
      '</defs>' +
      '<g class="ancient-coin">' +
      '<circle cx="' + f2(cx) + '" cy="' + f2(cy + r * 0.12) + '" r="' + f2(r) + '" fill="#8A4600"/>' +
      '<circle cx="' + f2(cx) + '" cy="' + f2(cy) + '" r="' + f2(r) + '" fill="url(#' + u + 'rim)" stroke="#7A3E00" stroke-width="' + f2(sw) + '"/>' +
      '<circle cx="' + f2(cx) + '" cy="' + f2(cy) + '" r="' + f2(r * 0.74) + '" fill="url(#' + u + 'face)" stroke="#C97A00" stroke-width="' + f2(sw * 0.7) + '"/>' +
      '<rect x="' + f2(cx - h / 2) + '" y="' + f2(cy - h / 2) + '" width="' + f2(h) + '" height="' + f2(h) + '" rx="' + f2(h * 0.12) + '" fill="#6B3200" stroke="#FFF1A8" stroke-width="' + f2(sw * 0.7) + '"/>' +
      '<ellipse cx="' + f2(cx - r * 0.38) + '" cy="' + f2(cy - r * 0.42) + '" rx="' + f2(r * 0.24) + '" ry="' + f2(r * 0.12) + '" transform="rotate(-32 ' + f2(cx - r * 0.38) + ' ' + f2(cy - r * 0.42) + ')" fill="#FFFFFF" opacity=".95"/>' +
      '<path d="M' + P(r * 0.48, -r * 0.78) + ' l' + f2(r * 0.08) + ' ' + f2(r * 0.18) + ' l' + f2(r * 0.18) + ' ' + f2(r * 0.08) + ' l-' + f2(r * 0.18) + ' ' + f2(r * 0.08) + ' l-' + f2(r * 0.08) + ' ' + f2(r * 0.18) + ' l-' + f2(r * 0.08) + ' -' + f2(r * 0.18) + ' l-' + f2(r * 0.18) + ' -' + f2(r * 0.08) + ' l' + f2(r * 0.18) + ' -' + f2(r * 0.08) + ' Z" fill="#FFFFFF"/>' +
      '</g>';
  }
  function goldIngot(cx, cy, w) {
    var u = 'gi' + (++_uid251);
    var s = w / 40;
    function g(x, y) { return f2(cx + x * s) + ' ' + f2(cy + y * s); }
    function n(v) { return f2(v * s); }
    var sw = Math.max(0.7, 1.4 * s);
    return '<defs>' +
      '<linearGradient id="' + u + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF9C4"/><stop offset="38%" stop-color="#FFD23F"/><stop offset="74%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#B45309"/></linearGradient>' +
      '<radialGradient id="' + u + 'd" cx="36%" cy="28%" r="72%"><stop offset="0%" stop-color="#FFFFF0"/><stop offset="32%" stop-color="#FFF3A0"/><stop offset="70%" stop-color="#FFC928"/><stop offset="100%" stop-color="#D97706"/></radialGradient>' +
      '</defs><g class="gold-ingot">' +
      '<ellipse cx="' + f2(cx) + '" cy="' + f2(cy + 12 * s) + '" rx="' + n(18) + '" ry="' + n(3) + '" fill="rgba(90,40,0,.28)"/>' +
      '<path d="M' + g(-19, -8) + ' C' + g(-21, -1) + ' ' + g(-16, 4) + ' ' + g(-12, 5) + ' C' + g(-8, 12) + ' ' + g(8, 12) + ' ' + g(12, 5) + ' C' + g(16, 4) + ' ' + g(21, -1) + ' ' + g(19, -8) + ' C' + g(16, -4) + ' ' + g(12, -2) + ' ' + g(8, -1.6) + ' C' + g(4, -1.2) + ' ' + g(-4, -1.2) + ' ' + g(-8, -1.6) + ' C' + g(-12, -2) + ' ' + g(-16, -4) + ' ' + g(-19, -8) + ' Z" fill="url(#' + u + 'b)" stroke="#7A3E00" stroke-width="' + f2(sw) + '" stroke-linejoin="round"/>' +
      '<path d="M' + g(-15, -4.2) + ' C' + g(-8, -1) + ' ' + g(8, -1) + ' ' + g(15, -4.2) + '" fill="none" stroke="#FFF6B8" stroke-width="' + n(1.1) + '" opacity=".9" stroke-linecap="round"/>' +
      '<circle cx="' + f2(cx) + '" cy="' + f2(cy - 4.4 * s) + '" r="' + n(8) + '" fill="url(#' + u + 'd)" stroke="#8A4600" stroke-width="' + f2(Math.max(0.6, 1.2 * s)) + '"/>' +
      '<ellipse cx="' + f2(cx - 2.8 * s) + '" cy="' + f2(cy - 7.2 * s) + '" rx="' + n(2.8) + '" ry="' + n(1.6) + '" transform="rotate(-28 ' + f2(cx - 2.8 * s) + ' ' + f2(cy - 7.2 * s) + ')" fill="#FFFFFF" opacity=".95"/>' +
      '</g>';
  }
  function peachBlossom3d(cx, cy, r) {
    var u = 'pb' + (++_uid251);
    var petals = '';
    for (var i = 0; i < 5; i++) {
      var deg = -90 + i * 72;
      var a = deg * Math.PI / 180;
      var px = cx + Math.cos(a) * r * 0.52;
      var py = cy + Math.sin(a) * r * 0.52;
      petals += '<ellipse cx="' + f2(px) + '" cy="' + f2(py) + '" rx="' + f2(r * 0.46) + '" ry="' + f2(r * 0.34) + '" transform="rotate(' + f2(deg + 90) + ' ' + f2(px) + ' ' + f2(py) + ')" fill="url(#' + u + ')" stroke="#D93678" stroke-width="' + f2(Math.max(0.45, r * 0.055)) + '"/>';
      petals += '<path d="M' + f2(px) + ' ' + f2(py - r * 0.28) + ' Q' + f2(px + r * 0.08) + ' ' + f2(py - r * 0.42) + ' ' + f2(px) + ' ' + f2(py - r * 0.5) + '" fill="none" stroke="#FFD0E4" stroke-width="' + f2(Math.max(0.4, r * 0.05)) + '" opacity=".0"/>';
    }
    return '<defs><radialGradient id="' + u + '" cx="38%" cy="30%" r="75%"><stop offset="0%" stop-color="#FFF0F6"/><stop offset="42%" stop-color="#FF9CC4"/><stop offset="100%" stop-color="#EE4A86"/></radialGradient></defs>' +
      '<g class="peach-bloom">' + petals + ancientCoin(cx, cy, r * 0.34) + '</g>';
  }
  function svgWrap(inner) { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + inner + '</svg>'; }
  function capeSvg() {
    return svgWrap('<ellipse cx="32" cy="58" rx="22" ry="4" fill="rgba(80,20,0,.22)"/>' +
      '<path d="M16 16 C10 28 8 46 12 56 C18 60 24 58 28 54 L30 22 Z" fill="#DC2626" stroke="#F6C453" stroke-width="1.8"/>' +
      '<path d="M48 16 C54 28 56 46 52 56 C46 60 40 58 36 54 L34 22 Z" fill="#B91C1C" stroke="#F6C453" stroke-width="1.8"/>' +
      '<path d="M18 18 C22 34 22 46 20 54" fill="none" stroke="#FBBF24" stroke-width="1.4" opacity=".8"/>' +
      '<path d="M46 18 C42 34 42 46 44 54" fill="none" stroke="#FDE68A" stroke-width="1.3" opacity=".7"/>' +
      '<path d="M12 52 C18 58 24 56 28 52 C26 58 16 60 12 56 Z" fill="#FFFDF8" stroke="#E7D7C4" stroke-width="1"/>' +
      '<path d="M52 52 C46 58 40 56 36 52 C38 58 48 60 52 56 Z" fill="#FFF8F0" stroke="#E7D7C4" stroke-width="1"/>' +
      '<ellipse cx="22" cy="16" rx="12" ry="8" fill="#FFFDF8" stroke="#E8D3BE" stroke-width="1.2"/>' +
      '<ellipse cx="42" cy="16" rx="12" ry="8" fill="#FFF8F1" stroke="#E8D3BE" stroke-width="1.2"/>' +
      '<ellipse cx="18" cy="14" rx="4" ry="2.4" fill="#FFFFFF" opacity=".9"/>' +
      '<circle cx="32" cy="18" r="3.4" fill="#FBBF24" stroke="#92400E" stroke-width="1.2"/>' +
      '<path d="M28 18 H36" stroke="#FFF3B0" stroke-width="1.2"/>' +
      '<path d="M32 21 q-3 5 -1 8 M32 21 q3 5 1 8" fill="none" stroke="#DC2626" stroke-width="1.6" stroke-linecap="round"/>');
  }
  function fanSvg() {
    var ribs = '';
    for (var i = 0; i < 7; i++) {
      var a = (-150 + i * 20) * Math.PI / 180;
      ribs += '<line x1="32" y1="50" x2="' + f2(32 + Math.cos(a) * 28) + '" y2="' + f2(46 + Math.sin(a) * 28) + '" stroke="#8A4B12" stroke-width="1.3"/>';
    }
    return svgWrap('<ellipse cx="32" cy="60" rx="16" ry="3" fill="rgba(80,20,0,.2)"/>' +
      '<path d="M32 50 L8 28 A28 28 0 0 1 56 28 Z" fill="#FFE4EE" stroke="#D4A017" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M32 50 L14 30 A22 22 0 0 1 50 30 Z" fill="#FFB7D0" opacity=".55"/>' +
      ribs +
      peachBlossom3d(22, 30, 7) + peachBlossom3d(40, 28, 6.2) +
      '<path d="M18 40 Q32 34 46 40" fill="none" stroke="#F6C453" stroke-width="1.6"/>' +
      '<circle cx="32" cy="50" r="3.2" fill="#FBBF24" stroke="#92400E" stroke-width="1.2"/>' +
      '<path d="M32 53 v6" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="32" cy="60" r="2.2" fill="#EF4444"/>');
  }
  function pouchSvg() {
    return svgWrap('<ellipse cx="32" cy="58" rx="16" ry="3.4" fill="rgba(80,20,0,.22)"/>' +
      '<path d="M18 28 C14 40 16 54 32 56 C48 54 50 40 46 28 C42 24 22 24 18 28 Z" fill="#F9A8D4" stroke="#C0266A" stroke-width="1.8"/>' +
      '<path d="M20 30 C24 46 40 46 44 30" fill="#C4B5FD" opacity=".55"/>' +
      '<path d="M22 22 C26 16 38 16 42 22 L46 28 C40 32 24 32 18 28 Z" fill="#FBCFE8" stroke="#D4A017" stroke-width="1.6"/>' +
      '<path d="M24 22 Q32 28 40 22" fill="none" stroke="#FDE68A" stroke-width="2"/>' +
      ancientCoin(32, 40, 6) +
      '<path d="M32 18 C28 10 24 12 26 16 M32 18 C36 10 40 12 38 16" fill="none" stroke="#F59E0B" stroke-width="1.8"/>' +
      '<path d="M32 50 v6" stroke="#F59E0B" stroke-width="1.6"/><circle cx="32" cy="57" r="2" fill="#FBBF24"/>');
  }
  var ART251 = {
    lny_blossom: function () {
      return svgWrap('<ellipse cx="32" cy="60" rx="18" ry="3" fill="rgba(60,20,0,.22)"/>' +
        '<path d="M18 42 H46 L42 58 H22 Z" fill="#DC2626" stroke="#F6C453" stroke-width="2"/>' +
        '<rect x="15" y="38" width="34" height="6" rx="3" fill="#FBBF24" stroke="#92400E" stroke-width="1.4"/>' +
        '<path d="M32 39 C28 28 22 22 18 16 M32 39 C36 26 44 20 48 14 M32 36 C32 24 32 16 32 10" fill="none" stroke="#7C3F12" stroke-width="2.6" stroke-linecap="round"/>' +
        peachBlossom3d(18, 16, 8) + peachBlossom3d(32, 10, 8.5) + peachBlossom3d(47, 15, 8) + peachBlossom3d(25, 26, 6) + peachBlossom3d(40, 26, 6));
    },
    lny_lion_hat: function () {
      return svgWrap('<ellipse cx="32" cy="58" rx="20" ry="3.5" fill="rgba(80,20,0,.2)"/>' +
        '<path d="M12 40 C12 18 52 18 52 40 C52 50 44 54 32 54 C20 54 12 50 12 40 Z" fill="#EF4444" stroke="#F6C453" stroke-width="2.2"/>' +
        '<path d="M16 36 C20 24 44 24 48 36" fill="#FBBF24" opacity=".35"/>' +
        ancientCoin(14, 22, 6.2) + ancientCoin(50, 22, 6.2) +
        goldIngot(32, 20, 22) +
        '<ellipse cx="24" cy="40" rx="5" ry="6" fill="#FFFDF5" stroke="#78350F" stroke-width="1.3"/>' +
        '<ellipse cx="40" cy="40" rx="5" ry="6" fill="#FFFDF5" stroke="#78350F" stroke-width="1.3"/>' +
        '<circle cx="25" cy="41" r="2.4" fill="#1E1B4B"/><circle cx="39" cy="41" r="2.4" fill="#1E1B4B"/>' +
        '<ellipse cx="32" cy="47" rx="5" ry="3" fill="#FBBF24" stroke="#92400E" stroke-width="1"/>');
    },
    lny_banner2027: function () {
      return svgWrap('<path d="M6 22 H58 V50 H6 Z" fill="#B91C1C" stroke="#F6C453" stroke-width="2" rx="4"/>' +
        '<text x="32" y="44" text-anchor="middle" font-size="18" font-weight="900" fill="#FFE066" stroke="#7C3A00" stroke-width="1.2">2027</text>' +
        ancientCoin(16, 16, 6) + goldIngot(32, 14, 20) + ancientCoin(48, 16, 6) +
        '<path d="M8 12 l2 4 M56 12 l-2 4" stroke="#FDE68A" stroke-width="1.5"/>');
    },
    lny_jp_fan: fanSvg,
    lny_kr_pouch: pouchSvg,
    lny_cape: capeSvg,
    lny_tang_cape: capeSvg,
    of_lny_cloak: capeSvg,
    lny_ingot_cart: function () {
      return svgWrap('<ellipse cx="32" cy="58" rx="22" ry="3.5" fill="rgba(80,20,0,.22)"/>' +
        '<rect x="8" y="30" width="44" height="16" rx="5" fill="#DC2626" stroke="#F6C453" stroke-width="2"/>' +
        goldIngot(24, 26, 20) + goldIngot(40, 24, 18) +
        ancientCoin(18, 50, 6.5) + ancientCoin(44, 50, 6.5) +
        '<path d="M52 36 h8" stroke="#F6C453" stroke-width="3" stroke-linecap="round"/>');
    },
    hd_ingot_fountain: function () {
      return svgWrap('<ellipse cx="32" cy="54" rx="24" ry="7" fill="#FFF7ED" stroke="#D97706" stroke-width="2"/>' +
        '<ellipse cx="32" cy="52" rx="18" ry="4.5" fill="#7DD3FC"/>' +
        '<rect x="28" y="32" width="8" height="18" rx="2" fill="#FDE68A" stroke="#B45309" stroke-width="1.4"/>' +
        goldIngot(32, 24, 28) + ancientCoin(16, 46, 5) + ancientCoin(48, 46, 5));
    },
    hw_ingot_crown: function () {
      return svgWrap('<path d="M10 42 L14 24 L24 36 L32 18 L40 36 L50 24 L54 42 Z" fill="#FBBF24" stroke="#92400E" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<rect x="10" y="40" width="44" height="10" rx="3" fill="#F59E0B" stroke="#92400E" stroke-width="1.6"/>' +
        goldIngot(32, 16, 22) + '<circle cx="20" cy="45" r="2.4" fill="#EF4444"/><circle cx="32" cy="45" r="2.6" fill="#EF4444"/><circle cx="44" cy="45" r="2.4" fill="#EF4444"/>');
    },
    hw_god_hat: function () {
      return svgWrap('<path d="M16 40 C16 22 48 22 48 40 L52 46 H12 Z" fill="#DC2626" stroke="#F6C453" stroke-width="2"/>' +
        '<path d="M8 34 C14 28 18 36 16 42" fill="#FBBF24" stroke="#92400E" stroke-width="1.2"/>' +
        '<path d="M56 34 C50 28 46 36 48 42" fill="#FBBF24" stroke="#92400E" stroke-width="1.2"/>' +
        goldIngot(32, 22, 20) + ancientCoin(22, 36, 4.5) + ancientCoin(42, 36, 4.5));
    },
    hw_peach_ribbon: function () {
      return svgWrap(peachBlossom3d(22, 24, 10) + peachBlossom3d(40, 22, 9) +
        '<path d="M24 40 C18 34 28 32 32 38 C36 32 46 34 40 40 C46 48 36 46 32 42 C28 46 18 48 24 40 Z" fill="#DC2626" stroke="#F6C453" stroke-width="1.4"/>' +
        '<path d="M30 44 v12 M34 44 v12" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/>');
    },
    hd_peach_bed: function () {
      return svgWrap('<ellipse cx="32" cy="50" rx="26" ry="9" fill="#86EFAC" stroke="#166534" stroke-width="1.6"/>' +
        '<path d="M8 48 Q32 58 56 48 L54 56 Q32 62 10 56 Z" fill="#B45309" stroke="#78350F" stroke-width="1.4"/>' +
        peachBlossom3d(18, 40, 8) + peachBlossom3d(32, 34, 9) + peachBlossom3d(46, 40, 8));
    },
    hd_daruma_doll: function () {
      return svgWrap('<ellipse cx="32" cy="58" rx="16" ry="3.2" fill="rgba(80,20,0,.22)"/>' +
        '<ellipse cx="32" cy="36" rx="18" ry="20" fill="#EF4444" stroke="#F6C453" stroke-width="2"/>' +
        '<ellipse cx="32" cy="40" rx="12" ry="12" fill="#FFF7ED" stroke="#F6C453" stroke-width="1.4"/>' +
        '<ellipse cx="25" cy="32" rx="4.2" ry="5" fill="#FFF" stroke="#7C2D12" stroke-width="1.2"/>' +
        '<ellipse cx="39" cy="32" rx="4.2" ry="5" fill="#FFF" stroke="#7C2D12" stroke-width="1.2"/>' +
        '<circle cx="25.6" cy="33" r="2" fill="#1E1B4B"/><circle cx="38.4" cy="33" r="2" fill="#1E1B4B"/>' +
        '<path d="M28 42 Q32 46 36 42" fill="none" stroke="#B45309" stroke-width="1.5" stroke-linecap="round"/>' +
        '<text x="32" y="52" text-anchor="middle" font-size="7" font-weight="900" fill="#B45309">福</text>' +
        '<ellipse cx="24" cy="24" rx="5" ry="2.4" transform="rotate(-24 24 24)" fill="#fff" opacity=".55"/>');
    },
    of_hanbok_pastel: function () {
      return svgWrap('<ellipse cx="32" cy="58" rx="18" ry="3" fill="rgba(80,20,0,.18)"/>' +
        '<path d="M22 16 H42 L46 28 H18 Z" fill="#FBCFE8" stroke="#F6C453" stroke-width="1.6"/>' +
        '<path d="M18 28 H46 L52 56 H12 Z" fill="#99F6E4" stroke="#0F766E" stroke-width="1.6"/>' +
        '<path d="M32 18 V30" stroke="#F472B6" stroke-width="2"/>' +
        '<path d="M32 30 C26 36 22 34 24 42" fill="none" stroke="#FB7185" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M32 30 C38 36 42 34 40 42" fill="none" stroke="#F9A8D4" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M16 50 H48" stroke="#F6C453" stroke-width="2"/>');
    },
    hw_jokduri: function () {
      return svgWrap('<ellipse cx="32" cy="40" rx="18" ry="8" fill="#1E1B4B" stroke="#F6C453" stroke-width="1.8"/>' +
        '<path d="M18 38 L22 22 H42 L46 38 Z" fill="#312E81" stroke="#F6C453" stroke-width="1.6"/>' +
        '<circle cx="32" cy="28" r="4" fill="#F9A8D4" stroke="#FDE68A" stroke-width="1.2"/>' +
        '<circle cx="24" cy="32" r="2.4" fill="#FDE68A"/><circle cx="40" cy="32" r="2.4" fill="#99F6E4"/>' +
        '<path d="M32 46 v8" stroke="#DC2626" stroke-width="1.8"/><circle cx="32" cy="55" r="2" fill="#FBBF24"/>');
    },
    hw_daisy_crown: function () {
      var flowers = '';
      var spots = [[14,30],[24,22],[34,20],[44,24],[52,32]];
      for (var i = 0; i < spots.length; i++) {
        var cx = spots[i][0], cy = spots[i][1];
        for (var k = 0; k < 6; k++) {
          var a = k * Math.PI / 3;
          flowers += '<ellipse cx="' + f2(cx + Math.cos(a) * 4.2) + '" cy="' + f2(cy + Math.sin(a) * 4.2) + '" rx="3.1" ry="2.2" transform="rotate(' + f2(k * 60) + ' ' + f2(cx + Math.cos(a) * 4.2) + ' ' + f2(cy + Math.sin(a) * 4.2) + ')" fill="#FFFDF8" stroke="#E7E5E4" stroke-width=".6"/>';
        }
        flowers += '<circle cx="' + cx + '" cy="' + cy + '" r="2.4" fill="#FBBF24" stroke="#D97706" stroke-width=".6"/>';
      }
      return svgWrap('<path d="M10 40 C18 28 46 26 56 40" fill="none" stroke="#16A34A" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M12 38 C20 30 44 28 54 38" fill="none" stroke="#4ADE80" stroke-width="2"/>' + flowers);
    },
    hw_berry_beret: function () {
      return svgWrap('<ellipse cx="32" cy="40" rx="22" ry="12" fill="#FB7185" stroke="#BE123C" stroke-width="1.8"/>' +
        '<path d="M12 42 Q32 52 52 42" fill="#FFF7ED" stroke="#FBCFE8" stroke-width="2"/>' +
        '<ellipse cx="34" cy="22" rx="8" ry="9" fill="#EF4444" stroke="#991B1B" stroke-width="1.4"/>' +
        '<path d="M30 16 Q34 10 40 16" fill="#22C55E"/>' +
        '<circle cx="32" cy="22" r="1" fill="#FDE68A"/><circle cx="36" cy="25" r="1" fill="#FDE68A"/>' +
        '<ellipse cx="24" cy="34" rx="6" ry="3" fill="#fff" opacity=".45"/>');
    },
    hw_croissant_band: function () {
      return svgWrap('<path d="M10 40 Q32 28 54 40" fill="none" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M16 34 C18 18 46 18 48 34 C42 28 36 36 32 30 C28 36 22 28 16 34 Z" fill="#F6C453" stroke="#B45309" stroke-width="1.6"/>' +
        '<path d="M22 26 Q32 22 42 26" fill="none" stroke="#FFF3B0" stroke-width="2"/>' +
        '<path d="M24 32 Q32 28 40 32" fill="none" stroke="#D97706" stroke-width="1.2"/>');
    },
    hw_bow_chef: function () {
      return svgWrap('<path d="M16 36 C14 18 50 18 48 36 Z" fill="#FFFDF8" stroke="#E7E5E4" stroke-width="1.6"/>' +
        '<rect x="14" y="34" width="36" height="10" rx="4" fill="#FFF7ED" stroke="#D6D3D1" stroke-width="1.4"/>' +
        '<path d="M22 40 C16 34 26 32 32 38 C38 32 48 34 42 40 C48 48 36 46 32 42 C28 46 16 48 22 40 Z" fill="#F9A8D4" stroke="#DB2777" stroke-width="1.3"/>' +
        ancientCoin(32, 40, 3.4));
    },
    hw_cool_cap: function () {
      return svgWrap('<path d="M14 36 C16 18 48 18 50 36 Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.8"/>' +
        '<path d="M12 36 H40 Q34 46 18 42 Z" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="1.4"/>' +
        '<path d="M46 32 H56" stroke="#FBBF24" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M32 24 l2 4 4 .4-3 2.6.8 4-3.8-2-3.8 2 .8-4-3-2.6 4-.4z" fill="#FDE68A" stroke="#B45309" stroke-width=".8"/>');
    },
    hw_top_hat: function () {
      return svgWrap('<ellipse cx="32" cy="46" rx="24" ry="6" fill="#1F2937" stroke="#F6C453" stroke-width="1.6"/>' +
        '<path d="M18 44 V18 Q32 12 46 18 V44 Z" fill="#111827" stroke="#374151" stroke-width="1.6"/>' +
        '<rect x="18" y="34" width="28" height="7" fill="#FBBF24" stroke="#92400E" stroke-width="1"/>' +
        '<rect x="28" y="34" width="8" height="7" fill="#FDE68A" stroke="#92400E" stroke-width="1"/>' +
        '<ellipse cx="26" cy="22" rx="4" ry="6" fill="#fff" opacity=".18"/>');
    }
  };
  var _itemSvgBase = itemSvg;
  itemSvg = function (id) {
    if (ART251[id]) return ART251[id]();
    return _itemSvgBase(id);
  };


  
  /* ---------- 9. v25.3 Candy-3D Transparent WebP Assets, Integrated Dressed Hamsters & Glossy Gold UI ---------- */
  var DRESSED_SPRITE_MAP = {
    '': 'hamster_base',
    of_sheep_onesie: 'of_sheep_onesie',
    of_pink_ny_cape: 'of_pink_ny_cape',
    of_kr_male_hanbok: 'of_kr_male_hanbok',
    of_gold_gala: 'of_kr_male_hanbok',
    of_hanbok_pastel: 'of_hanbok_pastel',
    of_jp_male_kimono: 'of_jp_male_kimono',
    of_jp_female_kimono: 'of_jp_female_kimono',
    lny_cape: 'lny_cape',
    of_tang_suit: 'of_tang_suit',
    of_prince_tang: 'of_prince_tang',
    of_stripe_apron: 'of_stripe_apron',
    of_street_hoodie: 'of_street_hoodie',
    of_caramel_overalls: 'of_caramel_overalls',
    of_tuxedo_bowtie: 'of_tuxedo_bowtie',
    of_daisy_dress: 'of_daisy_dress',
    of_berry_dress: 'of_berry_dress'
  };
  function dressedSrc(outfitId) {
    var fn = DRESSED_SPRITE_MAP[outfitId || ''] || 'hamster_base';
    return 'assets/dressed/' + fn + '.webp?v=25.3.2';
  }
  function hasDressedSprite(outfitId) {
    return !!(outfitId && DRESSED_SPRITE_MAP[outfitId]);
  }

  var ITEM_WEBP_MAP = {
    lny_couplets: 'lny_couplets',
    lny_lights: 'lny_lights',
    ny_lights: 'lny_lights',
    lny_blossom: 'lny_blossom',
    lny_lanterns: 'lny_lanterns',
    lny_jp_fan: 'lny_jp_fan',
    lny_lion_hat: 'lny_lion_hat',
    lny_kr_pouch: 'lny_kr_pouch',
    lny_banner2027: 'lny_banner2027',
    lny_ingot_cart: 'lny_ingot_cart',
    lny_fu_envelope: 'lny_fu_envelope',
    lny_red_envelope: 'lny_fu_envelope',
    lny_mahjong_lamp: 'hd_star_lamp',
    lny_ground_firework: 'lny_ground_firework',
    hw_berry_beret: 'hw_berry_beret',
    hw_daisy_crown: 'hw_daisy_crown',
    hw_cool_cap: 'hw_cool_cap',
    hw_croissant_band: 'hw_croissant_band',
    hw_bow_chef: 'hw_bow_chef',
    hw_top_hat: 'hw_top_hat',
    hw_peach_ribbon: 'hw_peach_ribbon',
    hw_god_hat: 'hw_god_hat',
    hw_jokduri: 'hw_jokduri',
    hw_ingot_crown: 'hw_ingot_crown',
    hd_peach_bed: 'hd_peach_bed',
    hd_kumquat_pots: 'hd_kumquat_pots',
    hd_star_lamp: 'hd_star_lamp',
    hd_ingot_fountain: 'hd_ingot_fountain',
    hd_daruma_doll: 'hd_daruma_doll',
    hd_lion_buddy: 'hd_lion_buddy',
    val_sweetheart_crown: 'val_sweetheart_crown',
    val_cupid_wings: 'val_cupid_wings',
    val_heart_bow: 'val_heart_bow',
    val_rose_bouquet: 'val_rose_bouquet',
    val_heart_fountain: 'val_heart_fountain',
    val_rose_arch: 'val_rose_arch'
  };
  function itemImgSrc(id) {
    if (DRESSED_SPRITE_MAP[id]) return dressedSrc(id);
    var fn = ITEM_WEBP_MAP[id] || id;
    return 'assets/items/' + fn + '.webp?v=' + (fn.indexOf('val_') === 0 ? '25.7.0' : '25.3.2');
  }
  itemSvg = function (id) {
    return '<img class="ham-item-3d-png" src="' + itemImgSrc(id) + '" alt="" loading="lazy" decoding="async" draggable="false">';
  };

  function goldInfinitySvg(sz) {
    var s = sz || 22;
    return '<svg class="ham-gold-inf-svg" viewBox="0 0 48 26" width="' + s + '" height="' + Math.round(s * 26 / 48) + '" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="gInfFace" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#FFFBE0"/>' +
          '<stop offset="32%" stop-color="#FFE066"/>' +
          '<stop offset="68%" stop-color="#F59E0B"/>' +
          '<stop offset="100%" stop-color="#B45309"/>' +
        '</linearGradient>' +
        '<linearGradient id="gInfRim" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#92400E"/>' +
          '<stop offset="100%" stop-color="#451A03"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="url(#gInfRim)" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 1.6)"/>' +
      '<path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="url(#gInfFace)" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M12.5 7.4 C8.8 7.4 6.6 9.6 6.6 12.6 M35.5 7.4 C39.2 7.4 41.4 9.6 41.4 12.6" fill="none" stroke="#FFFDF5" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>' +
    '</svg>';
  }

  function cute2027Html() {
    return '<span class="ham-cute-2027" aria-label="2027"><i class="d1">2</i><i class="d2">0</i><i class="d3">2</i><i class="d4">7</i></span>';
  }


  /* ---------- 8. Date-Driven Full-Scene Seasonal Sync (v25.7.0) ---------- */
  function effectiveDateKey(nowDate) {
    try {
      if (typeof location !== 'undefined' && location.search) {
        var sp = new URLSearchParams(location.search);
        var dParam = sp.get('date');
        if (dParam && /^\d{4}-\d{2}-\d{2}$/.test(dParam)) return dParam;
      }
    } catch (e) {}
    var d = nowDate instanceof Date ? nowDate : new Date();
    var y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  var VALENTINE_LIVE_ENABLED = false; // manual launch only; never date-enable
  function valentineLive() { return VALENTINE_LIVE_ENABLED === true; }

  function getActiveSeason(nowDate) {
    try {
      if (typeof location !== 'undefined' && location.search) {
        var sp = new URLSearchParams(location.search);
        var sParam = (sp.get('season') || '').toLowerCase();
        if (sParam === 'valentine' && !valentineLive()) return 'lny';
        if (sParam === 'valentine' || sParam === 'lny' || sParam === 'sakura') return sParam;
      }
    } catch (e) {}
    var dk = effectiveDateKey(nowDate);
    if (valentineLive() && dk >= '2027-02-14' && dk <= '2027-02-28') return 'valentine';
    return 'lny';
  }

  function isValentineDay(nowDate) {
    try {
      if (typeof location !== 'undefined' && location.search) {
        var sp = new URLSearchParams(location.search);
        if (valentineLive() && sp.get('valentine_gift') === '1') return true;
      }
    } catch (e) {}
    return valentineLive() && effectiveDateKey(nowDate) === '2027-02-14';
  }

  function getSeasonPeekHat(nowDate) {
    if (valentineLive() && getActiveSeason(nowDate) === 'valentine') {
      return { cls: 'is-val-crown', src: 'assets/items/val_sweetheart_crown.webp?v=25.7.0' };
    }
    return { cls: 'is-gold-ingot', src: 'assets/items/hw_ingot_crown.webp?v=25.3.2' };
  }

  function hideValentineItems(list) {
    if (valentineLive() || !list) return list;
    return list.filter(function (it) { return !(it && (it.valEvent || String(it.id || '').indexOf('val_') === 0)); });
  }
  WARDROBE_HEADWEAR = hideValentineItems(WARDROBE_HEADWEAR);
  WARDROBE_HANDHELD = hideValentineItems(WARDROBE_HANDHELD);
  HOME_DECOR = hideValentineItems(HOME_DECOR);
  LNY_ITEMS = hideValentineItems(LNY_ITEMS);
  WARDROBE_OUTFITS = hideValentineItems(WARDROBE_OUTFITS);

  root.HamsterV25 = {
    VALENTINE_LIVE_ENABLED: VALENTINE_LIVE_ENABLED,
    valentineLive: valentineLive,
    effectiveDateKey: effectiveDateKey,
    getActiveSeason: getActiveSeason,
    isValentineDay: isValentineDay,
    getSeasonPeekHat: getSeasonPeekHat,
    itemImgSrc: itemImgSrc,
    dressedSrc: dressedSrc,
    hasDressedSprite: hasDressedSprite,
    goldInfinitySvg: goldInfinitySvg,
    cute2027Html: cute2027Html,
    ico: ico,
    infHeartHtml: infHeartHtml,
    chest3dSvg: chest3dSvg,
    macaronHeroSvg: macaronHeroSvg,
    macaronStepSvg: macaronStepSvg,
    LNY_ITEMS: LNY_ITEMS,
    WARDROBE_HEADWEAR: WARDROBE_HEADWEAR,
    WARDROBE_HANDHELD: WARDROBE_HANDHELD,
    WARDROBE_OUTFITS: WARDROBE_OUTFITS,
    HOME_DECOR: HOME_DECOR,
    COIN_PACKS: COIN_PACKS,
    coinPackSvg: coinPackSvg,
    BADGES: BADGES,
    badgeSvg: badgeSvg,
    itemSvg: itemSvg,
    generateBragPoster: generateBragPoster
  };
})(typeof window !== 'undefined' ? window : globalThis);
