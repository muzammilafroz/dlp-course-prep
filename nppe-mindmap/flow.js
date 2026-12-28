/* NPPE flowchart view. Data: window.FLOW_DATA.nppe1 / .nppe2 (written by flow_nppe1.py / flow_nppe2.py).
   Shapes: start/end = oval, do = process box, do + sub = call (expand in place or open alone),
   io = parallelogram, if = diamond (yes down, no right), loop = hexagon (next = dashed back arrow, done = exit).
   Every shape's `ref` is a card id of the mind map; clicking the shape opens that card. Hand-written; no build step. */
(function () {
  'use strict';
  const API = window.NPPE;
  if (!API) return;
  const FD = () => window.FLOW_DATA || {};   /* read late, so data loaded after this script still counts */
  const $ = s => document.querySelector(s);
  const canvas = $('#canvas'), mapStage = $('#stage'), fst = $('#fstage'), svg = $('#fedges'), crumbs = $('#fcrumbs');
  const outline = $('#outline'), legend = $('#legend'), pin = $('#pin'), fempty = $('#fempty');
  const VG = 30, HG = 46, P = 14, TAG = 16, LANE = 26;
  const DEFS = '<defs><marker id="fah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
    '<path class="ah" d="M0 0 L10 5 L0 10 z"/></marker></defs>';
  const SHAPE_NAME = { start: 'Start', end: 'End', do: 'Step', sub: 'Call', io: 'File / output', if: 'Decision', loop: 'Loop' };
  const BTN = { bLevel1: ['Collapse all', 'Close every opened call'], bLevel2: ['Open 1 level', 'Open the calls in this chart'], bAll: ['Expand all', 'Open every call, all the way down'], bOutline: ['Charts', 'List of all charts'] };
  const mapBtn = {};
  const store = {};
  let note = '';
  let K = null, D = null, S = null, regs = [], frames = [], edges = '', drag = null, chartsOn = false, mapLegend = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = API.esc;
  const fmt = t => esc(t || '').replace(/`([^`]+)`/g, '<code>$1</code>');
  const cssKey = k => (window.CSS && CSS.escape) ? CSS.escape(k) : k.replace(/["\\]/g, '\\$&');

  /* ---------- state ---------- */
  function state(k) {
    if (store[k]) return store[k];
    const d = FD()[k];
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('nppe-fl-' + k) || '{}'); } catch (e) { }
    const s = { open: new Set(saved.open || []), stack: (saved.stack || []).filter(f => d && d.flows[f]), tx: 30, ty: 20, s: 1, fitted: false, sel: null };
    if (d && !s.stack.length) s.stack = [d.main];
    store[k] = s;
    return s;
  }
  function save() { try { localStorage.setItem('nppe-fl-' + K, JSON.stringify({ open: [...S.open], stack: S.stack })); } catch (e) { } }
  const root = () => S.stack[S.stack.length - 1];
  const isCall = b => b.op === 'do' && b.sub && D.flows[b.sub];

  /* ---------- drawing primitives ---------- */
  function line(pts, o) {
    o = o || {};
    edges += '<path' + (o.cls ? ' class="' + o.cls + '"' : '') + ' d="M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + '"' +
      (o.arrow === false ? '' : ' marker-end="url(#fah)"') + '/>';
  }
  function label(x, y, t, anchor) { edges += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + esc(t) + '</text>'; }
  function dot(x, y) { edges += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.5"/>'; }
  function put(el, x, y, w, h) { el.style.left = x + 'px'; el.style.top = y + 'px'; regs.push({ el, x, y, w, h }); }

  /* Shapes are built first, measured together in one pass (sizes cached by content), then placed.
     Measuring each shape as it is added made the browser re-lay out the page once per shape. */
  const sizeCache = new Map();
  let pending = [];
  function mkEl(b, bkey, fid) {
    const el = document.createElement('div');
    const op = isCall(b) ? 'sub' : b.op;
    const T = API.getT();
    const rk = b.ref && T && T.byId[b.ref] ? T.byId[b.ref].k : 'step';
    el.className = 'fnode f-' + op + ' k-' + (rk || 'step');
    el.dataset.key = bkey;
    if (b.ref) el.dataset.ref = b.ref;
    let h = '<div class="ft">' + fmt(b.t) + '</div>';
    if (b.code) h += '<pre class="fc">' + esc(b.code) + '</pre>';
    if (op === 'sub') h += '<span class="fbtns"><button class="fx" type="button" title="Open this call here">' + (S.open.has(bkey) ? '−' : '+') +
      '</button><button class="fo" type="button" title="Show this chart on its own">↗</button></span>';
    el.innerHTML = h;
    el._b = b; el._fid = fid; el._op = op;
    if (b.code) {                       /* widen to the longest code line (Consolas 11px ≈ 6.1 px a character) */
      const longest = Math.max(...b.code.split('\n').map(l => l.length));
      const pad = op === 'sub' ? 92 : op === 'io' ? 64 : op === 'if' ? 150 : op === 'loop' ? 66 : 42;
      const w = Math.min(op === 'if' ? 600 : 520, Math.ceil(longest * 6.3) + pad + 6);
      if (w > (op === 'if' ? 290 : 268)) el.style.width = w + 'px';
    }
    const n = b.ref && T && T.byId[b.ref];
    el.title = (n ? API.strip(n.t) + ' — click for the full card' : '') + (op === 'sub' ? '\n+ opens the call here · ↗ shows its chart alone' : '');
    fst.appendChild(el);
    return el;
  }
  const sizeKey = (op, b) => op + '\u0001' + (b.t || '') + '\u0001' + (b.code || '');

  /* ---------- layout: build() makes elements; measure() sets wl, wr, h, term; place(cx, y) writes positions ---------- */
  function Lnode(b, bkey, fid) {
    const el = mkEl(b, bkey, fid), k = sizeKey(el._op, b);
    const o = {
      el, k, term: b.op === 'end',
      read() {                          /* phase 1: reads only */
        if (sizeCache.has(k)) return;
        if (el._op === 'if') {
          const inner = el.querySelector('.ft').offsetHeight + (b.code ? el.querySelector('.fc').offsetHeight + 4 : 0);
          sizeCache.set(k, { w: el.offsetWidth, h: Math.max(84, Math.round(inner * 2.25 + 18)) });
        } else sizeCache.set(k, { w: el.offsetWidth, h: el.offsetHeight });
      },
      measure() { const s = sizeCache.get(k); o.w = s.w; o.h = s.h; o.wl = o.wr = s.w / 2; },
      place(cx, y) { if (el._op === 'if') el.style.height = o.h + 'px'; put(el, cx - o.w / 2, y, o.w, o.h); }
    };
    pending.push(o);
    return o;
  }
  function Lseq(blocks, fid, path, stack) {
    const items = (blocks || []).map((b, i) => Lblock(b, fid, path + '.' + i, stack)).filter(Boolean);
    if (!items.length) return null;
    const o = {
      measure() {
        items.forEach(i => i.measure());
        o.wl = Math.max(...items.map(i => i.wl)); o.wr = Math.max(...items.map(i => i.wr));
        o.h = items.reduce((a, i) => a + i.h, 0) + VG * (items.length - 1);
        o.term = items[items.length - 1].term;
      },
      place(cx, y) {
        let yy = y;
        items.forEach((it, i) => {
          it.place(cx, yy); yy += it.h;
          if (i < items.length - 1) { if (!it.term) line([[cx, yy], [cx, yy + VG]]); yy += VG; }
        });
      }
    };
    return o;
  }
  function Lblock(b, fid, path, stack) {
    if (!b || !b.op) return null;
    const bkey = fid + '|' + path;
    if (b.op === 'if') return Lif(b, bkey, fid, path, stack);
    if (b.op === 'loop') return Lloop(b, bkey, fid, path, stack);
    if (isCall(b) && S.open.has(bkey) && !stack.includes(b.sub)) return Lframe(b, bkey, fid, stack);
    return Lnode(b, bkey, fid);
  }
  function Lif(b, bkey, fid, path, stack) {
    const d = Lnode(b, bkey, fid);
    const Y = Lseq(b.yes, fid, path + '.y', stack), N = Lseq(b.no, fid, path + '.n', stack);
    let dw, nx, yT, nT, both;
    const o = {
      measure() {
        d.measure(); if (Y) Y.measure(); if (N) N.measure();
        dw = d.wl;
        o.wl = Math.max(dw, Y ? Y.wl : 0);
        const rightOfYes = Math.max(dw, Y ? Y.wr : 0);
        nx = N ? rightOfYes + HG + N.wl : rightOfYes + HG * 0.7;
        o.wr = N ? nx + N.wr : nx + 8;
        const body = Math.max(Y ? Y.h : 0, N ? N.h : 0);
        yT = !!(Y && Y.term); nT = !!(N && N.term); both = yT && nT;
        o.h = d.h + VG + body + (body && !both ? 18 : 0);
        o.term = both;
      },
      place(cx, y) {
        d.place(cx, y);
        const my = y + d.h / 2, top = y + d.h + VG, mergeY = y + o.h, x2 = cx + nx;
        if (Y) { line([[cx, y + d.h], [cx, top]]); Y.place(cx, top); if (!yT) line([[cx, top + Y.h], [cx, mergeY]], { arrow: false }); }
        else line([[cx, y + d.h], [cx, mergeY]], { arrow: false });
        label(cx + 6, y + d.h + 13, b.yl || 'yes');
        if (N) { line([[cx + dw, my], [x2, my], [x2, top]]); N.place(x2, top); if (!nT) line([[x2, top + N.h], [x2, mergeY], [cx + 5, mergeY]]); }
        else line([[cx + dw, my], [x2, my], [x2, mergeY], [cx + 5, mergeY]]);
        label(cx + dw + 6, my - 6, b.nl || 'no');
        if (!both) dot(cx, mergeY);
      }
    };
    return o;
  }
  function Lloop(b, bkey, fid, path, stack) {
    const hd = Lnode(b, bkey, fid);
    const B = Lseq(b.body, fid, path + '.b', stack);
    let il, ir, bh;
    const o = {
      term: false,
      measure() {
        hd.measure(); if (B) B.measure();
        il = Math.max(hd.wl, B ? B.wl : 0); ir = Math.max(hd.wr, B ? B.wr : 0); bh = B ? B.h : 0;
        o.wl = il + LANE; o.wr = ir + LANE; o.h = hd.h + VG + bh + 30;
      },
      place(cx, y) {
        hd.place(cx, y);
        const my = y + hd.h / 2, top = y + hd.h + VG, bot = B ? top + bh : y + hd.h;
        if (B) { line([[cx, y + hd.h], [cx, top]]); B.place(cx, top); }
        const xl = cx - il - LANE + 8, xr = cx + ir + LANE - 8;
        if (!(B && B.term)) { line([[cx, bot], [cx, bot + 12], [xl, bot + 12], [xl, my], [cx - hd.wl, my]], { cls: 'back' }); label(xl + 5, bot + 25, 'next'); }
        line([[cx + hd.wr, my], [xr, my], [xr, y + o.h], [cx + 5, y + o.h]]);
        label(cx + hd.wr + 6, my - 6, 'done');
        dot(cx, y + o.h);
      }
    };
    return o;
  }
  function Lframe(b, bkey, fid, stack) {
    const head = Lnode(b, bkey, fid);
    const f = D.flows[b.sub];
    const inner = Lseq(f.steps, b.sub, '', stack.concat(b.sub));
    const fr = document.createElement('div');
    fr.className = 'fframe';
    fr.innerHTML = '<span class="ftag" data-sub="' + esc(b.sub) + '" title="Show this chart on its own">' + esc(f.title) + (f.loc ? ' · ' + esc(f.loc) : '') + '</span>';
    fst.appendChild(fr);
    let il, ir;
    const o = {
      term: false,
      measure() {
        head.measure(); if (inner) inner.measure();
        il = Math.max(head.wl, inner ? inner.wl : 0) + P; ir = Math.max(head.wr, inner ? inner.wr : 0) + P;
        o.wl = il; o.wr = ir; o.h = P + TAG + head.h + (inner ? VG + inner.h : 0) + P;
      },
      place(cx, y) {
        Object.assign(fr.style, { left: (cx - il) + 'px', top: y + 'px', width: (il + ir) + 'px', height: o.h + 'px' });
        frames.push({ bkey, x0: cx - il, y0: y, x1: cx + ir, y1: y + o.h });
        line([[cx, y], [cx, y + P + TAG]], { arrow: false });
        head.place(cx, y + P + TAG);
        if (inner) { const t = y + P + TAG + head.h; line([[cx, t], [cx, t + VG]]); inner.place(cx, t + VG); }
        line([[cx, y + o.h - P], [cx, y + o.h]], { arrow: false });
      }
    };
    return o;
  }

  /* how many shapes a chart shows with a given open set (no DOM), for the Expand-all budget */
  function countShown(fid, open, stack) {
    let n = 0;
    (function walk(blocks, f, path, st) {
      (blocks || []).forEach((b, i) => {
        const p = path + '.' + i, k = f + '|' + p;
        n++;
        if (b.op === 'if') { walk(b.yes, f, p + '.y', st); walk(b.no, f, p + '.n', st); }
        else if (b.op === 'loop') walk(b.body, f, p + '.b', st);
        else if (isCall(b) && open.has(k) && !st.includes(b.sub)) walk(D.flows[b.sub].steps, b.sub, '', st.concat(b.sub));
      });
    })(D.flows[fid].steps, fid, '', stack);
    return n;
  }

  /* ---------- render ---------- */
  function render() {
    regs = []; frames = []; edges = ''; pending = [];
    fst.querySelectorAll('.fnode,.fframe').forEach(e => e.remove());
    const fid = root(), f = D.flows[fid];
    const L = Lseq(f.steps, fid, '', [fid]);
    if (!L) { svg.innerHTML = ''; return; }
    pending.forEach(o => o.read());
    L.measure();
    const cx = L.wl + 40;
    L.place(cx, 24);
    pending = [];
    svg.setAttribute('width', L.wl + L.wr + 80); svg.setAttribute('height', L.h + 70);
    svg.innerHTML = DEFS + edges;
    renderCrumbs(); markSel();
    if (chartsOn) renderCharts();
  }
  function renderCrumbs() {
    const parts = S.stack.map((fid, i) => {
      const f = D.flows[fid];
      return i === S.stack.length - 1 ? '<b>' + esc(f.title) + '</b>' : '<a data-back="' + i + '">' + esc(f.title) + '</a>';
    });
    const f = D.flows[root()];
    crumbs.innerHTML = 'Chart: ' + parts.join(' › ') + (f.loc ? ' <small>· ' + esc(f.loc) + '</small>' : '') +
      (S.stack.length > 1 ? ' <a data-back="' + (S.stack.length - 2) + '" class="up">↑ back</a>' : '') +
      (note ? '<div class="note">' + esc(note) + '</div>' : '');
  }
  function markSel() {
    fst.querySelectorAll('.fnode').forEach(el => el.classList.toggle('sel', el.dataset.key === S.sel));
  }
  function anchored(bkey, fn) {
    const before = regs.find(r => r.el.dataset.key === bkey);
    const b0 = before ? { x: before.x, y: before.y } : null;
    fn();
    const after = regs.find(r => r.el.dataset.key === bkey);
    if (b0 && after) { S.tx -= (after.x - b0.x) * S.s; S.ty -= (after.y - b0.y) * S.s; applyT(false); }
  }

  /* ---------- view transform ---------- */
  function applyT(smooth) {
    fst.classList.toggle('smooth', !!smooth);
    fst.style.transform = 'translate(' + S.tx + 'px,' + S.ty + 'px) scale(' + S.s + ')';
  }
  function bounds() {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    regs.forEach(r => { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); });
    fst.querySelectorAll('.fframe').forEach(fr => { const x = parseFloat(fr.style.left), w = parseFloat(fr.style.width); x0 = Math.min(x0, x); x1 = Math.max(x1, x + w); });
    return { x0: x0 - 40, y0: y0 - 10, x1: x1 + 60, y1: y1 + 40 };
  }
  /* flowcharts are tall: start at the top; fit the width, but never below 65% so the text stays readable
     (a wide branch further down then runs off to the right and is reached by scrolling) */
  function fit() {
    if (!regs.length) return;
    const b = bounds(), cw = canvas.clientWidth, ch = canvas.clientHeight - 50, bw = b.x1 - b.x0;
    S.s = clamp(cw / bw, 0.65, 1);
    const hh = (b.y1 - b.y0) * S.s;
    S.tx = bw * S.s <= cw ? (cw - bw * S.s) / 2 - b.x0 * S.s : 10 - b.x0 * S.s;
    const top = (crumbs.offsetHeight || 30) + 22;
    S.ty = top + (hh < ch - top ? (ch - top - hh) / 2 : 0) - b.y0 * S.s;
    applyT(true);
  }
  function zoom(f, mx, my) {
    if (mx === undefined) { mx = canvas.clientWidth / 2; my = canvas.clientHeight / 2; }
    const ns = clamp(S.s * f, 0.12, 2.5);
    S.tx = mx - (mx - S.tx) * ns / S.s; S.ty = my - (my - S.ty) * ns / S.s; S.s = ns; applyT(false);
  }
  function rectOf(el) { return regs.find(r => r.el === el); }
  function center(el) {
    const r = rectOf(el); if (!r) return;
    S.tx = canvas.clientWidth / 2 - (r.x + r.w / 2) * S.s;
    S.ty = canvas.clientHeight / 2 - (r.y + r.h / 2) * S.s;
    applyT(true);
  }
  function keepInView(el, extra) {
    const r = rectOf(el); if (!r) return;
    let x0 = r.x, y0 = r.y, x1 = r.x + r.w, y1 = r.y + r.h;
    if (extra) { x0 = Math.min(x0, extra.x0); y0 = Math.min(y0, extra.y0); x1 = Math.max(x1, extra.x1); y1 = Math.max(y1, extra.y1); }
    const m = 30, cw = canvas.clientWidth, ch = canvas.clientHeight;
    const sx0 = S.tx + x0 * S.s, sx1 = S.tx + x1 * S.s, sy0 = S.ty + y0 * S.s, sy1 = S.ty + y1 * S.s;
    let dx = 0, dy = 0;
    if (sx1 - sx0 > cw - 2 * m) dx = m - sx0; else { if (sx1 > cw - m) dx = cw - m - sx1; if (sx0 + dx < m) dx = m - sx0; }
    if (sy1 - sy0 > ch - 2 * m - 40) dy = m + 40 - sy0; else { if (sy0 < m + 40) dy = m + 40 - sy0; else if (sy1 > ch - m) dy = ch - m - sy1; }
    if (dx || dy) { S.tx += dx; S.ty += dy; applyT(true); }
  }

  /* ---------- actions ---------- */
  const elByKey = k => fst.querySelector('.fnode[data-key="' + cssKey(k) + '"]');
  function toggle(bkey) {
    note = '';
    anchored(bkey, () => { if (S.open.has(bkey)) S.open.delete(bkey); else S.open.add(bkey); render(); });
    save();
    const el = elByKey(bkey);
    if (el && S.open.has(bkey)) {
      const fr = frames.find(f => f.bkey === bkey);
      if (fr) keepInView(el, { x0: fr.x0, y0: fr.y0, x1: fr.x1, y1: Math.min(fr.y1, fr.y0 + 600) });
      else keepInView(el);
    }
  }
  function drill(sub, keepSel) {
    if (!D.flows[sub]) return;
    note = '';
    const i = S.stack.indexOf(sub);
    if (i >= 0) S.stack = S.stack.slice(0, i + 1); else S.stack.push(sub);
    if (!keepSel) S.sel = null;
    save(); render(); fit(); setHash();
    if (!keepSel) showChartCard(sub);
  }
  function back(i) { S.stack = S.stack.slice(0, i + 1); S.sel = null; save(); render(); fit(); setHash(); showChartCard(root()); }
  function setHash() { try { history.replaceState(null, '', '#' + K + '/flow' + (root() !== D.main ? '/' + root() : '')); } catch (e) { } }

  function selectEl(el, how) {
    S.sel = el.dataset.key; markSel();
    showBoxCard(el._b, el._fid, el.dataset.key);
    if (how === 'center') center(el); else keepInView(el);
    API.hideHint();
  }
  function showBoxCard(b, fid, bkey) {
    const T = API.getT();
    const f = D.flows[fid];
    const ref = (b.ref && T.byId[b.ref]) ? b.ref : (f.ref && T.byId[f.ref] ? f.ref : null);
    if (ref) API.showCard(ref); else pin.innerHTML = '<div class="crumbs">&nbsp;</div>';
    const op = isCall(b) ? 'sub' : b.op;
    const box = document.createElement('div');
    box.className = 'fbox';
    box.innerHTML = '<div class="fbh"><span class="fshape f-' + op + '"></span>' + SHAPE_NAME[op] + ' in the chart <b>' + esc(f.title) + '</b>' + (f.loc ? ' · ' + esc(f.loc) : '') + '</div>' +
      '<div class="fbt">' + fmt(b.t) + '</div>' +
      (b.code ? '<pre class="code"><button class="copy" type="button" data-code="' + esc(b.code).replace(/"/g, '&quot;') + '">Copy</button>' + API.hl(b.code) + '</pre>' : '') +
      (op === 'if' ? '<div class="fbn">Yes → down · No → right, then both join at the dot.</div>' : '') +
      (op === 'loop' ? '<div class="fbn">The dashed arrow goes back for the next item; "done" leaves the loop.</div>' : '') +
      (op === 'sub' ? '<div class="fbb"><button type="button" data-fopen="' + esc(bkey) + '">' + (S.open.has(bkey) ? 'Close the call' : 'Open the call here') + '</button>' +
        '<button type="button" data-fdrill="' + esc(b.sub) + '">Show its chart on its own ↗</button></div>' : '') +
      (ref ? '<div class="fbn">The card below explains it in full.</div>' : '');
    const first = pin.querySelector('.crumbs');
    if (first && first.nextSibling) pin.insertBefore(box, first.nextSibling); else pin.prepend(box);
  }
  function showChartCard(fid) {
    const f = D.flows[fid], T = API.getT();
    if (f.ref && T && T.byId[f.ref]) API.showCard(f.ref); else help();
    const box = document.createElement('div');
    box.className = 'fbox';
    box.innerHTML = '<div class="fbh">Chart</div><div class="fbt"><b>' + esc(f.title) + '</b>' + (f.loc ? ' · ' + esc(f.loc) : '') + '</div>' +
      '<div class="fbn">' + countBlocks(f.steps) + ' shapes on this chart. Click any shape for its card.</div>';
    const first = pin.querySelector('.crumbs');
    if (first && first.nextSibling) pin.insertBefore(box, first.nextSibling); else pin.prepend(box);
  }
  function countBlocks(blocks) {
    let n = 0;
    (blocks || []).forEach(b => { n++; n += countBlocks(b.yes) + countBlocks(b.no) + countBlocks(b.body); });
    return n;
  }

  /* find a shape whose card is `ref`, open the calls on the way, select it */
  /* every shape whose card is `target`, reached through the fewest opened calls (breadth first);
     the best one shares the most words with the card's title and code */
  const words = t => new Set(String(t || '').toLowerCase().split(/[^a-z0-9_]+/).filter(w => w.length > 2));
  function findPath(start, target) {
    const T = API.getT(), card = T && T.byId[target];
    const want = words(card ? API.strip(card.t) + ' ' + (card.code || '') : '');
    const hits = [], visited = new Set([start]), queue = [[start, []]];
    while (queue.length) {
      const [fid, keys] = queue.shift();
      (function walk(blocks, path) {
        (blocks || []).forEach((b, i) => {
          const p = path + '.' + i, bkey = fid + '|' + p;
          if (b.ref === target) {
            let score = 0; words(b.t + ' ' + (b.code || '')).forEach(w => { if (want.has(w)) score++; });
            hits.push({ open: keys, key: bkey, score });
          }
          if (isCall(b) && !visited.has(b.sub)) { visited.add(b.sub); queue.push([b.sub, keys.concat(bkey)]); }
          if (b.op === 'if') { walk(b.yes, p + '.y'); walk(b.no, p + '.n'); }
          if (b.op === 'loop') walk(b.body, p + '.b');
        });
      })(D.flows[fid].steps, '');
    }
    if (!hits.length) return null;
    hits.sort((x, y) => y.score - x.score || x.open.length - y.open.length);
    return hits[0];
  }
  function locate(ref) {
    let r = findPath(root(), ref);
    if (r) return { r, main: false };
    if (root() !== D.main) { r = findPath(D.main, ref); if (r) return { r, main: true }; }
    return null;
  }
  function addNote(html) {
    const box = document.createElement('div'); box.className = 'fbox';
    box.innerHTML = '<div class="fbn">' + html + '</div>';
    const first = pin.querySelector('.crumbs'); pin.insertBefore(box, first ? first.nextSibling : pin.firstChild);
  }
  /* jump to the shape for a card; a card with no shape (a setting, a number) goes to its nearest parent step that has one */
  function reveal(ref) {
    if (!D) { API.showCard(ref); return; }
    const T = API.getT();
    let hit = locate(ref), via = null;
    for (let p = T.parent[ref]; !hit && p && T.parent[p]; p = T.parent[p]) { hit = locate(p); if (hit) via = p; }
    if (!hit) {
      S.sel = null; markSel();
      API.showCard(ref);
      addNote('This card has no shape in the flowchart (it is a note, a result or a question). Switch to <b>Mind map</b> to see where it sits.');
      return;
    }
    if (hit.main) S.stack = [D.main];
    hit.r.open.forEach(k => S.open.add(k)); note = ''; save();
    render(); setHash();
    const el = elByKey(hit.r.key);
    if (!el) return;
    if (!via) { selectEl(el, 'center'); return; }
    S.sel = el.dataset.key; markSel(); center(el); API.hideHint();
    API.showCard(ref);
    addNote('No shape of its own: it belongs to the highlighted step <b>' + fmt(el._b.t) + '</b> (card “' + esc(API.strip(T.byId[via].t)) + '”).');
  }
  /* depth 0 = close all; 1 = open the calls on this chart; 99 = as deep as stays readable */
  const BUDGET = 900;
  function openTo(depth) {
    const set = new Set();
    (function openIn(fid, d, seen) {
      (function collect(blocks, path) {
        (blocks || []).forEach((b, i) => {
          const p = path + '.' + i;
          if (isCall(b) && !seen.includes(b.sub)) {
            set.add(fid + '|' + p);
            if (d > 1) openIn(b.sub, d - 1, seen.concat(b.sub));
          }
          if (b.op === 'if') { collect(b.yes, p + '.y'); collect(b.no, p + '.n'); }
          if (b.op === 'loop') collect(b.body, p + '.b');
        });
      })(D.flows[fid].steps, '');
    })(root(), depth, [root()]);
    return set;
  }
  function level(depth) {
    note = '';
    if (depth === 0) S.open.clear();
    else if (depth === 1) S.open = openTo(1);
    else {
      let best = openTo(1), d, full = false;
      for (d = 2; d <= 14; d++) {
        const next = openTo(d);
        if (next.size === best.size) { full = true; break; }
        if (countShown(root(), next, [root()]) > BUDGET) break;
        best = next;
      }
      S.open = best;
      const shown = countShown(root(), best, [root()]);
      note = full ? 'Everything open: ' + shown + ' shapes.'
        : 'Opened ' + (d - 1) + ' levels (' + shown + ' shapes). Deeper calls, mostly small helpers used many times, still have their + button.';
    }
    save(); render(); fit();
  }
  function step(dir) {
    const nodes = regs.map(r => r.el);
    if (!nodes.length) return;
    const i = nodes.findIndex(el => el.dataset.key === S.sel);
    const j = clamp(i < 0 ? 0 : i + dir, 0, nodes.length - 1);
    selectEl(nodes[j]);
  }

  /* ---------- chart list (the Outline button in this view) ---------- */
  function chartTree() {
    const seen = new Set([D.main]);
    const kids = {};
    (function walk(fid) {
      kids[fid] = [];
      (function collect(blocks) {
        (blocks || []).forEach(b => {
          if (isCall(b) && !seen.has(b.sub)) { seen.add(b.sub); kids[fid].push(b.sub); walk(b.sub); }
          collect(b.yes); collect(b.no); collect(b.body);
        });
      })(D.flows[fid].steps);
    })(D.main);
    return { kids, seen };
  }
  function renderCharts() {
    const { kids, seen } = chartTree();
    const li = fid => {
      const f = D.flows[fid];
      return '<li><span class="ol k-func' + (fid === root() ? ' sel' : '') + '" data-chart="' + esc(fid) + '"><i></i>' + esc(f.title) +
        ' <small>' + esc(f.loc || '') + ' · ' + countBlocks(f.steps) + ' shapes</small></span>' +
        (kids[fid].length ? '<ul>' + kids[fid].map(li).join('') + '</ul>' : '') + '</li>';
    };
    const orphans = Object.keys(D.flows).filter(f => !seen.has(f));
    outline.innerHTML = '<p class="help">Every chart, nested the way the code calls it. Click one to show it on its own.</p><ul>' + li(D.main) + '</ul>' +
      (orphans.length ? '<p class="help">Not called from the top chart:</p><ul>' + orphans.map(f => '<li><span class="ol k-func" data-chart="' + esc(f) + '"><i></i>' + esc(D.flows[f].title) + '</span></li>').join('') + '</ul>' : '');
  }
  function charts(force) {
    chartsOn = force === undefined ? !chartsOn : force;
    outline.classList.toggle('show', chartsOn); $('#bOutline').classList.toggle('on', chartsOn);
    if (chartsOn) renderCharts();
  }

  /* ---------- help ---------- */
  function help() {
    const nFlows = Object.keys(D.flows).length;
    let nBlocks = 0; Object.values(D.flows).forEach(f => { nBlocks += countBlocks(f.steps); });
    pin.innerHTML = '<div class="crumbs">&nbsp;</div><div class="ptitle k-root"><h2>Flowchart of the code</h2></div>' +
      '<div class="lead k-root">The notebook as it runs, top to bottom. Every shape opens the same card as the mind map.</div>' +
      '<div class="sec"><h3>The shapes</h3><div class="body help"><ul class="shapes">' +
      '<li><span class="fshape f-start"></span><b>Oval</b>: where a notebook or a function starts and ends.</li>' +
      '<li><span class="fshape f-do"></span><b>Box</b>: one step of the code.</li>' +
      '<li><span class="fshape f-sub"></span><b>Box with a side line</b>: a call to a function. <b>+</b> opens its chart right here, <b>↗</b> shows it alone.</li>' +
      '<li><span class="fshape f-if"></span><b>Diamond</b>: a decision (<code>if</code>, <code>try/except</code>). Yes goes down, No goes right; they join at the dot.</li>' +
      '<li><span class="fshape f-loop"></span><b>Hexagon</b>: a loop. The dashed arrow goes back for the next item; "done" leaves the loop.</li>' +
      '<li><span class="fshape f-io"></span><b>Slanted box</b>: reading or writing a file, the Hub, or printing a result.</li></ul></div></div>' +
      '<div class="sec"><h3>How to move</h3><div class="body help"><ul>' +
      '<li><kbd>←</kbd> <kbd>→</kbd> walk the shapes in reading order; <kbd>Enter</kbd> opens or closes a selected call. <kbd>F</kbd> goes back to the top.</li>' +
      '<li>Mouse wheel scrolls; <kbd>Ctrl</kbd> + wheel zooms; drag the background to move.</li>' +
      '<li><b>Open 1 level</b> opens every call on this chart; <b>Expand all</b> opens everything; <b>Charts</b> lists all charts.</li>' +
      '<li>Search (<kbd>/</kbd>) jumps to the shape for a card, opening the calls on the way.</li></ul></div></div>' +
      '<div class="sec num"><h3>In this flowchart</h3><div class="body">' + nFlows + ' charts, ' + nBlocks + ' shapes.</div></div>';
  }

  /* ---------- switching views and notebooks ---------- */
  function load(k) {
    K = k; D = FD()[k] || null;
    if (!D || !D.flows || !D.flows[D.main]) {
      fst.style.display = 'none'; crumbs.style.display = 'none';
      fempty.style.display = 'flex';
      fempty.innerHTML = 'The flowchart file <code>flow_' + esc(k) + '.js</code> is missing.<br>Run <code>python -I -X utf8 flow_' + esc(k) + '.py</code> in this folder, then reload.';
      return;
    }
    fempty.style.display = 'none'; fst.style.display = 'block'; crumbs.style.display = 'block';
    S = state(k);
    render();
    if (!S.fitted) { fit(); S.fitted = true; } else applyT(false);
    const el = S.sel && elByKey(S.sel);
    if (el) showBoxCard(el._b, el._fid, S.sel); else if (root() !== D.main) showChartCard(root()); else help();
    legend.innerHTML = [['start', 'start / end'], ['do', 'step'], ['sub', 'call (+ opens)'], ['if', 'decision'], ['loop', 'loop'], ['io', 'file / output']]
      .map(([c, t]) => '<span><span class="fshape f-' + c + '"></span>' + t + '</span>').join('');
    setHash();
  }
  function setView(v) {
    if (v === API.getView()) return;
    if (v === 'flow' && API.isOutlineOn()) $('#bOutline').click();   /* close the mind map's outline first */
    if (v === 'map' && chartsOn) charts(false);
    API.setView(v);
    const flow = v === 'flow';
    document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
    document.body.classList.toggle('flowview', flow);
    mapStage.style.display = flow ? 'none' : '';
    Object.keys(BTN).forEach(id => {
      const b = document.getElementById(id); if (!b) return;
      if (!mapBtn[id]) mapBtn[id] = [b.textContent, b.title];
      [b.textContent, b.title] = flow ? BTN[id] : mapBtn[id];
    });
    if (mapLegend === null) mapLegend = legend.innerHTML;
    if (flow) { API.hideHint(); load(API.getKey()); }
    else {
      fst.style.display = 'none'; crumbs.style.display = 'none'; fempty.style.display = 'none';
      legend.innerHTML = mapLegend; mapLegend = null;
      const T = API.getT();
      if (T) { if (T.sel) API.showCard(T.sel); else API.showHelp(); }
      try { history.replaceState(null, '', '#' + API.getKey() + (T && T.sel ? '/' + T.sel : '')); } catch (e) { }
    }
  }

  /* ---------- events ---------- */
  fst.addEventListener('click', e => {
    if (!S) return;
    const fx = e.target.closest('.fx'), fo = e.target.closest('.fo'), nd = e.target.closest('.fnode'), tag = e.target.closest('.ftag');
    if (fx && nd) { e.stopPropagation(); toggle(nd.dataset.key); const el = elByKey(nd.dataset.key); if (el) { S.sel = el.dataset.key; markSel(); showBoxCard(el._b, el._fid, el.dataset.key); } return; }
    if (fo && nd) { e.stopPropagation(); drill(nd._b.sub); return; }
    if (tag) { drill(tag.dataset.sub); return; }
    if (nd) selectEl(nd);
  });
  fst.addEventListener('dblclick', e => { const nd = e.target.closest('.fnode'); if (nd && isCall(nd._b)) toggle(nd.dataset.key); });
  crumbs.addEventListener('click', e => { const a = e.target.closest('[data-back]'); if (a) back(+a.dataset.back); });
  pin.addEventListener('click', e => {
    if (API.getView() !== 'flow' || !S) return;
    const o = e.target.closest('[data-fopen]'), d = e.target.closest('[data-fdrill]');
    if (o) { toggle(o.dataset.fopen); const el = elByKey(o.dataset.fopen); if (el) { S.sel = el.dataset.key; markSel(); showBoxCard(el._b, el._fid, el.dataset.key); } }
    if (d) drill(d.dataset.fdrill);
  });
  outline.addEventListener('click', e => {
    if (API.getView() !== 'flow') return;
    const c = e.target.closest('[data-chart]');
    if (c) { S.stack = [D.main]; if (c.dataset.chart !== D.main) S.stack.push(c.dataset.chart); charts(false); S.sel = null; save(); render(); fit(); setHash(); showChartCard(root()); }
  });
  canvas.addEventListener('pointerdown', e => {
    if (API.getView() !== 'flow' || !S || e.button !== 0 || chartsOn || e.target.closest('.fnode,.ftag,.zoom,.legend,#fcrumbs')) return;
    drag = { x: e.clientX, y: e.clientY, tx: S.tx, ty: S.ty };
    canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag');
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    S.tx = drag.tx + e.clientX - drag.x; S.ty = drag.ty + e.clientY - drag.y; applyT(false);
  });
  const endDrag = () => { drag = null; canvas.classList.remove('drag'); };
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', e => {
    if (API.getView() !== 'flow' || !S || chartsOn) return;
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
    else { S.tx -= e.shiftKey ? e.deltaY : e.deltaX; S.ty -= e.shiftKey ? 0 : e.deltaY; applyT(false); }
  }, { passive: false });
  document.querySelectorAll('#views button').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  /* focus or find-in-page can scroll the canvas itself; turn that into a pan so the legend and zoom buttons stay put */
  canvas.addEventListener('scroll', () => {
    if (API.getView() !== 'flow' || !S || (!canvas.scrollTop && !canvas.scrollLeft)) return;
    S.tx -= canvas.scrollLeft; S.ty -= canvas.scrollTop;
    canvas.scrollTop = 0; canvas.scrollLeft = 0;
    applyT(false);
  });

  function enter() {
    const el = S.sel && elByKey(S.sel);
    if (el && isCall(el._b)) { toggle(S.sel); const e2 = elByKey(S.sel); if (e2) { markSel(); showBoxCard(e2._b, e2._fid, S.sel); } }
  }
  window.NPPEFlow = { enter: () => S && enter(), load, reveal, fit: () => S && fit(), zoom: f => S && zoom(f), level: d => S && level(d), step: d => S && step(d), charts: () => S && charts() };

  /* start in the flowchart when the link says so: #nppe1/flow or #nppe2/flow/<chart id> */
  const h = decodeURIComponent(location.hash.slice(1)).split('/');
  if (h[1] === 'flow') {
    setView('flow');
    if (h[2] && D && D.flows[h[2]] && root() !== h[2]) { S.stack = [D.main]; if (h[2] !== D.main) S.stack.push(h[2]); save(); render(); fit(); showChartCard(root()); setHash(); }
  }
})();
