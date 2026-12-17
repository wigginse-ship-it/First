/* Notation Station - application layer. Commands are keyed by the program's original command IDs. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), h = NWCDlg.h, D = NWCDlg;
  const native = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.native;
  const post = m => native && native.postMessage(m);
  const player = new NWCPlayer(highlight), editor = new NWCEditor(refresh), ed = editor;
  let svgW = 1000, doc = null, songCounter = 0, layout = null, lastOn = new Set(), ghost = null, playingStaff = null, pausedAt = null, playStart = 0;
  const VIEW = Object.assign({ zoom: 1.1, edges: false, cross: false, labels: false, stafflabels: false, barnums: false, layering: true, viewer: false, status: true, r1: true, r2: true, r3: true, piano: true, playOnEntry: true, clickPlace: false }, (() => { try { return JSON.parse(localStorage.getItem('nwc.view') || '{}'); } catch (e) { return {}; } })());
  const saveView = () => { try { localStorage.setItem('nwc.view', JSON.stringify(VIEW)); } catch (e) {} };
  const CMD = {}; const CMDN = {};
  const NODOC = new Set([303, 2, 3, 9, 13, 16, 36, 54, 55, 56, 12, 192, 193, 195, 204, 205, 206, 207, 228, 236, 20304, 32040, 20400, 20401, 20402, 20411]);
  const DUR = { 101: 'Whole', 102: 'Half', 103: '4th', 104: '8th', 105: '16th', 106: '32nd', 107: '64th' };
  const ACC = { 96: 'n', 98: 'b', 97: '#', 99: 'x', 100: 'v' };
  const HEAD = { 241: '', 242: 'x', 244: 'z' };
  const q = NWCObj.quote;

  // ================= document handling =================
  let libWhere = 'this device';
  function setTitle() { renderTabs(); const tt = document.querySelector('#topbar .ttl'); if (tt) tt.textContent = doc ? doc.name + (ed.dirty ? ' •' : '') : 'Notation Station'; const t = 'Notation Station' + (doc ? ' - [' + doc.name + (ed.dirty ? ' •' : '') + ']' : ''); document.title = t; post({ type: 'title', text: t }); const lc = $('st-loc'); if (lc) lc.textContent = !doc || native ? '' : (doc.libId ? 'Library' + (doc.folder ? ' › ' + doc.folder : '') + ' · ' + libWhere : 'Not saved to library'); }
  // ---- multiple open documents (tabs)
  const tabs = []; let replacing = false;
  const ST = ['score', 'staff', 'caret', 'undo', 'redo', 'dirty', 'curPos', 'sel'];
  const curTab = () => tabs.find(t => t.doc === doc);
  function stashTab() { const t = curTab(); if (!t) return; ST.forEach(k => { t.st[k] = ed[k]; }); const sg = $('stage'); t.scroll = [sg.scrollLeft, sg.scrollTop]; }
  function openScore(score, name, atStart, extra) {
    stopPlay(); lastOn = new Set(); const old = replacing ? curTab() : null; replacing = false; if (!old) stashTab();
    doc = Object.assign({ name }, extra || {}); ed.load(score, atStart);
    const t = { doc, st: {}, scroll: [0, 0] }; if (old) tabs[tabs.indexOf(old)] = t; else tabs.push(t);
    $('stage').classList.add('doc'); $('ver').style.display = 'none'; ed.curPos = 0; applyAll(); renderTabs();
  }
  function switchTab(t) {
    if (!t || t.doc === doc) return; stopPlay(); lastOn = new Set(); stashTab();
    doc = t.doc; ST.forEach(k => { ed[k] = t.st[k]; }); ed.sel = t.st.sel || null;
    $('stage').classList.add('doc'); $('ver').style.display = 'none'; applyAll(); $('stage').scrollLeft = t.scroll[0]; $('stage').scrollTop = t.scroll[1]; renderTabs(); scheduleDraft(true);
  }
  async function closeTab(t) {
    if (!t) return; const isCur = t.doc === doc, dirty = isCur ? ed.dirty : t.st.dirty;
    if (dirty && !(await D.confirm('Notation Station', 'Close ' + t.doc.name + ' without saving?  (Choose Discard to lose your changes.)', 'Discard'))) return;
    const i = tabs.indexOf(t); if (!isCur) { tabs.splice(i, 1); renderTabs(); return; }
    tabs.splice(i, 1); const nx = tabs[Math.min(i, tabs.length - 1)];
    if (nx) { doc = null; switchTab(nx); return; }
    stopPlay(); doc = null; if (!native) { clearTimeout(draftT); draftLast = ''; NWCLib.clearDraft(); } $('stage').classList.remove('doc'); $('ver').style.display = ''; ed.score = null; refresh(); syncTools(); renderTabs();
  }
  let tabSig = '';
  function renderTabs() {
    const el = $('doctabs'); if (!el) return; stashDirty();
    const sig = tabs.map(t => t.doc.name + (t.dirty ? '*' : '') + (t.doc === doc ? '!' : '')).join('|'); if (sig === tabSig) return; tabSig = sig;
    el.innerHTML = ''; el.style.display = tabs.length ? 'flex' : 'none';
    tabs.forEach(t => {
      const b = h('div', { class: 'dt' + (t.doc === doc ? ' on' : ''), title: t.doc.name }, h('span', { class: 'dn' }, t.doc.name + (t.dirty ? ' •' : '')), h('b', { class: 'dx', title: 'Close' }, '×'));
      b.addEventListener('click', e => { if (e.target.classList.contains('dx')) closeTab(t); else switchTab(t); });
      b.addEventListener('auxclick', e => { if (e.button === 1) closeTab(t); });
      el.appendChild(b);
    });
    const plus = h('div', { class: 'dt dp', title: 'Open another file' }, '+'); plus.addEventListener('click', () => CMD[3] && CMD[3]()); el.appendChild(plus);
    layoutBars();
  }
  function stashDirty() { const t = curTab(); if (t) t.dirty = ed.dirty; }
  function newBlank() { songCounter++; openScore(NWC.parse(NWC.blankText('', true)), '<SONG' + songCounter + '>'); ed.dirty = false; setTitle(); }
  function newFromText(text, label) { songCounter++; const sc = NWC.parse(text); sc.info.Title = ''; openScore(sc, '<SONG' + songCounter + '>'); ed.dirty = false; setTitle(); }
  async function confirmDiscard() { return true; } // documents now open in their own tabs, nothing is discarded by opening
  async function openBytes(name, u8) {
    try {
      if (u8[0] === 0x4D && u8[1] === 0x54 && u8[2] === 0x68 && u8[3] === 0x64) { const txt = NWCMidiImport.toText(u8, name.replace(/\.[^.]+$/, '')); const sc = NWC.parse(txt); openScore(sc, sc.info.Title || name, true); ed.dirty = true; setTitle(); return; }
      if (window.NWCBin) NWCBin.warning = ''; const text = await NWC.bytesToText(u8); const score = NWC.parse(text);
      if (!score.staves.length) throw new Error('This file has no staves.');
      openScore(score, score.info.Title || name.replace(/\.[^.]+$/, ''), true, { file: name, orig: u8 }); ed.dirty = false; setTitle(); if (window.NWCBin && NWCBin.warning) toast(NWCBin.warning);
    } catch (e) { console.error(e); D.message('Open', String(e.message || e)); }
  }
  window.openFileB64 = (name, b64) => { const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return openBytes(name, u8); };
  // --- tiny zip writer (stored, no compression) so binary files can leave sandboxes that only allow a few extensions
  const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zipOf(name, u8) {
    const nm = new TextEncoder().encode(name), crc = crc32(u8), n = u8.length, w16 = v => [v & 255, (v >> 8) & 255], w32 = v => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
    const loc = [0x50, 0x4B, 3, 4, ...w16(20), ...w16(0), ...w16(0), ...w16(0), ...w16(0x21), ...w32(crc), ...w32(n), ...w32(n), ...w16(nm.length), ...w16(0), ...nm];
    const cen = [0x50, 0x4B, 1, 2, ...w16(20), ...w16(20), ...w16(0), ...w16(0), ...w16(0), ...w16(0x21), ...w32(crc), ...w32(n), ...w32(n), ...w16(nm.length), ...w16(0), ...w16(0), ...w16(0), ...w16(0), ...w32(0), ...w32(0), ...nm];
    const eoc = [0x50, 0x4B, 5, 6, ...w16(0), ...w16(0), ...w16(1), ...w16(1), ...w32(cen.length), ...w32(loc.length + n), ...w16(0)];
    const out = new Uint8Array(loc.length + n + cen.length + eoc.length); out.set(loc, 0); out.set(u8, loc.length); out.set(cen, loc.length + n); out.set(eoc, loc.length + n + cen.length); return out;
  }
  let dlCap; const getDl = async () => { if (dlCap !== undefined) return dlCap; try { dlCap = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dlCap = null; } return dlCap; };
  function toast(t) { const e = h('div', { class: 'toast' }, t); document.body.append(e); setTimeout(() => e.remove(), 3200); }
  async function download(name, bytesOrText, mime) {
    if (native && typeof bytesOrText === 'string') { post({ type: 'save', name, text: bytesOrText }); return; }
    if (native) { let s = ''; for (let i = 0; i < bytesOrText.length; i += 8192) s += String.fromCharCode(...bytesOrText.subarray(i, i + 8192)); post({ type: 'saveb64', name, b64: btoa(s) }); return; }
    const dl = await getDl();
    if (dl) {
      // the hosted viewer only accepts certain file extensions: text goes out as .txt, MIDI inside a .zip
      let fn = name, data = bytesOrText;
      if (/\.nwctxt$/i.test(fn)) fn += '.txt';
      else if (/\.(mid|midi|nwc)$/i.test(fn)) { const u = typeof data === 'string' ? new TextEncoder().encode(data) : data; data = zipOf(fn, u); fn = fn.replace(/\.[^.]+$/, '') + '.zip'; }
      try { await dl.save({ filename: fn, data }); toast('Saved ' + fn); if (/\.txt$/i.test(fn)) toast('Saved ' + fn + ' (NoteWorthy text - rename to .nwctxt if you like)'); }
      catch (e) { if (!e || e.code !== 'declined') D.message('Save', 'The file could not be saved here (' + ((e && e.code) || 'unavailable') + ').'); }
      return;
    }
    const a = h('a', { href: URL.createObjectURL(new Blob([bytesOrText], { type: mime || 'application/octet-stream' })), download: name }); document.body.append(a); a.click(); a.remove();
  }
  function svgExport() {
    const c = $('page').cloneNode(true); c.querySelectorAll('.sel,#caret,#ghost,.actstaff,.actband,.cross,.edges,.ruler,.rl,.rn').forEach(n => n.remove());
    const sv = c.querySelector('svg'); let css = '';
    try { for (const sh of document.styleSheets) for (const r of sh.cssRules) {
      if (r.type === CSSRule.FONT_FACE_RULE && /NWC2STDA/.test(r.cssText)) css += r.cssText + '\n';
      else if (r.selectorText && /^svg[ .]/.test(r.selectorText) && !/sel|ghost|caret|actstaff|actband|cross|edges|ruler|plabel|bnum/.test(r.selectorText)) css += r.cssText.replace(/(^|,\s*)svg\s+/g, '$1') + '\n'; } } catch (e) {}
    sv.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); sv.insertAdjacentHTML('afterbegin', '<style>' + css.replace(/</g, '&lt;') + '</style><rect width="100%" height="100%" fill="#fff"/>');
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + sv.outerHTML;
  }
  const fileBase = () => (doc ? doc.name : 'song').replace(/[<>:"/\\|?*]/g, '').replace(/\s+/g, '_') || 'song';

  // ================= drawing =================
  // ----- keyboard hints: the key for the pitch under the pointer (desktop) or at the cursor line (touch)
  let hintEl = null;
  function keyHint(m) { if (hintEl) hintEl.classList.remove('hint'); hintEl = m != null && m >= 36 && m <= 95 ? $('keys').querySelector('[data-m="' + m + '"]') : null; if (hintEl) hintEl.classList.add('hint'); }
  function cursorHint() { if (doc) keyHint(ed.midiAt(ed.staff, ed.curPos)); else keyHint(null); }
  let warmKey = '';
  function warmSound() { if (!ed.score) return; const s = activeSound(), k = s.patch + '/' + s.perc; if (k === warmKey) return; warmKey = k; player.warm(s.patch, s.perc); }
  function refresh() {
    if (!doc) { $('page').innerHTML = ''; setStatus(); setTitle(); syncTools(); return; }
    warmSound(); syncMutes();
    const r = NWCRender.render(ed.score, { width: Math.max(600, Math.ceil(($('stage').clientWidth || 600) / (VIEW.zoom === 'fit' ? 1 : VIEW.zoom))), scroll: true, startBar: +ed.getPage('StartingBar', 1) || 1 }); layout = r.layout; svgW = r.width; $('page').innerHTML = r.svg;
    const z = VIEW.zoom === 'fit' ? 1 : VIEW.zoom; $('page').style.width = Math.round(svgW * z) + 'px'; addStaffBar();
    overlays(); syncTools(); setStatus(); setTitle(); fitCheck(); scheduleDraft(); cursorHint();
  }
  // "+" (new staff) and "x" (delete active staff, asks first) under the lowest staff
  let materialize = 0;
  function addStaffBar() {
    const sv = $('page').querySelector('svg');
    if (materialize && sv && layout && layout.systems[0]) {   // fade the freshly added staff in
      const sys = layout.systems[0], top = sys.staffs[sys.staffs.length - 1].top, k = sv.getBoundingClientRect().width / svgW, y0 = sv.getBoundingClientRect().top + (top - 24) * k;
      materialize = 0; sv.querySelectorAll('line,text,path,rect,circle,g').forEach(n => { if (n.closest('g') && n.parentNode !== sv && n.parentNode.tagName === 'g' && n.parentNode !== sv.firstElementChild) return; const r = n.getBoundingClientRect(); if (r.top >= y0 - 1) { n.classList.add('mat'); setTimeout(() => n.classList.remove('mat'), 700); } });
    }
    if (VIEW.viewer) return; const tail = h('div', { class: 'stafftail' }), sb = h('div', { class: 'staffbar' });
    const ic = d => '<svg viewBox="0 0 20 20"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="butt"/></svg>';
    const mk = (cls, svg, tip, id) => { const b = h('button', { class: cls, type: 'button', title: tip }); b.innerHTML = svg; b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', e => { e.stopPropagation(); if (id === 217) materialize = 1; run(id); }); return b; };
    ['mousedown', 'pointerdown', 'touchstart'].forEach(t => tail.addEventListener(t, e => e.stopPropagation()));
    const bd = mk('sb-del', ic('M5 5L15 15M15 5L5 15'), 'Delete the staff above (asks first)', 218), lastIdx = () => ed.score.staves.length - 1;
    bd.addEventListener('mouseenter', () => { if (ed.score.staves.length > 1) { tail.classList.add('deleting'); setDelHi(lastIdx()); } });
    bd.addEventListener('mouseleave', () => { tail.classList.remove('deleting'); if (!(D.isOpen && D.isOpen())) setDelHi(null); });
    bd.addEventListener('click', () => { delTarget = lastIdx(); }, true);
    sb.append(bd, mk('sb-add', ic('M10 4V16M4 10H16'), 'New Staff', 217));
    try {
      const sys = layout.systems[0], k = sv.getBoundingClientRect().width / svgW, x0 = sys.x0 * k, w = Math.round(52 * k), sp = 8 * k;
      const ghost = h('div', { class: 'ghoststaff' }); ghost.style.marginLeft = Math.round(x0) + 'px';
      let g = '<svg width="' + Math.round(w) + '" height="' + Math.round(sp * 4 + 2) + '" viewBox="0 0 ' + Math.round(w) + ' ' + Math.round(sp * 4 + 2) + '">';
      for (let l = 0; l < 5; l++) g += '<line x1="0" x2="' + Math.round(w) + '" y1="' + (l * sp + 1) + '" y2="' + (l * sp + 1) + '" stroke="#000" stroke-width="1"/>';
      g += '<line x1="0.7" x2="0.7" y1="0" y2="' + (sp * 4 + 2) + '" stroke="#000" stroke-width="1.4"/>';
      g += '<line x1="' + (w - 4 * k) + '" x2="' + (w - 4 * k) + '" y1="1" y2="' + (sp * 4 + 1) + '" stroke="#000" stroke-width="1"/><line x1="' + (w - 1.2 * k) + '" x2="' + (w - 1.2 * k) + '" y1="1" y2="' + (sp * 4 + 1) + '" stroke="#000" stroke-width="' + (3.2 * k) + '"/></svg>'; ghost.innerHTML = g;
      sb.style.paddingLeft = Math.round(x0 - 1) + 'px'; tail.append(ghost);
    } catch (e) {}
    tail.append(sb); $('page').append(tail);
  }
  let delHi = null, delTarget = null;
  function setDelHi(i) {
    delHi = i; const svg = $('page').querySelector('svg'); if (!svg) return; svg.querySelectorAll('.delhl').forEach(n => n.remove());
    if (i === null || !layout) return;
    for (const S of layout.systems) for (const st of S.staffs) if (st.s === i) svg.insertBefore(el('rect', { class: 'delhl', x: 0, y: st.top - 30, width: svgW, height: 94 }), svg.querySelector('.actband') ? svg.querySelector('.actband').nextSibling : svg.firstChild);
  }
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function overlays() {
    const svg = $('page').querySelector('svg'); if (!svg || !layout) return;
    document.querySelectorAll('.sel').forEach(n => n.classList.remove('sel'));
    if (!VIEW.viewer) {
      const si = ed.selIdx(); if (si) si.forEach(i => svg.querySelectorAll('.e' + ed.staff + '_' + i).forEach(n => n.classList.add('sel')));
      if (si) { const want = new Set(si), by = new Map(); for (const it of layout.items) if (it.s === ed.staff && !it.chord && want.has(it.i) && !by.has(it.i)) by.set(it.i, it);   // bar lines, clefs, dynamics...: no glyph class to colour, so mark them
        by.forEach(it => { if (svg.querySelector('.e' + ed.staff + '_' + it.i)) return; svg.appendChild(el('rect', { class: 'selmark', x: it.bar ? it.x - 4 : it.x - 2, y: it.top - (it.bar ? 3 : 6), width: it.bar ? 8 : (it.w || 16) + 4, height: it.bar ? 38 : 44, rx: 2 })); }); }
      for (const S of layout.systems) for (const st of S.staffs) if (st.s === ed.staff) {
        svg.insertBefore(el('rect', { class: 'actband', x: 0, y: st.top - 30, width: svgW, height: 94 }), svg.firstChild);
        svg.appendChild(el('rect', { class: 'actstaff', x: 0, y: st.top - 30, width: 5, height: 94 }));
        if (VIEW.edges) { const p = ed.getStaffProps(ed.staff); const bt = +p.BoundaryTop || 12, bb = +p.BoundaryBottom || 12; svg.appendChild(el('rect', { class: 'edges', x: S.x0, y: st.top - bt * 4 + 16 - 16 + 0, width: S.x1 - S.x0, height: 32 + bt * 4 + bb * 4 - 0 })); }
      }
      const c = ed.caretXY(layout);
      if (c) {
        const prevIt = layout.items.find(e => e.s === ed.staff && e.i === ed.caret - 1), cxp = prevIt ? prevIt.x + (prevIt.bar ? 5 : 14) : c.x + 4; svg.appendChild(el('line', { id: 'caret', x1: cxp, x2: cxp, y1: 1, y2: 25 }));   // position marker lives in the bar-number ruler row
        if (VIEW.cross) { svg.appendChild(el('line', { class: 'cross', x1: c.x, x2: c.x, y1: 0, y2: 99999 })); svg.appendChild(el('line', { class: 'cross', x1: 0, x2: svgW, y1: c.top + 16 - ed.curPos * 4, y2: c.top + 16 - ed.curPos * 4 })); }
        { const stg = $('stage'), z = VIEW.zoom === 'fit' ? 1 : VIEW.zoom, px = c.x * z; if (px > stg.scrollLeft + stg.clientWidth - 60) stg.scrollLeft = px - stg.clientWidth + 160; else if (px < stg.scrollLeft + 40) stg.scrollLeft = Math.max(0, px - 160); }
        ghost = { x: c.x + 8, y: c.top + 16 - ed.curPos * 4, top: c.top };
        if (IS_TOUCH || VIEW.clickPlace) svg.appendChild(el('ellipse', { id: 'ghost', cx: ghost.x, cy: ghost.y, rx: 5.2, ry: 3.7, transform: `rotate(-20 ${ghost.x} ${ghost.y})` }));
        else { svg.appendChild(el('rect', { id: 'ghost', class: 'blink', x: cxp - 1.6, y: ghost.y - 4, width: 3.2, height: 8 })); }   // blinking edit cursor: sits on the line/space the next note will use
      }
    }
    if (delHi !== null) setDelHi(delHi);
    if (VIEW.stafflabels || VIEW.labels) { for (const S of layout.systems) S.staffs.forEach(st => { const s = ed.score.staves[st.s]; const t = el('text', { class: 'plabel', x: 4, y: st.top + 20 }); t.textContent = (s.label || s.name || '').slice(0, 9); svg.appendChild(t); }); }
    if (VIEW.barnums) {
      const first = layout.systems[0] && layout.systems[0].staffs[0] && layout.systems[0].staffs[0].s; let n = +ed.getPage('StartingBar', 1) || 1;
      for (const S of layout.systems) { const top = S.staffs[0].top; const bars = layout.items.filter(e => e.s === S.staffs[0].s && e.bar && e.x >= S.x0 && e.x <= S.x1 + 2).sort((a, b) => a.x - b.x);
        const t0 = el('text', { class: 'bnum', x: S.x0 + 4, y: top - 8 }); t0.textContent = n; svg.appendChild(t0);
        bars.slice(0, -1).forEach(b => { n++; const t = el('text', { class: 'bnum', x: b.x + 3, y: top - 8 }); t.textContent = n; svg.appendChild(t); }); n++; }
    }
  }
  function setStatus() {
    if (!doc) { $('st-pos').textContent = ''; $('st-staff').textContent = ''; $('st-mode').textContent = ''; return; }
    const c = ed.context(), st = ed.score.staves[ed.staff], p = ed.getStaffProps(ed.staff);
    $('st-pos').textContent = (c.time === 'Common' ? 'C' : c.time === 'AllaBreve' ? 'C/' : c.time) + '   Bar ' + c.bar;
    $('st-mode').textContent = (ed.sel ? 'Selection ' : '') + (VIEW.viewer ? 'Viewer' : '');
    $('st-staff').textContent = 'ch' + p.Channel + ' ' + (st.group || 'Standard') + ': ' + (st.label || st.name);
  }
  function isChecked(id) {
    if (typeof id !== 'number') return false;
    if (DUR[id]) return ed.dur === DUR[id]; if (ACC[id]) return ed.acc === ACC[id]; if (id === 169) return ed.courtesy;
    if (id === 119) return ed.dots === 1; if (id === 120) return ed.dots === 2;
    if (id === 225) return ed.flags.has('Grace'); if (id === 114) return ed.flags.has('Slur'); if (id === 117) return ed.flags.has('Staccato'); if (id === 125) return ed.flags.has('Staccatissimo');
    if (id === 118) return ed.flags.has('Tenuto'); if (id === 116) return ed.flags.has('Accent'); if (id === 124) return ed.flags.has('Marcato'); if (id === 121) return ed.tie;
    if (id === 111) return ed.stem === 'Up'; if (id === 112) return ed.stem === 'Down';
    if (HEAD[id] !== undefined) return ed.head === HEAD[id];
    return { 20402: VIEW.clickPlace, 20401: VIEW.free, 20400: VIEW.dark, 61: VIEW.edges, 60: VIEW.cross, 58: VIEW.labels, 165: VIEW.barnums, 52: VIEW.layering, 53: VIEW.viewer, 32040: VIEW.status, 215: midiInOn, 220: doc && ed.getStaffProps().Muted === 'Y', 162: doc && ed.staffHasWithNext('Bracket'), 163: doc && ed.staffHasWithNext('Brace'), 164: doc && ed.staffHasWithNext('ConnectBars'), 62: doc && ed.staffHasWithNext('Layer') }[id] || false;
  }
  const RESTCH = { Whole: 0x6C, Half: 0x6D, '4th': 0x6E, '8th': 0x6F, '16th': 0x70, '32nd': 0x71, '64th': 0x72 };
  if (document.fonts && document.fonts.load) document.fonts.load('30px NWC2STDA').then(() => setTimeout(() => { try { syncTools(); } catch (e) {} }, 0));
  function syncTools() {
    { const g = document.querySelector('#pkrest .rg'); if (g) { const c = String.fromCharCode(0xF000 + (RESTCH[ed.dur] || 0x6E)); g.textContent = c; try { const x = document.createElement('canvas').getContext('2d'); x.font = '30px NWC2STDA'; const m = x.measureText(c); const inkC = (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2, boxC = (m.fontBoundingBoxDescent - m.fontBoundingBoxAscent) / 2; g.style.transform = 'translateY(' + (boxC - inkC).toFixed(1) + 'px)'; } catch (e) {} } }
    document.querySelectorAll('#tbs button, #topbar button[data-c], #dock button[data-c], #pkrest').forEach(b => {
      const c = b.dataset.c; const id = /^\d+$/.test(c) ? +c : c; const noDoc = !doc;
      let en = true; if (typeof id === 'number') en = enabledId(id); else en = !(noDoc);
      b.disabled = !en; b.classList.toggle('on', typeof id === 'number' && isChecked(id));
    });
  }
  function enabledId(id) { if (!CMD[id]) return false; if (NODOC.has(id)) return true; if (!doc) return false; if (id === 40) return ed.undo.length > 0; if (id === 41) return ed.redo.length > 0; return true; }
  // page-turn follow: while the sounding notes stay on screen the view holds still; when they run off the right edge (or sit off to the left) it jumps so they start again at the left.
  // Any manual scroll / click in the stage takes over until the playing notes are back in view (or playback is restarted).
  let userOverride = false;
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(ev => addEventListener(ev, e => { if (!player.playing) return; if (ev === 'keydown' ? /^(Arrow|Page|Home|End)/.test(e.key) : (e.target && e.target.closest && e.target.closest('#stage'))) userOverride = true; }, { passive: true, capture: true }));
  function followPlay(ids) {
    if (!ids.length) return;
    const st = $('stage'), sr = st.getBoundingClientRect(); let left = Infinity;
    for (const r of ids) { const n = document.querySelector('.e' + r); if (n) { const b = n.getBoundingClientRect(); if (b.width || b.height) left = Math.min(left, b.left); } }
    if (left === Infinity) return;
    const rel = left - sr.left, W = sr.width, inView = rel >= 0 && rel <= W - 40;
    if (userOverride) { if (inView) userOverride = false; return; }   // you're driving: only hand control back once the music is on screen again
    if (inView) return;
    const max = st.scrollWidth - st.clientWidth; st.scrollLeft = Math.max(0, Math.min(max, st.scrollLeft + rel - 70));
  }
  function highlight(ids, now) {
    const on = new Set(ids);
    for (const r of lastOn) if (!on.has(r)) document.querySelectorAll('.e' + r).forEach(n => n.classList.remove('on'));
    for (const r of on) if (!lastOn.has(r)) document.querySelectorAll('.e' + r).forEach(n => n.classList.add('on'));
    lastOn = on;
    followPlay(ids);
    if (on.size) { const n = document.querySelector('.e' + ids[0]); if (n) { const r = n.getBoundingClientRect(), st = $('stage').getBoundingClientRect(); if (r.bottom > st.bottom - 40 || r.top < st.top + 10) $('stage').scrollTop += r.top - st.top - 120; } }
  }
  const IS_TOUCH = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 1;
  let toolRow = 0, toolsOpen = false, pianoTouched = false, lastPtr = 'mouse', selMode = false;
  function setMode() {
    const b = document.body; b.classList.toggle('touch', IS_TOUCH); b.classList.toggle('compact', IS_TOUCH || innerWidth < 560);
    toolsOpen = toolRow > 0; b.classList.toggle('tools', toolsOpen || !b.classList.contains('compact'));
    if (IS_TOUCH && !pianoTouched) VIEW.piano = innerHeight >= 520;
  }
  function fitCheck() { const st = $('stage'); document.body.classList.toggle('vfit', st.scrollHeight <= st.clientHeight + 4); }
  const hgt = el => (!el || getComputedStyle(el).display === 'none') ? 0 : el.offsetHeight;
  function applyAll() {
    setMode(); document.documentElement.classList.toggle('dark', !!VIEW.dark); document.body.classList.toggle('free', !!VIEW.free); document.querySelectorAll('.dkb').forEach(b => { b.textContent = VIEW.dark ? '☀' : '☾'; });
    if (IS_TOUCH && !VIEW.zoomSet) VIEW.zoom = innerWidth < 520 ? 0.7 : innerWidth < 720 ? 0.9 : 1.1;
    ['r1', 'r2', 'r3'].forEach((r, i) => { $(r).style.display = (IS_TOUCH ? toolRow === i + 1 : VIEW[r]) ? '' : 'none'; }); $('piano').style.display = VIEW.piano ? '' : 'none'; $('status').style.display = VIEW.status ? '' : 'none';
    buildPiano(); layoutBars(); refresh();
  }
  function layoutBars() {
    const tb = $('mbar').offsetHeight && getComputedStyle($('mbar')).display !== 'none' ? $('mbar').offsetHeight : 0, tp = hgt($('topbar'));
    $('tbs').style.top = (tb + tp) + 'px'; const dt = $('doctabs'); if (dt) dt.style.top = (tb + tp + hgt($('tbs'))) + 'px'; const top = tb + tp + hgt($('tbs')) + hgt(dt);
    const sH = IS_TOUCH ? 0 : hgt($('status')), pH = hgt($('piano')), dH = hgt($('dock'));
    { const pr = $('pkrest'); pr.style.display = $('piano').style.display === 'none' ? 'none' : ''; pr.style.bottom = sH + 'px'; pr.style.height = pH + 'px'; }
    $('status').style.bottom = IS_TOUCH ? (pH + dH + 4) + 'px' : '0px'; $('piano').style.bottom = sH + 'px'; $('dock').style.bottom = (sH + pH) + 'px';
    fitCheck(); $('stage').style.top = top + 'px'; $('stage').style.bottom = (sH + pH + dH) + 'px'; $('ver').style.bottom = (sH + pH + dH + 6) + 'px';
  }

  // ================= sound =================
  let midiInOn = false, nativeAudio = false;
  window.nwcNativeAudio = ok => { nativeAudio = !!ok; };
  function stopPlay() { player.stop(); if (nativeAudio) post({ type: 'audio', op: 'stop' }); pausedAt = null; }
  // mute / un-mute a staff while the song plays (web player: per-staff gain; Mac app: sequencer track mute)
  function syncMutes() {
    if (!doc || !player.playing) return; player.syncMutes(ed.score);
    if (nativeAudio) post({ type: 'audio', op: 'mute', m: ed.score.staves.map(s => s.props.Muted === 'Y'), ch: ed.score.staves.map(s => Math.max(0, (+s.props.Channel || 1) - 1)) });
  }
  async function startPlay(staffOnly, from) {
    if (!doc) return; userOverride = false; player.load(ed.score); player.tempoScale = 1;
    if (from === undefined) { const ps = player.pb.pos[ed.staff] || []; let q = 0; for (let k = ed.caret; k < ps.length; k++) if (ps[k] !== undefined && ps[k] !== null) { q = ps[k]; break; } from = q ? player.toSec(q) : 0; }   // start at the cursor
    const prev = player.silent; player.silent = nativeAudio;
    if (nativeAudio) { const only = staffOnly ? ed.staff : null; const smf = NWCMidi.exportMidi(ed.score, 1, { only, keepMuted: true }); let s = ''; for (let i = 0; i < smf.length; i += 8192) s += String.fromCharCode(...smf.subarray(i, i + 8192)); post({ type: 'audio', op: 'play', midi: btoa(s), from: from || 0 }); }
    playStart = performance.now() - (from || 0) * 1000; playingStaff = staffOnly ? ed.staff : null;
    await player.start(from || 0); player.silent = prev; if (nativeAudio) setTimeout(syncMutes, 60);
  }
  player.onLoading = on => { if (on) toast('Loading instrument sounds…'); };
  player.onEnd = () => { if (nativeAudio) post({ type: 'audio', op: 'stop' }); };
  // the sound of the active staff at the caret: its header instrument, or the latest Instrument change before the caret; drums on channel 10 / percussion clef
  function activeSound() {
    const st = ed.score && ed.score.staves[ed.staff]; if (!st) return { patch: 0, perc: false, ch: 1 };
    let patch = +st.instr.Patch || 0, perc = +st.props.Channel === 10;
    try { const els = NWC.analyzeStaff(st).els; for (let k = Math.min(ed.caret, els.length) - 1; k >= 0; k--) { const e = els[k]; if (e && e.patch !== undefined) { patch = e.patch; if (e.perc) perc = true; break; } } } catch (x) {}
    return { patch, perc, ch: +st.props.Channel || 1 };
  }
  function previewNote(midi) { const s = activeSound(); if (nativeAudio) post({ type: 'audio', op: 'note', midi, patch: s.patch, ch: s.ch - 1 }); else player.preview(midi, s.patch, s.perc); }
  // ---- MIDI keyboard input. In a browser it comes from Web MIDI; in the Mac app from CoreMIDI (nwcMidiIn / nwcMidiDevices are called by the native shell).
  let defClefSel = null;   // staff whose assumed (default) clef was clicked: Delete / Backspace then removes it
  $('page').addEventListener('pointerdown', ev => { const g = ev.target.closest && ev.target.closest('.edefclef'); if (g) { ev.stopPropagation(); ev.preventDefault(); defClefSel = +g.dataset.s; g.style.opacity = '.45'; toast('Clef selected: press Delete to remove it'); } else defClefSel = null; }, true);
  const midiHeld = new Map(); let chordT0 = 0, chordOpen = false, midiUserOff = false, midiNames = null, bendArmed = true;
  const DUR_ORDER = ['Whole', 'Half', '4th', '8th', '16th', '32nd', '64th'];
  function midiSetDur(i) { i = Math.max(0, Math.min(6, i)); if (ed.dur !== DUR_ORDER[i]) { ed.dur = DUR_ORDER[i]; ed.onChange(); toast('Duration: ' + DUR_ORDER[i]); } }
  function midiNoteOn(n, v) {
    if (!midiInOn) return;
    const s = activeSound();
    if (nativeAudio) { midiHeld.set(n, s.ch - 1); post({ type: 'audio', op: 'on', midi: n, patch: s.patch, ch: s.ch - 1, vel: Math.max(1, v || 96) }); } else previewNote(n);
    if (!midiInOn || !doc || VIEW.free) return;
    const now = performance.now();
    if (!ed.rest && chordOpen && now - chordT0 < 70) ed.addMidi(n, true);   // keys struck together (before any is released) make one chord
    else { chordT0 = now; chordOpen = true; ed.addMidi(n, false); }
  }
  function midiNoteOff(n) { chordOpen = false; if (midiHeld.has(n)) { post({ type: 'audio', op: 'off', midi: n, ch: midiHeld.get(n) }); midiHeld.delete(n); } }
  function midiController(cc, v) {   // as in NoteWorthy: the mod wheel, data-entry slider and pedal pick the note length remotely
    if (!midiInOn || !doc) return;
    if (cc === 1 || cc === 4 || cc === 6 || cc === 11) midiSetDur(Math.floor(v * 7 / 128));
  }
  function midiBend(v) {   // pitch-bend wheel: nudge up for the next shorter length, down for longer, once per push
    if (!midiInOn || !doc) return; const d = v - 8192;
    if (Math.abs(d) < 1500) bendArmed = true; else if (bendArmed && Math.abs(d) > 3000) { bendArmed = false; midiSetDur(DUR_ORDER.indexOf(ed.dur) + (d > 0 ? 1 : -1)); }
  }
  window.nwcMidiIn = (k, a, b) => { if (k === 1) midiNoteOn(a, b); else if (k === 0) midiNoteOff(a); else if (k === 2) midiController(a, b); else if (k === 3) midiBend(a); };
  window.nwcMidiDevices = (names, problem) => {
    const sig = JSON.stringify(names || []); if (sig === midiNames && !problem) return; midiNames = sig;
    if (names && names.length && !midiInOn && !midiUserOff) { midiInOn = true; syncTools(); }   // a keyboard showed up: MIDI input switches itself on (unless it was turned off on purpose)
    if (!midiInOn) return;
    toast(problem || (names && names.length ? 'MIDI keyboard: ' + names.join(', ') : 'No MIDI keyboard found yet: plug one in (USB), or pair a Bluetooth one with Tools > Bluetooth MIDI Devices...'));
  };
  async function toggleMidiIn() {
    if (midiInOn) { midiInOn = false; midiUserOff = true; syncTools(); return; }
    midiUserOff = false;
    if (native) { midiInOn = true; midiNames = null; post({ type: 'midi', op: 'start' }); syncTools(); return; }
    if (!navigator.requestMIDIAccess) { D.message('MIDI Input', 'This web view cannot open MIDI input devices. Use the on-screen piano keys, or play a connected keyboard through an app that supports Web MIDI (Chrome, Edge).'); return; }
    try { const acc = await navigator.requestMIDIAccess(); const hook = i => { i.onmidimessage = m => { const [s, n, v] = m.data, t = s & 0xF0; if (t === 0x90 && v > 0) nwcMidiIn(1, n, v); else if (t === 0x80 || t === 0x90) nwcMidiIn(0, n, 0); else if (t === 0xB0) nwcMidiIn(2, n, v); else if (t === 0xE0) nwcMidiIn(3, n | (v << 7), 0); }; }; acc.inputs.forEach(hook); acc.onstatechange = () => acc.inputs.forEach(hook); midiInOn = acc.inputs.size > 0; if (!midiInOn) D.message('MIDI Input', 'No MIDI input devices were found.'); syncTools(); }
    catch (e) { D.message('MIDI Input', 'MIDI access was denied.'); }
  }

  // ================= helpers =================
  (function () { // the time-signature palette is numbered 1..11 in the data; label each entry with its signature
    const NICE = { Common: 'Common time (C)', AllaBreve: 'Alla breve (cut time)' };
    window.NWC_PAL.time = window.NWC_PAL.time.filter(e => !/^\.+$/.test(e.l)).map(e => { const m = /Signature:(\S+)/.exec(e.lines[0] || ''); return m ? { ...e, sig: m[1], l: NICE[m[1]] || m[1] } : e; });
  })();
  const palEntry = (kind, label) => (window.NWC_PAL[kind] || []).find(e => e.l === label || (kind === 'time' && e.sig === label));
  function insertPal(kind, label) { const e = palEntry(kind, label); if (!e || !doc) return; const lines = e.lines.map(l => { const r = NWC.rawFields(l); if (r.vals.Pos === '0' && /^(Dynamic|DynamicVariance|TempoVariance|SustainPedal|PerformanceStyle)$/.test(r.type)) { r.vals.Pos = { Dynamic: '-8', DynamicVariance: '-8', TempoVariance: '6', SustainPedal: '-14', PerformanceStyle: '-8' }[r.type]; } return NWC.buildLine(r); });
    // one selected object of the same kind (a dynamic, clef, key...) is replaced in place instead of getting a second one written on top of it
    const si = ed.selIdx(), its = ed.items();
    if (si && si.length === 1 && lines.length === 1 && its[si[0]]) { const old = its[si[0]], nr = NWC.rawFields(lines[0]); if (old.type === nr.type && /^(Dynamic|DynamicVariance|TempoVariance|PerformanceStyle|Clef|Key|TimeSig|Tempo|Flow|SustainPedal|Text|Instrument)$/.test(nr.type)) { const or = NWC.rawFields(old.line); if (or.vals.Pos !== undefined && 'Pos' in nr.vals) nr.vals.Pos = or.vals.Pos; if (!nr.keys.includes('Pos') && or.vals.Pos !== undefined && /^(Dynamic|DynamicVariance|TempoVariance|PerformanceStyle|Tempo|SustainPedal|Text)$/.test(nr.type)) { nr.keys.push('Pos'); nr.vals.Pos = or.vals.Pos; } ed.commit(() => { its[si[0]] = NWC.makeItem(NWC.buildLine(nr)); }); return; } }
    ed.insertLines(lines); }
  async function objDialog(type, preset) { if (!doc) return;
    if (type === 'Instrument' && !preset) { const p = activeSound().patch, hit = ((window.NWC_ITREES || {})['General Midi'] || []).flatMap(g => g.i).find(x => String(x[1]) === String(p)); preset = { Patch: String(p), Name: hit ? hit[0] : '' }; }   // start from the sound the staff has at the caret
    const line = await NWCObj.dialog(type, null, preset); if (line) ed.insertLines([line]); }
  function popupAt(kind, x, y) {
    const m = { clef: ['clef', 'Clef'], key: ['key', 'Key'], time: ['time', 'Time'], dyn: ['symbols', 'Dynamics'], symbols: ['symbols', 'Symbols'], notes: ['notes', 'Notes'], rests: ['rests', 'Rests'], bars: ['bars', 'Bars'], guitar: ['guitar', 'Chords'] }[kind]; if (!m) return;
    const items = (window.NWC_PAL[m[0]] || []).map(e => e.sep ? e : { l: e.l, pal: m[0] });
    if (kind === 'time') items.push({ sep: true }, { l: 'Other…', id: 147 }); if (kind === 'key') items.push({ sep: true }, { l: 'Custom…', id: 146 });
    if (kind === 'dyn') { const keep = ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff']; const it = items.filter(i => keep.includes(i.l)); items.length = 0; items.push(...it); }
    if (kind === 'symbols') { const drop = ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff']; const it = items.filter(i => !drop.includes(i.l)); items.length = 0; items.push(...it); }
    NWCUI.popup(items, x === undefined ? 200 : x, y === undefined ? 150 : y, it => { if (it.pal) insertPalLine(it.pal, it.l); else run(it.id); }, { enabled: () => true });
  }
  function insertPalLine(kind, label) { if (!doc) return; insertPal(kind, label); }
  function selectorPop(items, x, y, fn) { NWCUI.popup(items, x === undefined ? 220 : x, y === undefined ? 160 : y, it => fn(it), { enabled: () => true }); }
  function caretPoint() { const svg = $('page').querySelector('svg'); const c = layout && ed.caretXY(layout); if (!svg || !c) return [220, 160]; const r = svg.getBoundingClientRect(), k = r.width / svgW; return [r.left + c.x * k, r.top + (c.top + 40) * k]; }

  // ================= commands =================
  const def = (ids, fn) => [].concat(ids).forEach(i => { CMD[i] = fn; });
  def(2, async () => {
    if (!(await confirmDiscard())) return; const names = ['Blank score', ...Object.keys(window.NWC_TEMPLATES || {})];
    const r = await D.form('Song Templates', [{ key: 't', label: 'Template', type: 'select', options: names, value: names[0] }, { type: 'info', text: 'Templates are the ones supplied with NoteWorthy Composer.' }]);
    if (!r) return; if (r.t === 'Blank score') newBlank(); else newFromText(window.NWC_TEMPLATES[r.t], r.t);
  });
  def([3, 56], async () => { if (native) { if (await confirmDiscard()) post({ type: 'open' }); } else libOpen(); });
  def(9, async () => { if (!(await confirmDiscard())) return; native ? post({ type: 'open' }) : $('file').click(); });
  def([4, 6], () => save(false)); def(5, () => save(true));
  def(7, async () => { if (doc && doc.libId) { const r = await NWCLib.get(doc.libId); if (r && await D.confirm('Revert', 'Discard all changes since the last save?', 'Revert')) { replacing = true; await openRec(r); } } else if (doc && doc.orig && await D.confirm('Revert', 'Discard all changes since the last save?', 'Revert')) { const u = doc.orig; replacing = true; await openBytes(doc.file, u); } else if (doc && !doc.orig) D.message('Revert', 'This score has not been saved to a file yet.'); });
  def([8, 24365], () => closeTab(curTab()));
  def(10, async () => {
    const r = await D.form('Export', [{ key: 'fmt', label: 'Format', type: 'select', options: [{ v: 'nwc', l: 'NoteWorthy Composer file (.nwc)' }, { v: 'nwctxt', l: 'NoteWorthy text (.nwctxt)' }, { v: '1', l: 'MIDI file, Type 1 (each staff a track)' }, { v: '0', l: 'MIDI file, Type 0 (single track)' }, { v: 'svg', l: 'Score image (.svg)' }], value: 'nwc' }, { type: 'info', text: native ? '' : 'Downloads are limited to a few file types here: .nwc and .mid arrive inside a .zip, and .nwctxt is saved as .nwctxt.txt.' }]); if (!r) return;
    exportAs(r.fmt);
  });

  async function save(as) {
    if (!doc) return;
    if (native) { download(fileBase() + '.nwctxt', NWC.serialize(ed.score), 'text/plain'); ed.dirty = false; setTitle(); return; }
    if (doc.libId && !as) { await libCommit(); return; }
    const list = await NWCLib.list(), folders = [...new Set(list.map(r => r.folder).filter(Boolean))];
    const base = doc.name.replace(/^<|>$/g, '');
    const r = await D.form(as ? 'Save As' : 'Save to Library', [
      { key: 'name', label: 'Name', value: base }, { key: 'folder', label: 'Folder', value: doc.folder || '' },
      { type: 'info', text: (folders.length ? 'Existing folders: ' + folders.join(', ') + '\n' : 'Leave Folder empty to keep it at the top level.\n') + 'Saved in the library on ' + libWhere + '.' },
      { key: 'dl', label: 'Also download a copy', type: 'select', options: [{ v: '', l: 'No' }, { v: 'nwc', l: 'NoteWorthy file (.nwc)' }, { v: 'nwctxt', l: 'NoteWorthy text (.nwctxt)' }, { v: 'mid', l: 'MIDI file (.mid)' }], value: '' }], { ok: 'Save' });
    if (!r || !r.name.trim()) return;
    doc.name = r.name.trim(); doc.folder = r.folder.trim(); doc.libId = NWCLib.newId(); doc.libCreated = 0;
    await libCommit(); if (r.dl) exportAs(r.dl);
  }
  async function libCommit() {
    const rec = { id: doc.libId, name: doc.name, folder: doc.folder || '', text: NWC.serialize(ed.score), created: doc.libCreated || 0 };
    const ok = await NWCLib.save(rec); doc.libCreated = rec.created;
    if (!ok) { D.message('Save', 'The library could not store this score on this device (storage is unavailable). Use Export to download a copy instead.'); return; }
    ed.dirty = false; setTitle(); toast('Saved “' + doc.name + '”' + (doc.folder ? ' in ' + doc.folder : '') + ' · ' + libWhere); scheduleDraft(true);
  }
  async function exportAs(fmt) {
    if (!doc) return; const text = NWC.serialize(ed.score);
    if (fmt === 'svg') download(fileBase() + '.svg', svgExport(), 'image/svg+xml');
    else if (fmt === 'nwctxt' || fmt === 'txt') download(fileBase() + '.nwctxt', text, 'text/plain');
    else if (fmt === 'nwc') download(fileBase() + '.nwc', await NWC.textToNwc(text), 'application/octet-stream');
    else download(fileBase() + '.mid', NWCMidi.exportMidi(ed.score, fmt === '0' ? 0 : 1), 'audio/midi');
  }
  const fmtDate = t => { const d = new Date(t || 0); return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
  async function openRec(rec) { const score = NWC.parse(rec.text); openScore(score, rec.name, true, { libId: rec.id, folder: rec.folder || '', libCreated: rec.created }); ed.dirty = false; setTitle(); scheduleDraft(true); }
  async function libOpen() {
    if (!(await confirmDiscard())) return;
    for (;;) {
      const list = await NWCLib.list(); let choice = null;
      const node = h('div', { class: 'lib' });
      if (!list.length) node.append(h('div', { class: 'd-info' }, 'No saved scores yet. Use Save to keep a score in the library, or Import from device to bring in a .nwc, .nwctxt or MIDI file.'));
      const groups = {}; list.forEach(r => { (groups[r.folder || ''] = groups[r.folder || ''] || []).push(r); });
      Object.keys(groups).sort((x, y) => x === '' ? -1 : y === '' ? 1 : x.localeCompare(y)).forEach(f => {
        node.append(h('div', { class: 'lib-f' }, f ? '📁 ' + f : 'Library'));
        groups[f].forEach(r => {
          const go = op => () => { choice = { op, rec: r }; node.closest('.d-box').querySelector('.def').click(); };
          node.append(h('div', { class: 'lib-r' }, h('div', { class: 'lib-n', onclick: go('open') }, h('b', {}, r.name), h('small', {}, fmtDate(r.modified) + ' · ' + Math.max(1, Math.round((r.size || r.text.length) / 1024)) + ' KB')),
            h('button', { type: 'button', onclick: go('open') }, 'Open'), h('button', { type: 'button', onclick: go('rename') }, 'Rename'), h('button', { type: 'button', onclick: go('delete') }, 'Delete')));
        });
      });
      await D.form('Open from Library (' + libWhere + ')', [{ type: 'html', node }], { ok: 'Close', cancel: false, width: 520, extra: [{ label: 'Import from device…', run: () => $('file').click() }] });
      if (!choice) return; const r = choice.rec;
      if (choice.op === 'open') { await openRec(r); return; }
      if (choice.op === 'rename') { const v = await D.form('Rename', [{ key: 'name', label: 'Name', value: r.name }, { key: 'folder', label: 'Folder', value: r.folder || '' }]); if (v && v.name.trim()) { r.name = v.name.trim(); r.folder = v.folder.trim(); await NWCLib.save(r); if (doc && doc.libId === r.id) { doc.name = r.name; doc.folder = r.folder; setTitle(); } } }
      if (choice.op === 'delete') { if (await D.confirm('Delete', 'Delete “' + r.name + '” from the library? This cannot be undone.', 'Delete')) { await NWCLib.remove(r.id); if (doc && doc.libId === r.id) { doc.libId = null; setTitle(); } } }
    }
  }
  def(20411, () => { if (native) post({ type: 'open' }); else libOpen(); });
  def(20410, async () => {
    if (!doc) return; const r = await D.form('Rename', [{ key: 'name', label: 'Name', value: doc.name.replace(/^<|>$/g, '') }].concat(native ? [] : [{ key: 'folder', label: 'Folder', value: doc.folder || '' }])); if (!r || !r.name.trim()) return;
    doc.name = r.name.trim(); if (!native) doc.folder = (r.folder || '').trim(); if (doc.libId) await libCommit(); else { setTitle(); scheduleDraft(true); }
  });
  // ----- working draft: what's on the staff is remembered between visits
  let draftT = 0, draftLast = '';
  function scheduleDraft(now) {
    if (native || !doc) return; clearTimeout(draftT);
    const go = () => { if (!doc) return; const text = NWC.serialize(ed.score), key = text + '|' + doc.name + '|' + (doc.libId || '') + '|' + ed.dirty; if (key === draftLast) return; draftLast = key; NWCLib.saveDraft({ name: doc.name, folder: doc.folder || '', libId: doc.libId || null, libCreated: doc.libCreated || 0, dirty: !!ed.dirty, text }); };
    if (now) go(); else draftT = setTimeout(go, 1200);
  }
  addEventListener('pagehide', () => scheduleDraft(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) scheduleDraft(true); });

  def(11, async () => { const i = ed.score.info; const r = await D.form('Info', [{ key: 'Title', label: 'Song title', value: i.Title || '' }, { key: 'Author', label: 'Author', value: i.Author || '' }, { key: 'Lyricist', label: 'Lyricist', value: i.Lyricist || '' }, { key: 'Copyright1', label: 'Copyright 1', value: i.Copyright1 || '' }, { key: 'Copyright2', label: 'Copyright 2', value: i.Copyright2 || '' }, { key: 'Comments', label: 'Comments', type: 'textarea', value: i.Comments || '' }], { width: 460 }); if (!r) return; for (const k of Object.keys(r)) if (r[k] !== (i[k] || '')) ed.setInfo(k, r[k]); if (r.Title) doc.name = r.Title; setTitle(); });
  def(208, async () => {
    const g = k => ed.getPage(k, ''); const stv = ed.score.staves.map((s, i) => ({ i, s, p: ed.getStaffProps(i) }));
    const list = h('div', { class: 'd-list' }, stv.map(x => h('label', { class: 'd-row d-chk' }, h('input', { type: 'checkbox', 'data-k': 'vis' + x.i, checked: x.p.Visible !== 'N' ? 'checked' : null }), h('span', {}, (x.i + 1) + '  ' + x.s.name + (x.p.Label ? ' (' + x.p.Label + ')' : '')))));
    stv.forEach(x => { list.querySelectorAll('input')[x.i].checked = x.p.Visible !== 'N'; });
    const r = await D.form('Page Setup', { tabs: [
      { title: 'Contents', fields: [{ type: 'info', text: 'Visible parts (shown in the editor and in print)' }, { type: 'html', node: list }, { key: 'AllowLayering', label: 'Allow layering', type: 'check', value: g('AllowLayering') !== 'N' }] },
      { title: 'Layout', fields: [{ key: 'StaffSize', label: 'Staff size', type: 'number', value: g('StaffSize') || 16 }, { key: 'TitlePage', label: 'Title page', type: 'check', value: g('TitlePage') !== 'N' }, { key: 'JustifyVertically', label: 'Justify vertically', type: 'check', value: g('JustifyVertically') !== 'N' }, { key: 'ExtendLastSystem', label: 'Extend last system', type: 'check', value: g('ExtendLastSystem') !== 'N' }, { key: 'DurationPadding', label: 'Duration padding', type: 'check', value: g('DurationPadding') !== 'N' }, { key: 'PrintSystemSepMark', label: 'System separator mark', type: 'check', value: g('PrintSystemSepMark') === 'Y' }] },
      { title: 'Labels & numbers', fields: [{ key: 'StaffLabels', label: 'Staff labels', type: 'select', options: ['None', 'First System', 'Top Systems', 'All Systems'], value: g('StaffLabels') || 'None' }, { key: 'BarNumbers', label: 'Bar numbers', type: 'select', options: ['None', 'Plain', 'Circled', 'Boxed'], value: g('BarNumbers') || 'None' }, { key: 'StartingBar', label: 'Starting bar number', type: 'number', value: g('StartingBar') || 1 }, { key: 'PageNumbers', label: 'First page number (0 = none)', type: 'number', value: g('PageNumbers') || 0 }] }] }, { width: 480 });
    if (!r) return; ed.commit(() => { for (const k of ['StaffSize', 'StaffLabels', 'BarNumbers', 'StartingBar', 'PageNumbers']) setPg(k, r[k]); for (const k of ['AllowLayering', 'TitlePage', 'JustifyVertically', 'ExtendLastSystem', 'DurationPadding', 'PrintSystemSepMark']) setPg(k, r[k] ? 'Y' : 'N'); });
    stv.forEach(x => { const on = list.querySelectorAll('input')[x.i].checked ? 'Y' : 'N'; if (on !== (x.p.Visible === 'N' ? 'N' : 'Y')) ed.setStaffProps({ Visible: on }, x.i); });
  });
  function setPg(k, v) { const i = ed.score.pre.findIndex(l => l.startsWith('|PgSetup')); if (i < 0) return; const r = NWC.rawFields(ed.score.pre[i]); if (!(k in r.vals)) r.keys.push(k); r.vals[k] = String(v); ed.score.pre[i] = NWC.buildLine(r); }
  def([209, 210], () => { stopPlay(); try { window.print(); } catch (e) { D.message('Print', 'Printing is not available here. Use File > Export > Score image (.svg) and print that.'); } });
  def(211, () => {
    const ov = h('div', { class: 'pv' }, h('div', { class: 'pv-bar' }, h('button', { onclick: () => { window.print(); } }, 'Print…'), h('button', { onclick: () => ov.remove() }, 'Close'), h('span', {}, 'Print Preview  –  ' + (doc ? doc.name : ''))), h('div', { class: 'pv-page' })); ov.querySelector('.pv-page').innerHTML = $('page').innerHTML; ov.querySelectorAll('.sel,#caret,#ghost,.actstaff,.cross,.edges').forEach(n => n.remove()); document.body.append(ov); ov.querySelector('.pv-page').style.cssText = 'width:900px'; ov.querySelector('svg').style.cssText = 'width:100%;height:auto'; });
  def(13, () => { if (native) post({ type: 'quit' }); else window.close(); });
  def(16, () => D.message('History', 'Recently used files are listed under File > Open Recent in the macOS menu bar.'));
  def(55, () => D.message('Open Sample', 'Sample scores are not bundled in this build. Use File > Open to load any .nwc file.'));

  def(40, () => ed.doUndo()); def(41, () => ed.doRedo());
  def(32, () => ed.cut()); def(33, () => ed.copy()); def(34, () => ed.paste()); def(35, () => { ed.deleteSel(); }); def(39, () => ed.selectAll());
  def(221, () => { const svg = $('page').innerHTML; try { navigator.clipboard.writeText(svg).catch(() => {}); } catch (e) {} D.message('Copy Special', 'The page graphic (SVG) was copied to the clipboard.'); });
  def(54, async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) {} const lines = (t || ed.clip.join('\n')).split(/\r?\n/).filter(l => l.startsWith('|')); if (!lines.length) { D.message('Paste as New File', 'The clipboard contains no notation.'); return; } if (!(await confirmDiscard())) return; const sc = NWC.parse(NWC.blankText('')); const st = sc.staves[0]; st.items = lines.map(l => NWC.makeItem(l)); st.items.unshift(NWC.makeItem('|Clef|Type:Treble'), NWC.makeItem('|Key|Signature:C|Tonic:C'), NWC.makeItem('|TimeSig|Signature:4/4')); songCounter++; openScore(sc, '<SONG' + songCounter + '>'); });
  def(212, () => { if (!ed.removeChordNote()) ed.deleteBefore(); });
  def(113, () => { if (ed.selIdx()) ed.toggleBeam(); else ed.beamPrev(); }); def(115, () => ed.toggleTriplet());
  def(26, async () => { const types = ['Any', 'Note', 'Chord', 'Rest', 'RestChord', 'Bar', 'Clef', 'Key', 'TimeSig', 'Tempo', 'Dynamic', 'DynamicVariance', 'TempoVariance', 'PerformanceStyle', 'Flow', 'Ending', 'Text', 'SustainPedal', 'MPC', 'Instrument', 'Spacer', 'Boundary', 'RestMultiBar']; const l = ed.lastFind || {};
    const r = await D.form('Find', [{ key: 'type', label: 'Object type', type: 'select', options: types, value: l.type || 'Any' }, { key: 'text', label: 'Text / property contains', value: l.text || '' }, { key: 'dir', label: 'Search', type: 'select', options: [{ v: 'staff', l: 'Current staff only' }, { v: 'down', l: 'Right then down (all staves)' }], value: l.dir || 'staff' }, { type: 'info', text: 'Tip: the text is matched against the object\'s nwctxt line, e.g. "Dur:8th" or "Style:Fermata".' }], { ok: 'Find' });
    if (r && !ed.find(r)) D.message('Find', 'No matching item was found.'); });
  def(27, () => { if (!ed.findNext()) D.message('Find Next', 'No more matches.'); }); def(28, () => { if (!ed.findPrev()) D.message('Find Previous', 'No earlier match.'); });
  def(38, async () => { const r = await D.form('Goto Measure', [{ key: 'n', label: 'Measure', type: 'number', value: ed.context().bar }, { key: 'sel', label: 'Selection (extend selection to there)', type: 'check', value: false }], { ok: 'Go' }); if (r && !ed.gotoBar(+r.n, r.sel)) D.message('Goto Measure', 'That measure does not exist in this staff.'); });
  def(37, async () => { const st = ed.score.staves[ed.staff]; const r = await D.form('Staff Lyrics – ' + (st.label || st.name), [{ type: 'info', text: 'Separate syllables with spaces; use "-" within a word and new lines for verses breaks. Notes receive syllables in order.' }, { key: 't', label: '', type: 'textarea', rows: 12, value: ed.getLyrics() }], { width: 520 }); if (r) ed.setLyrics(r.t); });
  def([51, 224], () => properties(false)); def(160, () => properties(true));
  const propGroup = t => /^(Note|Chord|Rest|RestChord)$/.test(t) ? 'Notes' : t;
  const propLabel = g => g === 'Notes' ? 'Notes & Rests' : ((NWCObj.OBJ[g] && NWCObj.OBJ[g].title) || g);
  // Selection context menu: "Properties" becomes a submenu with one entry per kind of object in the selection (notes, bar lines, clefs...)
  function ctxItems() {
    const si = ed.selIdx(); if (!si) return window.NWC_POPUPS[1].sub;
    const items = ed.items(), cnt = new Map(); si.forEach(i => { const g = propGroup(items[i].type); cnt.set(g, (cnt.get(g) || 0) + 1); });
    return window.NWC_POPUPS[2].sub.map(x => x.id === 224 && cnt.size > 1 ? { l: 'Properties', sub: [...cnt].map(([g, n]) => ({ l: propLabel(g) + (n > 1 ? ' (' + n + ')' : '') + '…', id: 'prop:' + g })) } : x);
  }
  async function properties(filter, only) {
    const items = ed.items(); let idx = ed.selIdx() || (items[ed.caret - 1] ? [ed.caret - 1] : []); if (!idx.length) { D.message('Properties', 'Select one or more items first.'); return; }
    if (only) idx = idx.filter(i => propGroup(items[i].type) === only);
    else if (new Set(idx.map(i => propGroup(items[i].type))).size > 1) { const cnt = new Map(); idx.forEach(i => { const g = propGroup(items[i].type); cnt.set(g, (cnt.get(g) || 0) + 1); }); selectorPop([...cnt].map(([g, n]) => ({ l: propLabel(g) + (n > 1 ? ' (' + n + ')' : '') + '…', id: 'prop:' + g })), 220, 160, it => run(it.id)); return; }
    if (!idx.length) return;
    const sel = idx.map(i => items[i]);
    if (sel.every(it => /^(Note|Chord|Rest|RestChord)$/.test(it.type))) { const lines = await NWCObj.noteDialog(sel.map(i => i.line)); if (lines) ed.commit(() => { idx.forEach((i, n) => { items[i] = NWC.makeItem(lines[n]); }); }); return; }
    const it = sel.find(i => NWCObj.hasSchema(i.type)); const i0 = idx[sel.indexOf(it)];
    if (it) {
      const line = await NWCObj.dialog(it.type, it.line);
      if (line) ed.commit(() => {
        const r0 = NWC.rawFields(it.line), r1 = NWC.rawFields(line);
        idx.forEach(i => {   // every selected object of this kind receives the fields that were changed in the dialog
          if (i === i0) { items[i] = NWC.makeItem(line); return; } if (items[i].type !== it.type) return;
          const r = NWC.rawFields(items[i].line); for (const k of r1.keys) if (r1.vals[k] !== r0.vals[k] || !(k in r0.vals)) { if (!(k in r.vals)) r.keys.push(k); r.vals[k] = r1.vals[k]; }
          items[i] = NWC.makeItem(NWC.buildLine(r));
        });
      });
      return;
    }
    const r0 = NWC.rawFields(sel[0].line); const r = await D.form(sel[0].type + ' Properties', r0.keys.map(k => ({ key: k, label: k, value: r0.vals[k] })).concat([{ type: 'info', text: 'Raw nwctxt fields.' }]), { width: 460 });
    if (r) { for (const k of r0.keys) r0.vals[k] = r[k]; ed.commit(() => { items[i0] = NWC.makeItem(NWC.buildLine(r0)); }); }
  }

  const toggleView = (k, id) => () => { VIEW[k] = !VIEW[k]; saveView(); refresh(); };
  def(61, toggleView('edges')); def(60, toggleView('cross')); def(58, toggleView('labels')); def(165, toggleView('barnums')); def(52, toggleView('layering'));
  def(53, () => { VIEW.viewer = !VIEW.viewer; saveView(); refresh(); }); def(69, () => refresh());
  def(32040, () => { VIEW.status = !VIEW.status; saveView(); applyAll(); });
  const setZoom = z => { VIEW.zoom = Math.max(0.25, Math.min(4, z)); VIEW.zoomSet = true; saveView(); applyAll(); };
  const curZoom = () => VIEW.zoom === 'fit' ? 1 : VIEW.zoom;
  def(48, () => setZoom(curZoom() * 1.15)); def(49, () => setZoom(curZoom() / 1.15));
  def(50, async () => { const r = await D.form('Editor Zoom', [{ key: 'z', label: 'Zoom (%)', type: 'number', min: 25, max: 400, value: Math.round(curZoom() * 100) }, { key: 'fit', label: 'Fit to window width', type: 'check', value: VIEW.zoom === 'fit' }], {}); if (!r) return; if (r.fit) { VIEW.zoom = 'fit'; saveView(); applyAll(); } else setZoom(+r.z / 100); });
  def(20402, () => { VIEW.clickPlace = !VIEW.clickPlace; saveView(); toast(VIEW.clickPlace ? 'Click-to-place on: clicking the staff enters a note' : 'Click-to-place off: clicking sets the cursor, Enter places the note'); syncTools(); });
  def(20401, () => { VIEW.free = !VIEW.free; saveView(); document.body.classList.toggle('free', !!VIEW.free); toast(VIEW.free ? 'Free play: keys make sound but add no notes' : 'Free play off: keys enter notes'); syncTools(); });
  def(20400, () => { VIEW.dark = !VIEW.dark; saveView(); applyAll(); });
  def(20304, async () => { const r = await D.form('Toolbars', [{ key: 'r1', label: 'File / Edit / Play', type: 'check', value: VIEW.r1 }, { key: 'r2', label: 'Insert', type: 'check', value: VIEW.r2 }, { key: 'r3', label: 'Note entry', type: 'check', value: VIEW.r3 }, { key: 'piano', label: 'Piano keyboard', type: 'check', value: VIEW.piano }]); if (!r) return; Object.assign(VIEW, r); saveView(); applyAll(); });

  def(217, () => ed.addStaff()); def(218, async () => {
    const n = ed.score.staves.length; if (n < 2) { delTarget = null; D.message('Delete Staff', 'A score must keep at least one staff.'); return; }
    const first = delTarget !== null ? delTarget : ed.staff; delTarget = null; setDelHi(first);
    const nm = i => (i + 1) + '. ' + (ed.score.staves[i].name || ed.score.staves[i].label || 'Staff ' + (i + 1));
    const cur = D.h('div', { class: 'd-info', style: 'font-weight:600' }, 'Deleting: ' + nm(first));
    const r = await D.form('Delete Staff', [{ type: 'info', text: 'Choose the staff to delete. It is highlighted in red in the score.' }, { type: 'html', node: cur }, { key: 'idx', label: 'Staff', type: 'select', value: first, options: ed.score.staves.map((st, i) => ({ v: String(i), l: nm(i) })), onchange: inp => { setDelHi(+inp.value); cur.textContent = 'Deleting: ' + nm(+inp.value); } }], { ok: 'Delete', width: 360 });
    const pick = r ? +r.idx : null; setDelHi(null);
    if (pick !== null && pick >= 0 && pick < ed.score.staves.length) { ed.staff = pick; ed.caret = 0; ed.sel = null; ed.deleteStaff(); }
  });
  def(223, async () => { const n = ed.score.staves.length; const r = await D.form('Move Staff', [{ key: 'p', label: 'New position (1-' + n + ')', type: 'number', min: 1, max: n, value: ed.staff + 1 }]); if (r) ed.moveStaffTo(+r.p - 1); });
  def(226, () => ed.moveStaffOrder(-1)); def(227, () => ed.moveStaffOrder(1)); def(220, () => ed.toggleMuteStaff());
  def(162, () => ed.toggleStaffWithNext('Bracket')); def(163, () => ed.toggleStaffWithNext('Brace')); def(164, () => ed.toggleStaffWithNext('ConnectBars')); def(62, () => ed.toggleStaffWithNext('Layer'));
  def(219, async () => {
    const p = ed.getStaffProps(); const gm = (window.NWC_ITREES['General Midi'] || []).flatMap(g => g.i.map(([n, v]) => ({ v: String(v), l: v + '  ' + n })));
    const groups = [...new Set(ed.score.staves.map(s => s.group || 'Standard'))];
    const r = await D.form('Staff Properties', { tabs: [
      { title: 'General', fields: [{ key: 'Name', label: 'Staff name', value: p.Name }, { key: 'Label', label: 'Staff label', value: p.Label }, { key: 'LabelAbbr', label: 'Abbreviated', value: p.LabelAbbr }, { key: 'Group', label: 'Group', value: p.Group }, { key: 'EndingBar', label: 'Ending bar', type: 'select', options: ['Section Close', 'Master Repeat Close', 'Single', 'Double', 'Open (hidden)'], value: p.EndingBar }] },
      { title: 'Midi', fields: [{ key: 'Channel', label: 'Channel (1-16)', type: 'number', min: 1, max: 16, value: p.Channel }, { key: 'Patch', label: 'Instrument', type: 'select', options: gm, value: p.Patch }, { key: 'Volume', label: 'Channel volume (0-127)', type: 'range', min: 0, max: 127, value: p.Volume }, { key: 'StereoPan', label: 'Stereo pan (0-127)', type: 'range', min: 0, max: 127, value: p.StereoPan }, { key: 'Trans', label: 'Playback transposition (semitones)', type: 'number', value: p.Trans }, { key: 'Muted', label: 'Muted', type: 'check', value: p.Muted === 'Y' }] },
      { title: 'Visual', fields: [{ key: 'BoundaryTop', label: 'Upper boundary', type: 'number', value: p.BoundaryTop }, { key: 'BoundaryBottom', label: 'Lower boundary', type: 'number', value: p.BoundaryBottom }, { key: 'Visible', label: 'Visible', type: 'check', value: p.Visible !== 'N' }, { key: 'br', label: 'Orchestral bracket with next staff', type: 'check', value: ed.staffHasWithNext('Bracket') }, { key: 'bc', label: 'Grand staff brace with next staff', type: 'check', value: ed.staffHasWithNext('Brace') }, { key: 'cb', label: 'Bars connected', type: 'check', value: ed.staffHasWithNext('ConnectBars') }, { key: 'ly', label: 'Layer with next staff', type: 'check', value: ed.staffHasWithNext('Layer') }] }] }, { width: 480 });
    if (!r) return; const v = { Name: r.Name, Label: r.Label, LabelAbbr: r.LabelAbbr, Group: r.Group, EndingBar: r.EndingBar, Channel: r.Channel, Patch: r.Patch, Volume: r.Volume, StereoPan: r.StereoPan, Trans: r.Trans, Muted: r.Muted ? 'Y' : 'N', BoundaryTop: r.BoundaryTop, BoundaryBottom: r.BoundaryBottom, Visible: r.Visible ? 'Y' : 'N' };
    ed.setStaffProps(v); const want = { Bracket: r.br, Brace: r.bc, ConnectBars: r.cb, Layer: r.ly }; for (const k of Object.keys(want)) if (want[k] !== ed.staffHasWithNext(k)) ed.toggleStaffWithNext(k); });

  // ----- Insert
  def(128, () => { ed.addNote(ed.curPos); const m = lastMidi(); if (m && !ed.rest && VIEW.playOnEntry) previewNote(m); }); def(129, () => { const w = ed.rest; ed.rest = true; ed.addNote(0); ed.rest = w; }); def(130, () => { const c = ed.items()[ed.caret - 1]; if (c && (c.type === 'Note' || c.type === 'Chord')) { const lastTop = Math.max(...NWC.list(c.f.Pos).map(t => NWC.parsePos(t).pos)); ed.addToChord(ed.curPos === lastTop ? lastTop + 2 : ed.curPos); } else ed.addNote(ed.curPos); });
  def(131, () => ed.addBar());
  def(161, () => objDialog('RestMultiBar')); def(132, () => objDialog('Spacer')); def(133, () => objDialog('Boundary'));
  def(144, () => objDialog('Bar')); def(145, () => objDialog('Clef')); def(149, () => objDialog('Dynamic')); def(155, () => objDialog('DynamicVariance')); def(152, () => objDialog('Flow')); def(146, () => objDialog('Key')); def(154, () => objDialog('PerformanceStyle'));
  def(151, () => objDialog('Ending')); def(150, () => objDialog('SustainPedal')); def(148, () => objDialog('Tempo')); def(153, () => objDialog('TempoVariance')); def(156, () => objDialog('Text')); def(147, () => objDialog('TimeSig')); def(157, () => objDialog('Instrument')); def(158, () => objDialog('MPC'));
  // ----- Notes
  Object.keys(DUR).forEach(id => def(+id, () => ed.setBaseDur(DUR[id])));
  Object.keys(ACC).forEach(id => def(+id, () => ed.setAcc(ed.acc === ACC[id] ? '' : ACC[id])));
  def(169, () => { ed.courtesy = !ed.courtesy; refresh(); });
  def(119, () => ed.setDots(ed.dots === 1 ? 0 : 1)); def(120, () => ed.setDots(ed.dots === 2 ? 0 : 2));
  def(225, () => ed.attrFlag('Grace')); def(114, () => ed.attrFlag('Slur')); def(117, () => ed.attrFlag('Staccato', ['Staccatissimo'])); def(125, () => ed.attrFlag('Staccatissimo', ['Staccato'])); def(118, () => ed.attrFlag('Tenuto')); def(116, () => ed.attrFlag('Accent')); def(124, () => ed.attrFlag('Marcato'));
  def(121, () => ed.attrTie()); def(111, () => ed.attrStem('Up')); def(112, () => ed.attrStem('Down'));
  def(230, () => ed.attrOpt('Crescendo')); def(231, () => ed.attrOpt('Diminuendo'));
  [241, 242, 244].forEach(id => def(id, () => ed.attrHead(HEAD[id])));
  def(289, () => { const [x, y] = caretPoint(); selectorPop(['Default', 'Highlight 1', 'Highlight 2', 'Highlight 3', 'Highlight 4', 'Highlight 5', 'Highlight 6', 'Highlight 7'].map((l, i) => ({ l, n: i })), x, y, it => ed.setItemColor(it.n)); });
  def(216, async () => { const p = ed.persist; const r = await D.form('Persistent Tools', [{ type: 'info', text: 'Checked items stay in effect after each new note is placed; unchecked items reset.' }, { key: 'acc', label: 'Accidental', type: 'check', value: p.acc }, { key: 'dot', label: 'Dot / double dot', type: 'check', value: p.dot }, { key: 'tie', label: 'Tie', type: 'check', value: p.tie }, { key: 'flags', label: 'Articulations, slur, grace', type: 'check', value: p.flags }, { key: 'stem', label: 'Stem direction', type: 'check', value: p.stem }, { key: 'head', label: 'Notehead', type: 'check', value: p.head }]); if (r) Object.assign(ed.persist, r); });
  const na = (t, x) => () => D.message(t, x);
  def(134, () => NWCObj.hasSchema('Marker') ? objDialog('Marker') : D.message('Marker', 'Markers are not supported in this build.'));
  def([166, 168, 167, 17, 18], na('User Objects & Tools', 'NoteWorthy Composer user tools and objects are written in Lua. Lua scripting is not available in this build.'));
  def(236, na('Lua API Reference', 'Lua scripting is not available in this build.'));
  def(214, na('Import Recording', 'Recording needs MIDI input, which the Mac web view does not provide. Use File > Import to bring in a MIDI file instead.'));
  def([243, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254], na('Notehead', 'This notehead style is not available yet: only Standard, X and Blank heads are supported, because the file format codes for the others have not been verified.'));
  def(59, () => { VIEW.labels = !VIEW.labels; saveView(); refresh(); });
  def(235, na('Disable Justify', 'Staves are shown unjustified in the editor, so this only matters for printing.'));
  def(1, () => { const chars = '♭♯♮𝄪𝄫♩♪♫—–…•°©®™½¼¾áàâäãåæçéèêëíìîïñóòôöõøœúùûüýÿÁÀÂÄÃÅÆÇÉÈÊËÍÌÎÏÑÓÒÔÖÕØŒÚÙÛÜÝ'; const box = h('div', { style: 'display:grid;grid-template-columns:repeat(12,28px);gap:2px;user-select:text' }, [...chars].map(c => h('button', { type: 'button', style: 'height:28px;font-size:15px', onclick: () => { try { navigator.clipboard.writeText(c).catch(() => {}); } catch (e) {} } }, c))); D.custom('Character Map (click to copy)', box, { cancel: false, width: 420 }); });
  // internal accelerator targets
  def(14, () => ed.setDots(ed.dots === 0 ? 1 : ed.dots === 1 ? 2 : 0)); def(108, () => ed.durStep(1)); def(109, () => ed.durStep(-1)); def(110, () => ed.clearParams());
  def(84, () => { const [x, y] = caretPoint(); selectorPop([{ l: 'Natural', id: 96 }, { l: 'Flat', id: 98 }, { l: 'Sharp', id: 97 }, { l: 'Double Sharp', id: 99 }, { l: 'Double Flat', id: 100 }, { sep: true }, { l: 'Courtesy Accidental', id: 169 }], x, y, it => run(it.id)); });
  def(85, () => { const [x, y] = caretPoint(); selectorPop(Object.entries(DUR).map(([id, l]) => ({ l: ['Whole', 'Half', 'Quarter', 'Eighth', 'Sixteenth', 'Thirty-second', 'Sixty-fourth'][id - 101], id: +id })), x, y, it => run(it.id)); });
  def(86, () => { const [x, y] = caretPoint(); selectorPop([{ l: 'Standard', id: 241 }, { l: 'X', id: 242 }, { l: 'Blank Space', id: 244 }], x, y, it => run(it.id)); });
  def(68, () => refresh()); def(83, () => { stopPlay(); NWCUI.closePopups(); ed.clearSel(); refresh(); });

  // ----- Tools
  def(15, () => { const rows = ed.summary(); const tb = h('table', { class: 'rv' }, h('tr', {}, ['#', 'Name', 'Label', 'Group', 'Ch', 'Patch', 'Vol', 'Pan', 'Muted', 'Notes', 'Bars'].map(t => h('th', {}, t))), rows.map(r => h('tr', { onclick: () => { ed.setCaret(r.i, 0); }, class: r.i === ed.staff ? 'cur' : '' }, [r.i + 1, r.name, r.label, r.group, r.channel, r.patch, r.volume, r.pan, r.muted ? 'Y' : '', r.notes, r.bars].map(t => h('td', {}, String(t)))))); D.custom('Score Review', h('div', { class: 'rv-w' }, tb), { cancel: false, width: 640 }); });
  def(64, async () => { const rows = ed.summary(); const r = await D.form('Mute List', rows.map(x => ({ key: 'm' + x.i, label: (x.i + 1) + '  ' + x.name + (x.label ? ' (' + x.label + ')' : ''), type: 'check', value: x.muted }))); if (r) rows.forEach(x => { if (r['m' + x.i] !== x.muted) ed.setStaffProps({ Muted: r['m' + x.i] ? 'Y' : 'N' }, x.i); }); });
  def(63, async () => {
    const rows = ed.summary(); const r = await D.form('Layering Tool', [{ type: 'info', text: 'Tick adjacent staves to put them on one layer, then choose Make Layer. A single staff is made unlayered.' }, ...rows.map(x => ({ key: 's' + x.i, label: (x.i + 1) + '  ' + x.name, type: 'check', value: false }))], { ok: 'Make Layer' }); if (!r) return;
    const sel = rows.filter(x => r['s' + x.i]).map(x => x.i); if (!sel.length) return; const had = i => { const keep = ed.staff; ed.staff = i; const v = ed.staffHasWithNext('Layer'); ed.staff = keep; return v; };
    const keep = ed.staff; sel.forEach((i, n) => { ed.staff = i; const want = n < sel.length - 1; if (had(i) !== want) ed.toggleStaffWithNext('Layer'); }); ed.staff = keep; ed.onChange(); });
  def(71, () => { ed.auditAccidentals(); }); def(70, () => { if (!ed.auditBars()) D.message('Audit Bar Lines', 'A bar line would fall inside a note; the audit stopped. Split that note manually and run it again.'); });
  def(73, () => ed.transposeStaff(0)); def(72, () => ed.auditStems());
  def(213, () => { D.message('Record', 'Real-time MIDI recording needs a MIDI input device. Turn on MIDI Input Active (Tools > Play) to enter notes from a keyboard step by step.'); });
  def(222, () => startPlay(true)); def(80, () => startPlay(false)); def(301, () => startPlay(false, 0));
  def(82, () => { if (player.playing) { pausedAt = (performance.now() - playStart) / 1000; player.stop(); if (nativeAudio) post({ type: 'audio', op: 'stop' }); } else if (pausedAt !== null) { const f = pausedAt; pausedAt = null; startPlay(playingStaff !== null, f); } });
  def(81, () => stopPlay()); def(215, () => toggleMidiIn()); def(303, () => { if (native) { post({ type: 'midi', op: 'bluetooth' }); toast('In Audio MIDI Setup: Window > Show MIDI Studio, click Bluetooth, then Connect next to your keyboard'); } else D.message('Bluetooth MIDI Devices', 'Pair a Bluetooth MIDI keyboard in your operating system or browser. In the Mac app this opens Audio MIDI Setup, where Bluetooth keyboards are connected.'); });
  def([12], () => mixer());
  async function mixer() { if (!doc) { D.message('Volume Control', 'Open or create a score first.'); return; } const rows = ed.summary(); const fields = []; rows.forEach(x => { const p = ed.getStaffProps(x.i); fields.push({ type: 'info', text: (x.i + 1) + '  ' + x.name }, { key: 'v' + x.i, label: 'Volume', type: 'range', min: 0, max: 127, value: p.Volume }, { key: 'p' + x.i, label: 'Pan', type: 'range', min: 0, max: 127, value: p.StereoPan }, { key: 'm' + x.i, label: 'Muted', type: 'check', value: p.Muted === 'Y' }); });
    const r = await D.form('Volume Control', fields, { width: 460 }); if (!r) return; rows.forEach(x => ed.setStaffProps({ Volume: r['v' + x.i], StereoPan: r['p' + x.i], Muted: r['m' + x.i] ? 'Y' : 'N' }, x.i)); }
  def(65, () => ed.autoBeam()); def(302, () => { const r = ed.beautify(); toast('Beautified' + (r.key ? ' · key ' + r.key : '') + (r.meter ? ' · ' + r.meter + ' time' : '') + (r.rests ? ' · ' + r.rests + ' whole-bar rest' + (r.rests > 1 ? 's' : '') : '') + ' · ' + r.beams + ' beamed note' + (r.beams === 1 ? '' : 's') + ' · Undo restores it'); }); def(67, () => ed.forceAccidentals());
  def(66, async () => { const r = await D.form('Staff Transpose', [{ key: 's', label: 'Semitones (+up / -down)', type: 'number', value: 0 }, { type: 'info', text: 'Notes and key signatures are transposed. The staff\'s playback transposition is set so the sound stays the same. Use 0 to re-spell notes to the key.' }]); if (r) ed.transposeStaff(+r.s); });
  def(36, async () => { const r = await D.form('Options', { tabs: [{ title: 'Editor', fields: [{ key: 'playOnEntry', label: 'Play notes on entry', type: 'check', value: VIEW.playOnEntry }] }, { title: 'Midi', fields: [{ type: 'info', text: nativeAudio ? 'Playback uses the macOS built-in General MIDI sound bank (DLS synthesizer).' : 'Playback uses the built-in browser synthesizer. The Mac app uses Apple\'s General MIDI sounds.' }] }] }); if (r) { VIEW.playOnEntry = r.playOnEntry; saveView(); } });
  // ----- Window & Help
  def([24361, 24363, 24364], () => {});
  CMD[24361] = CMD[24363] = CMD[24364] = null;
  def(192, () => help('keys')); def(206, () => help('keys')); def([193, 195], () => help('start'));
  def(204, async () => { const tips = window.NWC_TIPS || []; let i = Math.floor(Math.random() * tips.length); const show = async () => { const r = await D.form('Did you know?', [{ type: 'info', text: tips[i].t.replace(/\n+/g, '\n') }], { ok: 'Next tip', extra: [] }); if (r) { i = (i + 1) % tips.length; show(); } }; show(); });
  def([207, 228], () => { const u = 'https://noteworthycomposer.com'; native ? post({ type: 'url', url: u }) : window.open(u); });
  def(205, () => D.message('About Notation Station', 'Notation Station\nA music notation editor that reads and writes NoteWorthy Composer files (.nwc, .nwctxt), built from the NoteWorthy Composer 2 file format, help and command set.\n\nNoteWorthy Composer and the nwctxt format belong to NoteWorthy Software, Inc.'));
  function help(kind) {
    if (kind === 'keys') { const A = window.NWC_ACCEL.EDITMENU; const nameOf = id => { const m = NWCUI.labelOfId(id); return m ? m.l.replace(/\.\.\.$/, '') : ('command ' + id); }; const rows = A.filter(a => !(a.k.length === 1 && a.k !== a.k.toLowerCase())).map(a => [(a.ctrl ? (NWCUI.MAC ? '⌘' : 'Ctrl+') : '') + (a.alt ? (NWCUI.MAC ? '⌥' : 'Alt+') : '') + (a.shift ? '⇧' : '') + a.k.toUpperCase(), nameOf(a.id)]);
      D.custom('Keyboard Reference', h('div', { class: 'rv-w' }, h('table', { class: 'rv' }, rows.map(r => h('tr', {}, h('td', { style: 'font-weight:700;white-space:nowrap' }, r[0]), h('td', {}, r[1]))))), { cancel: false, width: 520 }); }
    else D.message('Getting Started', 'File > New starts a blank song (or choose a template). Click on the staff to place notes, or press Enter to add a note at the pitch shown by the ghost note (move it with the Up/Down arrows).\n\nSelect a note by clicking it, then use the toolbar or Edit > Properties. Right-click for the context menu. Space adds a rest, Tab a bar line; 1-6 choose durations; Play with F5.');
  }

  // ================= dispatch =================
  function run(c, x, y) {
    if (c && typeof c === 'object') { if (c.pal) return insertPalLine(c.pal, c.l); c = c.id; }
    if (typeof c === 'string' && /^\d+$/.test(c)) c = +c;
    if (typeof c === 'number') { const f = CMD[c]; if (!f) return; if (!NODOC.has(c) && !doc) return; NWCUI.closePopups(); const r = f(); syncTools(); if (r && r.then) r.catch(console.error).finally(syncTools); return; }
    if (typeof c === 'string') {
      if (c.startsWith('pal:')) { const [, k, ...rest] = c.split(':'); insertPal(k, rest.join(':')); syncTools(); return; }
      if (c.startsWith('pop:')) { popupAt(c.slice(4), x, y); return; }
      if (c.startsWith('prop:')) { NWCUI.closePopups(); properties(false, c.slice(5)); return; }
    }
  }
  const S = { enabled: it => { if (it.pal) return !!doc; if (typeof it.id === 'string' && it.id.startsWith('prop:')) return true; if (it.id === undefined) return false; return enabledId(it.id); }, checked: it => it.id !== undefined && isChecked(it.id),
    menuItems: m => m.sub };

  // ================= mouse =================
  function labelObj(el, cx, cy) {
    const of = g0 => { for (let g = g0; g && g.getAttribute; g = g.parentNode) { const m = /(?:^|\s)e(\d+)_(\d+)(?:\s|$)/.exec(g.getAttribute('class') || ''); if (m) return { s: +m[1], i: +m[2] }; } return null; };
    if (cx !== undefined) for (const t of $('page').querySelectorAll('svg text.lbl')) { const r = t.getBoundingClientRect(); if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) { const o = of(t); if (o) return o; } }   // a drawn name/label wins over the (oversized) glyph box of a neighbouring note or rest
    return of(el);
  }
  function svgPoint(ev) { const svg = $('page').querySelector('svg'); if (!svg) return null; const r = svg.getBoundingClientRect(), k = svgW / r.width; return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k }; }
  function lastMidi() { const st = ed.score.staves[ed.staff], el2 = NWC.analyzeStaff(st).els[ed.caret - 1]; return el2 && el2.kind === 'chord' && el2.notes.length ? el2.notes[el2.notes.length - 1].midi : null; }
  $('page').addEventListener('mousedown', ev => {
    try { window.focus(); } catch (e) {}   // an embedding frame must hold focus or Enter/arrow keys never arrive
    if (lastPtr === 'touch' || !doc || !layout || ev.button === 2) return; const p = svgPoint(ev); if (!p) return; const hit = ed.hit(layout, p.x, p.y); if (!hit) { ed.clearSel(); refresh(); return; }
    ev.preventDefault(); let existing = ed.itemAt(layout, hit);
    const og = labelObj(ev.target, ev.clientX, ev.clientY); if (og) { hit.staff = og.s; existing = { i: og.i }; }   // pressing the drawn object itself (e.g. an in-line instrument name above a staff) selects that object, whichever staff the pointer is nearest to
    if (existing) { if (ev.shiftKey && ed.sel && ed.sel.staff === hit.staff) { ed.setSel(hit.staff, ed.sel.a, existing.i); ed.staff = hit.staff; ed.caret = existing.i + 1; ed.onChange(); } else { ed.staff = hit.staff; ed.setSel(hit.staff, existing.i, existing.i); ed.selAnchor = existing.i; ed.caret = existing.i + 1; ed.onChange(); dragStart(ev, existing.i, hit.staff, p.y); } return; }
    if (VIEW.viewer) return;
    { const hc = ed.headerCaretAt(layout, hit); if (hc !== null) { ed.staff = hit.staff; ed.sel = null; ed.caret = hc; ed.onChange(); return; } }
    ed.staff = hit.staff; ed.sel = null; ed.caret = ed.insertIndexAt(layout, hit);
    if (!VIEW.clickPlace) { ed.curPos = hit.pos; ed.onChange(); const nx = ed.itemAt(layout, hit, 1e5); if (nx) dragStart(ev, nx.i, hit.staff, p.y); return; }   // press on empty staff space: sets the cursor, dragging from there highlights a range
    if (ev.shiftKey) ed.addToChord(hit.pos); else ed.addNote(hit.pos);
    const m = lastMidi(); if (m && !ed.rest && VIEW.playOnEntry) previewNote(m);
  });
  $('page').addEventListener('mouseleave', () => { cursorHint(); });
  $('page').addEventListener('mousemove', ev => { if (doc && layout && lastPtr !== 'touch') { const p0 = svgPoint(ev), h0 = p0 && ed.hit(layout, p0.x, p0.y); if (h0) keyHint(ed.midiAt(h0.staff, h0.pos)); } const g = $('ghost'); if (!g || !layout || !(IS_TOUCH || VIEW.clickPlace)) return; const p = svgPoint(ev); if (!p) return; const hit = ed.hit(layout, p.x, p.y); if (hit) { g.style.visibility = ed.headerCaretAt(layout, hit) !== null ? 'hidden' : ''; const y = hit.top + 16 - hit.pos * 4; g.setAttribute('cx', p.x); g.setAttribute('cy', y); g.setAttribute('transform', `rotate(-20 ${p.x} ${y})`); if (VIEW.clickPlace) ed.curPos = hit.pos; } });
  function showContext(cx, cy) {
    if (!doc || !layout) return; const p = svgPoint({ clientX: cx, clientY: cy }); if (!p) return; const hit = ed.hit(layout, p.x, p.y);
    if (hit) { const lo = labelObj(document.elementFromPoint(cx, cy), cx, cy); if (lo) hit.staff = lo.s; const ex = lo ? { i: lo.i } : ed.itemAt(layout, hit, lastPtr === 'touch' ? 16 : 7); if (ex && !(ed.selIdx() && ed.selIdx().includes(ex.i))) { ed.staff = hit.staff; ed.setSel(hit.staff, ex.i, ex.i); ed.caret = ex.i + 1; ed.onChange(); } else if (!ex && hit.staff !== ed.staff) { ed.staff = hit.staff; ed.onChange(); } }
    NWCUI.popup(ctxItems(), cx, cy, run, S);
  }
  $('page').addEventListener('contextmenu', ev => { ev.preventDefault(); if (lastPtr === 'touch') return; showContext(ev.clientX, ev.clientY); });
  // ----- touch: a tap only moves the cursor (and picks the pitch line); notes are added with the dock or piano
  addEventListener('pointerdown', e => { lastPtr = e.pointerType || 'mouse'; }, true);
  let suppressClick = false;
  function touchTap(ev) {
    if (!doc || !layout) return; const p = svgPoint(ev); if (!p) return; const hit = ed.hit(layout, p.x, p.y);
    if (!hit) { ed.clearSel(); refresh(); return; }
    const ex = ed.itemAt(layout, hit, 16);
    if (ex) {
      ed.staff = hit.staff;
      if (selMode && ed.sel && ed.sel.staff === hit.staff) ed.setSel(hit.staff, ed.sel.a, ex.i); else { ed.setSel(hit.staff, ex.i, ex.i); ed.selAnchor = ex.i; }
      ed.caret = ex.i + 1; ed.onChange(); return false;
    }
    ed.staff = hit.staff; ed.sel = null; ed.curPos = hit.pos;
    const hc = ed.headerCaretAt(layout, hit); ed.caret = hc !== null ? hc : ed.insertIndexAt(layout, hit); ed.onChange(); return hc === null;
  }
  // ----- drag to select: press on a note and drag across the staff (mouse), or in Select mode drag with a finger
  let drag = null, dragRaf = 0, dragLast = null;
  function dragTo(ev) {
    if (!drag || !layout) return; const p = svgPoint(ev); if (!p) return; const hit = ed.hit(layout, p.x, drag.y); if (!hit) return;
    const ex = ed.itemAt(layout, hit, 1e5); if (!ex || hit.staff !== drag.staff) return;
    if (!drag.moved && Math.abs(ev.clientX - drag.cx) < 5 && ex.i === drag.anchor) return; drag.moved = true;
    ed.staff = drag.staff; ed.setSel(drag.staff, drag.anchor, ex.i); ed.caret = ex.i + 1; ed.onChange();
  }
  function dragStart(ev, anchor, staff, y) { drag = { anchor, staff, y, cx: ev.clientX, moved: false }; dragLast = ev; }
  function dragEdge() { // keep scrolling while the pointer rests near the stage edge
    if (!drag) { dragRaf = 0; return; } const st = $('stage'), r = st.getBoundingClientRect(), x = dragLast.clientX;
    if (x > r.right - 40) st.scrollLeft += 14; else if (x < r.left + 40) st.scrollLeft -= 14; else { dragRaf = requestAnimationFrame(dragEdge); return; }
    dragTo(dragLast); dragRaf = requestAnimationFrame(dragEdge);
  }
  addEventListener('mousemove', ev => { if (drag && lastPtr !== 'touch') { dragLast = ev; dragTo(ev); if (!dragRaf) dragRaf = requestAnimationFrame(dragEdge); } });
  addEventListener('mouseup', () => { if (drag && lastPtr !== 'touch') drag = null; });
  $('page').addEventListener('pointerdown', ev => {
    if (ev.pointerType !== 'touch' || !selMode || !doc || !layout || !ev.isPrimary) return; const p = svgPoint(ev); if (!p) return; const hit = ed.hit(layout, p.x, p.y); if (!hit) return;
    const ex = ed.itemAt(layout, hit, 1e5); if (!ex) return; try { $('page').setPointerCapture(ev.pointerId); } catch (e) {}
    dragStart(ev, ex.i, hit.staff, p.y); ed.staff = hit.staff; ed.setSel(hit.staff, ex.i, ex.i); ed.caret = ex.i + 1; ed.onChange(); dragNoTap = false;
  });
  let dragNoTap = false;
  $('page').addEventListener('pointermove', ev => { if (drag && ev.pointerType === 'touch') { dragLast = ev; dragTo(ev); if (drag.moved) { dragNoTap = true; suppressClick = true; } if (!dragRaf) dragRaf = requestAnimationFrame(dragEdge); } });
  const dragEnd = ev => { if (drag && ev.pointerType === 'touch') { const m = drag.moved; drag = null; if (m) setTimeout(() => { suppressClick = false; }, 80); } };
  $('page').addEventListener('pointerup', dragEnd); $('page').addEventListener('pointercancel', dragEnd);
  $('page').addEventListener('click', ev => { if (lastPtr !== 'touch') return; if (suppressClick) { suppressClick = false; return; }
    const moved = touchTap(ev), now = performance.now();   // double-tap on empty staff space = rest of the chosen length
    if (moved) { if (lastTap && now - lastTap.t < 360 && Math.hypot(ev.clientX - lastTap.x, ev.clientY - lastTap.y) < 30) { lastTap = null; run(129); } else lastTap = { t: now, x: ev.clientX, y: ev.clientY }; } else lastTap = null; });
  let lastTap = null;
  (function () {   // long-press = right-click menu; two fingers = pinch zoom
    const st = $('stage'), pts = new Map(); let timer = null, sx = 0, sy = 0, d0 = 0, z0 = 1, raf = 0;
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    st.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return; if (e.isPrimary) { pts.clear(); clearTimeout(timer); suppressClick = false; } pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { sx = e.clientX; sy = e.clientY; clearTimeout(timer); timer = setTimeout(() => { if (pts.size === 1) { suppressClick = true; showContext(sx, sy); if (navigator.vibrate) try { navigator.vibrate(12); } catch (x) {} } }, 520); }
      else if (pts.size === 2) { clearTimeout(timer); d0 = dist(); z0 = curZoom(); suppressClick = true; }
    });
    st.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1 && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearTimeout(timer);
      if (pts.size === 2 && d0 > 0 && !raf) raf = requestAnimationFrame(() => { raf = 0; if (pts.size === 2) setZoom(z0 * dist() / d0); });
    });
    let t0 = 0, multi = false;
    st.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; if (pts.size === 0 || e.isPrimary) { t0 = performance.now(); multi = false; } else multi = true; }, true);
    const up = e => {
      // quick vertical swipe on the staff = bar line at that spot
      if (e.type === 'pointerup' && e.pointerType === 'touch' && pts.size === 1 && !multi && !selMode && !drag && doc && layout && performance.now() - t0 < 450) {
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dy) > 34 && Math.abs(dx) < 36 && Math.abs(dy) > 1.6 * Math.abs(dx) && e.target.closest && e.target.closest('#page')) {
          suppressClick = true; touchTap({ clientX: sx, clientY: sy }); ed.sel = null; if (ed.caret > 0 || true) { run(131); if (navigator.vibrate) try { navigator.vibrate(10); } catch (x) {} }
        }
      }
      pts.delete(e.pointerId); clearTimeout(timer); if (pts.size === 0) setTimeout(() => { suppressClick = false; }, 60); };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    window.addEventListener('pointerup', e => { if (pts.has(e.pointerId)) up(e); }, true); window.addEventListener('pointercancel', e => { if (pts.has(e.pointerId)) up(e); }, true);
  })();

  // ================= keyboard =================
  const ACCEL = (window.NWC_ACCEL.EDITMENU || []).concat(window.NWC_ACCEL.MAINMENU || []);
  function keyId(ev) {
    const ctrl = ev.ctrlKey || ev.metaKey, alt = ev.altKey, shift = ev.shiftKey; let k = ev.key;
    if (alt && /^Key|^Digit|^Equal|^Minus|^Backspace|^Enter|^F\d/.test(ev.code)) k = ev.code.replace(/^Key/, '').replace(/^Digit/, '').replace('Equal', '=').replace('Minus', '-');
    const kk = k.length === 1 ? k.toLowerCase() : k;
    for (const a of ACCEL) {
      if (a.ctrl !== ctrl || a.alt !== alt) continue; const ak = a.k.length === 1 ? a.k.toLowerCase() : a.k;
      if (a.virt && a.shift !== shift) continue; if (ak !== kk && !(a.k === '+' && (k === '=' && shift))) continue;
      if (!a.virt && ak === kk && a.k.length === 1 && a.k !== a.k.toLowerCase() && false) continue;
      return a.id;
    }
    return null;
  }
  addEventListener('keydown', ev => {
    if (D.isOpen() || document.querySelector('.pm') && ev.key === 'Escape') return; if (/INPUT|TEXTAREA|SELECT/.test((ev.target.tagName || ''))) return;
    const ctrl = ev.ctrlKey || ev.metaKey;
    if (!doc) { const id = keyId(ev); if (id && NODOC.has(id) && CMD[id]) { ev.preventDefault(); run(id); } return; }
    const k = ev.key; let used = true;
    if (k === 'ArrowLeft') ctrl ? ed.moveBar(-1) : (ev.shiftKey ? ed.extendSel(-1) : (ed.sel = null, ed.move(-1)));
    else if (k === 'ArrowRight') ctrl ? ed.moveBar(1) : (ev.shiftKey ? ed.extendSel(1) : (ed.sel = null, ed.move(1)));
    else if (k === 'ArrowUp' || k === 'ArrowDown') { const d = k === 'ArrowUp' ? 1 : -1; if (ev.shiftKey && !ctrl) { used = false; } else if (ctrl) ed.octaveCursor(d); else if (ed.selIdx()) ed.stepShift(d); else { ed.curPos += d; ed.onChange(); } if (ev.shiftKey && !ctrl) { run(d > 0 ? 111 : 112); used = true; } }
    else if (k === 'Home') { ctrl ? (ed.staff = 0, ed.onChange()) : (ed.caret = 0, ed.sel = null, ed.onChange()); } else if (k === 'End') { ctrl ? (ed.staff = ed.score.staves.length - 1, ed.onChange()) : (ed.caret = ed.items().length, ed.sel = null, ed.onChange()); }
    else if (k === 'PageUp' && ctrl && ev.shiftKey) run(226); else if (k === 'PageDown' && ctrl && ev.shiftKey) run(227);
    else if (k === 'PageUp') ed.moveStaff(-1); else if (k === 'PageDown') ed.moveStaff(1);
    else if (ctrl && !ev.altKey && (k === 'Backspace' || k === 'Delete')) ed.removeFromChord(ed.curPos);
    else if (ctrl && k === 'Enter') { if (ed.addToChord(ed.curPos) === false && ed.lastChordLimit) { ed.lastChordLimit = false; toast('A chord can hold only two different note lengths'); } const m = lastMidi(); if (m && !ed.rest && VIEW.playOnEntry) previewNote(m); }
    else if ((k === 'Backspace' || k === 'Delete') && !ctrl && defClefSel !== null) { ed.staff = defClefSel; defClefSel = null; ed.hideDefaultClef(); }
    else if (k === 'Backspace' && !ctrl && !ev.altKey) ed.deleteBefore(); else if (k === 'Delete' && !ctrl && !ev.shiftKey) ed.deleteAt();
    else if (k === 'ContextMenu') { const [x, y] = caretPoint(); NWCUI.popup(ctxItems(), x, y, run, S); }
    else if (k === ' ' && !ctrl && !ev.altKey) run(129);
    else { const id = keyId(ev); if (id && CMD[id]) { run(id); } else used = false; }
    if (used) ev.preventDefault();
  });

  // ================= piano =================
  let pianoKey = '';
  const NOTE_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  function buildPiano() {
    const W = IS_TOUCH ? (innerWidth < 560 ? 34 : 30) : 14, H = IS_TOUCH ? (innerHeight < 700 ? 84 : 112) : 60, key = W + '/' + H; if (key === pianoKey) return; pianoKey = key;
    const keys = $('keys'); keys.innerHTML = ''; const first = 36, last = 95; const isB = m => [1, 3, 6, 8, 10].includes(m % 12); let wc = 0;
    for (let m = first; m <= last; m++) if (!isB(m)) wc++; keys.style.width = wc * W + 'px'; keys.style.height = H + 'px'; $('piano').style.height = IS_TOUCH ? (H - 8) + 'px' : (H + 6) + 'px'; let wi = 0; const wk = [], bk = [];
    for (let m = first; m <= last; m++) { const d = h('div', { 'data-m': m }); if (isB(m)) { d.className = 'bk'; d.style.left = (wi * W - W * 0.32) + 'px'; d.style.width = W * 0.64 + 'px'; d.style.height = H * 0.62 + 'px'; bk.push(d); } else { d.className = 'wk'; d.style.left = (wi * W) + 'px'; d.style.width = W + 'px'; d.style.height = H + 'px'; if (IS_TOUCH && m % 12 === 0) d.textContent = 'C' + (Math.floor(m / 12) - 1); wi++; wk.push(d); } }
    wk.concat(bk).forEach(d => keys.append(d));
    if (IS_TOUCH) { const mc = (60 - first) , px = Math.round((mc - (mc % 12 ? 0 : 0)) / 12 * 7 * W); $('piano').scrollLeft = Math.max(0, px - 8); }
  }
  { const b = $('pkrest'); b.innerHTML = '<span class="rg"></span>'; b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', () => { if (!b.disabled) run(129); }); }
  $('keys').addEventListener('mousedown', ev => { if (IS_TOUCH && lastPtr === 'touch') return; const t = ev.target.closest('[data-m]'); if (!t) return; ev.preventDefault(); const m = +t.dataset.m; previewNote(m); if (doc && !VIEW.free) ed.addMidi(m); });
  { let moved = null; const pk = $('piano');
    $('keys').addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse') return; const t = ev.target.closest('[data-m]'); if (!t) return; moved = { x: ev.clientX, y: ev.clientY, m: +t.dataset.m, sl: pk.scrollLeft, id: ev.pointerId }; previewNote(moved.m); });
    // sound starts the instant a finger lands; the note is entered on release unless the finger scrolled the keyboard
    $('keys').addEventListener('pointerup', ev => { if (!moved || ev.pointerId !== moved.id) return; const d = Math.abs(ev.clientX - moved.x) + Math.abs(ev.clientY - moved.y), same = pk.scrollLeft === moved.sl; const m = moved.m; moved = null; if (d > 12 || !same) return; if (doc && !VIEW.free) ed.addMidi(m); });
  }
  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', async e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f && await confirmDiscard()) openBytes(f.name, new Uint8Array(await f.arrayBuffer())); });
  $('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) openBytes(f.name, new Uint8Array(await f.arrayBuffer())); };
  let rzT = 0; const onResize = () => { clearTimeout(rzT); rzT = setTimeout(() => { applyAll(); }, 120); };
  addEventListener('resize', onResize); addEventListener('orientationchange', onResize);
  addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(curZoom() * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); } }, { passive: false });

  // ================= hooks for the native shell =================
  const NAME2ID = { new: 2, open: 3, save: 4, saveas: 5, close: 8, undo: 40, redo: 41, cut: 32, copy: 33, paste: 34, selectall: 39, play: 80, stop: 81, pause: 82, info: 11, staff: 217, print: 210, zoomin: 48, zoomout: 49, export: 10 };
  window.nwcApp = { cmd(name) { if (typeof name === 'number' || /^\d+$/.test(name)) return run(+name); if (NAME2ID[name]) run(NAME2ID[name]); }, saved() { ed.dirty = false; setTitle(); }, menu: () => window.NWC_MENU, hasDoc: () => !!doc };
  // ---- smooth horizontal scrolling: eased wheel steps, eased caret-follow, and no hover/blink work while the view is moving
  function smoothWheel(el) {
    if (!el) return; let target = null, raf = 0;
    const step = () => { const cur = el.scrollLeft, diff = target - cur; if (Math.abs(diff) < 0.5) { el.scrollLeft = target; target = null; raf = 0; return; } el.scrollLeft = cur + diff * 0.2; raf = requestAnimationFrame(step); };
    el.addEventListener('wheel', e => {
      if (e.ctrlKey || e.defaultPrevented) return;
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey, canV = el.scrollHeight > el.clientHeight + 4;
      const d = (horiz ? (e.deltaX || e.deltaY) : e.deltaY) * (e.deltaMode === 1 ? 40 : 1);
      // only a real mouse-wheel notch (line mode, or a multiple of 120) is eased; trackpad gestures are left completely to the browser
      const notch = e.deltaMode === 1 || (e.deltaX === 0 && e.wheelDeltaY !== undefined && e.wheelDeltaY !== 0 && e.wheelDeltaY % 120 === 0);
      if (!notch) { if (!horiz && !canV && el.scrollWidth > el.clientWidth) { e.preventDefault(); el.scrollLeft += d; } return; }
      if (!horiz && canV) return;   // plain vertical scrolling stays native
      e.preventDefault();
      if (target === null) target = el.scrollLeft;
      target = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, target + d)); if (!raf) raf = requestAnimationFrame(step);
    }, { passive: false });
    el.addEventListener('scroll', () => { if (!raf) target = null; }, { passive: true });
  }
  ['stage', 'piano', 'tbs', 'r1', 'r2', 'r3'].forEach(id => smoothWheel($(id)));
  { let t = 0; $('stage').addEventListener('scroll', () => { document.body.classList.add('scrolling'); clearTimeout(t); t = setTimeout(() => document.body.classList.remove('scrolling'), 140); }, { passive: true }); }

  window.__nwc = { openBytes, editor: ed, newScore: newBlank, player, run, VIEW, CMD };

  // ================= phone / touch controls =================
  function bindHold(b, fn, repeat) {
    let t = 0, iv = 0; const stop = () => { clearTimeout(t); clearInterval(iv); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); if (b.disabled) return; fn(); if (repeat) t = setTimeout(() => { iv = setInterval(fn, 85); }, 420); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
  }
  function addAndPreview(f) { f(); const m = lastMidi(); if (m && !ed.rest && VIEW.playOnEntry) previewNote(m); }
  function buildTouchUI() {
    const dock = $('dock'), top = $('topbar'); dock.innerHTML = ''; top.innerHTML = '';
    const mk = (parent, html, tip, o) => { o = o || {}; const b = h('button', { type: 'button', title: tip || '', class: o.cls || '' }); b.innerHTML = html; if (o.c !== undefined) b.dataset.c = String(o.c); parent.append(b); return b; };
    const nav = (d) => () => { if (!doc) return; if (selMode) ed.extendSel(d); else { ed.sel = null; ed.move(d); } };
    const vert = (d) => () => { if (!doc) return; if (ed.selIdx()) ed.stepShift(d); else { ed.curPos += d; ed.onChange(); } };
    const act = (b, fn, rep) => { if (rep) bindHold(b, fn, true); else b.addEventListener('click', () => { if (!b.disabled) fn(); }); };
    const r1 = h('div', { class: 'dr dr1' }), r2 = h('div', { class: 'dr dr2' }); dock.append(r1, r2);
    act(mk(r1, '◀', 'Cursor left'), nav(-1), true); act(mk(r1, '▶', 'Cursor right'), nav(1), true);
    act(mk(r1, '▲', 'Pitch up (or move selected notes up)'), vert(1), true); act(mk(r1, '▼', 'Pitch down'), vert(-1), true);
    act(mk(r1, 'Note', 'Add note at the cursor (Enter)', { c: 128, cls: 'big' }), () => doc && addAndPreview(() => run(128)));
    act(mk(r1, 'Rest', 'Add rest', { c: 129 }), () => run(129));
    act(mk(r1, '⌫', 'Delete before cursor', { c: 212 }), () => run(212), true);
    const more = mk(r1, '⋯', 'More controls'); act(more, () => { dock.classList.toggle('more', !dock.classList.contains('more')); more.classList.toggle('on', dock.classList.contains('more')); layoutBars(); });
    act(mk(r2, '8va▲', 'Octave up'), () => doc && ed.octaveCursor(1), false); act(mk(r2, '8va▼', 'Octave down'), () => doc && ed.octaveCursor(-1), false);
    act(mk(r2, '+Chord', 'Add to chord', { c: 130 }), () => doc && addAndPreview(() => run(130))); act(mk(r2, 'Bar', 'Bar line', { c: 131 }), () => run(131));
    act(mk(r2, 'Del', 'Delete selection', { c: 35 }), () => run(35));
    act(mk(r2, 'Undo', 'Undo', { c: 40 }), () => run(40)); act(mk(r2, 'Redo', 'Redo', { c: 41 }), () => run(41));
    const sel = mk(r2, 'Select', 'Selection mode: arrows extend the selection'); act(sel, () => { selMode = !selMode; sel.classList.toggle('on', selMode); document.body.classList.toggle('selmode', selMode); toast(selMode ? 'Select mode: drag across notes to highlight them' : 'Select mode off'); });
    act(mk(r2, 'All', 'Select all', { c: 39 }), () => run(39)); act(mk(r2, 'Props', 'Properties of the selection', { c: 51 }), () => run(51));
    const fr = mk(r2, 'Free play', 'Free-play keyboard: sound only, no notes added', { c: 20401 }); act(fr, () => run(20401));
    act(mk(r2, '⌨', 'Show / hide piano'), () => { pianoTouched = true; VIEW.piano = !VIEW.piano; saveView(); applyAll(); });
    // top bar
    act(mk(top, '☰', 'Menu'), () => NWCUI.sheet(run, S));
    { const tt = h('span', { class: 'ttl', title: 'Rename' }, 'Notation Station'); tt.addEventListener('click', () => { if (doc) run(20410); }); top.append(tt); }
    [[40, 'Undo'], [41, 'Redo'], [301, 'Play from Start'], [80, 'Play (from the cursor)'], [81, 'Stop'], [49, 'Zoom out'], [48, 'Zoom in']].forEach(([id, tip]) => { const b = mk(top, NWCUI.icon(id), tip, { c: id }); act(b, () => run(id)); });
    const TB = ['File / Edit / Play', 'Insert', 'Note entry'];
    const tb = mk(top, '', 'Cycle the toolbars: File / Edit / Play, Insert, Note entry'); tb.classList.add('tl');
    const lab = () => { tb.innerHTML = 'Tools' + (toolRow ? '<small>(' + TB[toolRow - 1] + ')</small>' : ''); };
    const dk = mk(top, '☾', 'Dark mode on / off'); dk.classList.add('dkb'); act(dk, () => run(20400));
    lab(); act(tb, () => { toolRow = (toolRow + 1) % 4; lab(); applyAll(); const rs = () => { $('tbs').scrollLeft = 0; ['r1', 'r2', 'r3'].forEach(r => { $(r).scrollLeft = 0; }); }; rs(); requestAnimationFrame(rs); setTimeout(rs, 120); });
  }

  // ================= start =================
  { const fm = window.NWC_MENU.find(m => m.l === 'File'); if (fm && !fm.sub.some(x => x.id === 20410)) { const k = fm.sub.findIndex(x => x.id === 5); fm.sub.splice(k + 1, 0, { l: 'Rename…', id: 20410 }); fm.sub.splice(1, 0, { l: 'Library…', id: 20411 }); } }
  [1, 2].forEach(i => { const pp = window.NWC_POPUPS[i]; if (pp && !pp.sub.some(x => x.id === 218)) pp.sub.push({ sep: true }, { l: 'Delete Staff...', id: 218 }); });
  { const vm = window.NWC_MENU.find(m => m.l === 'View'); if (vm && !vm.sub.some(x => x.id === 20400)) vm.sub.push({ sep: true }, { l: 'Dark Mode', id: 20400 }, { l: 'Free-Play Keyboard', id: 20401 }, { l: 'Click Staff to Place Notes', id: 20402 }); }
  NWCUI.menubar($('mbar'), run, S); { const b = h('button', { type: 'button', class: 'dkb', title: 'Dark mode on / off' }, '☾'); b.onclick = () => run(20400); $('mbar').append(b); } NWCUI.toolbars($('tbs'), run); buildTouchUI();
  applyAll(); post({ type: 'ready', menu: window.NWC_MENU });
  const qs = new URLSearchParams(location.search);
  NWCLib.where().then(w => { libWhere = w; setTitle(); }).catch(() => {});
  if (!native && !qs.get('file') && !qs.get('new')) NWCLib.loadDraft().then(d => { if (d && d.text && !doc) { openScore(NWC.parse(d.text), d.name, false, { libId: d.libId || null, folder: d.folder || '', libCreated: d.libCreated || 0 }); ed.dirty = !!d.dirty; setTitle(); toast('Restored your last session'); } }).catch(() => {});
  if (qs.get('file')) fetch(qs.get('file')).then(r => r.arrayBuffer()).then(b => openBytes(qs.get('file').split('/').pop(), new Uint8Array(b))); else if (qs.get('new')) newBlank();
  if (VIEW.tips) {}
})();
