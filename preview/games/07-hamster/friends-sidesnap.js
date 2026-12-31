/* v25.11.12-fix1: friends modal side-column bitmap helper. Loaded on demand by lobby.js. */
(function () {
  /* v25.11.12-fix1: iPad friends-list scroll FPS. While the friends modal is open, the
     side activity columns (filtered, floating icons visible beside the modal on iPad)
     are shown as a flattened bitmap of the same pixels, and the live columns are hidden
     with visibility (their animations keep their timeline). On close the live columns
     are shown again. Scoped to the friends modal only. */
  (function () {
    var active = false, token = 0, snaps = [];
  
  // prototype: paint .ham-side columns into canvases
  async function paintSides() {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const snaps = [];
    const log = [];
    function shadows(f) {
      const out = []; let i = 0;
      if (!f || f === 'none') return out;
      while (true) { const k = f.indexOf('drop-shadow(', i); if (k < 0) break; let depth = 0, j = k + 11; for (; j < f.length; j++) { if (f[j] === '(') depth++; else if (f[j] === ')') { depth--; if (depth === 0) break; } } out.push(f.slice(k + 12, j)); i = j; }
      return out;
    }
    function splitTop(s) {
      const parts = []; let depth = 0, cur = '';
      for (const ch of s) { if (ch === '(') depth++; if (ch === ')') depth--; if ((ch === ',' || ch === ' ') && depth === 0) { if (cur) parts.push(cur); cur = ''; } else cur += ch; }
      if (cur) parts.push(cur);
      return parts;
    }
    function layoutPos(el) {
      const op = el.offsetParent;
      if (!op || typeof el.offsetLeft !== 'number') {
        // SVG elements: recover the untransformed border box from the transformed rect
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const ow = parseFloat(cs.width), oh = parseFloat(cs.height);
        if (!cs.transform || cs.transform === 'none') return { x: r.left, y: r.top };
        const m = new DOMMatrix(cs.transform);
        const to = cs.transformOrigin.split(' ').map(parseFloat);
        const cx = to[0] || 0, cy = to[1] || 0;
        // rect corners = origin + M * (corner - origin) + T, origin = layout + c
        // bounding box min = layout + c + M*(corner-c) min + T
        const corners = [[-cx, -cy], [ow - cx, -cy], [-cx, oh - cy], [ow - cx, oh - cy]].map(([x, y]) => [m.a * x + m.c * y, m.b * x + m.d * y]);
        const minx = Math.min(...corners.map(p => p[0])), miny = Math.min(...corners.map(p => p[1]));
        return { x: r.left - (cx + minx + m.e), y: r.top - (cy + miny + m.f) };
      }
      const pr = op.getBoundingClientRect(); const pcs = getComputedStyle(op);
      // offsetParent rect is transformed? assume offsetParent untransformed
      return { x: pr.left + (parseFloat(pcs.borderLeftWidth) || 0) + el.offsetLeft - op.scrollLeft, y: pr.top + (parseFloat(pcs.borderTopWidth) || 0) + el.offsetTop - op.scrollTop };
    }
    function applyTransform(g, el, cs, lx, ly) {
      if (cs.transform && cs.transform !== 'none') {
        const m = new DOMMatrix(cs.transform);
        const to = cs.transformOrigin.split(' ').map(parseFloat);
        const ox = lx + (to[0] || 0), oy = ly + (to[1] || 0);
        g.translate(ox, oy); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); g.translate(-ox, -oy);
      }
    }
    async function svgImage(svg) {
      const clone = svg.cloneNode(true);
      const src = [svg, ...svg.querySelectorAll('*')], dst = [clone, ...clone.querySelectorAll('*')];
      const plist = ['fill','fill-opacity','fill-rule','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-dasharray','stroke-opacity','opacity','stop-color','stop-opacity','font-size','font-family','font-weight','display','visibility','clip-path','mask'];
      for (let i = 0; i < src.length; i++) { const cs = getComputedStyle(src[i]); let t = dst[i].getAttribute('style') || ''; for (const pr of plist) t += ';' + pr + ':' + cs.getPropertyValue(pr); dst[i].setAttribute('style', t); }
      const cs = getComputedStyle(svg);
      clone.setAttribute('width', parseFloat(cs.width)); clone.setAttribute('height', parseFloat(cs.height));
      if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const str = new XMLSerializer().serializeToString(clone);
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str); });
      return img;
    }
    function roundRect(g, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    }
    function gradient(g, bgi, x, y, w, h) {
      const m = /linear-gradient\((.*)\)$/.exec(bgi);
      if (!m) return null;
      const parts = splitTop(m[1]);
      let angle = 180;
      if (/deg$/.test(parts[0])) { angle = parseFloat(parts.shift()); }
      else if (/^to /.test(parts[0])) { const d = parts.shift(); angle = d === 'to top' ? 0 : d === 'to bottom' ? 180 : d === 'to right' ? 90 : 270; }
      const a = angle * Math.PI / 180;
      const dx = Math.sin(a), dy = -Math.cos(a);
      const len = Math.abs(w * dx) + Math.abs(h * dy);
      const cx = x + w / 2, cy = y + h / 2;
      const grd = g.createLinearGradient(cx - dx * len / 2, cy - dy * len / 2, cx + dx * len / 2, cy + dy * len / 2);
      const stops = []; const re = /(rgba?\([^)]*\)|#[0-9a-fA-F]+|[a-zA-Z]+)(?:\s+([\d.]+)%)?/g; let mm;
      while ((mm = re.exec(parts.join(' ')))) stops.push([mm[1], mm[2] != null ? parseFloat(mm[2]) / 100 : null]);
      stops.forEach((st, i) => grd.addColorStop(st[1] != null ? st[1] : i / Math.max(1, stops.length - 1), st[0]));
      return grd;
    }
    function radial(g, bgi, x, y, w, h) {
      const m = /radial-gradient\((.*)\)$/.exec(bgi);
      if (!m) return null;
      let body = m[1]; let cx = 0.5, cy = 0.5;
      const pre = /^\s*(circle|ellipse)([^,]*),/.exec(body);
      if (pre) { const at = /at ([\d.]+)% ([\d.]+)%/.exec(pre[2]); if (at) { cx = at[1] / 100; cy = at[2] / 100; } body = body.slice(pre[0].length); }
      const parts = splitTop(body);
      const grd = g.createRadialGradient(x + w * cx, y + h * cy, 0, x + w * cx, y + h * cy, Math.max(w, h) * 0.75);
      const stops = []; const re = /(rgba?\([^)]*\)|#[0-9a-fA-F]+|[a-zA-Z]+)(?:\s+([\d.]+)%)?/g; let mm;
      while ((mm = re.exec(parts.join(' ')))) stops.push([mm[1], mm[2] != null ? parseFloat(mm[2]) / 100 : null]);
      stops.forEach((st, i) => grd.addColorStop(st[1] != null ? st[1] : i / Math.max(1, stops.length - 1), st[0]));
      return grd;
    }
    function paintShadows(g, cs, drawShape) {
      const bs = cs.boxShadow;
      if (!bs || bs === 'none') return;
      // split shadows
      const list = []; let depth = 0, cur = '';
      for (const ch of bs) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && depth === 0) { list.push(cur); cur = ''; } else cur += ch; }
      if (cur.trim()) list.push(cur);
      for (const s of list) {
        if (/inset/.test(s)) continue;
        const col = (/rgba?\([^)]*\)/.exec(s) || [null])[0];
        const nums = s.replace(/rgba?\([^)]*\)/, '').trim().split(/\s+/).map(parseFloat);
        const [ox, oy, blur, spread] = [nums[0] || 0, nums[1] || 0, nums[2] || 0, nums[3] || 0];
        g.save(); g.shadowColor = col || 'rgba(0,0,0,.3)'; g.shadowBlur = blur; g.shadowOffsetX = ox; g.shadowOffsetY = oy;
        drawShape(spread); g.fillStyle = '#000'; g.fill(); g.restore();
      }
    }
    function paintBox(g, el, cs) {
      const r = el.getBoundingClientRect();
      const x = r.left, y = r.top, w = r.width, h = r.height;
      const rad = parseFloat(cs.borderTopLeftRadius) || 0;
      const radius = cs.borderTopLeftRadius.includes('%') ? Math.min(w, h) / 2 : rad;
      paintShadows(g, cs, (spread) => roundRect(g, x - spread, y - spread, w + 2 * spread, h + 2 * spread, radius + spread));
      g.save();
      roundRect(g, x, y, w, h, radius);
      let fill = null;
      if (cs.backgroundImage && cs.backgroundImage !== 'none') fill = gradient(g, cs.backgroundImage, x, y, w, h) || radial(g, cs.backgroundImage, x, y, w, h);
      if (!fill && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') fill = cs.backgroundColor;
      if (fill) { g.fillStyle = fill; g.fill(); }
      const bw = parseFloat(cs.borderTopWidth) || 0;
      if (bw > 0 && cs.borderTopStyle !== 'none') { roundRect(g, x + bw / 2, y + bw / 2, w - bw, h - bw, Math.max(0, radius - bw / 2)); g.lineWidth = bw; g.strokeStyle = cs.borderTopColor; g.stroke(); }
      g.restore();
    }
    function paintText(g, el, cs) {
      const r = el.getBoundingClientRect();
      const txt = el.textContent.trim();
      if (!txt) return;
      g.save();
      g.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const tx = r.left + r.width / 2, ty = r.top + r.height / 2 + parseFloat(cs.fontSize) * 0.04;
      const ts = cs.textShadow;
      if (ts && ts !== 'none') {
        const col = (/rgba?\([^)]*\)/.exec(ts) || ['rgba(0,0,0,.5)'])[0];
        const nums = ts.replace(/rgba?\([^)]*\)/, '').trim().split(/\s+/).map(parseFloat);
        g.shadowColor = col; g.shadowOffsetX = nums[0] || 0; g.shadowOffsetY = nums[1] || 0; g.shadowBlur = nums[2] || 0;
      }
      g.fillStyle = cs.color;
      g.fillText(txt, tx, ty);
      g.restore();
    }
    async function paintGraphic(g, el, cs) {
      let img = el;
      if (el.tagName.toLowerCase() === 'svg') img = await svgImage(el);
      const ow = parseFloat(cs.width), oh = parseFloat(cs.height);
      const lp = layoutPos(el);
      g.save();
      applyTransform(g, el, cs, lp.x, lp.y);
      for (const s of shadows(cs.filter)) { g.save(); g.filter = 'drop-shadow(' + s + ')'; g.drawImage(img, lp.x, lp.y, ow, oh); g.restore(); }
      g.filter = 'none';
      g.drawImage(img, lp.x, lp.y, ow, oh);
      g.restore();
    }
    for (const side of document.querySelectorAll('.ham-side')) {
      const sr = side.getBoundingClientRect();
      const pad = 40;
      const x0 = sr.left - pad, y0 = sr.top - pad, w = sr.width + pad * 2, h = sr.height + pad * 2;
      const c = document.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
      const g = c.getContext('2d'); g.scale(dpr, dpr); g.translate(-x0, -y0);
      const buttons = [...side.querySelectorAll('.ham-side-btn')];
      for (const btn of buttons) {
        const bcs = getComputedStyle(btn);
        if (bcs.display === 'none' || !btn.getClientRects().length) continue;
        paintBox(g, btn, bcs);
        for (const el of btn.querySelectorAll('img, svg')) {
          if (el.tagName.toLowerCase() === 'svg' && el.parentElement.closest('svg')) continue;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || !el.getClientRects().length) continue;
          try { await paintGraphic(g, el, cs); } catch (e) { log.push('gfx fail ' + e); }
        }
        for (const el of btn.querySelectorAll('small, em, span, b, i')) {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || el.hidden || !el.getClientRects().length) continue;
          if (el.querySelector('img, svg')) continue;
          paintBox(g, el, cs);
          paintText(g, el, cs);
        }
      }
      snaps.push({ data: c.toDataURL('image/png'), x: x0, y: y0, w, h });
    }
    return { snaps, log };
  }
    function isFriendsOpen() {
      var m = document.getElementById('ham-home-modal');
      return !!(m && !m.hidden && m.querySelector('.ham-pop.is-friends-modal'));
    }
    function sidesVisible() {
      var s = document.querySelector('#ham-home .ham-side');
      if (!s) return false;
      var r = s.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(s).display !== 'none';
    }
    function restore() {
      token++;
      if (!active && !snaps.length) return;
      active = false;
      snaps.forEach(function (im) { if (im.parentNode) im.parentNode.removeChild(im); });
      snaps = [];
      var home = document.getElementById('ham-home');
      if (home) home.classList.remove('is-fl-side-snap');
    }
    var pending = false;
    function apply() {
      if (active || pending || !isFriendsOpen() || !sidesVisible()) return;
      pending = true;
      var my = ++token;
      paintSides().then(function (res) {
        pending = false;
        if (my !== token || !isFriendsOpen()) return;
        var m = document.getElementById('ham-home-modal');
        var host = m && m.parentElement;
        var home = document.getElementById('ham-home');
        if (!host || !home) return;
        var hr = host.getBoundingClientRect();
        res.snaps.forEach(function (s) {
          var im = new Image();
          im.className = 'ham-side-snap';
          im.alt = '';
          im.setAttribute('aria-hidden', 'true');
          im.src = s.data;
          im.style.cssText = 'position:absolute;left:' + (s.x - hr.left + host.scrollLeft) + 'px;top:' + (s.y - hr.top + host.scrollTop) + 'px;width:' + s.w + 'px;height:' + s.h + 'px;z-index:49;pointer-events:none';
          host.insertBefore(im, m);
          snaps.push(im);
        });
        home.classList.add('is-fl-side-snap');
        active = true;
      }).catch(function () { pending = false; });
    }
    function sync() {
      if (isFriendsOpen()) apply();
      else restore();
    }
    function start() {
      /* The home (and its modal node) is rebuilt by showHome, so watch the document. */
      var mo = new MutationObserver(function () { sync(); });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true });
      sync();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  })();

})();
