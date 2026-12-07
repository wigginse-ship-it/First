/* Editor tools: find / goto / audit / transpose / force accidentals / auto beam / measure helpers. */
(function (root) {
  'use strict';
  const NWC = root.NWC, P = root.NWCEditor.prototype;
  const LET = 'CDEFGAB', SEMI = [0, 2, 4, 5, 7, 9, 11];
  const isNote = it => it && (it.type === 'Note' || it.type === 'Chord');
  const isTimed = it => it && (it.type === 'Note' || it.type === 'Chord' || it.type === 'Rest' || it.type === 'RestChord');

  // item index at the start of measure n (1-based); null when beyond the end
  P.barIndex = function (n) {
    const items = this.items(); let bar = 1; if (n <= 1) return 0;
    for (let i = 0; i < items.length; i++) if (items[i].type === 'Bar') { bar++; if (bar === n) return i + 1; }
    return null;
  };
  P.gotoBar = function (n, extend) {
    const i = this.barIndex(n); if (i === null) return false;
    if (extend) { const a = this.caret; this.sel = { staff: this.staff, a: Math.min(a, i), b: Math.max(a, i) - 1 }; }
    else this.sel = null;
    this.caret = i; this.onChange(); return true;
  };
  // find: criteria {type, text, style, pos}; dir 'staff'|'down'
  P.find = function (c, fromNext) {
    this.lastFind = c; const nS = this.score.staves.length;
    const match = it => { if (c.type && c.type !== 'Any' && it.type !== c.type) return false; if (c.text) { const l = it.line.toLowerCase(); if (!l.includes(c.text.toLowerCase())) return false; } return true; };
    const scan = (s, from) => { const its = this.score.staves[s].items; for (let i = from; i < its.length; i++) if (match(its[i])) return i; return -1; };
    let s = this.staff, i = scan(s, this.caret + (fromNext ? 0 : 0));
    if (i < 0 && c.dir !== 'staff') for (let k = 1; k < nS && i < 0; k++) { s = (this.staff + k) % nS; i = scan(s, 0); }
    if (i < 0) return false;
    this.staff = s; this.sel = { staff: s, a: i, b: i }; this.selAnchor = i; this.caret = i + 1; this.onChange(); return true;
  };
  P.findNext = function () { return this.lastFind ? this.find(this.lastFind, true) : false; };

  // ----- pitch helpers -----
  function keyAccMap(keyStr) { const m = {}; for (const t of NWC.list(keyStr)) m[t[0].toUpperCase()] = t[1] === '#' ? 1 : t[1] === 'b' ? -1 : 0; return m; }
  function clefMid(c) { return NWC.CLEF_MIDDLE[c] || 34; }
  // iterate staff keeping running clef / key; fn(item, idx, ctx) ctx={clef,key}
  function walk(items, fn) { let clef = 'Treble', key = ''; items.forEach((it, i) => { if (it.type === 'Clef') clef = it.f.Type || clef; if (it.type === 'Key') key = it.f.Signature || ''; fn(it, i, { clef, key }); }); }
  function rebuild(it, pos) { const r = NWC.rawFields(it.line); r.vals.Pos = pos; return NWC.makeItem(NWC.buildLine(r)); }

  // Force Accidentals: every pitched note that has none gets an explicit accidental (per current key/bar state)
  P.forceAccidentals = function () {
    this.commit(() => {
      const items = this.items(); const st = this.score.staves[this.staff]; const an = NWC.analyzeStaff(st);
      const byIdx = new Map(an.els.map(e => [e.idx, e])); const keyOf = {};
      walk(items, (it, i, ctx) => { if (!isNote(it)) return; const e = byIdx.get(i); if (!e || !e.notes) return;
        const toks = NWC.list(it.f.Pos).map((t, k) => { const p = NWC.parsePos(t); if (p.acc) return t; const n = e.notes[k]; if (!n) return t; const L = LET[(((clefMid(ctx.clef) + p.pos) % 7) + 7) % 7];
          const off = n.midi % 12 - SEMI[LET.indexOf(L)]; const o = ((off + 18) % 12) - 6; const a = o === 1 ? '#' : o === -1 ? 'b' : o === 0 ? 'n' : ''; return a + p.pos + (p.tie ? '^' : '') + (p.head || ''); });
        items[i] = rebuild(it, toks.join(',')); });
    });
  };
  // Audit Accidentals: drop accidentals that merely repeat what is already in force
  P.auditAccidentals = function () {
    this.commit(() => {
      const items = this.items(); let ka = {}, bar = {};
      walk(items, (it, i, ctx) => {
        if (it.type === 'Bar') bar = {}; if (it.type === 'Key') { ka = keyAccMap(it.f.Signature); bar = {}; }
        if (!isNote(it)) return;
        const M = clefMid(ctx.clef); const toks = NWC.list(it.f.Pos).map(t => {
          const p = NWC.parsePos(t); const d = M + p.pos; const L = LET[((d % 7) + 7) % 7]; const key = d; const inForce = bar[key] !== undefined ? bar[key] : (ka[L] || 0);
          const a = p.acc === '#' ? 1 : p.acc === 'b' ? -1 : p.acc === 'n' ? 0 : p.acc === 'x' ? 2 : p.acc === 'v' ? -2 : null;
          if (a === null) return t;
          bar[key] = a; if (a === inForce) return String(p.pos) + (p.tie ? '^' : '') + (p.head || ''); return t; });
        items[i] = rebuild(it, toks.join(','));
      });
    });
  };
  // Transpose staff by semitones (notes + key signatures); 0 re-spells to the key
  P.transposeStaff = function (semis, pre) {   // pre: Map(item -> sounding pitches) taken before key/meter items were added, so the music is respelled, never changed
    this.commit(() => {
      const items = this.items(); const st = this.score.staves[this.staff];
      const sharpKeys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'], flatKeys = ['C', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'];
      const keySigs = { 0: '' }, tonicOf = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'];
      const fifths = {}; // semitone class of major tonic -> fifths (prefer ≤6 accidentals)
      for (let f = -7; f <= 7; f++) fifths[(((f * 7) % 12) + 12) % 12] = fifths[(((f * 7) % 12) + 12) % 12] !== undefined && Math.abs(fifths[(((f * 7) % 12) + 12) % 12]) < Math.abs(f) ? fifths[(((f * 7) % 12) + 12) % 12] : f;
      const sigFor = f => { const s = ['F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#'], b = ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Fb']; return f === 0 ? 'C' : f > 0 ? s.slice(0, f).join(',') : b.slice(0, -f).join(','); };
      const tonicName = f => ({ 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F#', 7: 'C#', '-1': 'F', '-2': 'Bb', '-3': 'Eb', '-4': 'Ab', '-5': 'Db', '-6': 'Gb', '-7': 'Cb' })[f];
      let key = '', curFifths = 0;
      const fifthsOfKey = s => { const l = NWC.list(s); if (!l.length || l[0] === 'C') return 0; return l[0][1] === '#' ? l.length : -l.length; };
      const an = NWC.analyzeStaff(st); const byIdx = new Map(an.els.map(e => [e.idx, e]));
      const newFifthsFor = f => { const pc = (((f * 7) % 12) + 12) % 12; const tp = (pc + semis % 12 + 12) % 12; return fifths[tp]; };
      let clef = 'Treble', bar = {}, ka = {}, newKa = {};
      // first pass: compute new key per Key item, remember running newKa
      items.forEach((it, i) => {
        if (it.type === 'Clef') clef = it.f.Type || clef;
        if (it.type === 'Key') { const f = fifthsOfKey(it.f.Signature); const nf = newFifthsFor(f); const sig = sigFor(nf); newKa = keyAccMap(sig); bar = {}; curFifths = nf; items[i] = NWC.makeItem('|Key|Signature:' + sig + '|Tonic:' + tonicName(nf).replace('b', 'b')); }
        if (it.type === 'Bar') bar = {};
        if (!isNote(it)) return; const e = pre ? (pre.has(it) ? { notes: pre.get(it).map(m => ({ midi: m })) } : null) : byIdx.get(i); if (!e) return;
        const M = clefMid(clef);
        const toks = e.notes.map((n, k) => { const orig = NWC.parsePos(NWC.list(it.f.Pos)[k] || '0'); let midi = n.midi - (+st.instr.Trans || 0) + semis; const pc = ((midi % 12) + 12) % 12;
          const natPc = [0, null, 2, null, 4, 5, null, 7, null, 9, null, 11];
          let L, off = 0; const inKeyFlat = curFifths < 0 || (curFifths === 0 && semis < 0);
          if (natPc[pc] !== null) { L = LET[natPc.indexOf(pc) === 0 ? 0 : SEMI.indexOf(pc)]; } else if (inKeyFlat) { L = LET[SEMI.indexOf(pc + 1)]; off = -1; } else { L = LET[SEMI.indexOf(pc - 1)]; off = 1; }
          // prefer the key's own spelling when available
          for (const [kl, ko] of Object.entries(newKa)) if (SEMI[LET.indexOf(kl)] + ko === pc || (SEMI[LET.indexOf(kl)] + ko + 12) % 12 === pc) { L = kl; off = ko; }
          const oct = Math.floor((midi - off - SEMI[LET.indexOf(L)]) / 12) - 1; const d = (oct + 1) * 7 + LET.indexOf(L) - 0; const abs = (oct) * 7 + LET.indexOf(L);
          const pos = abs - M + 0; // CLEF_MIDDLE uses octave*7+letter with oct = MIDI/12-1
          const need = (newKa[L] || 0) !== (bar[abs] !== undefined ? 0 : 0) ? null : null;
          const inForce = bar[abs] !== undefined ? bar[abs] : (newKa[L] || 0);
          let acc = ''; if (inForce !== off) acc = off === 1 ? '#' : off === -1 ? 'b' : 'n'; bar[abs] = off;
          return acc + pos + (orig.tie ? '^' : '') + (orig.head || ''); });
        items[i] = rebuild(it, toks.join(','));
      });
      st.instr.Trans = String((+st.instr.Trans || 0) - semis);
      const r = NWC.rawFields(st.head.find(l => l.startsWith('|StaffInstrument')) || ''); if (r.type) { r.vals.Trans = st.instr.Trans; if (!('Trans' in r.vals)) r.keys.push('Trans'); st.head[st.head.findIndex(l => l.startsWith('|StaffInstrument'))] = NWC.buildLine(r); }
    });
  };
  // Audit stems: drop Stem=Up/Down options on the selection (or whole staff)
  P.auditStems = function () {
    this.commit(() => { const items = this.items(); const si = this.selIdx() || items.map((_, i) => i);
      for (const i of si) { const it = items[i]; if (!isTimed(it)) continue; const r = NWC.rawFields(it.line); const o = NWC.list(r.vals.Opts).filter(x => !/^Stem=/.test(x)); if (o.length === NWC.list(r.vals.Opts).length) continue; if (o.length) r.vals.Opts = o.join(','); else { r.keys = r.keys.filter(k => k !== 'Opts'); delete r.vals.Opts; } items[i] = NWC.makeItem(NWC.buildLine(r)); } });
  };
  // Automatic beam: group adjacent flagged notes within a beat
  P.autoBeam = function () {
    this.commit(() => {
      const items = this.items(); const st = this.score.staves[this.staff]; const an = NWC.analyzeStaff(st); const byIdx = new Map(an.els.map(e => [e.idx, e]));
      let time = '4/4'; const beatLen = t => { const m = /^(\d+)\/(\d+)$/.exec(t); if (!m) return 1; const b = +m[2], n = +m[1]; return (b === 8 && n % 3 === 0) ? 1.5 : 4 / b; };
      let group = [], bl = 1, barStart = 0;
      const flush = () => { if (group.length > 1) group.forEach((g, n) => { const r = NWC.rawFields(items[g].line); const o = NWC.list(r.vals.Opts).filter(x => !/^Beam/.test(x)); o.push(n === 0 ? 'Beam=First' : n === group.length - 1 ? 'Beam=End' : 'Beam'); r.vals.Opts = o.join(','); if (!r.keys.includes('Opts')) r.keys.push('Opts'); items[g] = NWC.makeItem(NWC.buildLine(r)); }); group = []; };
      let lastBeat = -1, tInBar = 0;
      items.forEach((it, i) => {
        if (it.type === 'TimeSig') { time = it.f.Signature; bl = beatLen(time); flush(); }
        if (it.type === 'Bar') { flush(); tInBar = 0; return; }
        const e = byIdx.get(i); if (!isTimed(it) || !e) return;
        const dur = NWC.list(it.f.Dur)[0]; const flagged = ['8th', '16th', '32nd', '64th'].includes(dur) && (it.type === 'Note' || it.type === 'Chord') && !/Beam/.test(it.f.Opts || '') && !/Grace/.test(it.f.Dur);
        const beat = Math.floor((e.t - (e.barStart || 0)) / bl + 1e-6);
        if (!flagged) { flush(); } else { if (beat !== lastBeat) flush(); group.push(i); lastBeat = beat; }
      });
      flush();
    });
  };
  // Set a bar-line property or insert styled bar
  P.setItemFields = function (idxs, fields) {
    this.commit(() => { const items = this.items(); for (const i of idxs) { const r = NWC.rawFields(items[i].line); for (const [k, v] of Object.entries(fields)) { if (v === null || v === '') { r.keys = r.keys.filter(x => x !== k); delete r.vals[k]; } else { if (!(k in r.vals)) r.keys.push(k); r.vals[k] = v; } } items[i] = NWC.makeItem(NWC.buildLine(r)); } });
  };
  // staff flag toggles (WithNextStaff = Bracket,Brace,ConnectBars,Layer)
  P.toggleStaffWithNext = function (flag) {
    this.commit(() => { const st = this.score.staves[this.staff]; const n = st.head.findIndex(l => l.startsWith('|StaffProperties') && /EndingBar:/.test(l)); if (n < 0) return;
      const r = NWC.rawFields(st.head[n]); let a = NWC.list(r.vals.WithNextStaff); const has = a.includes(flag);
      if (flag === 'Brace' || flag === 'Bracket') a = a.filter(x => x !== 'Brace' && x !== 'Bracket');
      a = has ? a.filter(x => x !== flag) : a.concat(flag);
      if (a.length) { r.vals.WithNextStaff = a.join(','); if (!r.keys.includes('WithNextStaff')) r.keys.push('WithNextStaff'); } else { r.keys = r.keys.filter(k => k !== 'WithNextStaff'); delete r.vals.WithNextStaff; }
      st.head[n] = NWC.buildLine(r); });
  };
  P.staffHasWithNext = function (flag) { const st = this.score.staves[this.staff]; const l = st.head.find(l => l.startsWith('|StaffProperties') && /EndingBar:/.test(l)); return !!l && NWC.list(NWC.rawFields(l).vals.WithNextStaff).includes(flag); };
  P.toggleMuteStaff = function (i) { i = i === undefined ? this.staff : i; this.setStaffProps({ Muted: this.getStaffProps(i).Muted === 'Y' ? 'N' : 'Y' }, i); };
  P.moveStaffTo = function (pos) { const n = Math.max(0, Math.min(this.score.staves.length - 1, pos)); if (n === this.staff) return; this.commit(() => { const a = this.score.staves; const [s] = a.splice(this.staff, 1); a.splice(n, 0, s); this.staff = n; }); };
  P.removeChordNote = function () {
    const it = this.items()[this.caret - 1]; if (!it || it.type !== 'Chord') return false;
    this.commit(() => { const r = NWC.rawFields(it.line); const l = NWC.list(r.vals.Pos); l.pop(); r.vals.Pos = l.join(','); r.type = l.length > 1 ? 'Chord' : 'Note'; this.items()[this.caret - 1] = NWC.makeItem(NWC.buildLine(r)); }); return true;
  };
  // chord member / rest at caret using last pitch
  P.addChordMember = function () { const c = this.context(); this.addToChord(c.lastPos === null ? 0 : c.lastPos + 2); };

  // ----- toolbar-style attributes: apply to the selection, or arm for the next entered note -----
  P.attrFlag = function (flag, exclusive) {
    if (this.selIdx()) { this.toggleFlag(flag, exclusive); return; }
    if (this.flags.has(flag)) this.flags.delete(flag); else { for (const x of exclusive || []) this.flags.delete(x); this.flags.add(flag); }
    this.onChange();
  };
  P.attrTie = function () { if (this.selIdx()) this.toggleTie(); else { this.tie = !this.tie; this.onChange(); } };
  P.attrStem = function (dir) {
    if (this.selIdx()) { const t = this.targets(), items = this.items(); const all = t.length && t.every(i => (NWC.opts(items[i]).Stem || '') === dir); this.setOpt('Stem', all ? null : dir); }
    else { this.stem = this.stem === dir ? '' : dir; this.onChange(); }
  };
  P.attrHead = function (ch) {
    this.head = ch;
    if (this.selIdx()) this.editTargets(it => it && (it.type === 'Note' || it.type === 'Chord'), r => { r.vals.Pos = NWC.list(r.vals.Pos).map(t => { const p = NWC.parsePos(t); return (p.acc || '') + p.pos + ch + (p.tie ? '^' : ''); }).join(','); });
    else this.onChange();
  };
  P.attrOpt = function (name) { // Crescendo / Diminuendo option on selected notes (or previous note)
    const t = this.targets(); if (!t.length) return; const items = this.items(); const all = t.every(i => NWC.list(NWC.rawFields(items[i].line).vals.Opts).includes(name));
    this.setOpt(name, all ? null : true);
  };
  P.setItemColor = function (n) {
    if (this.selIdx() || this.targets().length) this.editTargets(it => it && (it.type === 'Note' || it.type === 'Chord' || it.type === 'Rest' || it.type === 'RestChord'), r => { if (n) { r.vals.Color = String(n); if (!r.keys.includes('Color')) r.keys.push('Color'); } else { r.keys = r.keys.filter(k => k !== 'Color'); delete r.vals.Color; } });
    this.runColor = n;
  };
  P.clearParams = function () { this.acc = ''; this.dots = 0; this.tie = false; this.flags = new Set(); this.stem = ''; this.courtesy = false; this.onChange(); };
  P.insertLines = function (lines) {
    // Clef / Key / Time signature placed at the very start of the staff replace the one already there (a second one
    // would be overridden by the first-measure rules) and are kept in clef, key, time order.
    if (lines.length === 1) {
      const nit = NWC.makeItem(lines[0]); const order = { Clef: 0, Key: 1, TimeSig: 2 };
      if (order[nit.type] !== undefined) {
        const items0 = this.items(); let lead = 0; while (lead < items0.length && /^(Clef|Key|TimeSig)$/.test(items0[lead].type)) lead++;
        if (this.caret <= lead) {
          this.commit(() => {
            const items = this.items(); const at = items.findIndex((x, i) => i < lead && x.type === nit.type);
            if (at >= 0) { items[at] = nit; this.caret = at + 1; }
            else { let pos = 0; while (pos < lead && order[items[pos].type] < order[nit.type]) pos++; items.splice(pos, 0, nit); this.caret = pos + 1; }
            this.sel = null;
          });
          return;
        }
      }
    }
    this.commit(() => { this.items().splice(this.caret, 0, ...lines.map(l => NWC.makeItem(l))); this.caret += lines.length; this.sel = null; });
  };
  P.durStep = function (d) { const B = ['Whole', 'Half', '4th', '8th', '16th', '32nd', '64th']; const i = Math.max(0, Math.min(6, B.indexOf(this.dur) + (d > 0 ? -1 : 1))); this.dur = B[i]; this.onChange(); };
  P.moveBar = function (d) {
    const items = this.items(); let i = this.caret;
    if (d < 0) { i--; while (i > 0 && items[i - 1].type !== 'Bar') i--; i = Math.max(0, i); } else { while (i < items.length && items[i].type !== 'Bar') i++; i = Math.min(items.length, i + 1); }
    this.caret = i; this.sel = null; this.onChange();
  };
  P.octaveCursor = function (d) { this.curPos += 7 * d; this.onChange(); };
  P.beamPrev = function () { // no selection: beam the run of flagged notes just before the caret
    const items = this.items(); const idx = []; for (let i = this.caret - 1; i >= 0; i--) { const it = items[i]; if (it.type === 'Bar') break; if (it.type === 'Note' || it.type === 'Chord') { const d = NWC.list(it.f.Dur)[0]; if (['8th', '16th', '32nd', '64th'].includes(d)) idx.unshift(i); else break; } }
    if (idx.length < 2) return false; this.sel = { staff: this.staff, a: idx[0], b: idx[idx.length - 1] }; this.toggleBeam(); this.sel = null; return true;
  };

  P.summary = function () { // score review rows
    return this.score.staves.map((st, i) => { const p = this.getStaffProps(i); let notes = 0, bars = 1; st.items.forEach(it => { if (it.type === 'Note' || it.type === 'Chord') notes++; if (it.type === 'Bar') bars++; }); return { i, name: st.name, label: p.Label, group: st.group, channel: p.Channel, patch: p.Patch, volume: p.Volume, pan: p.StereoPan, muted: p.Muted === 'Y', notes, bars, items: st.items.length }; });
  };
})(typeof self !== 'undefined' ? self : this);
(function (root) {
  const NWC = root.NWC, P = root.NWCEditor.prototype;
  P.findPrev = function () {
    const c = this.lastFind; if (!c) return false; const match = it => (!c.type || c.type === 'Any' || it.type === c.type) && (!c.text || it.line.toLowerCase().includes(c.text.toLowerCase()));
    const its = this.items(); for (let i = this.caret - 2; i >= 0; i--) if (match(its[i])) { this.sel = { staff: this.staff, a: i, b: i }; this.caret = i + 1; this.onChange(); return true; } return false;
  };
  // Audit bar lines: drop plain bars and re-insert them where the time signature says
  P.auditBars = function () {
    const st = this.score.staves[this.staff]; const an = NWC.analyzeStaff(st); const byIdx = new Map(an.els.map(e => [e.idx, e]));
    const items = this.items(); const out = []; let beats = 4, acc = 0, ok = true;
    for (let i = 0; i < items.length && ok; i++) {
      const it = items[i];
      if (it.type === 'TimeSig') { const m = /^(\d+)\/(\d+)$/.exec(it.f.Signature || ''); beats = m ? (+m[1]) * 4 / (+m[2]) : (it.f.Signature === 'AllaBreve' ? 4 : 4); out.push(it); acc = 0; continue; }
      if (it.type === 'Bar' && !it.f.Style) { acc = 0; continue; } // old plain bar: removed, re-added below
      if (it.type === 'Bar') { out.push(it); acc = 0; continue; }
      const e = byIdx.get(i); out.push(it);
      if (e && e.len !== undefined && (it.type === 'Note' || it.type === 'Chord' || it.type === 'Rest' || it.type === 'RestChord') && !(e.dur && e.dur.grace)) {
        acc += e.len; if (Math.abs(acc - beats) < 1e-6) { out.push(NWC.makeItem('|Bar')); acc = 0; } else if (acc > beats + 1e-6) ok = false;
      }
    }
    if (!ok) return false;
    this.commit(() => { while (out.length && out[out.length - 1].type === 'Bar' && !out[out.length - 1].f.Style && false) out.pop(); this.score.staves[this.staff].items = out; this.caret = Math.min(this.caret, out.length); });
    return true;
  };

  // ---- Beautify: make a score read like an engraved one (key + meter, spelling, whole-bar rests, bar lines, beams)
  const isNote = it => it && (it.type === 'Note' || it.type === 'Chord'), isTimed = it => it && (it.type === 'Note' || it.type === 'Chord' || it.type === 'Rest' || it.type === 'RestChord');
  const FIFTHS_OF_MAJOR = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];   // major tonic pitch class -> sharps(+)/flats(-)
  const KS_MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], KS_MIN = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  const corr = (a, b) => { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let s = 0, da = 0, db = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; } return da && db ? s / Math.sqrt(da * db) : 0; };
  function sigForFifths(f) { const s = ['F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#'], b = ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Fb']; return f === 0 ? 'C' : f > 0 ? s.slice(0, f).join(',') : b.slice(0, -f).join(','); }
  const TONIC_OF = { 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F#', 7: 'C#', '-1': 'F', '-2': 'Bb', '-3': 'Eb', '-4': 'Ab', '-5': 'Db', '-6': 'Gb', '-7': 'Cb' };
  const meterLen = sig => { const m = /^(\d+)\/(\d+)$/.exec(sig || ''); return m ? (+m[1]) * 4 / (+m[2]) : 4; };
  P.beautify = function () {
    const S = this.score.staves, rep = { key: '', meter: '', rests: 0, beams: 0 }, keep = this.staff, n0 = this.undo.length, snap0 = this.snapshot();
    const sound = () => NWC.buildPlayback(this.score, { keepMuted: true }).events.map(e => e.staff + ':' + e.midi + ':' + Math.round(e.t * 1e4) + ':' + Math.round(e.len * 1e4)).sort().join('|');
    const heard0 = sound();
    const isPerc = st => st.items.some(it => it.type === 'Clef' && it.f.Type === 'Percussion');
    const an = S.map(st => NWC.analyzeStaff(st));
    const midiOf = S.map((st, i) => { const m = new Map(); an[i].els.forEach(e => { if (e.kind === 'chord' && !e.rest && e.notes && st.items[e.idx]) m.set(st.items[e.idx], e.notes.map(n => n.midi)); }); return m; });
    // 1. key from the pitch content of all pitched staves (written pitch = sounding - transposition)
    const hist = new Array(12).fill(0);
    S.forEach((st, i) => { if (isPerc(st)) return; const tr = +st.instr.Trans || 0; an[i].els.forEach(e => { if (e.kind === 'chord' && !e.rest && e.notes && !(e.dur && e.dur.grace)) e.notes.forEach(n => { hist[(((n.midi - tr) % 12) + 12) % 12] += e.len || 1; }); }); });
    let best = null; if (hist.some(x => x > 0)) for (let t = 0; t < 12; t++) { const rot = hist.map((_, k) => hist[(k + t) % 12]); [[KS_MAJ, 0], [KS_MIN, 1]].forEach(([prof, minor]) => { const c = corr(rot, prof); if (!best || c > best.c) best = { c, t, minor }; }); }
    const inferred = best ? FIFTHS_OF_MAJOR[(best.t + (best.minor ? 3 : 0)) % 12] : 0;
    // 2. meter: the common bar length of the file, else where the long notes fall
    const lens = {}; an.forEach(a => { let last = null; a.els.forEach(e => { if (e.type !== 'Bar') return; if (last !== null && e.t - last > 0.4) { const k = Math.round((e.t - last) * 4) / 4; lens[k] = (lens[k] || 0) + 1; } last = e.t; }); });
    let L = +(Object.entries(lens).sort((a, b) => b[1] - a[1])[0] || [0])[0];
    const longest = an.reduce((m, a) => a.els.length > m.els.length ? a : m, an[0]);
    if (!L || (Object.values(lens).reduce((x, y) => x + y, 0) < 2)) {
      const sc = l => { let ok = 0, all = 0; longest.els.forEach(e => { if (e.kind === 'chord' && !e.rest && !(e.dur && e.dur.grace)) { all += e.len; if (Math.abs(e.t / l - Math.round(e.t / l)) < 1e-6) ok += e.len; } }); return all ? ok / all : 0; };
      const s4 = sc(4), s3 = sc(3), s2 = sc(2); L = s3 > s4 + 0.1 && s3 >= s2 ? 3 : s2 > s4 + 0.1 ? 2 : 4;
    }
    let sig = ({ 4: '4/4', 3: '3/4', 2: '2/4', 1.5: '3/8', 2.5: '5/8', 5: '5/4', 3.5: '7/8', 6: '6/4', 7: '7/4', 1: '1/4' })[L] || '4/4';
    if (sig === '3/4') { let dq = 0, q = 0; longest.els.forEach(e => { if (e.kind === 'chord' && !e.rest) { if (Math.abs(e.len - 1.5) < 1e-6) dq++; else if (Math.abs(e.len - 1) < 1e-6) q++; } }); if (dq > q * 1.5 && dq > 3) sig = '6/8'; }
    const had = S.some(st => st.items.some(it => it.type === 'TimeSig'));
    this.commit(() => {
      S.forEach((st, si) => {
        this.staff = si; let items = st.items; const perc = isPerc(st);
        const fn = items.findIndex(it => isTimed(it)); const first = fn < 0 ? items.length : fn;
        let lead = 0; items.slice(0, first).forEach((it, i) => { if (it.type === 'Clef' || it.type === 'Key' || it.type === 'TimeSig') lead = i + 1; });
        const hasKey = items.slice(0, first).findIndex(it => it.type === 'Key'), hasTs = items.slice(0, first).findIndex(it => it.type === 'TimeSig');
        if (!perc && best) {
          const cur = hasKey >= 0 ? (items[hasKey].f.Signature || 'C') : 'C';
          if (cur === 'C' && inferred !== 0) { const k = NWC.makeItem('|Key|Signature:' + sigForFifths(inferred) + '|Tonic:' + TONIC_OF[inferred]); if (hasKey >= 0) items[hasKey] = k; else { const ci = items.findIndex(it => it.type === 'Clef'); items.splice(ci + 1, 0, k); lead++; } rep.key = (best.minor ? ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'][best.t] + ' minor' : TONIC_OF[inferred] + ' major') + ' (' + (inferred > 0 ? inferred + '♯' : -inferred + '♭') + ')'; }
        }
        if (hasTs < 0 && !perc) { let at = 0; items.slice(0, first + 1).forEach((it, i) => { if (it.type === 'Clef' || it.type === 'Key') at = i + 1; }); items.splice(Math.min(at, items.length), 0, NWC.makeItem('|TimeSig|Signature:' + sig)); rep.meter = sig; }
        else if (hasTs < 0) { items.splice(0, 0, NWC.makeItem('|TimeSig|Signature:' + sig)); }
      });
      // bar lines where there are none (also re-flows a staff to its time signature)
      S.forEach((st, si) => { if (!st.items.some(it => it.type === 'Bar') && st.items.some(isTimed)) { this.staff = si; this.auditBars(); } });
      // a bar of nothing but rests is one whole-bar rest
      S.forEach((st, si) => {
        const a = NWC.analyzeStaff(st), byIdx = new Map(a.els.map(e => [e.idx, e])); let bl = 4, from = 0; const out = []; let group = [];
        const flush = (end) => { if (group.length > 1 || (group.length === 1 && false)) { const sum = group.reduce((x, i) => x + (byIdx.get(i).len || 0), 0); const slice = group.slice(); if (Math.abs(sum - bl) < 1e-6 && slice.every(i => st.items[i].type === 'Rest' && !(byIdx.get(i).dur && byIdx.get(i).dur.grace))) { out.push({ slice, keepFirst: slice[0] }); } } group = []; };
        st.items.forEach((it, i) => { if (it.type === 'TimeSig') { bl = meterLen(it.f.Signature); flush(); } else if (it.type === 'Bar') flush(); else if (isTimed(it)) { if (it.type === 'Rest') group.push(i); else group = []; } });
        flush();
        out.reverse().forEach(o => { const r = NWC.rawFields(st.items[o.keepFirst].line); r.vals.Dur = 'Whole'; st.items[o.keepFirst] = NWC.makeItem(NWC.buildLine(r)); st.items.splice(o.slice[1], o.slice.length - 1); rep.rests++; });
      });
      // pitch spelling follows the key (sharps in sharp keys, flats in flat keys), accidentals only where needed
      S.forEach((st, si) => { if (isPerc(st) || !st.items.some(isNote)) return; this.staff = si; this.transposeStaff(0, midiOf[si]); });
      S.forEach((st, si) => { this.staff = si; const before = st.items.filter(it => /Beam/.test(it.f.Opts || '')).length; this.autoBeam(); rep.beams += st.items.filter(it => /Beam/.test(it.f.Opts || '')).length - before; });
    });
    const last = this.undo.pop(); this.undo.length = n0; this.undo.push(last);
    if (sound() !== heard0) { this.restore(snap0); this.undo.pop(); this.redo = []; this.score.source = NWC.serialize(this.score); this.onChange(); return { refused: true }; }   // never alter the music: if playback would differ in any pitch, start or length, put everything back
    this.staff = Math.min(keep, S.length - 1); this.caret = Math.min(this.caret, this.items().length); this.onChange();
    return rep;
  };
})(typeof self !== 'undefined' ? self : this);
