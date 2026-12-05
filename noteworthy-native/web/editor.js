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
  P.durString = function () {
    const a = [this.dur]; if (this.dots === 1) a.push('Dotted'); else if (this.dots === 2) a.push('DblDotted'); return a.join(',');
  };

  // ----- insertion -----
  P.insertLine = function (line) {
    this.commit(() => { this.items().splice(this.caret, 0, NWC.makeItem(line)); this.caret++; });
  };
  P.addNote = function (pos, forceAcc) {
    const acc = forceAcc !== undefined ? forceAcc : this.acc;
    const line = this.rest ? '|Rest|Dur:' + this.durString() : '|Note|Dur:' + this.durString() + '|Pos:' + acc + pos;
    this.insertLine(line); this.acc = '';
    this.onChange();
  };
  // shift-click: add a note to the chord just before the caret
  P.addToChord = function (pos) {
    const items = this.items(), prev = items[this.caret - 1];
    if (!prev || (prev.type !== 'Note' && prev.type !== 'Chord')) return this.addNote(pos);
    this.commit(() => {
      const list = NWC.list(prev.f.Pos); const tok = this.acc + pos;
      if (!list.some(t => NWC.parsePos(t).pos === pos)) list.push(tok);
      list.sort((a, b) => NWC.parsePos(a).pos - NWC.parsePos(b).pos);
      const f = Object.assign({}, prev.f, { Pos: list.join(',') });
      const line = '|' + (list.length > 1 ? 'Chord' : 'Note') + '|' + Object.keys(f).map(k => k + ':' + f[k]).join('|');
      items[this.caret - 1] = NWC.makeItem(line);
    });
    this.acc = '';
  };
  // pos for a note letter nearest the previous note
  P.posForLetter = function (letter) {
    const c = this.context(), M = NWC.CLEF_MIDDLE[c.clef] || 34, near = M + (c.lastPos === null ? 0 : c.lastPos), li = LETTERS.indexOf(letter);
    let best = null; for (let k = 0; k < 12; k++) { const d = li + 7 * k; if (best === null || Math.abs(d - near) < Math.abs(best - near)) best = d; }
    return best - M;
  };
  // insert by MIDI number (piano keys); spelling follows the key signature; accidentals added only where needed
  P.addMidi = function (midi) {
    const c = this.context(), M = NWC.CLEF_MIDDLE[c.clef] || 34, flats = /b/.test(c.key);
    const semi = midi % 12, oct = Math.floor(midi / 12) - 1;
    const nat = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'B' };
    let letter, off = 0;
    if (nat[semi] !== undefined) letter = nat[semi];
    else if (flats) { letter = nat[semi + 1]; off = -1; } else { letter = nat[semi - 1]; off = 1; }
    const d = oct * 7 + LETTERS.indexOf(letter) + (letter === 'C' && off < 0 ? 0 : 0);
    const pos = d - M;
    const keyAcc = {}; for (const t of NWC.list(c.key)) keyAcc[t[0].toUpperCase()] = t[1] === '#' ? 1 : t[1] === 'b' ? -1 : 0;
    let acc = '';
    if ((keyAcc[letter] || 0) !== off) acc = off === 1 ? '#' : off === -1 ? 'b' : 'n';
    this.addNote(pos, acc);
    // fix up for accidentals earlier in the bar: compare what the analyser hears with what was asked for
    const st = this.score.staves[this.staff], els = NWC.analyzeStaff(st).els, el = els[this.caret - 1];
    if (el && el.kind === 'chord' && el.notes.length === 1 && !this.rest) {
      const got = el.notes[0].midi - (st.instr.Trans ? +st.instr.Trans : 0);
      if (got !== midi) { const diff = midi - got; const a2 = diff > 0 ? (acc === 'b' ? 'n' : '#') : (acc === '#' ? 'n' : 'b');
        this.items()[this.caret - 1] = NWC.makeItem('|Note|Dur:' + this.durString() + '|Pos:' + a2 + pos); this.score.source = NWC.serialize(this.score); this.onChange(); }
    }
  };
  P.addLetter = function (letter) { this.addNote(this.posForLetter(letter)); };
  P.addBar = function () { this.insertLine('|Bar'); };
  P.deleteBefore = function () { if (this.caret > 0) this.commit(() => { this.items().splice(this.caret - 1, 1); this.caret--; }); };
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
      const head = NWC.staffHead('Staff-' + n, Math.min(n, 16), 1);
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
  P.itemAt = function (layout, h) {
    let best = null;
    for (const e of layout.items) if (e.s === h.staff && e.sys === h.sys && e.chord && Math.abs(e.x + 5 - h.x) < 7) { if (!best || Math.abs(e.x - h.x) < Math.abs(best.x - h.x)) best = e; }
    return best;
  };
  // caret geometry from the layout
  P.caretXY = function (layout) {
    const items = layout.items.filter(e => e.s === this.staff);
    if (!items.length) { const S = layout.systems[0]; return S ? { x: S.x0 + 70, top: S.staffs.find(s => s.s === this.staff).top } : null; }
    const byIdx = items.slice().sort((a, b) => a.i - b.i);
    const next = byIdx.find(e => e.i >= this.caret);
    if (next && next.i === this.caret) return { x: next.x - 5, top: next.top };
    if (next) return { x: next.x - 5, top: next.top };
    const last = byIdx[byIdx.length - 1];
    return { x: last.x + (last.bar ? 10 : 20), top: last.top };
  };

  root.NWCEditor = Editor; root.NWC_DURS = DURS;
})(typeof self !== 'undefined' ? self : this);
