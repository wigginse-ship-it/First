/* Reader for the pre-2.7 binary .nwc format (versions 1.7x - 2.05). Written from the file layout
   (header, info block, per-staff header, typed object records) and verified against sample files.
   Output is nwctxt text, so the rest of the app handles old and new files identically. */
(function (root) {
  'use strict';
  const V = { V130: 0x011E, V150: 0x0132, V155: 0x0137, V170: 0x0146, V175: 0x014B, V200: 0x0200, V205: 0x0205 };

  function Reader(buf, pos) { this.b = buf; this.p = pos || 0; }
  Reader.prototype = {
    u8() { return this.b[this.p++]; },
    i8() { const v = this.b[this.p++]; return v > 127 ? v - 256 : v; },
    u16() { const v = this.b[this.p] | (this.b[this.p + 1] << 8); this.p += 2; return v; },
    i16() { const v = this.u16(); return v > 32767 ? v - 65536 : v; },
    skip(n) { this.p += n; },
    bytes(n) { const r = this.b.subarray(this.p, this.p + n); this.p += n; return r; },
    peek(o) { return this.b[this.p + (o || 0)]; },
    str() {
      const s = this.p; while (this.p < this.b.length && this.b[this.p] !== 0) this.p++;
      const raw = this.b.subarray(s, this.p); this.p++;
      try { return new TextDecoder('utf-8', { fatal: true }).decode(raw); } catch (e) { return new TextDecoder('windows-1252').decode(raw); }
    },
    eof() { return this.p >= this.b.length; }
  };

  const q = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, '\\n') + '"';
  const DUR = ['Whole', 'Half', '4th', '8th', '16th', '32nd', '64th'];
  const BARS = ['Single', 'Double', 'SectionOpen', 'SectionClose', 'LocalRepeatOpen', 'LocalRepeatClose', 'MasterRepeatOpen', 'MasterRepeatClose', 'Hidden'];
  const CLEFS = ['Treble', 'Bass', 'Alto', 'Tenor', 'Percussion'];
  const DYNS = ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'];
  const FLOW = ['Coda', 'Segno', 'Fine', 'ToCoda', 'DaCapo', 'DCalCoda', 'DCalFine', 'DalSegno', 'DSalCoda', 'DSalFine'];
  const TEMPOVAR = ['Breath Mark', 'Fermata', 'Accelerando', 'Allargando', 'Rallentando', 'Ritardando', 'Ritenuto', 'Rubato', 'Stringendo'];
  const DYNVAR = ['Crescendo', 'Decrescendo', 'Diminuendo', 'Rinforzando', 'Sforzando'];
  const PERF = ['Ad Libitum', 'Animato', 'Cantabile', 'Con fuoco', 'Dolce', 'Espressivo', 'Grazioso', 'Legato', 'Maestoso', 'Marcato', 'Meno mosso', 'Poco a poco', 'Piu mosso', 'Semplice', 'Simile', 'Solo', 'Sostenuto', 'Sotto Voce', 'Staccato', 'Subito', 'Tenuto', 'Tutti', 'Volta Subito'];
  const TBASE = ['Eighth', 'Eighth Dotted', 'Quarter', 'Quarter Dotted', 'Half', 'Half Dotted'];
  const ENDBAR = ['Section Close', 'Double', 'Single', 'Open (hidden)'];
  const FONTS = ['StaffItalic', 'StaffBold', 'StaffLyric', 'PageTitleText', 'PageText', 'PageSmallText', 'User1', 'User2', 'User3', 'User4', 'User5', 'User6'];
  const ACC = ['#', 'b', 'n', 'x', 'v', ''];
  const FLAT_ORDER = 'BEADGCF', SHARP_ORDER = 'FCGDAEB';

  function keyName(flatMap, sharpMap) { // bit0 = A ... bit6 = G
    const letters = 'ABCDEFG', out = [];
    for (const L of FLAT_ORDER) if (flatMap & (1 << letters.indexOf(L))) out.push(L + 'b');
    for (const L of SHARP_ORDER) if (sharpMap & (1 << letters.indexOf(L))) out.push(L + '#');
    return out.join(',');
  }

  function noteBits(d, hasStemLen) { // d: {dur,data2,attr1,pos,attr2}
    const opts = [];
    const dur = [DUR[d.dur & 15] || '4th'];
    const a0 = d.attr1[0], a1 = d.attr1[1], d1 = d.data2[1], d2 = d.data2[2];
    if (a0 & 0x04) dur.push('Dotted'); else if (a0 & 0x01) dur.push('DblDotted');
    const tri = (d1 >> 2) & 3; if (tri) dur.push('Triplet=' + ['', 'First', 'Mid', 'End'][tri]);
    if (a0 & 0x02) dur.push('Staccato');
    if (a0 & 0x20) dur.push('Accent');
    if (a1 & 0x04) dur.push('Tenuto');
    if (a1 & 0x20) dur.push('Grace');
    if (a1 & 0x03) dur.push('Slur');
    const beam = d1 & 3; if (beam) opts.push(beam === 1 ? 'Beam=First' : beam === 2 ? 'Beam' : 'Beam=End');
    const stem = (d1 >> 4) & 3; if (stem === 2) opts.push('Stem=Up'); else if (stem === 1) opts.push('Stem=Down');
    if (d2 & 0x04) opts.push('Crescendo'); if (d2 & 0x08) opts.push('Diminuendo');
    return { dur: dur.join(','), opts, tieBeg: !!(a0 & 0x10), tieEnd: !!(a0 & 0x08) };
  }
  function posStr(pos, attr2, tie) { const a = ACC[Math.min(attr2 & 7, 5)]; return a + String(-pos) + (tie ? '^' : ''); }

  function readNoteBody(r, ver) {
    const d = { dur: r.u8(), data2: r.bytes(3), attr1: r.bytes(2), pos: r.i8(), attr2: r.u8() };
    if (ver <= V.V170) r.skip(2);
    if (ver >= V.V200 && (d.attr2 & 0x40)) r.skip(1);
    return d;
  }

  function readObject(r, ver, lines, st) {
    const type = ver >= V.V205 ? r.u8() : r.u16();
    if (ver >= V.V205) r.skip(1);
    const vis = ver >= V.V170 ? r.u8() : 0;
    const visTxt = vis === 5 || vis === 3 ? '|Visibility:Never' : '';
    switch (type) {
      case 0: { const t = r.i16() & 7, sh = r.i16(); lines.push('|Clef|Type:' + (CLEFS[t] || 'Treble') + (sh === 1 ? '|OctaveShift:Octave Up' : sh === 2 ? '|OctaveShift:Octave Down' : '') + visTxt); break; }
      case 1: { const fl = r.u8(); r.skip(1); const sh = r.u8(); r.skip(7); let tonic = ''; if (ver >= V.V205) { const t = r.i16(); tonic = 'ABCDEFG'[t & 7] || ''; }
        lines.push('|Key|Signature:' + keyName(fl, sh) + (tonic ? '|Tonic:' + tonic : '') + visTxt); break; }
      case 2: { const s = r.u8(), rep = r.u8(); lines.push('|Bar|Style:' + (BARS[s & 0x7F] || 'Single') + (rep > 1 ? '|Repeat:' + rep : '') + ((s & 0x80) ? '|SysBreak:Y' : '') + visTxt); break; }
      case 3: { const s = r.u8(); r.skip(1); if (ver >= V.V205) r.skip(3); const ends = []; for (let i = 0; i < 7; i++) if (s & (1 << i)) ends.push(i + 1); lines.push('|Ending|Endings:' + (ends.join(',') || '1') + visTxt); break; }
      case 4: {   // mid-staff instrument change
        if (ver < V.V170) r.skip(6);
        else if (ver < V.V200) { const h = r.bytes(8); const patch = Math.max(0, h[6] - 1);   // 1.7x: the same 8-byte block as 2.x, patch at byte 6, shown as "#050" in NoteWorthy (1-based)
          let nm = ''; try { const g = (root.NWC_ITREES || {})['General Midi'] || []; for (const grp of g) for (const x of grp.i) if (+x[1] === patch) nm = x[0]; } catch (e) {}   // GM name when the menu data is loaded
          lines.push('|Instrument|' + (nm ? 'Name:' + q(nm) + '|' : '') + 'Patch:' + patch + '|Trans:0|DynVel:10,30,45,60,75,92,108,127' + visTxt); }
        else { const h = r.bytes(8), nm = r.str(), tr = r.i8(), dv = Array.from(r.bytes(8)); const patch = Math.max(0, h[6] - 1);   // binary patch numbers are 1-based (61 = French Horn)
          lines.push('|Instrument|Name:' + q(nm) + '|Patch:' + patch + '|Trans:' + tr + '|DynVel:' + dv.join(',') + visTxt); }
        break; }
      case 5: { const n = r.i16(), bt = r.i16(), style = r.i16(); lines.push('|TimeSig|Signature:' + (style === 1 ? 'Common' : style === 2 ? 'AllaBreve' : n + '/' + (1 << bt)) + visTxt); break; }
      case 6: { const pos = r.i8(), pl = r.u8(), val = r.i16(), base = r.u8(); if (ver < V.V170) r.skip(2); const txt = r.str();
        lines.push('|Tempo|Tempo:' + val + '|Base:' + (TBASE[base] || 'Quarter') + (txt ? '|Text:' + q(txt) : '') + '|Pos:' + (-pos) + visTxt); break; }
      case 7: { let pos, style; if (ver >= V.V170) { pos = r.i8(); r.u8(); style = r.u8() & 31; } else { const pl = r.u8(); pos = r.i8(); style = pl & 7; } r.skip(4);
        lines.push('|Dynamic|Style:' + (DYNS[style] || 'mf') + '|Pos:' + (-pos) + visTxt); break; }
      case 8: { const d = readNoteBody(r, ver), b = noteBits(d);
        lines.push('|Note|Dur:' + b.dur + '|Pos:' + posStr(d.pos, d.attr2, b.tieBeg) + (b.opts.length ? '|Opts:' + b.opts.join(',') : '') + visTxt); break; }
      case 9: { const dur = r.u8(), d2 = r.bytes(5); if (ver <= V.V150) r.skip(1); else r.i16();
        const dd = [DUR[dur & 15] || '4th']; if (d2[3] & 0x04) dd.push('Dotted'); else if (d2[3] & 0x01) dd.push('DblDotted'); const tri = (d2[1] >> 2) & 3; if (tri) dd.push('Triplet=' + ['', 'First', 'Mid', 'End'][tri]);
        lines.push('|Rest|Dur:' + dd.join(',') + visTxt); break; }
      case 10: { const n = ver <= V.V170 ? 12 : 8, h = r.bytes(n); if (ver >= V.V200 && (h[7] & 0x40)) r.skip(1);
        const hd = { dur: h[0], data2: [h[1], h[2], h[3]], attr1: [h[4], h[5]], pos: 0, attr2: h[7] }; const hb = noteBits(hd);
        const count = r.i16(); const pos = [];
        for (let i = 0; i < count; i++) { const t2 = ver >= V.V205 ? r.u8() : r.u16(); if (ver >= V.V205) r.skip(1); if (ver >= V.V170) r.skip(1); const c = readNoteBody(r, ver); const cb = noteBits(c); pos.push(posStr(c.pos, c.attr2, cb.tieBeg)); }
        // when children have their own durations (second voice), keep the first child's as Dur2
        lines.push('|Chord|Dur:' + hb.dur + '|Pos:' + pos.join(',') + (hb.opts.length ? '|Opts:' + hb.opts.join(',') : '') + visTxt); break; }
      case 18: { const dur = r.u8(), d2 = r.bytes(5); if (ver <= V.V150) r.skip(1); else r.i16(); const count = r.i16();
        const dd = [DUR[dur & 15] || '4th']; if (d2[3] & 0x04) dd.push('Dotted'); else if (d2[3] & 0x01) dd.push('DblDotted'); const tri = (d2[1] >> 2) & 3; if (tri) dd.push('Triplet=' + ['', 'First', 'Mid', 'End'][tri]);
        const pos = []; let dur2 = null;
        for (let i = 0; i < count; i++) { if (ver >= V.V205) { r.u8(); r.skip(1); } else r.u16(); if (ver >= V.V170) r.skip(1); const c = readNoteBody(r, ver); const cb = noteBits(c); if (!dur2) dur2 = cb.dur; pos.push(posStr(c.pos, c.attr2, cb.tieBeg)); }
        lines.push('|RestChord|Dur:' + dd.join(',') + (pos.length ? '|Dur2:' + dur2 + '|Pos2:' + pos.join(',') : '') + visTxt); break; }
      case 11: { let pos; if (ver >= V.V170) { pos = r.i8(); r.u8(); } else { pos = r.i8(); r.skip(1); r.u8(); } const style = r.u8(); lines.push('|SustainPedal|Status:' + (style ? 'Down' : 'Released') + '|Pos:' + (-pos) + visTxt); break; }
      case 12: { let pos = 8; if (ver >= V.V170) { pos = r.i8(); r.u8(); } const style = r.i16(); lines.push('|Flow|Style:' + (FLOW[style] || 'Fine') + '|Pos:' + (-pos) + visTxt); break; }
      case 13: { const pos = r.i8(); r.u8(); r.skip(ver <= V.V155 ? 30 : 32); lines.push('|MPC|Pos:' + (-pos)); break; }
      case 14: { let pos, style, delay; if (ver >= V.V170) { pos = r.i8(); r.u8(); style = r.u8(); delay = r.u8(); } else { style = r.u8() & 15; pos = r.i8(); r.u8(); delay = r.u8(); if (style >= 1) style++; }
        lines.push('|TempoVariance|Style:' + (TEMPOVAR[style] || 'Fermata') + '|Pos:' + (-pos) + visTxt); break; }
      case 15: { let pos, style; if (ver >= V.V170) { pos = r.i8(); r.u8(); style = r.u8(); } else { pos = r.i8(); style = r.u8(); } lines.push('|DynamicVariance|Style:' + (DYNVAR[style] || 'Crescendo') + '|Pos:' + (-pos) + visTxt); break; }
      case 16: { let pos, style; if (ver >= V.V170) { pos = r.i8(); r.u8(); style = r.u8(); } else { style = r.u8(); pos = r.i8(); } lines.push('|PerformanceStyle|Style:' + (PERF[style] || 'Legato') + '|Pos:' + (-pos) + visTxt); break; }
      case 17: { let pos, font; if (ver >= V.V170) { pos = r.i8(); r.skip(1); font = r.u8(); } else { font = r.u8(); pos = r.i8(); } const txt = r.str();
        lines.push('|Text|Text:' + q(txt) + '|Font:' + (FONTS[font & 15] || 'StaffItalic') + '|Pos:' + (-pos) + visTxt); break; }
      case 22: { const st = r.u8(); r.skip(st === 5 ? 1 : 2); break; } // Boundary: 4 = Gap (width), 5 = NewSystem (page flag), 1 = NewSize (upper/lower); layout hints only
      case 20: { if (ver >= V.V205) r.i16(); else r.u8(); r.skip(2); break; }
      default: throw new Error('Unsupported object type ' + type + ' at byte ' + (r.p - 3));
    }
    return type;
  }

  function parseBinary(buf, opt) {
    opt = opt || {};
    const r = new Reader(buf, 0);
    const SIG = '[NoteWorthy ArtWare]'; const head = new TextDecoder('latin1').decode(buf.subarray(0, 20));
    if (head !== SIG) throw new Error('Not a NoteWorthy Composer file.');
    r.p = 45;
    let ver = r.u16();
    if (ver < 0x0100 || ver > 0x03FF) throw new Error('Unsupported NoteWorthy file version 0x' + ver.toString(16));   // anything 1.x..3.x is read with the layout of the nearest known version
    api.warning = '';
    if (opt.ver) ver = opt.ver;   // compatibility retry: read it with another known version's layout
    if (ver > V.V205) ver = V.V205;   // later 2.x layouts are read as 2.05
    r.skip(1); if (ver < V.V200) { while (r.p < buf.length && r.peek() < 0x20) r.p++; } else while (r.peek() === 0) r.p++;   // 1.x files carry a few small flag bytes here (02 00 08 00); the user name starts at the first printable byte
    r.str();                       // user
    while (r.peek() === 0 && ver < V.V200) r.p++;
    r.str();                       // registration
    if (ver >= V.V200) r.skip(8); else while (r.peek() === 0) r.p++;
    r.u16();                       // info header size
    const title = r.str(), author = r.str(), lyricist = ver >= V.V200 ? r.str() : '', c1 = r.str(), c2 = r.str(), comment = r.str();
    r.skip(2 + 5 + 1 + 1); const measureStart = r.i16();
    if (ver >= V.V130) r.str();    // margins
    r.skip(1 + 2);
    const bitmap = []; if (ver > V.V130) { for (let i = 0; i < 32; i++) bitmap.push(r.u8()); if (opt.bitmapSkip !== 0) r.skip(1); }
    if (ver >= V.V200) { if (r.peek() >= 0x41) r.str(); else if (r.peek() === 0) r.p++; }
    const staffSize = r.i16();
    const nFonts = opt.fonts !== undefined ? opt.fonts : ver <= V.V130 ? 0 : ver < V.V170 ? 10 : 12;   // a real 1.70 file carries all 12
    const fonts = [];
    for (let i = 0; i < nFonts; i++) { const name = r.str(), style = r.u8(), size = r.u8(); r.skip(2); fonts.push({ name, style, size }); }
    r.skip(1 + 1 + 2); if (ver >= V.V205) r.skip(14);
    const nStaves = r.i16();
    const out = ['!NoteWorthyComposer(2.75)', '|Editor|ActiveStaff:1|CaretIndex:0|CaretPos:0',
      '|SongInfo|Title:' + q(title) + '|Author:' + q(author) + '|Lyricist:' + q(lyricist) + '|Copyright1:' + q(c1) + '|Copyright2:' + q(c2),
      '|PgSetup|StaffSize:' + staffSize + '|Zoom:5|TitlePage:Y|JustifyVertically:Y|ExtendLastSystem:Y|DurationPadding:Y|PageNumbers:0|StaffLabels:None|BarNumbers:None|StartingBar:' + (measureStart || 1) + '|AllowLayering:N'];
    fonts.forEach((f, i) => out.push('|Font|Style:' + FONTS[i] + '|Typeface:' + q(f.name) + '|Size:' + f.size + '|Bold:' + (f.style & 1 ? 'Y' : 'N') + '|Italic:' + (f.style & 2 ? 'Y' : 'N') + '|CharSet:0'));

    for (let s = 0; s < nStaves; s++) {
      const name = r.str(); let label = '';
      let instName = '';
      if (ver >= V.V200) { label = r.str(); r.str(); if (ver >= V.V205) instName = r.str(); }   // label, abbreviation, instrument name
      const group = r.str();
      const base = r.p;
      const endBar = r.u8() & 7, muted = r.u8() & 1; r.skip(1); const channel = r.u8();
      r.p = base + 11; const patch = r.u8();
      r.p = base + (ver >= V.V155 ? 12 : 11) + (ver >= V.V155 ? 1 : 0);
      let dyn = '10,30,45,60,75,92,108,127';
      if (ver >= V.V200) { dyn = Array.from(r.bytes(8)).join(','); }
      const stype = r.u8(); r.skip(1);
      const top = r.i16(), bottom = r.i16();
      const lines = ver >= V.V175 ? r.u8() : 5;
      const withNext = r.u16();
      const trans = ver >= V.V150 ? r.i16() : 0;
      const vol = r.u16(), pan = r.u16();
      let color = 0; if (ver <= V.V155) { r.skip(1); color = r.u8() & 3; } else { color = r.u8(); r.skip(2); }
      let numLyric = r.i16(); if (numLyric === -12851) numLyric = 0;
      if (numLyric > 0 && ver >= V.V150) r.skip(4);
      const lyr = [];
      for (let i = 0; i < numLyric; i++) {
        const size = r.i16();
        if (size > 0) { r.skip(2); const save = r.p; r.skip(2); const sy = []; while (r.peek() !== 0 && !r.eof()) sy.push(r.str()); r.p = save + size; lyr.push(sy.join('')); }
      }
      if (numLyric > 0) r.skip(2);
      r.skip(2);
      let count = r.i16(); if (ver > V.V150) count -= 2;
      const withNextTxt = [];
      if (ver >= V.V200) { if (stype & 2) withNextTxt.push('Brace'); if (stype & 1) withNextTxt.push('Bracket'); if (stype & 4) withNextTxt.push('ConnectBars'); }
      else { if (stype === 1) withNextTxt.push('Brace', 'ConnectBars'); else if (stype === 3) withNextTxt.push('Bracket', 'ConnectBars'); }
      const visible = ver > V.V130 ? !!(bitmap[s >> 3] & (1 << (s & 7))) : true;
      out.push('|AddStaff|Name:' + q(name) + (label ? '|Label:' + q(label) : '') + '|Group:' + q(group || 'Standard'));
      out.push('|StaffProperties|EndingBar:' + (ENDBAR[endBar] || 'Section Close') + '|Visible:' + (visible ? 'Y' : 'N') + '|BoundaryTop:' + (-top) + '|BoundaryBottom:' + bottom + '|Lines:' + lines + (withNextTxt.length ? '|WithNextStaff:' + withNextTxt.join(',') : '') + '|Color:Default');
      out.push('|StaffProperties|Muted:' + (muted ? 'Y' : 'N') + '|Volume:' + vol + '|StereoPan:' + pan + '|Device:0|Channel:' + Math.min(16, channel + 1));   // stored 0-based (9 = channel 10 = drums)
      out.push('|StaffInstrument|' + (instName ? 'Name:' + q(instName) + '|' : '') + 'Patch:' + Math.max(0, patch - 1) + '|Trans:' + trans + '|DynVel:' + dyn);
      lyr.forEach((t, i) => out.push('|Lyric' + (i + 1) + '|Text:' + q(t)));
      const objs = [];
      try {
      if (ver >= V.V205) { // count is unreliable in 2.05 files; objects continue while the next record header looks valid
        while (!r.eof() && r.peek() <= 23 && r.peek(1) === 0) readObject(r, ver, objs, s);
        if (!r.eof() && api.debug) api.debug.push({ staff: s, at: r.p, name, next: Array.from(r.b.subarray(r.p, r.p + 24)).map(x => x.toString(16).padStart(2, '0')).join(' '), prev: Array.from(r.b.subarray(r.p - 24, r.p)).map(x => x.toString(16).padStart(2, '0')).join(' ') });
      } else {
        for (let i = 0; i < count + (ver > V.V150 ? 2 : 0) && !r.eof() && r.peek() <= 23 && r.peek(1) === 0; i++) readObject(r, ver, objs, s);   // stop early if the stored count overshoots into the next staff header
      }
      } catch (e) { api.warning = 'Part of this file could not be read (' + String(e.message || e) + '); the rest was opened.'; out.push(...objs); break; }
      out.push(...objs);
    }
    out.push('!NoteWorthyComposer-End');
    return out.join('\r\n') + '\r\n';
  }

  // Reads a binary file with the layout for its own version first. If that fails or gives an implausible result (version we haven't seen, a header quirk),
  // it retries with the neighbouring known versions' layouts and the header variants seen so far (10 / 12 font records, with or without the extra byte after the
  // staff-visibility bitmap), and keeps the first sane reading - or the best partial one - with a warning, so an unfamiliar file still brings in what it can.
  function binaryToText(buf) {
    const KNOWN = [V.V130, V.V150, V.V155, V.V170, V.V175, V.V200, V.V205];
    let rv = 0; try { const r = new Reader(buf, 45); rv = r.u16(); } catch (e) {}
    const lower = KNOWN.filter(k => k <= rv).pop(), higher = KNOWN.find(k => k > rv);
    const vers = [undefined]; if (lower && lower !== rv) vers.push(lower); if (higher) vers.push(higher); for (const k of KNOWN.slice().sort((x, y) => Math.abs(x - rv) - Math.abs(y - rv))) if (!vers.includes(k)) vers.push(k);   // last resort: every known layout, nearest first
    const cands = []; for (const v of vers) for (const f of [undefined, 12, 10]) for (const b of [undefined, 0]) cands.push({ ver: v, fonts: f, bitmapSkip: b });
    const score = t => { const L = t.split('\r\n'), st = L.filter(l => l.startsWith('|AddStaff|')).length, objs = L.filter(l => /^\|(Note|Chord|Rest|RestChord|Bar|Clef|Key|TimeSig|Tempo|Dynamic)\|/.test(l)).length;
      return { st, objs, ok: st >= 1 && st <= 64 && objs > 0 }; };
    let best = null, bestScore = null, firstErr = null;
    for (let i = 0; i < cands.length; i++) {
      let t; try { t = parseBinary(buf, cands[i]); } catch (e) { if (!firstErr) firstErr = e; continue; }
      const sc = score(t), warn = api.warning;
      if (sc.ok && !warn) { if (i > 0) api.warning = 'This file was saved by a NoteWorthy version (0x' + rv.toString(16) + ') I have not seen before; it was read with a best-guess layout - please check the result.'; return t; }
      const val = (sc.ok ? 1000 : 0) + sc.objs - (warn ? 500 : 0) - (sc.st > 64 ? 5000 : 0);
      if (!bestScore || val > bestScore.val) { best = t; bestScore = { val, warn: warn, i }; }
    }
    if (best && bestScore.val > 0) { api.warning = (bestScore.warn || 'Parts of this file could not be read with certainty') + ' (older/unfamiliar NoteWorthy version 0x' + rv.toString(16) + ')'; return best; }
    throw firstErr || new Error('Could not read this NoteWorthy file (version 0x' + rv.toString(16) + ').');
  }
  const api = { binaryToText, debug: null };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NWCBin = api;
})(typeof self !== 'undefined' ? self : this);
