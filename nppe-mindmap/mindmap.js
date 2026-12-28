/* NPPE mind map renderer. Data: window.MINDMAP_DATA.nppe1 / .nppe2 (written by data_nppe1.py / data_nppe2.py).
   Hand-written; no build step. Every string field except `code` is trusted local HTML. */
(function () {
  'use strict';
  const DATA = window.MINDMAP_DATA || {};
  const W = 236, H = 46, COL = W + 64, ROW = 56;
  const KIND = {
    root: 'start', stage: 'notebook step', func: 'function', step: 'step inside', config: 'setting',
    data: 'data', model: 'model', metric: 'metric', result: 'result', decision: 'decision', check: 'check'
  };
  const PLURAL = {
    root: 'start', stage: 'notebook steps', func: 'functions', step: 'steps inside', config: 'settings', data: 'data boxes',
    model: 'models', metric: 'metrics', result: 'results', decision: 'decisions', check: 'checks'
  };
  const FIELDS = [
    ['what', 'What it does'], ['code', 'Code'], ['why', 'Why this way'], ['from', 'Where it comes from'],
    ['num', 'Numbers from the run'], ['gone', 'If you remove it'], ['change', 'If you change it'],
    ['alt', 'What else could have been done'], ['warn', 'Watch out'], ['say', 'Say it like this'],
    ['ask', 'The examiner may ask']
  ];
  const $ = s => document.querySelector(s);
  const canvas = $('#canvas'), stage = $('#stage'), svg = $('#links'), pin = $('#pin'), main = $('#main');
  const outline = $('#outline'), q = $('#q'), res = $('#res');
  const divs = new Map();
  const state = {};
  let key = null, T = null, drag = null, hits = [], act = -1, outlineOn = false, shownId = null;
  let view = 'map';
  const FL = () => (view === 'flow' && window.NPPEFlow) ? window.NPPEFlow : null;

  const empty = document.createElement('div');
  empty.className = 'empty'; empty.style.display = 'none'; canvas.appendChild(empty);

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function strip(s) {
    return String(s || '').replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const KW = new Set(('def class return if elif else for while in not and or import from as with try except finally raise ' +
    'lambda None True False yield pass break continue global nonlocal is assert del async await').split(' '));
  function hl(code) {
    const re = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|\b[rbfRBF]{1,2}"(?:\\.|[^"\\\n])*"|\b[rbfRBF]{1,2}'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(\d[\d_]*(?:\.\d+)?(?:[eE]-?\d+)?)\b|\b([A-Za-z_]\w*)\b(?=\s*\()|\b([A-Za-z_]\w*)\b/g;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index)); last = re.lastIndex;
      if (m[1]) out += '<span class="c">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="s">' + esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="n">' + m[3] + '</span>';
      else if (m[4]) out += KW.has(m[4]) ? '<span class="k">' + m[4] + '</span>' : '<span class="f">' + m[4] + '</span>';
      else out += KW.has(m[5]) ? '<span class="k">' + m[5] + '</span>' : m[5];
    }
    return out + esc(code.slice(last));
  }

  /* ---------- tree index ---------- */
  function index(k) {
    const d = DATA[k];
    if (!d || !d.root) return null;
    const byId = {}, parent = {}, depth = {}, order = [];
    (function walk(n, p, dep) {
      if (!n.id) n.id = 'n' + order.length;
      byId[n.id] = n; parent[n.id] = p; depth[n.id] = dep; order.push(n.id);
      (n.c || []).forEach(c => walk(c, n.id, dep + 1));
    })(d.root, null, 0);
    order.forEach(id => {
      const n = byId[id];
      const ask = (n.ask || []).map(x => Array.isArray(x) ? x.join(' ') : (x.q || '') + ' ' + (x.a || '')).join(' ');
      n._plain = strip([n.t, n.sum, n.loc, n.what, n.why, n.from, n.num, n.gone, n.change, n.alt, n.warn, n.say, ask]
        .filter(Boolean).join(' · ')) + (n.code ? ' · ' + n.code.replace(/\s+/g, ' ') : '');
      n._s = n._plain.toLowerCase().replace(/[−–]/g, '-');
      n._t = strip(n.t || n.id).toLowerCase();
    });
    let open = null;
    try {
      const saved = JSON.parse(localStorage.getItem('nppe-mm-open-' + k) || 'null');
      if (Array.isArray(saved)) open = new Set(saved.filter(i => byId[i]));
    } catch (e) { /* storage unavailable */ }
    if (!open || !open.size) open = new Set([d.root.id]);
    return { d, byId, parent, depth, order, open, sel: null, tx: 30, ty: 30, s: 1, fitted: false, pos: {} };
  }
  function save() { try { localStorage.setItem('nppe-mm-open-' + key, JSON.stringify([...T.open])); } catch (e) { } }
  function ancestors(id) { const a = []; let p = T.parent[id]; while (p) { a.unshift(p); p = T.parent[p]; } return a; }

  /* ---------- layout + render ---------- */
  function layout() {
    const pos = {}; let y = 0;
    (function rec(n, dep) {
      const kids = T.open.has(n.id) ? (n.c || []) : [];
      if (!kids.length) { pos[n.id] = { x: dep * COL, y }; y += ROW; return pos[n.id].y; }
      const ys = kids.map(c => rec(c, dep + 1));
      const my = (ys[0] + ys[ys.length - 1]) / 2;
      pos[n.id] = { x: dep * COL, y: my };
      if (dep === 1) y += 16;
      return my;
    })(T.d.root, 0);
    return pos;
  }
  function makeNode(n) {
    const el = document.createElement('div');
    el.className = 'node k-' + (n.k || 'step') + (n.k === 'root' ? ' root' : '');
    el.dataset.id = n.id;
    const sub = n.k === 'root' ? (T.d.subtitle ? strip(T.d.subtitle) : '') : (KIND[n.k] || n.k || '') + (n.loc ? ' · ' + strip(n.loc) : '');
    el.innerHTML = '<div class="nt">' + (n.t || n.id) + '</div><div class="nl">' + esc(sub) + '</div>';
    el.title = strip(n.t) + (n.sum ? '\n' + strip(n.sum) : '');
    if (n.c && n.c.length) {
      const b = document.createElement('button');
      b.className = 'tg'; b.type = 'button'; b.title = 'Open or close this branch';
      el.appendChild(b);
    }
    return el;
  }
  function render() {
    if (!T) return;
    const pos = layout(); T.pos = pos;
    const anc = new Set(T.sel ? ancestors(T.sel) : []);
    const hitSet = new Set(hits);
    const fresh = [];
    for (const [id, el] of divs) if (!pos[id]) { el.remove(); divs.delete(id); }
    let maxX = 0, maxY = 0;
    for (const id in pos) {
      const n = T.byId[id], p = pos[id];
      let el = divs.get(id);
      if (!el) { el = makeNode(n); divs.set(id, el); stage.appendChild(el); fresh.push(el); }
      el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
      el.classList.toggle('sel', id === T.sel);
      el.classList.toggle('path', anc.has(id));
      el.classList.toggle('hit', hitSet.has(id));
      const b = el.querySelector('.tg');
      if (b) b.textContent = T.open.has(id) ? '−' : '+' + n.c.length;
      maxX = Math.max(maxX, p.x + W); maxY = Math.max(maxY, p.y + H);
    }
    fresh.forEach(el => { el.classList.add('new'); setTimeout(() => el.classList.remove('new'), 260); });
    let paths = '';
    for (const id in pos) {
      const par = T.parent[id];
      if (!par || !pos[par]) continue;
      const a = pos[par], b = pos[id];
      const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2;
      const on = T.sel && (id === T.sel || anc.has(id));
      paths += '<path' + (on ? ' class="sel"' : '') + ' d="M' + x1 + ' ' + y1 + ' C' + (x1 + 34) + ' ' + y1 + ',' + (x2 - 34) + ' ' + y2 + ',' + x2 + ' ' + y2 + '"/>';
    }
    svg.setAttribute('width', maxX + 60); svg.setAttribute('height', maxY + 60);
    svg.innerHTML = paths;
    if (outlineOn) renderOutline();
  }
  /* keep `id` at the same place on screen while the layout changes */
  function anchored(id, fn) {
    const before = id && T.pos[id] ? { ...T.pos[id] } : null;
    fn();
    const after = id && T.pos[id];
    if (before && after) { T.tx -= (after.x - before.x) * T.s; T.ty -= (after.y - before.y) * T.s; applyT(false); }
  }

  /* ---------- view transform ---------- */
  function applyT(smooth) {
    stage.classList.toggle('smooth', !!smooth);
    stage.style.transform = 'translate(' + T.tx + 'px,' + T.ty + 'px) scale(' + T.s + ')';
  }
  function center(id) {
    const p = T.pos[id]; if (!p) return;
    T.tx = canvas.clientWidth / 2 - (p.x + W / 2) * T.s;
    T.ty = canvas.clientHeight / 2 - (p.y + H / 2) * T.s;
    applyT(true);
  }
  function keepInView(id) {
    const p = T.pos[id]; if (!p) return;
    const sx = T.tx + p.x * T.s, sy = T.ty + p.y * T.s, m = 30;
    if (sx < m || sy < m || sx + W * T.s > canvas.clientWidth - m || sy + H * T.s > canvas.clientHeight - m) center(id);
  }
  /* after opening a box: pan the least amount that shows the box and its children */
  function reveal(id) {
    const p = T.pos[id]; if (!p) return;
    const n = T.byId[id], m = 30, cw = canvas.clientWidth, ch = canvas.clientHeight;
    let x0 = p.x, y0 = p.y, x1 = p.x + W + 14, y1 = p.y + H;
    if (T.open.has(id)) (n.c || []).forEach(c => { const q2 = T.pos[c.id]; if (q2) { x1 = Math.max(x1, q2.x + W + 14); y0 = Math.min(y0, q2.y); y1 = Math.max(y1, q2.y + H); } });
    const sx0 = T.tx + x0 * T.s, sx1 = T.tx + x1 * T.s, sy0 = T.ty + y0 * T.s, sy1 = T.ty + y1 * T.s;
    let dx = 0, dy = 0;
    if (sx1 - sx0 > cw - 2 * m) dx = cw - m - sx1;          /* too wide: the children matter most */
    else { if (sx1 > cw - m) dx = cw - m - sx1; if (sx0 + dx < m) dx = m - sx0; }
    if (sy1 - sy0 <= ch - 2 * m) { if (sy0 < m + 40) dy = m + 40 - sy0; else if (sy1 > ch - m) dy = ch - m - sy1; }
    else { const py = T.ty + (p.y + H / 2) * T.s; dy = ch / 2 - py; }
    if (dx || dy) { T.tx += dx; T.ty += dy; applyT(true); }
  }
  function fit() {
    const ps = Object.values(T.pos); if (!ps.length) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    ps.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x + W + 14); y1 = Math.max(y1, p.y + H); });
    const cw = canvas.clientWidth - 40, ch = canvas.clientHeight - 90;
    T.s = clamp(Math.min(cw / (x1 - x0), ch / (y1 - y0)), 0.3, 1);
    T.tx = 20 + (cw - (x1 - x0) * T.s) / 2 - x0 * T.s;
    T.ty = 44 + (ch - (y1 - y0) * T.s) / 2 - y0 * T.s;
    applyT(true);
  }
  function zoomAt(f, mx, my) {
    const ns = clamp(T.s * f, 0.15, 2.5);
    T.tx = mx - (mx - T.tx) * ns / T.s; T.ty = my - (my - T.ty) * ns / T.s; T.s = ns; applyT(false);
  }

  /* ---------- actions ---------- */
  function toggle(id) {
    anchored(id, () => { if (T.open.has(id)) T.open.delete(id); else T.open.add(id); render(); });
    save(); reveal(id);
  }
  function select(id, opts) {
    opts = opts || {};
    if (!T || !T.byId[id]) return;
    if (FL()) { FL().reveal(id); return; }
    const n = T.byId[id];
    const wasVisible = !!T.pos[id];
    ancestors(id).forEach(a => T.open.add(a));
    anchored(wasVisible ? id : null, () => {
      if (opts.expand && n.c && n.c.length) T.open.add(id);
      T.sel = id; render();
    });
    save();
    showCard(id);
    if (opts.center || !wasVisible) center(id); else reveal(id);
    hideHint();
    try { history.replaceState(null, '', '#' + key + '/' + id); } catch (e) { }
  }
  function setOpen(mode) {
    if (!T) return;
    const s = new Set([T.d.root.id]);
    T.order.forEach(id => {
      const n = T.byId[id];
      if (!(n.c && n.c.length)) return;
      if (mode === 'all' || (mode === 2 && T.depth[id] <= 1)) s.add(id);
    });
    if (T.sel) ancestors(T.sel).forEach(a => s.add(a));
    T.open = s; save(); render(); fit();
  }
  function step(dir) {
    if (!T) return;
    const i = T.sel ? T.order.indexOf(T.sel) : -1;
    const j = clamp(i + dir, 0, T.order.length - 1);
    if (j !== i) select(T.order[j], {});
  }

  /* ---------- detail card ---------- */
  function showCard(id) {
    const n = T.byId[id];
    shownId = id;
    main.classList.remove('nopanel'); $('#bPanel').classList.add('on');
    const anc = ancestors(id);
    let h = '<div class="crumbs">' + (anc.length ? anc.map(a => '<a data-go="' + a + '">' + esc(strip(T.byId[a].t)) + '</a>').join(' › ') : '&nbsp;') + '</div>';
    h += '<div class="ptitle k-' + (n.k || 'step') + '"><h2>' + (n.t || n.id) + '</h2><span class="badge">' + esc(KIND[n.k] || n.k || '') + '</span></div>';
    if (n.loc) h += '<div class="loc">Where: ' + n.loc + '</div>';
    if (n.sum) h += '<div class="lead k-' + (n.k || 'step') + '">' + n.sum + '</div>';
    if (n.k === 'root' && T.d.subtitle) h += '<p class="help">' + T.d.subtitle + '</p>';
    for (const [f, label] of FIELDS) {
      const v = n[f];
      if (!v || (Array.isArray(v) && !v.length)) continue;
      if (f === 'code') {
        h += '<div class="sec"><h3>' + label + '</h3><pre class="code"><button class="copy" type="button">Copy</button>' + hl(v) + '</pre></div>';
      } else if (f === 'ask') {
        h += '<div class="sec"><h3>' + label + '</h3>' + v.map(x => {
          const qq = Array.isArray(x) ? x[0] : x.q, aa = Array.isArray(x) ? x[1] : x.a;
          return '<details class="qa"><summary>' + qq + '</summary><div>' + aa + '</div></details>';
        }).join('') + '</div>';
      } else {
        h += '<div class="sec ' + f + '"><h3>' + label + '</h3><div class="body">' + v + '</div></div>';
      }
    }
    if (n.c && n.c.length) {
      h += '<div class="sec"><h3>Inside this (' + n.c.length + ')</h3><div class="kids">' +
        n.c.map(c => '<a class="k-' + (c.k || 'step') + '" data-go="' + c.id + '" title="' + esc(strip(c.sum)) + '"><i></i>' + esc(strip(c.t)) + '</a>').join('') + '</div></div>';
    }
    const i = T.order.indexOf(id), pv = T.order[i - 1], nx = T.order[i + 1];
    h += '<div class="pnav">' +
      (pv ? '<button data-go="' + pv + '" type="button"><small>← previous</small>' + esc(strip(T.byId[pv].t)) + '</button>' : '<span></span>') +
      (nx ? '<button data-go="' + nx + '" type="button" style="text-align:right"><small>next →</small>' + esc(strip(T.byId[nx].t)) + '</button>' : '<span></span>') + '</div>';
    pin.innerHTML = h;
    $('#panel').scrollTop = 0;
  }
  function showHelp() {
    const counts = {};
    T.order.forEach(id => { const k = T.byId[id].k || 'step'; counts[k] = (counts[k] || 0) + 1; });
    const withCode = T.order.filter(id => T.byId[id].code).length;
    pin.innerHTML =
      '<div class="crumbs">&nbsp;</div><div class="ptitle k-root"><h2>' + T.d.title + '</h2></div>' +
      (T.d.subtitle ? '<div class="lead k-root">' + T.d.subtitle + '</div>' : '') +
      '<div class="sec"><h3>How to use it</h3><div class="body help"><ul>' +
      '<li><b>Click a box</b> to read its full card here: what it does, the code, why, where it comes from, what happens if you remove or change it, what else you could have done, and what to say.</li>' +
      '<li>Click <b>+N</b> on a box to open its N children, <b>−</b> to close them. Clicking a closed box also opens it.</li>' +
      '<li><kbd>←</kbd> <kbd>→</kbd> walk the whole notebook in order, one box at a time. <kbd>Enter</kbd> opens or closes the selected box.</li>' +
      '<li>Drag the background to move. Mouse wheel or two fingers move; <kbd>Ctrl</kbd> + wheel or pinch zooms. <kbd>F</kbd> fits the map.</li>' +
      '<li><kbd>/</kbd> searches every card, including the code (try <code>lora</code>, <code>-100</code>, <code>fp16</code>).</li>' +
      '<li><b>Outline</b> shows the same tree as an indented list.</li></ul></div></div>' +
      '<div class="sec num"><h3>In this map</h3><div class="body">' + T.order.length + ' boxes, ' + withCode + ' with code. ' +
      Object.keys(KIND).filter(k => counts[k] && k !== 'root').map(k => counts[k] + ' ' + (counts[k] > 1 ? PLURAL[k] : KIND[k])).join(' · ') + '</div></div>';
  }

  function hideHint() { const h = document.querySelector('.hint'); if (h) h.style.display = 'none'; }

  /* ---------- outline ---------- */
  function renderOutline() {
    const li = n => {
      const has = n.c && n.c.length, op = T.open.has(n.id);
      return '<li><span class="tw" data-tw="' + n.id + '">' + (has ? (op ? '▾' : '▸') : '') + '</span>' +
        '<span class="ol k-' + (n.k || 'step') + (T.sel === n.id ? ' sel' : '') + '" data-go="' + n.id + '"><i></i>' + (n.t || n.id) +
        ' <small>' + esc(n.loc ? strip(n.loc) : '') + '</small></span>' +
        (has && op ? '<ul>' + n.c.map(li).join('') + '</ul>' : '') + '</li>';
    };
    outline.innerHTML = '<ul>' + li(T.d.root) + '</ul>';
  }

  /* ---------- search ---------- */
  function search() {
    const v = q.value.trim().toLowerCase().replace(/[−–]/g, '-');
    act = -1;
    if (!v || !T) { hits = []; res.style.display = 'none'; render(); return; }
    const terms = v.split(/\s+/);
    const out = [];
    T.order.forEach(id => {
      const n = T.byId[id];
      if (terms.every(t => n._s.includes(t))) {
        let sc = 0; terms.forEach(t => { if (n._t.includes(t)) sc += 10; if ((n.sum || '').toLowerCase().includes(t)) sc += 2; });
        out.push([sc, id]);
      }
    });
    out.sort((a, b) => b[0] - a[0]);
    hits = out.map(x => x[1]);
    res.innerHTML = hits.length ? hits.slice(0, 60).map((id, i) => {
      const n = T.byId[id], at = Math.max(0, n._s.indexOf(terms[0]));
      const a = Math.max(0, at - 40), snip = n._plain.slice(a, at + 70);
      const mk = esc(snip).replace(new RegExp(terms[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[-−–]'), 'ig'), m => '<b>' + m + '</b>');
      return '<div data-i="' + i + '" data-go="' + id + '">' + (n.t || id) + '<small>' + esc(KIND[n.k] || '') + (n.loc ? ' · ' + esc(strip(n.loc)) : '') + '</small><small>' + (a ? '…' : '') + mk + '…</small></div>';
    }).join('') + (hits.length > 60 ? '<div><small>' + (hits.length - 60) + ' more: type more words</small></div>' : '')
      : '<div><small>No box mentions that.</small></div>';
    res.style.display = 'block';
    render();
  }
  function markAct() {
    [...res.children].forEach((d, i) => d.classList.toggle('act', i === act));
    const a = res.children[act]; if (a) a.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- tabs ---------- */
  function setKey(k) {
    if (key === k && T) return;
    key = k;
    document.querySelectorAll('.tabs button[data-key]').forEach(b => b.classList.toggle('on', b.dataset.key === k));
    divs.forEach(el => el.remove()); divs.clear(); svg.innerHTML = '';
    if (!(k in state)) state[k] = index(k);
    T = state[k];
    hits = []; q.value = ''; res.style.display = 'none';
    if (!T) {
      empty.style.display = 'flex';
      empty.innerHTML = 'The data file <code>' + k + '.js</code> is missing or empty.<br>Run <code>python -I -X utf8 data_' + k + '.py</code> in this folder, then reload.';
      pin.innerHTML = ''; $('#subtitle').textContent = ''; $('#legend').innerHTML = '';
      if (FL()) FL().load(k);
      return;
    }
    empty.style.display = 'none';
    $('#subtitle').innerHTML = T.d.subtitle || '';
    document.title = strip(T.d.title) + ' · mind map and flowchart';
    const kinds = Object.keys(KIND).filter(kk => T.order.some(id => T.byId[id].k === kk));
    $('#legend').innerHTML = kinds.map(kk => '<span class="k-' + kk + '"><i></i>' + KIND[kk] + '</span>').join('');
    render();
    if (!T.fitted) { fit(); T.fitted = true; } else applyT(false);
    if (T.sel) showCard(T.sel); else showHelp();
    if (FL()) FL().load(k);
  }

  /* ---------- events ---------- */
  document.querySelectorAll('.tabs button[data-key]').forEach(b => b.addEventListener('click', () => {
    setKey(b.dataset.key);
    if (!FL()) try { history.replaceState(null, '', '#' + b.dataset.key + (T && T.sel ? '/' + T.sel : '')); } catch (e) { }
  }));
  stage.addEventListener('click', e => {
    if (!T) return;
    const tg = e.target.closest('.tg'), nd = e.target.closest('.node');
    if (tg && nd) { e.stopPropagation(); toggle(nd.dataset.id); return; }
    if (nd) select(nd.dataset.id, { expand: true });
  });
  canvas.addEventListener('pointerdown', e => {
    if (view !== 'map' || !T || e.button !== 0 || outlineOn || e.target.closest('.node,.zoom,.legend')) return;
    drag = { x: e.clientX, y: e.clientY, tx: T.tx, ty: T.ty };
    canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag');
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    T.tx = drag.tx + e.clientX - drag.x; T.ty = drag.ty + e.clientY - drag.y; applyT(false);
  });
  const endDrag = () => { drag = null; canvas.classList.remove('drag'); };
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', e => {
    if (view !== 'map' || !T || outlineOn) return;
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
    else { T.tx -= e.shiftKey ? e.deltaY : e.deltaX; T.ty -= e.shiftKey ? 0 : e.deltaY; applyT(false); }
  }, { passive: false });
  $('#zIn').addEventListener('click', () => FL() ? FL().zoom(1.2) : T && zoomAt(1.2, canvas.clientWidth / 2, canvas.clientHeight / 2));
  $('#zOut').addEventListener('click', () => FL() ? FL().zoom(1 / 1.2) : T && zoomAt(1 / 1.2, canvas.clientWidth / 2, canvas.clientHeight / 2));
  $('#bFit').addEventListener('click', () => FL() ? FL().fit() : T && fit());
  $('#bLevel1').addEventListener('click', () => FL() ? FL().level(0) : setOpen(1));
  $('#bLevel2').addEventListener('click', () => FL() ? FL().level(1) : setOpen(2));
  $('#bAll').addEventListener('click', () => FL() ? FL().level(99) : setOpen('all'));
  $('#bPanel').addEventListener('click', () => {
    const hide = !main.classList.contains('nopanel');
    main.classList.toggle('nopanel', hide); $('#bPanel').classList.toggle('on', !hide);
  });
  $('#bOutline').addEventListener('click', () => {
    if (FL()) { FL().charts(); return; }
    outlineOn = !outlineOn;
    outline.classList.toggle('show', outlineOn); $('#bOutline').classList.toggle('on', outlineOn);
    if (outlineOn && T) renderOutline();
  });
  outline.addEventListener('click', e => {
    if (!T || FL()) return;
    const tw = e.target.closest('[data-tw]'), go = e.target.closest('[data-go]');
    if (tw && tw.textContent) { toggle(tw.dataset.tw); return; }
    if (go) select(go.dataset.go, { expand: true });
  });
  pin.addEventListener('click', e => {
    if (!T) return;
    if (e.target.closest('.copy')) {
      const n = T.byId[shownId], b = e.target.closest('.copy');
      if (b.dataset.code) { navigator.clipboard && navigator.clipboard.writeText(b.dataset.code); return; }
      if (n && n.code && navigator.clipboard) navigator.clipboard.writeText(n.code).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1200); });
      return;
    }
    const go = e.target.closest('[data-go]');
    if (go) select(go.dataset.go, { expand: true, center: true });
  });
  q.addEventListener('input', search);
  q.addEventListener('focus', () => { if (q.value.trim()) res.style.display = 'block'; });
  q.addEventListener('keydown', e => {
    const items = res.querySelectorAll('[data-go]');
    if (e.key === 'ArrowDown') { e.preventDefault(); act = Math.min(act + 1, items.length - 1); markAct(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); act = Math.max(act - 1, 0); markAct(); }
    else if (e.key === 'Enter') { const it = items[Math.max(act, 0)]; if (it) { select(it.dataset.go, { center: true }); res.style.display = 'none'; } }
    else if (e.key === 'Escape') { q.value = ''; search(); q.blur(); }
  });
  res.addEventListener('mousedown', e => {
    const it = e.target.closest('[data-go]');
    if (it) { e.preventDefault(); select(it.dataset.go, { center: true }); res.style.display = 'none'; }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.searchbox')) res.style.display = 'none'; });
  document.addEventListener('keydown', e => {
    if ((e.target.matches && e.target.matches('input, textarea')) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); q.focus(); q.select(); return; }
    if (!T) return;
    if (FL()) {
      if (e.key === 'ArrowRight') { e.preventDefault(); FL().step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); FL().step(-1); }
      else if (e.key === 'f' || e.key === 'F') FL().fit();
      else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button, summary, a'))) FL().enter();
      return;
    }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'Enter' && T.sel && !(e.target.closest && e.target.closest('button, summary, a'))) {
      const n = T.byId[T.sel]; if (n.c && n.c.length) toggle(T.sel);
    }
    else if (e.key === 'f' || e.key === 'F') fit();
  });

  /* drag the panel's left edge to resize it */
  const grip = document.getElementById('grip');
  if (grip) {
    const setW = w => { main.style.gridTemplateColumns = '1fr 5px ' + w + 'px'; };
    try { const w0 = +localStorage.getItem('nppe-mm-panel'); if (w0 > 300) setW(w0); } catch (e) { }
    grip.addEventListener('pointerdown', e => {
      e.preventDefault(); grip.setPointerCapture(e.pointerId);
      const mv = ev => { const w = clamp(window.innerWidth - ev.clientX, 320, window.innerWidth - 260); setW(w); try { localStorage.setItem('nppe-mm-panel', w); } catch (er) { } };
      const up = () => { grip.removeEventListener('pointermove', mv); grip.removeEventListener('pointerup', up); };
      grip.addEventListener('pointermove', mv); grip.addEventListener('pointerup', up);
    });
  }

  /* shared with flow.js (the flowchart view) */
  window.NPPE = {
    getT: () => T, getKey: () => key, getView: () => view, setView: v => { view = v; },
    isOutlineOn: () => outlineOn, showCard, showHelp, esc, strip, hl, KIND, hideHint
  };

  /* ---------- start ---------- */
  const hash = decodeURIComponent(location.hash.slice(1)).split('/');
  const startKey = DATA[hash[0]] ? hash[0] : (DATA.nppe1 ? 'nppe1' : (DATA.nppe2 ? 'nppe2' : 'nppe1'));
  setKey(startKey);
  if (T && hash[1] && hash[1] !== 'flow' && T.byId[hash[1]]) { T.s = Math.max(T.s, 0.9); select(hash[1], { center: true }); }
})();
