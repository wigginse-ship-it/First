(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const native = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.native;
  const post = m => native && native.postMessage(m);
  const player = new NWCPlayer(highlight);
  const editor = new NWCEditor(refresh);
  let doc = null, songCounter = 0, layout = null, lastOn = new Set();

  // ---------- empty workspace vs document ----------
  const needDoc = ['b-save', 'b-undo', 'b-redo', 'b-del', 'b-play', 'b-stop', 'tempo', 'b-info', 'b-staff', 'b-treble', 'b-bass', 'b-alto', 's-key', 's-time', 'b-bar', 'b-rbar', 'b-tempo', 'b-text',
    'a-n', 'a-b', 'a-s', 'a-x', 'a-v', 'b-dot', 'b-ddot', 'b-rest'];
  function enable(on) { needDoc.forEach(id => { $(id).disabled = !on; }); document.querySelectorAll('button.d').forEach(b => { b.disabled = !on; }); }

  function titleOf() { return doc ? doc.name : ''; }
  function setWindowTitle() {
    const t = doc ? 'NoteWorthy Composer - [' + doc.name + (editor.dirty ? ' •' : '') + ']' : 'NoteWorthy Composer';
    document.title = t; post({ type: 'title', text: t });
  }

  function openScore(score, name, atStart) {
    player.stop(); lastOn = new Set();
    doc = { name };
    editor.load(score, atStart);
    $('stage').classList.add('doc'); $('ver').style.display = 'none';
    enable(true);
    $('stage').scrollTop = 0;
  }
  function newScore() {
    songCounter++;
    openScore(NWC.parse(NWC.blankText('')), '<SONG' + songCounter + '>');
    editor.dirty = false; setWindowTitle();
  }
  async function openBytes(name, u8) {
    try {
      const text = await NWC.bytesToText(u8);
      const score = NWC.parse(text);
      if (!score.staves.length) throw new Error('This file has no staves.');
      openScore(score, (score.info.Title || name.replace(/\.[^.]+$/, "")), true);
      editor.dirty = false; doc.file = name; setWindowTitle();
    } catch (e) {
      console.error(e);
      if (!doc) { $('stage').classList.add('doc'); }
      $('page').innerHTML = '<div id="err">' + String(e.message || e).replace(/</g, '&lt;') + '</div>';
      doc = doc || null;
    }
  }
  window.openFileB64 = function (name, b64) {
    const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return openBytes(name, u8);
  };

  // ---------- drawing ----------
  function refresh() {
    if (!doc) { $('page').innerHTML = ''; setStatus(); setWindowTitle(); return; }
    const r = NWCRender.render(editor.score, { width: 1000, fullWidth: true });
    layout = r.layout;
    $('page').innerHTML = r.svg;
    const svg = $('page').querySelector('svg');
    const ns = 'http://www.w3.org/2000/svg';
    for (const S of layout.systems) for (const st of S.staffs) if (st.s === editor.staff) {
      const rc = document.createElementNS(ns, 'rect'); rc.setAttribute('class', 'actstaff'); rc.setAttribute('x', S.x0 - 12); rc.setAttribute('y', st.top - 2); rc.setAttribute('width', 3); rc.setAttribute('height', 36); svg.appendChild(rc);
    }
    const c = editor.caretXY(layout);
    if (c) { const ln = document.createElementNS(ns, 'line'); ln.setAttribute('id', 'caret'); ln.setAttribute('x1', c.x); ln.setAttribute('x2', c.x); ln.setAttribute('y1', c.top - 14); ln.setAttribute('y2', c.top + 46); svg.appendChild(ln); keepVisible(ln); }
    syncTools(); setStatus(); setWindowTitle();
  }
  function keepVisible(ln) {
    requestAnimationFrame(() => { const st = $('stage'), r = ln.getBoundingClientRect(), s = st.getBoundingClientRect();
      if (r.bottom > s.bottom - 20 || r.top < s.top + 10) st.scrollTop += r.top - s.top - s.height / 3; });
  }
  function setStatus() {
    if (!doc) { $('st-pos').textContent = ''; $('st-staff').textContent = ''; return; }
    const c = editor.context(), st = editor.score.staves[editor.staff];
    $('st-pos').textContent = (c.time === 'Common' ? 'C' : c.time === 'AllaBreve' ? 'C/' : c.time) + '   Bar ' + c.bar;
    $('st-staff').textContent = 'ch' + (st.props.Channel || 1) + ' ' + (st.group || 'Standard') + ': ' + (st.label || st.name);
  }
  function syncTools() {
    document.querySelectorAll('button.d').forEach(b => b.classList.toggle('on', b.dataset.d === editor.dur));
    $('b-dot').classList.toggle('on', editor.dots === 1); $('b-ddot').classList.toggle('on', editor.dots === 2);
    $('b-rest').classList.toggle('on', editor.rest);
    ['n', 'b', 's', 'x', 'v'].forEach(k => $('a-' + k).classList.toggle('on', editor.acc === { n: 'n', b: 'b', s: '#', x: 'x', v: 'v' }[k]));
    $('b-undo').disabled = !editor.undo.length; $('b-redo').disabled = !editor.redo.length;
  }
  function highlight(ids, now) {
    const on = new Set(ids);
    for (const r of lastOn) if (!on.has(r)) document.querySelectorAll('.e' + r).forEach(el => el.classList.remove('on'));
    for (const r of on) if (!lastOn.has(r)) document.querySelectorAll('.e' + r).forEach(el => el.classList.add('on'));
    lastOn = on;
    if (on.size) { const el = document.querySelector('.e' + ids[0]); if (el) { const r = el.getBoundingClientRect(), st = $('stage').getBoundingClientRect(); if (r.bottom > st.bottom - 40 || r.top < st.top + 10) $('stage').scrollTop += r.top - st.top - 120; } }
  }

  // ---------- modal ----------
  function ask(title, fields) {
    return new Promise(res => {
      $('m-title').textContent = title; const box = $('m-fields'); box.innerHTML = '';
      fields.forEach((f, i) => { const l = document.createElement('label'); l.textContent = f.label; const inp = document.createElement('input'); inp.value = f.value || ''; inp.dataset.k = f.key; if (f.type) inp.type = f.type; l.appendChild(inp); box.appendChild(l); });
      $('modal').style.display = 'flex'; const first = box.querySelector('input'); first.focus(); first.select();
      const done = ok => { $('modal').style.display = 'none'; const out = {}; box.querySelectorAll('input').forEach(i => { out[i.dataset.k] = i.value; }); cleanup(); res(ok ? out : null); };
      const onKey = e => { if (e.key === 'Enter') { e.preventDefault(); done(true); } else if (e.key === 'Escape') done(false); };
      function cleanup() { $('m-ok').onclick = $('m-cancel').onclick = null; $('modal').removeEventListener('keydown', onKey); }
      $('m-ok').onclick = () => done(true); $('m-cancel').onclick = () => done(false); $('modal').addEventListener('keydown', onKey);
    });
  }

  // ---------- commands ----------
  async function confirmDiscard() {
    if (!doc || !editor.dirty) return true;
    return !!(await ask('This score has unsaved changes. Discard them?', [{ label: 'Type OK to discard', key: 'x', value: 'OK' }]));
  }
  function save() {
    if (!doc) return;
    const name = doc.name.replace(/[<>:"/\\|?*]/g, '').replace(/\s+/g, '_') || 'song';
    const text = NWC.serialize(editor.score);
    if (native) post({ type: 'save', name: name + '.nwctxt', text });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name + '.nwctxt'; a.click(); }
    editor.dirty = false; setWindowTitle();
  }
  async function play() {
    if (!doc) return;
    if (player.playing) { player.stop(); $('b-play').textContent = '▶ Play'; return; }
    player.load(editor.score); player.tempoScale = $('tempo').value / 100;
    $('b-play').textContent = '❚❚ Restart'; await player.start(0);
  }
  const KEYS = [['C', ''], ['G', 'F#'], ['D', 'F#,C#'], ['A', 'F#,C#,G#'], ['E', 'F#,C#,G#,D#'], ['B', 'F#,C#,G#,D#,A#'], ['F#', 'F#,C#,G#,D#,A#,E#'], ['C#', 'F#,C#,G#,D#,A#,E#,B#'],
    ['F', 'Bb'], ['Bb', 'Bb,Eb'], ['Eb', 'Bb,Eb,Ab'], ['Ab', 'Bb,Eb,Ab,Db'], ['Db', 'Bb,Eb,Ab,Db,Gb'], ['Gb', 'Bb,Eb,Ab,Db,Gb,Cb'], ['Cb', 'Bb,Eb,Ab,Db,Gb,Cb,Fb']];
  const TIMES = ['4/4', '3/4', '2/4', '2/2', '6/8', '3/8', '9/8', '12/8', '5/4', '6/4', 'Common', 'AllaBreve'];
  $('s-key').innerHTML = '<option value="">Key…</option>' + KEYS.map(k => `<option value="${k[1] || 'C'}|${k[0]}">${k[0]} major${k[1] ? ' (' + k[1].split(',').length + (k[1].includes('#') ? '♯' : '♭') + ')' : ''}</option>`).join('');
  $('s-time').innerHTML = '<option value="">Time…</option>' + TIMES.map(t => `<option>${t}</option>`).join('');
  $('dyns').innerHTML = ['pp', 'p', 'mp', 'mf', 'f', 'ff'].map((d, i) => `<button class="t dyn" disabled data-s="${d}" title="${d}"><span class="g sm">${String.fromCharCode(0xF050 + ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'].indexOf(d))}</span></button>`).join('');
  document.querySelectorAll('button.dyn').forEach(b => { needDoc.push(null); b.addEventListener('click', () => doc && editor.insertLine('|Dynamic|Style:' + b.dataset.s + '|Pos:-8')); });
  needDoc.length -= document.querySelectorAll('button.dyn').length;
  const _enable = enable; enable = function (on) { _enable(on); document.querySelectorAll('button.dyn').forEach(b => { b.disabled = !on; }); };

  $('b-new').onclick = async () => { if (await confirmDiscard()) newScore(); };
  $('b-open').onclick = async () => { if (!(await confirmDiscard())) return; native ? post({ type: 'open' }) : $('file').click(); };
  $('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) openBytes(f.name, new Uint8Array(await f.arrayBuffer())); };
  $('b-save').onclick = save;
  $('b-undo').onclick = () => editor.doUndo(); $('b-redo').onclick = () => editor.doRedo();
  $('b-del').onclick = () => editor.deleteBefore();
  $('b-play').onclick = play; $('b-stop').onclick = () => { player.stop(); $('b-play').textContent = '▶ Play'; };
  player.onEnd = () => { $('b-play').textContent = '▶ Play'; };
  $('tempo').oninput = e => { $('tv').textContent = e.target.value + '%'; player.tempoScale = e.target.value / 100; };
  $('b-treble').onclick = () => editor.insertLine('|Clef|Type:Treble'); $('b-bass').onclick = () => editor.insertLine('|Clef|Type:Bass'); $('b-alto').onclick = () => editor.insertLine('|Clef|Type:Alto');
  $('s-key').onchange = e => { const v = e.target.value; e.target.value = ''; if (v) { const [sig, tonic] = v.split('|'); editor.insertLine('|Key|Signature:' + sig + '|Tonic:' + tonic); } };
  $('s-time').onchange = e => { const v = e.target.value; e.target.value = ''; if (v) editor.insertLine('|TimeSig|Signature:' + v); };
  $('b-bar').onclick = () => editor.addBar(); $('b-rbar').onclick = () => editor.insertLine('|Bar|Style:MasterRepeatClose');
  $('b-staff').onclick = () => editor.addStaff();
  $('b-info').onclick = async () => {
    const i = editor.score.info; const r = await ask('Song info', [{ label: 'Title', key: 'Title', value: i.Title || '' }, { label: 'Author', key: 'Author', value: i.Author || '' }, { label: 'Copyright', key: 'Copyright1', value: i.Copyright1 || '' }]);
    if (r) { for (const k of Object.keys(r)) if (r[k] !== (i[k] || '')) editor.setInfo(k, r[k]); if (r.Title) doc.name = r.Title; setWindowTitle(); }
  };
  $('b-tempo').onclick = async () => { const r = await ask('Insert tempo', [{ label: 'Beats per minute (quarter note)', key: 'bpm', value: '100' }, { label: 'Text (optional, e.g. Allegro)', key: 'text', value: '' }]);
    if (r && +r.bpm > 0) editor.insertLine('|Tempo|Tempo:' + (+r.bpm | 0) + '|Base:Quarter' + (r.text ? '|Text:"' + r.text.replace(/"/g, '') + '"' : '') + '|Pos:10'); };
  $('b-text').onclick = async () => { const r = await ask('Insert text', [{ label: 'Text', key: 'text', value: '' }]); if (r && r.text) editor.insertLine('|Text|Text:"' + r.text.replace(/"/g, '') + '"|Font:StaffItalic|Pos:8'); };
  document.querySelectorAll('button.d').forEach(b => b.onclick = () => { editor.dur = b.dataset.d; syncTools(); });
  $('b-dot').onclick = () => { editor.dots = editor.dots === 1 ? 0 : 1; syncTools(); }; $('b-ddot').onclick = () => { editor.dots = editor.dots === 2 ? 0 : 2; syncTools(); };
  $('b-rest').onclick = () => { editor.rest = !editor.rest; syncTools(); };
  const ACC = { 'a-n': 'n', 'a-b': 'b', 'a-s': '#', 'a-x': 'x', 'a-v': 'v' };
  Object.keys(ACC).forEach(id => $(id).onclick = () => { editor.acc = editor.acc === ACC[id] ? '' : ACC[id]; syncTools(); });

  // ---------- clicking the score ----------
  function svgPoint(ev) { const svg = $('page').querySelector('svg'); if (!svg) return null; const r = svg.getBoundingClientRect(), k = 1000 / r.width; return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k }; }
  function lastMidi() { const st = editor.score.staves[editor.staff], el = NWC.analyzeStaff(st).els[editor.caret - 1]; return el && el.kind === 'chord' && el.notes.length ? el.notes[el.notes.length - 1].midi : null; }
  $('page').addEventListener('mousedown', ev => {
    if (!doc || !layout) return; const p = svgPoint(ev); if (!p) return; const h = editor.hit(layout, p.x, p.y); if (!h) return;
    ev.preventDefault();
    const existing = editor.itemAt(layout, h);
    if (existing && !ev.shiftKey) { editor.setCaret(h.staff, existing.i + 1); return; }
    if (editor.staff !== h.staff) { editor.staff = h.staff; editor.caret = editor.items().length; }
    if (ev.shiftKey) editor.addToChord(h.pos); else editor.addNote(h.pos);
    const m = lastMidi(); if (m && !editor.rest) player.preview(m);
  });
  $('page').addEventListener('dblclick', ev => { const p = svgPoint(ev); if (p && p.y < 110 && doc) $('b-info').click(); });

  // ---------- keyboard ----------
  addEventListener('keydown', ev => {
    if ($('modal').style.display === 'flex') return;
    const meta = ev.metaKey || ev.ctrlKey;
    if (meta && ev.key.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? editor.doRedo() : editor.doUndo(); return; }
    if (meta && ev.key.toLowerCase() === 'n') { ev.preventDefault(); $('b-new').click(); return; }
    if (meta && ev.key.toLowerCase() === 's') { ev.preventDefault(); save(); return; }
    if (meta && ev.key.toLowerCase() === 'o') { ev.preventDefault(); $('b-open').click(); return; }
    if (meta || !doc) return;
    const k = ev.key; let used = true;
    if (/^[a-gA-G]$/.test(k)) editor.addLetter(k.toUpperCase());
    else if (/^[1-7]$/.test(k)) { editor.dur = ['Whole', 'Half', '4th', '8th', '16th', '32nd', '64th'][+k - 1]; syncTools(); }
    else if (k === '.') { editor.dots = editor.dots === 1 ? 0 : 1; syncTools(); }
    else if (k === 'r' || k === 'R') { const was = editor.rest; editor.rest = true; editor.addNote(0); editor.rest = was; }
    else if (k === '#' || k === '+') { editor.acc = editor.acc === '#' ? '' : '#'; syncTools(); }
    else if (k === '-') { editor.acc = editor.acc === 'b' ? '' : 'b'; syncTools(); }
    else if (k === '=') { editor.acc = editor.acc === 'n' ? '' : 'n'; syncTools(); }
    else if (k === '|' || k === 'Enter') editor.addBar();
    else if (k === 'Backspace') editor.deleteBefore();
    else if (k === 'Delete') editor.deleteAt();
    else if (k === 'ArrowLeft') editor.move(-1);
    else if (k === 'ArrowRight') editor.move(1);
    else if (k === 'ArrowUp') ev.shiftKey ? editor.moveStaff(-1) : editor.transpose(1);
    else if (k === 'ArrowDown') ev.shiftKey ? editor.moveStaff(1) : editor.transpose(-1);
    else if (k === ' ') play();
    else used = false;
    if (used) ev.preventDefault();
  });

  // ---------- piano ----------
  (function buildPiano() {
    const keys = $('keys'); let x = 0; const W = 14, first = 36, last = 95; let wc = 0;
    const isBlack = m => [1, 3, 6, 8, 10].includes(m % 12);
    for (let m = first; m <= last; m++) if (!isBlack(m)) wc++;
    keys.style.width = wc * W + 'px';
    let wi = 0; const frag = [];
    for (let m = first; m <= last; m++) {
      const d = document.createElement('div');
      if (isBlack(m)) { d.className = 'bk'; d.style.left = (wi * W - 4.5) + 'px'; } else { d.className = 'wk'; d.style.left = (wi * W) + 'px'; wi++; }
      d.dataset.m = m; frag.push(d);
    }
    frag.filter(d => d.className === 'wk').forEach(d => keys.appendChild(d)); frag.filter(d => d.className === 'bk').forEach(d => keys.appendChild(d));
    keys.addEventListener('mousedown', ev => { const t = ev.target.closest('[data-m]'); if (!t) return; ev.preventDefault(); const m = +t.dataset.m; player.preview(m); if (doc) editor.addMidi(m); });
  })();

  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', async e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f && await confirmDiscard()) openBytes(f.name, new Uint8Array(await f.arrayBuffer())); });

  // ---------- hooks for the native menus ----------
  window.nwcApp = {
    cmd(name) {
      const map = { new: 'b-new', open: 'b-open', save: 'b-save', undo: 'b-undo', redo: 'b-redo', play: 'b-play', del: 'b-del', staff: 'b-staff', info: 'b-info' };
      if (map[name]) $(map[name]).click();
    },
    saved() { editor.dirty = false; setWindowTitle(); }
  };
  window.__nwc = { openBytes, editor, newScore, player };
  enable(false); setStatus(); syncTools();
  const q = new URLSearchParams(location.search);
  if (q.get('file')) fetch(q.get('file')).then(r => r.arrayBuffer()).then(b => openBytes(q.get('file').split('/').pop(), new Uint8Array(b)));
  else if (q.get('new')) newScore();
})();
