/* Score editor: caret, note entry, undo/redo. Works on the parsed score and re-serialises it.
   All state changes go through commit() so undo/redo and re-render stay consistent. */
(function (root) {
  'use strict';
  const NWC = root.NWC, DURS = ['Whole', 'Half', '4th', '8th', '16th', '32nd', '64th'];
  const LETTERS = 'CDEFGAB', SEMI = [0, 2, 4, 5, 7, 9, 11];

  function Editor(onChange) {
    this.onChange = onChange || function () {};
    this.score = null; this.staff = 0; this.caret = 0;
    this.dur = '4th'; this.dots = 0; this.acc = ''; this.rest = false;
    this.flags = new Set(); this.tie = false; this.stem = ''; this.head = ''; this.courtesy = false; this.curPos = 0;
    this.persist = { acc: false, dot: false, tie: false, flags: false, stem: false, head: true };
    this.undo = []; this.redo = []; this.dirty = false;
  }
  const P = Editor.prototype;

  P.load = function (score, atStart) { this.score = score; this.staff = 0; this.caret = atStart ? Math.min(3, this.items().length) : this.items().length; this.undo = []; this.redo = []; this.dirty = false; this.onChange(); };
  P.items = function () { return this.score.staves[this.staff].items; };
  P.snapshot = function () { return { text: NWC.serialize(this.score), staff: this.staff, caret: this.caret }; };
  P.restore = function (snap) {
    this.score = NWC.parse(snap.text); this.staff = Math.min(snap.staff, this.score.staves.length - 1);
    this.caret = Math.min(snap.caret, this.items().length);
  };
  P.commit = function (fn) {
    const before = this.snapshot();
    fn();
    this.undo.push(before); if (this.undo.length > 200) this.undo.shift();
    this.redo = []; this.dirty = true; this.score.source = NWC.serialize(this.score); this.onChange();
  };
  P.doUndo = function () { if (!this.undo.length) return; this.redo.push(this.snapshot()); this.restore(this.undo.pop()); this.dirty = true; this.onChange(); };
  P.doRedo = function () { if (!this.redo.length) return; this.undo.push(this.snapshot()); this.restore(this.redo.pop()); this.dirty = true; this.onChange(); };

  // ----- context at the caret -----
  // MIDI number of a staff position (pos 0 = middle line) on the given staff, spelled with its clef and key signature
  P.midiAt = function (si, pos) {
    const st = this.score && this.score.staves[si]; if (!st) return null; const items = st.items, upto = si === this.staff ? this.caret : items.length;
    let clef = 'Treble', key = '', shift = 0;
    for (let i = 0; i < upto && i < items.length; i++) { const it = items[i]; if (it.type === 'Clef') { clef = it.f.Type || 'Treble'; shift = /Up/.test(it.f.OctaveShift || '') ? 12 : /Down/.test(it.f.OctaveShift || '') ? -12 : 0; } else if (it.type === 'Key') key = it.f.Signature || ''; }
    if (clef === 'Percussion') return null;
    const d = (NWC.CLEF_MIDDLE[clef] || 34) + pos, li = ((d % 7) + 7) % 7, oct = Math.floor(d / 7); let acc = 0;
    for (const t of NWC.list(key)) if (t[0].toUpperCase() === LETTERS[li]) acc = t[1] === '#' ? 1 : t[1] === 'b' ? -1 : 0;
    return 12 * (oct + 1) + SEMI[li] + acc + shift;
  };
  P.context = function () {
    const items = this.items(); let clef = 'Treble', key = '', time = '4/4', bar = 1, lastPos = null;
    for (let i = 0; i < this.caret && i < items.length; i++) {
      const it = items[i];
      if (it.type === 'Clef') clef = it.f.Type || 'Treble';
      else if (it.type === 'Key') key = it.f.Signature || '';
      else if (it.type === 'TimeSig') time = it.f.Signature || time;
      else if (it.type === 'Bar') bar++;
      else if ((it.type === 'Note' || it.type === 'Chord') && it.f.Pos) { const p = NWC.parsePos(it.f.Pos.split(',')[0]); if (p) lastPos = p.pos; }
    }
    return { clef, key, time, bar, lastPos };
  };

  // ----- insertion -----
  P.insertLine = function (line) {
    this.commit(() => { this.items().splice(this.caret, 0, NWC.makeItem(line)); this.caret++; });
  };
  P.durString = function (isRest) {
    const a = [this.dur]; if (this.dots === 1) a.push('Dotted'); else if (this.dots === 2) a.push('DblDotted');
    for (const f of this.flags) { if (isRest && !/^(Staccato|Staccatissimo|Tenuto|Accent|Marcato)$/.test(f)) continue; if (f === 'Grace' && isRest) continue; a.push(f); }
    return a.join(',');
  };
  P.afterEntry = function () {
    if (!this.persist.acc) this.acc = ''; if (!this.persist.dot) this.dots = 0; if (!this.persist.tie) this.tie = false;
    if (!this.persist.flags) this.flags = new Set(); if (!this.persist.stem) this.stem = ''; this.courtesy = false;
  };
  P.addNote = function (pos, forceAcc) {
    const acc = forceAcc !== undefined ? forceAcc : this.acc; this.curPos = pos;
    let line;
    if (this.rest) { line = '|Rest|Dur:' + this.durString(true); }
    else { line = '|Note|Dur:' + this.durString() + '|Pos:' + acc + pos + this.head + (this.courtesy ? ')' : '') + (this.tie ? '^' : '') + (this.stem ? '|Opts:Stem=' + this.stem : ''); }
    this.insertLine(line); this.sel = null; this.afterEntry();
    this.autoBar();
    this.onChange();
  };
  // shift-click: add a note to the chord just before the caret
  // A chord holds up to two note lengths: Pos/Dur (voice 1) and Pos2/Dur2 (voice 2); playback and rendering already honour both.
  const chordLine = (f, v1, v2) => {
    if (!v1.length) { v1 = v2; v2 = []; f = Object.assign({}, f, { Dur: f.Dur2 || f.Dur }); }
    f = Object.assign({}, f, { Pos: v1.join(',') });
    if (v2.length) { f.Pos2 = v2.join(','); if (!f.Dur2) f.Dur2 = f.Dur; } else { delete f.Pos2; delete f.Dur2; }
    return '|' + (v1.length + v2.length > 1 ? 'Chord' : 'Note') + '|' + Object.keys(f).map(k => k + ':' + f[k]).join('|');
  };
  const sortPos = l => l.sort((a, b) => NWC.parsePos(a).pos - NWC.parsePos(b).pos);
  // Cmd+Delete: remove only the chord note sitting on the cursor's line; nothing happens if there is none
  P.removeFromChord = function (pos) { return this.overAutoBar(() => this.removeFromChordRaw(pos)); };
  P.removeFromChordRaw = function (pos) {
    const items = this.items(), prev = items[this.caret - 1];
    if (!prev || (prev.type !== 'Note' && prev.type !== 'Chord')) return false;
    const v1 = NWC.list(prev.f.Pos), v2 = prev.f.Pos2 ? NWC.list(prev.f.Pos2) : [];
    const keep = l => l.filter(t => NWC.parsePos(t).pos !== pos);
    if (keep(v1).length + keep(v2).length === v1.length + v2.length) return false;
    this.commit(() => {
      const a = keep(v1), b = keep(v2);
      if (!a.length && !b.length) { items.splice(this.caret - 1, 1); this.caret--; return; }
      items[this.caret - 1] = NWC.makeItem(chordLine(prev.f, a, b));
    });
    return true;
  };
  // add a note at `pos` to the chord before the caret, using the length selected in the tool row
  P.addToChord = function (pos, dur) { return this.overAutoBar(() => this.addToChordRaw(pos, dur)); };
  P.addToChordRaw = function (pos, dur) {   // dur: join the chord's own length (keys struck together share one length even though the first note already used up the dot/tie settings)
    const items = this.items(), prev = items[this.caret - 1];
    if (!prev || (prev.type !== 'Note' && prev.type !== 'Chord')) return this.addNote(pos);
    const v1 = NWC.list(prev.f.Pos), v2 = prev.f.Pos2 ? NWC.list(prev.f.Pos2) : [];
    if ([...v1, ...v2].some(t => NWC.parsePos(t).pos === pos)) return false;
    const want = dur || this.durString(), tok = this.acc + pos + this.head + (this.courtesy ? ')' : '') + (this.tie ? '^' : '');
    const d1 = prev.f.Dur, d2 = v2.length ? (prev.f.Dur2 || d1) : null;
    let f = prev.f, a = v1, b = v2;
    if (want === d1) a = sortPos(v1.concat(tok));
    else if (d2 === null || want === d2) { b = sortPos(v2.concat(tok)); f = Object.assign({}, f, { Dur2: want }); }
    else { this.lastChordLimit = true; return false; }   // a chord can carry only two different lengths
    this.commit(() => { items[this.caret - 1] = NWC.makeItem(chordLine(f, a, b)); });
    this.afterEntry();
    return true;
  };

  // pos for a note letter nearest the previous note
  P.posForLetter = function (letter) {
    const c = this.context(), M = NWC.CLEF_MIDDLE[c.clef] || 34, near = M + (c.lastPos === null ? 0 : c.lastPos), li = LETTERS.indexOf(letter);
    let best = null; for (let k = 0; k < 12; k++) { const d = li + 7 * k; if (best === null || Math.abs(d - near) < Math.abs(best - near)) best = d; }
    return best - M;
  };
  // insert by MIDI number (piano keys); spelling follows the key signature; accidentals added only where needed
  P.addMidiRaw = function (midi, asChord) {   // asChord: the note joins the chord just entered (keys struck together) instead of starting a new one
    const c = this.context(), M = NWC.CLEF_MIDDLE[c.clef] || 34, flats = /b/.test(c.key);
    const semi = midi % 12, oct = Math.floor(midi / 12) - 1;
    const nat = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'B' };
    const keyAcc0 = {}; for (const t of NWC.list(c.key)) keyAcc0[t[0].toUpperCase()] = t[1] === '#' ? 1 : t[1] === 'b' ? -1 : 0;
    let letter, off = 0;
    if (nat[semi] !== undefined) letter = nat[semi];
    else {
      // a black key sits between two white ones: the chosen flat / sharp button decides its spelling; otherwise prefer
      // the spelling already in the key signature, then the key's own direction (flats in flat keys, sharps otherwise)
      const sl = nat[semi - 1], fl = nat[semi + 1];
      let flat;
      if (this.acc === 'b') flat = true; else if (this.acc === '#') flat = false;
      else if (keyAcc0[fl] === -1 && keyAcc0[sl] !== 1) flat = true; else if (keyAcc0[sl] === 1 && keyAcc0[fl] !== -1) flat = false;
      else flat = flats;
      if (flat) { letter = fl; off = -1; } else { letter = sl; off = 1; }
    }
    const d = oct * 7 + LETTERS.indexOf(letter) + (letter === 'C' && off < 0 ? 0 : 0);
    const pos = d - M;
    const keyAcc = {}; for (const t of NWC.list(c.key)) keyAcc[t[0].toUpperCase()] = t[1] === '#' ? 1 : t[1] === 'b' ? -1 : 0;
    let acc = '';
    if ((keyAcc[letter] || 0) !== off) acc = off === 1 ? '#' : off === -1 ? 'b' : 'n';
    if (asChord && !this.rest) {
      const prev = this.items()[this.caret - 1];
      if (prev && (prev.type === 'Note' || prev.type === 'Chord')) {
        const keepAcc = this.acc, keepTie = this.tie; this.acc = acc; this.tie = NWC.list(prev.f.Pos).some(t => NWC.parsePos(t).tie); const ok = this.addToChord(pos, prev.f.Dur); this.acc = keepAcc; this.tie = keepTie;
        if (ok) {   // the bar's earlier accidentals can change what the new head means: compare what the analyser hears with the key that was struck
          const st = this.score.staves[this.staff], el = NWC.analyzeStaff(st).els.find(x => x.idx === this.caret - 1), tr = +st.instr.Trans || 0;
          const n = el && el.notes && el.notes.find(x => x.pos === pos);
          if (n && n.midi - tr !== midi) { const a2 = off === 1 ? '#' : off === -1 ? 'b' : 'n'; let done = false;
            this.items()[this.caret - 1] = NWC.makeItem(this.items()[this.caret - 1].line.replace(/\|(Pos2?):([^|]*)/g, (m, k, v) => '|' + k + ':' + v.split(',').map(t => { const p = NWC.parsePos(t); if (!done && p.pos === pos) { done = true; return a2 + pos + (p.tie ? '^' : '') + (p.head || ''); } return t; }).join(',')));
            this.score.source = NWC.serialize(this.score); this.onChange(); }
        }
        return;
      }
    }
    this.addNote(pos, acc);
    // fix up for accidentals earlier in the bar: compare what the analyser hears with what was asked for
    const st = this.score.staves[this.staff], els = NWC.analyzeStaff(st).els, el = els[this.caret - 1];
    if (el && el.kind === 'chord' && el.notes.length === 1 && !this.rest) {
      const got = el.notes[0].midi - (st.instr.Trans ? +st.instr.Trans : 0);
      if (got !== midi) { const a2 = off === 1 ? '#' : off === -1 ? 'b' : 'n';   // an earlier accidental in the bar is in force: say the intended one explicitly
        this.items()[this.caret - 1] = NWC.makeItem(this.items()[this.caret - 1].line.replace(/Pos:[^|]*/, 'Pos:' + a2 + pos)); this.score.source = NWC.serialize(this.score); this.onChange(); }
    }
  };
  // Entering notes from the piano / a MIDI keyboard also draws the bar lines: when the notes since the last bar add up to the time signature (4/4 if none was given) a bar line follows.
  const barLenOf = sig => { if (sig === 'Common' || sig === 'AllaBreve') return 4; const m = /^(\d+)\/(\d+)$/.exec(sig || ''); return m ? (+m[1]) * 4 / (+m[2]) : 4; };
  // an automatic bar line sits between the last note and the caret; chord edits act on that note, so step over the line and put it back afterwards
  P.overAutoBar = function (fn) {
    const items = this.items(), b = items[this.caret - 1], n = items[this.caret - 2]; let moved = false;
    if (b && b.type === 'Bar' && !b.f.Style && n && (n.type === 'Note' || n.type === 'Chord')) { items.splice(this.caret - 1, 1); this.caret--; moved = true; }
    const r = fn(); if (moved) this.autoBar(); return r;
  };
  P.autoBar = function () {
    const items = this.items(), st = this.score.staves[this.staff]; let sig = '4/4';
    for (let i = 0; i < this.caret && i < items.length; i++) if (items[i].type === 'TimeSig') sig = items[i].f.Signature || sig;
    const bl = barLenOf(sig), els = new Map(NWC.analyzeStaff(st).els.map(x => [x.idx, x])); let sum = 0, any = false;
    for (let i = this.caret - 1; i >= 0; i--) { const it = items[i]; if (it.type === 'Bar') break; const x = els.get(i); if (x && x.kind === 'chord' && !(x.dur && x.dur.grace)) { sum += x.len || 0; any = true; } }
    if (!any || Math.abs(sum - bl) > 1e-6 || (items[this.caret] && items[this.caret].type === 'Bar')) return;
    this.addBar(); this.undo.pop();   // one undo step takes back the note and its bar line together
  };
  P.addMidi = function (midi, asChord) { this.addMidiRaw(midi, asChord); };
  P.addLetter = function (letter) { this.addNote(this.posForLetter(letter)); };
  P.addBar = function () { this.insertLine('|Bar'); };
  // the assumed treble clef of a bare staff: deleting it adds an invisible Treble clef, so pitches keep their meaning but no clef is drawn
  P.hasClefItem = function () { return this.items().some(i => i.type === 'Clef'); };
  P.hideDefaultClef = function () { if (this.hasClefItem()) return false; this.commit(() => { this.items().splice(0, 0, NWC.makeItem('|Clef|Type:Treble|Visibility:Never')); this.caret++; }); return true; };
  P.deleteBefore = function () { if (this.caret === 0 && this.hideDefaultClef()) return; if (this.caret > 0) this.commit(() => { this.items().splice(this.caret - 1, 1); this.caret--; }); };
  P.deleteAt = function () { if (this.caret < this.items().length) this.commit(() => { this.items().splice(this.caret, 1); }); };
  P.move = function (d) { this.caret = Math.max(0, Math.min(this.items().length, this.caret + d)); this.onChange(); };
  P.moveStaff = function (d) { const n = Math.max(0, Math.min(this.score.staves.length - 1, this.staff + d)); if (n !== this.staff) { this.staff = n; this.caret = this.items().length; this.onChange(); } };
  P.setCaret = function (staff, idx) { this.staff = staff; this.caret = Math.max(0, Math.min(this.score.staves[staff].items.length, idx)); this.onChange(); };
  // change pitch of the item before the caret
  P.transpose = function (steps) {
    const items = this.items(), it = items[this.caret - 1]; if (!it || (it.type !== 'Note' && it.type !== 'Chord')) return;
    this.commit(() => {
      const list = NWC.list(it.f.Pos).map(t => { const p = NWC.parsePos(t); return (p.acc || '') + (p.pos + steps) + (p.tie ? '^' : ''); });
      const f = Object.assign({}, it.f, { Pos: list.join(',') });
      items[this.caret - 1] = NWC.makeItem('|' + it.type + '|' + Object.keys(f).map(k => k + ':' + f[k]).join('|'));
    });
  };
  P.addStaff = function () {
    this.commit(() => {
      const n = this.score.staves.length + 1;
      const head = NWC.staffHead('Staff-' + n, Math.min(n, 16), 0);
      const st = { name: 'Staff-' + n, label: '', abbr: '', group: 'Standard', props: {}, instr: {}, lyrics: [], items: [], head };
      for (const l of head.slice(1)) { const it = NWC.makeItem(l); Object.assign(it.type === 'StaffProperties' ? st.props : st.instr, it.f); }
      st.items.push(NWC.makeItem('|Clef|Type:Treble'), NWC.makeItem('|Key|Signature:C|Tonic:C'), NWC.makeItem('|TimeSig|Signature:4/4'));
      this.score.staves.push(st); this.staff = this.score.staves.length - 1; this.caret = 3;
    });
  };
  P.setInfo = function (key, value) {
    this.commit(() => {
      this.score.info[key] = value;
      const i = this.score.pre.findIndex(l => l.startsWith('|SongInfo'));
      const keys = ['Title', 'Author', 'Lyricist', 'Copyright1', 'Copyright2'];
      const line = '|SongInfo|' + keys.map(k => k + ':"' + String(this.score.info[k] || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"').join('|');
      if (i >= 0) this.score.pre[i] = line; else this.score.pre.push(line);
    });
  };
  // set key/time/clef at caret: replaces a matching item right before the caret if present
  P.setMeta = function (line) { this.insertLine(line); };

  // ----- hit testing: svg-space click -> {staff, top, pos, systemIndex}
  P.hit = function (layout, x, y) {
    for (let si = 0; si < layout.systems.length; si++) {
      const S = layout.systems[si];
      for (const stf of S.staffs) {
        if (y >= stf.top - 30 && y <= stf.top + 32 + 30 && x >= S.x0 - 4) {
          return { staff: stf.s, top: stf.top, pos: Math.round((stf.top + 16 - y) / 4), sys: si, x };
        }
      }
    }
    return null;
  };
  // existing item (note head) under the pointer?
  P.itemAt = function (layout, h, tol) {
    tol = tol || 7; const far = tol > 1e4; let best = null, bd = 1e9;
    for (const e of layout.items) {
      if (e.s !== h.staff || e.sys !== h.sys) continue;
      let d, lim;
      if (e.chord) { d = Math.abs(e.x + 5 - h.x); lim = tol; }
      else if (e.bar) { d = Math.abs(e.x - h.x) + 0.6; lim = Math.max(4.5, tol * 0.6); }
      else { const w = e.w || 16; if (!far && e.pos !== undefined && (h.pos - e.pos < -3 || h.pos - e.pos > 6)) continue; d = Math.abs(e.x + w / 2 - h.x) + 0.8; lim = w / 2 + 2 + Math.max(0, (tol - 7) / 2); }
      if (d <= lim && d < bd) { bd = d; best = e; }
    }
    return best;
  };
  // clicking over the clef / key / time-signature area only places the caret there (no note)
  P.headerCaretAt = function (layout, h) {
    const S = layout.systems[h.sys]; if (!S || !S.noteStart || h.sys !== 0 || h.x >= S.noteStart - 6) return null;
    const items = this.score.staves[h.staff].items; let i = 0;
    if (h.x < S.keyX - 2) return 0;
    if (items[0] && items[0].type === 'Clef') i = 1;
    if (h.x < S.timeX - 2) return i;
    if (items[i] && items[i].type === 'Key') i++;
    return i;
  };
  // index at which an item clicked at h.x should be inserted: after every laid-out item to the left of the pointer
  P.insertIndexAt = function (layout, h) {
    const items = this.score.staves[h.staff].items; let lead = 0;
    while (lead < items.length && /^(Clef|Key|TimeSig)$/.test(items[lead].type)) lead++;
    let idx = lead;
    for (const e of layout.items) if (e.s === h.staff && e.sys === h.sys) { const cx = e.chord ? e.x + 5 : e.x; if (cx < h.x && e.i + 1 > idx) idx = e.i + 1; }
    return Math.min(idx, items.length);
  };
  // caret geometry from the layout
  P.caretXY = function (layout) {
    const sitems = this.score.staves[this.staff].items; let lead = 0;
    while (lead < sitems.length && /^(Clef|Key|TimeSig)$/.test(sitems[lead].type)) lead++;
    if (this.caret < lead && layout.systems[0] && layout.systems[0].noteStart) {
      const S0 = layout.systems[0], top = S0.staffs.find(q => q.s === this.staff).top, prev = this.caret ? sitems[this.caret - 1].type : null;
      return { x: prev === null ? S0.x0 + 3 : prev === 'Clef' ? S0.keyX - 3 : prev === 'Key' ? S0.timeX - 3 : S0.noteStart - 8, top };
    }
    const items = layout.items.filter(e => e.s === this.staff);
    if (!items.length) { const S = layout.systems[0]; return S ? { x: S.x0 + 70, top: S.staffs.find(s => s.s === this.staff).top } : null; }
    const byIdx = items.slice().sort((a, b) => a.i - b.i);
    const next = byIdx.find(e => e.i >= this.caret);
    if (next && next.i === this.caret) return { x: next.x - 5, top: next.top };
    if (next) return { x: next.x - 5, top: next.top };
    const last = byIdx[byIdx.length - 1];
    return { x: last.x + (last.bar ? 10 : 20), top: last.top };
  };


  // ======= raw line helpers (keep quoting exactly as stored) =======
  function splitLine(line) {
    const parts = []; let cur = '', q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '\\' && q) { cur += c + line[++i]; continue; }
      if (c === '"') q = !q;
      if (c === '|' && !q) { parts.push(cur); cur = ''; continue; }
      cur += c;
    }
    parts.push(cur); return parts;
  }
  function rawFields(line) {
    const parts = splitLine(line), keys = [], vals = {};
    for (const p of parts.slice(2)) { const k = p.indexOf(':'); if (k < 0) { keys.push(p); vals[p] = ''; } else { keys.push(p.slice(0, k)); vals[p.slice(0, k)] = p.slice(k + 1); } }
    return { type: parts[1], keys, vals };
  }
  function buildLine(r) { return '|' + r.type + r.keys.filter(k => r.vals[k] !== null && r.vals[k] !== undefined).map(k => '|' + k + (r.vals[k] === '' && false ? '' : ':' + r.vals[k])).join(''); }
  function setRaw(r, k, v) { if (v === null || v === undefined) { r.keys = r.keys.filter(x => x !== k); delete r.vals[k]; return; } if (!(k in r.vals)) r.keys.push(k); r.vals[k] = v; }
  const q = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n') + '"';
  NWC.q = q;
  const isNote = it => it && (it.type === 'Note' || it.type === 'Chord' || it.type === 'Rest' || it.type === 'RestChord');
  const hasPitch = it => it && (it.type === 'Note' || it.type === 'Chord');
  const csv = v => v ? String(v).split(',').map(x => x.trim()).filter(Boolean) : [];
  const BASE = ['Whole', 'Half', '4th', '8th', '16th', '32nd', '64th'];

  // ======= selection =======
  P.sel = null; P.clip = [];
  P.setSel = function (staff, a, b) { this.sel = { staff, a: Math.min(a, b), b: Math.max(a, b) }; };
  P.clearSel = function () { this.sel = null; };
  P.selIdx = function () { const s = this.sel; if (!s || s.staff !== this.staff) return null; const o = []; for (let i = s.a; i <= s.b && i < this.items().length; i++) o.push(i); return o; };
  P.selectAll = function () { const n = this.items().length; if (!n) return; this.sel = { staff: this.staff, a: 0, b: n - 1 }; this.onChange(); };
  P.extendSel = function (d) {
    const n = this.items().length; let s = this.sel && this.sel.staff === this.staff ? this.sel : null;
    if (!s) { const c = this.caret; s = d > 0 ? { staff: this.staff, a: c, b: c - 1 } : { staff: this.staff, a: c, b: c - 1 }; this.selAnchor = c; }
    const anchor = this.selAnchor === undefined ? this.caret : this.selAnchor;
    const nc = Math.max(0, Math.min(n, this.caret + d)); this.caret = nc;
    const a = Math.min(anchor, nc), b = Math.max(anchor, nc) - 1;
    this.sel = b >= a ? { staff: this.staff, a, b } : null; this.onChange();
  };
  // items an edit applies to: selection, else the note/rest just before the caret
  P.targets = function (pred) {
    const items = this.items(); pred = pred || isNote;
    const si = this.selIdx(); if (si) return si.filter(i => pred(items[i]));
    return pred(items[this.caret - 1]) ? [this.caret - 1] : [];
  };
  P.editTargets = function (pred, fn) {
    const t = this.targets(pred); if (!t.length) return false;
    this.commit(() => { const items = this.items(); t.forEach((i, n) => { const r = rawFields(items[i].line); fn(r, items[i], n, t.length); items[i] = NWC.makeItem(buildLine(r)); }); });
    return true;
  };
  // flag helpers on the Dur field
  function durParts(r) { return csv(r.vals.Dur); }
  function setDurParts(r, a) { setRaw(r, 'Dur', a.join(',')); }
  P.toggleFlag = function (flag, exclusive) {
    const t = this.targets(); if (!t.length) return;
    const items = this.items(); const all = t.every(i => durParts(rawFields(items[i].line)).includes(flag));
    this.editTargets(isNote, r => { let a = durParts(r).filter(x => x !== flag && !(exclusive || []).includes(x)); if (!all) a.push(flag); setDurParts(r, a); });
  };
  P.setBaseDur = function (d) { this.dur = d; if (this.sel) this.editTargets(isNote, r => { const a = durParts(r); const i = a.findIndex(x => BASE.includes(x)); if (i >= 0) a[i] = d; else a.unshift(d); setDurParts(r, a); }); };
  P.setDots = function (n) {
    this.dots = n;
    if (this.sel) this.editTargets(isNote, r => { const a = durParts(r).filter(x => x !== 'Dotted' && x !== 'DblDotted'); if (n === 1) a.push('Dotted'); else if (n === 2) a.push('DblDotted'); setDurParts(r, a); });
  };
  P.setAcc = function (acc) {
    this.acc = acc;
    if (this.sel) this.editTargets(hasPitch, r => { const l = csv(r.vals.Pos).map(t => { const p = NWC.parsePos(t); return acc + p.pos + (p.tie ? '^' : ''); }); setRaw(r, 'Pos', l.join(',')); });
  };
  P.toggleTie = function () {
    const items = this.items(), t = this.targets(hasPitch); if (!t.length) return;
    const all = t.every(i => csv(rawFields(items[i].line).vals.Pos).every(x => NWC.parsePos(x).tie));
    this.editTargets(hasPitch, r => { setRaw(r, 'Pos', csv(r.vals.Pos).map(x => { const p = NWC.parsePos(x); return (p.acc || '') + p.pos + (all ? '' : '^'); }).join(',')); });
  };
  function optMap(r) { return csv(r.vals.Opts); }
  P.setOpt = function (name, val) { // val null removes; name e.g. Stem
    this.editTargets(isNote, r => { const a = optMap(r).filter(x => x !== name && !x.startsWith(name + '=')); if (val) a.push(val === true ? name : name + '=' + val); setRaw(r, 'Opts', a.length ? a.join(',') : null); });
  };
  P.toggleBeam = function () {
    const t = this.targets(isNote); if (!t.length) return;
    const items = this.items(); const has = t.some(i => optMap(rawFields(items[i].line)).some(x => /^Beam/.test(x)));
    this.editTargets(isNote, (r, it, n, N) => { const a = optMap(r).filter(x => !/^Beam/.test(x)); if (!has && N > 1) a.push(n === 0 ? 'Beam=First' : n === N - 1 ? 'Beam=End' : 'Beam'); setRaw(r, 'Opts', a.length ? a.join(',') : null); });
  };
  P.toggleTriplet = function () {
    const items = this.items(); let t = this.targets(isNote);
    if (!this.selIdx()) { t = []; for (let i = this.caret - 1; i >= 0 && t.length < 3; i--) if (isNote(items[i])) t.unshift(i); else if (items[i].type === 'Bar') break; }
    if (!t.length) return;
    const has = t.some(i => durParts(rawFields(items[i].line)).some(x => /^Triplet/.test(x)));
    this.commit(() => { t.forEach((i, n) => { const r = rawFields(items[i].line); const a = durParts(r).filter(x => !/^Triplet/.test(x)); if (!has) a.push(n === 0 ? 'Triplet=First' : n === t.length - 1 ? 'Triplet=End' : 'Triplet'); setDurParts(r, a); items[i] = NWC.makeItem(buildLine(r)); }); });
  };
  P.stepShift = function (steps) {
    this.editTargets(hasPitch, r => { setRaw(r, 'Pos', csv(r.vals.Pos).map(t => { const p = NWC.parsePos(t); return (p.acc || '') + (p.pos + steps) + (p.tie ? '^' : ''); }).join(',')); });
  };
  // ======= clipboard / delete =======
  P.copy = function () { const si = this.selIdx(); if (!si) return false; this.clip = si.map(i => this.items()[i].line); try { navigator.clipboard && navigator.clipboard.writeText(this.clip.join('\n')).catch(() => {}); } catch (e) {} return true; };
  P.cut = function () { if (this.copy()) this.deleteSel(); };
  P.deleteSel = function () { const si = this.selIdx(); if (!si) return false; this.commit(() => { this.items().splice(si[0], si.length); this.caret = si[0]; this.sel = null; }); return true; };
  P.paste = function () {
    if (!this.clip.length) return; this.commit(() => { this.items().splice(this.caret, 0, ...this.clip.map(l => NWC.makeItem(l))); this.caret += this.clip.length; this.sel = null; });
  };
  const _db = P.deleteBefore, _da = P.deleteAt;
  P.deleteBefore = function () { if (!this.deleteSel()) _db.call(this); };
  P.deleteAt = function () { if (!this.deleteSel()) _da.call(this); };
  // ======= staves =======
  P.deleteStaff = function () { if (this.score.staves.length < 2) return false; this.commit(() => { this.score.staves.splice(this.staff, 1); this.staff = Math.max(0, this.staff - 1); this.caret = this.items().length; this.sel = null; }); return true; };
  P.moveStaffOrder = function (d) { const n = this.staff + d; if (n < 0 || n >= this.score.staves.length) return; this.commit(() => { const a = this.score.staves; [a[this.staff], a[n]] = [a[n], a[this.staff]]; this.staff = n; }); };
  P.getStaffProps = function (i) {
    const st = this.score.staves[i === undefined ? this.staff : i];
    const g = (type, k, d) => { for (const l of st.head) { const r = rawFields(l); if (r.type === type && k in r.vals) return r.vals[k].replace(/^"|"$/g, '').replace(/\\"/g, '"'); } return d; };
    return { Name: st.name, Label: g('AddStaff', 'Label', ''), LabelAbbr: g('AddStaff', 'LabelAbbr', ''), Group: st.group || 'Standard',
      EndingBar: g('StaffProperties', 'EndingBar', 'Section Close'), Visible: g('StaffProperties', 'Visible', 'Y'), Muted: g('StaffProperties', 'Muted', 'N'), Volume: g('StaffProperties', 'Volume', '127'),
      StereoPan: g('StaffProperties', 'StereoPan', '64'), Channel: g('StaffProperties', 'Channel', '1'), Patch: g('StaffInstrument', 'Patch', '0'), Trans: g('StaffInstrument', 'Trans', '0'),
      BoundaryTop: g('StaffProperties', 'BoundaryTop', '12'), BoundaryBottom: g('StaffProperties', 'BoundaryBottom', '12') };
  };
  P.setStaffProps = function (v, i) {
    i = i === undefined ? this.staff : i;
    this.commit(() => {
      const st = this.score.staves[i]; const where = { Name: 'AddStaff', Label: 'AddStaff', LabelAbbr: 'AddStaff', Group: 'AddStaff', EndingBar: 'StaffProperties', Visible: 'StaffProperties', BoundaryTop: 'StaffProperties', BoundaryBottom: 'StaffProperties', Muted: 'StaffProperties', Volume: 'StaffProperties', StereoPan: 'StaffProperties', Channel: 'StaffProperties', Patch: 'StaffInstrument', Trans: 'StaffInstrument' };
      const quoted = { Name: 1, Label: 1, LabelAbbr: 1, Group: 1 };
      for (const k of Object.keys(v)) {
        if (!where[k]) continue; const val = quoted[k] ? q(v[k]) : String(v[k]); let done = false;
        for (let n = 0; n < st.head.length; n++) { const r = rawFields(st.head[n]); if (r.type === where[k] && (k in r.vals || (where[k] === 'StaffProperties' && ((k === 'Muted' || k === 'Volume' || k === 'StereoPan' || k === 'Channel') ? 'Muted' in r.vals : 'EndingBar' in r.vals)) || (where[k] !== 'StaffProperties' && !done && (r.type === 'AddStaff' || r.type === 'StaffInstrument')))) { setRaw(r, k, val); if (k === 'Label' || k === 'LabelAbbr') { if (v[k] === '') setRaw(r, k, null); } st.head[n] = buildLine(r); done = true; break; } }
        if (k === 'Name') st.name = v[k]; if (k === 'Label') st.label = v[k]; if (k === 'LabelAbbr') st.abbr = v[k]; if (k === 'Group') st.group = v[k];
      }
      const r2 = this.getStaffProps(i); st.props = Object.assign(st.props || {}, { Channel: r2.Channel, Muted: r2.Muted, Volume: r2.Volume, StereoPan: r2.StereoPan, EndingBar: r2.EndingBar, Visible: r2.Visible });
      st.instr = Object.assign(st.instr || {}, { Patch: r2.Patch, Trans: r2.Trans });
    });
  };
  P.getLyrics = function (i) { const st = this.score.staves[i === undefined ? this.staff : i]; return (st.lyrics && st.lyrics[0]) || ''; };
  P.setLyrics = function (text, i) {
    i = i === undefined ? this.staff : i;
    this.commit(() => {
      const st = this.score.staves[i]; st.head = st.head.filter(l => !/^\|Lyric\d/.test(l));
      if (!st.head.some(l => l.startsWith('|Lyrics'))) st.head.push('|Lyrics|Placement:Bottom|Align:Standard Rules|Offset:0');
      if (text) { const n = st.head.findIndex(l => l.startsWith('|Lyrics')); st.head.splice(n + 1, 0, '|Lyric1|Text:' + q(text)); }
      st.lyrics = text ? [text] : [];
    });
  };
  P.setPage = function (k, v) {
    this.commit(() => { const i = this.score.pre.findIndex(l => l.startsWith('|PgSetup')); if (i < 0) return; const r = rawFields(this.score.pre[i]); setRaw(r, k, v); this.score.pre[i] = buildLine(r); });
  };
  P.getPage = function (k, d) { const l = this.score.pre.find(l => l.startsWith('|PgSetup')); if (!l) return d; const r = rawFields(l); return k in r.vals ? r.vals[k] : d; };
  NWC.rawFields = rawFields; NWC.buildLine = buildLine;

  root.NWCEditor = Editor; root.NWC_DURS = DURS;
})(typeof self !== 'undefined' ? self : this);
