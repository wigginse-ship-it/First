/* NoteWorthy Composer file model: reads .nwc (2.7x, zlib-wrapped nwctxt) and .nwctxt,
   and analyses staves into timed notes. No dependencies; runs in browsers and Node. */
(function (root) {
  'use strict';
  const NWC = {};

  // ---------- file decoding ----------
  async function inflate(u8) {
    const ds = new DecompressionStream('deflate');
    const stream = new Blob([u8]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  // Builds a NoteWorthy Composer 2.7x .nwc file: "[NWZ]", a version byte, then the nwctxt text zlib-compressed.
  async function deflate(u8) {
    if (typeof CompressionStream !== 'undefined') { try { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); } catch (e) {} }
    const out = [0x78, 0x01]; let a = 1, b = 0;   // zlib header + stored blocks + adler32 (no compression)
    for (let i = 0; i < u8.length; i += 65535) { const n = Math.min(65535, u8.length - i), last = i + n >= u8.length ? 1 : 0; out.push(last, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255); for (let k = 0; k < n; k++) out.push(u8[i + k]); }
    if (!u8.length) out.push(1, 0, 0, 255, 255);
    for (let i = 0; i < u8.length; i++) { a = (a + u8[i]) % 65521; b = (b + a) % 65521; }
    out.push((b >> 8) & 255, b & 255, (a >> 8) & 255, a & 255); return Uint8Array.from(out);
  }
  NWC.textToNwc = async function (text) {
    let raw; if (/^[\u0000-\u00ff]*$/.test(text)) { raw = new Uint8Array(text.length); for (let i = 0; i < text.length; i++) raw[i] = text.charCodeAt(i); } else raw = new TextEncoder().encode(text);
    const z = await deflate(raw), head = [0x5B, 0x4E, 0x57, 0x5A, 0x5D, 0x00], out = new Uint8Array(head.length + z.length); out.set(head, 0); out.set(z, head.length); return out;
  };
  function decodeText(u8) {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(u8); }
    catch (e) { return new TextDecoder('windows-1252').decode(u8); }
  }
  // Returns nwctxt text for a .nwc / .nwctxt file's bytes.
  NWC.bytesToText = async function (u8) {
    let buf = u8;
    if (u8.length > 6 && String.fromCharCode(...u8.subarray(0, 5)) === '[NWZ]') buf = await inflate(u8.subarray(6));
    const marker = '!NoteWorthyComposer(';
    const asLatin = Array.from(buf.subarray(0, Math.min(buf.length, 4096)), c => String.fromCharCode(c)).join('');
    const mi = asLatin.indexOf(marker);
    if (mi < 0) {
      if (String.fromCharCode(...buf.subarray(0, 20)) === '[NoteWorthy ArtWare]') {
        const B = root.NWCBin || (typeof require !== 'undefined' ? require('./nwcbin.js') : null);
        return B.binaryToText(buf);
      }
      throw new Error('Not a NoteWorthy Composer file.');
    }
    return decodeText(buf.subarray(mi));
  };

  // ---------- nwctxt parsing ----------
  function splitLine(line) {
    const out = []; let cur = ''; let q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { cur += c; if (c === '\\') cur += line[++i] || ''; else if (c === '"') q = false; }
      else if (c === '"') { q = true; cur += c; }
      else if (c === '|') { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur); return out;
  }
  function unquote(v) {
    if (v.length >= 2 && v[0] === '"' && v[v.length - 1] === '"') v = v.slice(1, -1);
    return v.replace(/\\(.)/g, (m, c) => c === 'n' ? '\n' : c === 'r' ? '\r' : c === 't' ? '\t' : c);
  }
  function parseItem(line) {
    const p = splitLine(line);
    const it = { type: p[1], f: {}, line };
    let start = 2;
    if (it.type === 'User') { it.user = p[2]; start = 3; }
    for (let i = start; i < p.length; i++) {
      const s = p[i]; const k = s.indexOf(':');
      if (k > 0) it.f[s.slice(0, k)] = unquote(s.slice(k + 1)); else if (s) it.f[s] = '';
    }
    return it;
  }
  function list(v) { return v ? v.split(',').map(s => s.trim()).filter(Boolean) : []; }
  function opts(it) {
    if (it._opts) return it._opts;
    const o = {};
    for (const s of list(it.f.Opts)) { const k = s.indexOf('='); if (k > 0) o[s.slice(0, k)] = s.slice(k + 1); else o[s] = true; }
    return (it._opts = o);
  }

  NWC.parse = function (text) {
    const score = { info: {}, page: {}, fonts: {}, staves: [], version: '', source: text, pre: [] };
    let staff = null, inHead = false;
    for (const raw of text.split(/\r?\n/)) {
      if (raw.startsWith('!NoteWorthyComposer(')) { score.version = raw.slice(20, raw.indexOf(')')); continue; }
      if (raw[0] !== '|') continue;
      const it = parseItem(raw);
      if (!staff && it.type !== 'AddStaff') score.pre.push(raw);
      if (staff && inHead && /^(StaffProperties|StaffInstrument|Lyrics|Lyric\d)$/.test(it.type)) staff.head.push(raw);
      else if (it.type !== 'AddStaff') inHead = false;
      switch (it.type) {
        case 'SongInfo': Object.assign(score.info, it.f); break;
        case 'PgSetup': Object.assign(score.page, it.f); break;
        case 'Font': score.fonts[it.f.Style] = it.f; break;
        case 'AddStaff':
          staff = { name: it.f.Name || '', label: it.f.Label || '', abbr: it.f.LabelAbbr || '', group: it.f.Group || '', props: {}, instr: {}, lyrics: [], items: [], head: [raw] };
          inHead = true; score.staves.push(staff); break;
        case 'StaffProperties': if (staff) Object.assign(staff.props, it.f); break;
        case 'StaffInstrument': if (staff) Object.assign(staff.instr, it.f); break;
        case 'Lyrics': break;
        case 'Lyric1': case 'Lyric2': case 'Lyric3': case 'Lyric4': case 'Lyric5': case 'Lyric6':
          if (staff) staff.lyrics[+it.type.slice(5) - 1] = it.f.Text || ''; break;
        default: if (staff) staff.items.push(it);
      }
    }
    return score;
  };

  // ---------- writing / new scores ----------
  NWC.makeItem = parseItem;
  NWC.serialize = function (score) {
    const out = ['!NoteWorthyComposer(2.75)'];
    for (const l of score.pre) out.push(l);
    for (const st of score.staves) { for (const l of st.head) out.push(l); for (const it of st.items) out.push(it.line); }
    out.push('!NoteWorthyComposer-End');
    return out.join('\r\n') + '\r\n';
  };
  NWC.staffHead = function (name, channel, patch) {
    return ['|AddStaff|Name:"' + name + '"|Group:"Standard"',
      '|StaffProperties|EndingBar:Section Close|Visible:Y|BoundaryTop:12|BoundaryBottom:12|Lines:5|Color:Default',
      '|StaffProperties|Muted:N|Volume:127|StereoPan:64|Device:0|Channel:' + (channel || 1),
      '|StaffInstrument|Patch:' + (patch || 0) + '|Trans:0|DynVel:10,30,45,60,75,92,108,127'];
  };
  NWC.blankText = function (title, bare) {   // bare: no Clef/Key/TimeSig items at all; the editor then assumes treble, C major, 4/4 until you add them
    const fonts = [['StaffItalic', 12, 1, 1], ['StaffBold', 9, 1, 0], ['StaffLyric', 9, 0, 0], ['PageTitleText', 24, 1, 0], ['PageText', 12, 0, 0], ['PageSmallText', 8, 0, 0],
      ['User1', 8, 0, 0], ['User2', 8, 0, 0], ['User3', 8, 0, 0], ['User4', 8, 0, 0], ['User5', 8, 0, 0], ['User6', 8, 0, 0]];
    const L = ['!NoteWorthyComposer(2.75)', '|Editor|ActiveStaff:1|CaretIndex:0|CaretPos:0',
      '|SongInfo|Title:"' + (title || '') + '"|Author:""|Lyricist:""|Copyright1:""|Copyright2:""',
      '|PgSetup|StaffSize:16|Zoom:5|TitlePage:Y|JustifyVertically:Y|PrintSystemSepMark:N|ExtendLastSystem:Y|DurationPadding:Y|PageNumbers:0|StaffLabels:None|BarNumbers:None|StartingBar:1|AllowLayering:Y'];
    for (const f of fonts) L.push('|Font|Style:' + f[0] + '|Typeface:"Times New Roman"|Size:' + f[1] + '|Bold:' + (f[2] ? 'Y' : 'N') + '|Italic:' + (f[3] ? 'Y' : 'N') + '|CharSet:0');
    L.push(...NWC.staffHead('Staff', 1, 0), ...(bare ? [] : ['|Clef|Type:Treble', '|Key|Signature:C|Tonic:C', '|TimeSig|Signature:4/4']), '!NoteWorthyComposer-End');
    return L.join('\r\n') + '\r\n';
  };

  // ---------- music analysis ----------
  const BASE = { 'Whole': 4, 'Half': 2, '4th': 1, '8th': 0.5, '16th': 0.25, '32nd': 0.125, '64th': 0.0625 };
  const BEAMS = { 'Whole': 0, 'Half': 0, '4th': 0, '8th': 1, '16th': 2, '32nd': 3, '64th': 4 };
  const STEP_SEMI = [0, 2, 4, 5, 7, 9, 11];
  const SHARP_ORDER = 'FCGDAEB', FLAT_ORDER = 'BEADGCF';
  const CLEF_MIDDLE = { Treble: 34, Bass: 22, Alto: 28, Tenor: 26, Percussion: 34 }; // diatonic index (C0=0) of the middle line
  NWC.CLEF_MIDDLE = CLEF_MIDDLE;

  function parseDur(s) {
    const t = list(s); const r = { base: t[0], beats: BASE[t[0]] || 1, dots: 0, flags: new Set(), triplet: null, grace: false };
    for (const x of t.slice(1)) {
      if (x === 'Dotted') r.dots = 1; else if (x === 'DblDotted') r.dots = 2;
      else if (x.startsWith('Triplet')) r.triplet = x.split('=')[1] || 'Mid';
      else if (x === 'Grace') r.grace = true;
      else r.flags.add(x);
    }
    r.beams = BEAMS[r.base] || 0;
    let b = r.beats;
    if (r.dots === 1) b *= 1.5; else if (r.dots === 2) b *= 1.75;
    if (r.triplet) b *= 2 / 3;
    r.len = r.grace ? 0 : b;
    return r;
  }
  function parsePos(tok) { // "#-3^" -> {pos:-3, acc:'#', tie:true}
    const m = /^([#bnxv]?)(-?\d+)(.*)$/.exec(tok.trim());
    if (!m) return null;
    return { pos: +m[2], acc: m[1], tie: m[3].includes('^'), head: m[3].replace('^', '') };
  }
  function keyAccs(sig) { // letter -> semitone offset
    const a = {};
    for (const s of list(sig)) { const l = s[0].toUpperCase(); a[l] = s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0; }
    return a;
  }
  const LETTERS = 'CDEFGAB';
  function midiOf(diatonic, accSemi) { // diatonic: C0 = 0
    const oct = Math.floor(diatonic / 7), step = ((diatonic % 7) + 7) % 7;
    return 12 * (oct + 1) + STEP_SEMI[step] + accSemi;
  }
  NWC.noteName = function (midi) { return ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][midi % 12] + (Math.floor(midi / 12) - 1); };

  // Turns a staff's items into elements with timing; each carries .t (start, in quarter notes) and .len.
  NWC.analyzeStaff = function (staff) {
    const els = [];
    let clef = { type: 'Treble', shift: 0 }, key = {}, keySig = '', time = '4/4', t = 0, bar = 0;
    let barAcc = {}; // diatonic -> semitone, resets each bar
    let instr = Object.assign({}, staff.instr); const DYN = ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'];
    const dynVel = () => { const v = String(instr.DynVel || '10,30,45,60,75,92,108,127').split(',').map(Number); return v.length >= 8 ? v : [10, 30, 45, 60, 75, 92, 108, 127]; };
    let curVel = null;
    const percussion = () => clef.type === 'Percussion';
    const drums = staff.props.Channel === '10';
    function pitchOf(pp) {
      const d = CLEF_MIDDLE[clef.type] + pp.pos;
      const letter = LETTERS[((d % 7) + 7) % 7];
      let semi;
      if (pp.acc) { semi = { '#': 1, 'b': -1, 'n': 0, 'x': 2, 'v': -2 }[pp.acc]; barAcc[d] = semi; }
      else if (barAcc[d] !== undefined) semi = barAcc[d];
      else semi = key[letter] || 0;
      let midi = midiOf(d, semi) + (clef.shift || 0) + (+instr.Trans || 0);
      return { midi, letter, d, acc: pp.acc };
    }
    const titems = staff.items, barLen = () => { const m = /^(\d+)\/(\d+)$/.exec(time); return m ? (+m[1] * 4) / (+m[2]) : 4; };
    // NoteWorthy treats a Whole rest that is alone in its bar as a whole-measure rest: it lasts the full measure whatever the time signature (6 beats in 12/8, 3 in 3/4)
    const aloneInBar = k => { const isN = x => x && /^(Note|Chord|Rest|RestChord)$/.test(x.type); let n = 0; for (let j = k; j >= 0 && titems[j].type !== 'Bar'; j--) if (isN(titems[j])) n++; for (let j = k + 1; j < titems.length && titems[j].type !== 'Bar'; j++) if (isN(titems[j])) n++; return n === 1; };
    for (let ix = 0; ix < titems.length; ix++) {
      const it = titems[ix];
      const base = { item: it, type: it.type, t, bar, clef: clef.type, hidden: it.f.Visibility === 'Never' };
      switch (it.type) {
        case 'Clef': {
          const sh = it.f.OctaveShift || '';
          clef = { type: it.f.Type || 'Treble', shift: /Up/.test(sh) ? 12 : /Down/.test(sh) ? -12 : 0 };
          els.push({ ...base, clef: clef.type, shift: clef.shift }); break;
        }
        case 'Key': keySig = it.f.Signature || ''; key = keyAccs(keySig); els.push({ ...base, key: keySig, accs: key }); break;
        case 'TimeSig': time = it.f.Signature || time; els.push({ ...base, sig: time }); break;
        case 'Bar': els.push({ ...base, style: it.f.Style || 'Single', repeat: it.f.Repeat ? +it.f.Repeat : 0 }); bar++; barAcc = {}; break;
        case 'Note': case 'Chord': case 'Rest': case 'RestChord': {
          const o = opts(it);
          const dur = parseDur(it.f.Dur);
          if (it.type === 'Rest' && dur.base === 'Whole' && !dur.dots && !dur.triplet && !dur.grace && aloneInBar(ix)) dur.len = barLen();
          const dur2 = it.f.Dur2 ? parseDur(it.f.Dur2) : null;
          const notes = [];
          const add = (str, d, voice) => {
            for (const tok of list(str)) {
              const pp = parsePos(tok); if (!pp) continue;
              const pi = percussion() ? { midi: midiOf(CLEF_MIDDLE.Bass + pp.pos, 0) + (+instr.Trans || 0), letter: 'C', d: CLEF_MIDDLE.Treble + pp.pos, acc: pp.acc } : pitchOf(pp);
              notes.push({ pos: pp.pos, acc: pp.acc, tie: pp.tie, head: pp.head, midi: pi.midi, dur: d, voice });
            }
          };
          if (it.type === 'Note' || it.type === 'Chord') add(it.f.Pos, dur, 1);
          if (it.type === 'Chord' || it.type === 'RestChord') add(it.f.Pos2, dur2 || dur, 2);
          const rest = it.type === 'Rest' || it.type === 'RestChord' && !it.f.Pos;
          els.push({ ...base, kind: 'chord', rest: it.type === 'Rest', dur, dur2, notes, opts: o, len: dur.len,
            muted: !!o.Muted, perc: drums || clef.type === 'Percussion', velocity: o.Velocity ? +o.Velocity : curVel, patch: +instr.Patch || 0, tieNext: notes.some(n => n.tie) || o.Tie !== undefined, optTie: o.Tie !== undefined });
          if (!dur.grace) t += dur.len;
          break;
        }
        case 'Tempo': els.push({ ...base, tempo: +it.f.Tempo || 120, tbase: it.f.Base || '4th', text: it.f.Text || '' }); break;
        case 'Dynamic': { const k = DYN.indexOf(String(it.f.Style || '').toLowerCase()); if (k >= 0) curVel = dynVel()[k]; els.push({ ...base, style: it.f.Style, pos: +it.f.Pos || 0 }); break; }
        case 'Instrument': { instr = Object.assign({}, instr, it.f); const dv = it.f.DynVel; els.push({ ...base, patch: +instr.Patch || 0, bank: instr.Bank || '0,0', instrument: true }); break; }
        case 'MPC': els.push({ ...base, mpc: true }); break;
        case 'Text': els.push({ ...base, text: it.f.Text || '', pos: +it.f.Pos || 0 }); break;
        default: els.push({ ...base });
      }
    }
    els.forEach((e, i) => { e.idx = i; });
    return { els, endT: t };
  };

  // Builds playback events: [{t (quarter notes), len, midi, vel, staff, perc}] and tempo changes,
  // following repeat bars and numbered endings.
  NWC.buildPlayback = function (score, popts) {
    const events = [], tempos = [], out = { events, tempos, total: 0, patches: [], ctls: [], pos: [] };
    const analyses = score.staves.map(NWC.analyzeStaff);
    analyses.forEach((a, si) => {
      const st = score.staves[si];
      const mutedStaff = st.props.Muted === 'Y'; if (mutedStaff && !(popts && popts.keepMuted)) return;   // keepMuted: live playback keeps muted staves so they can be un-muted mid-song
      const els = a.els;
      // measure ranges
      const bars = []; let from = 0;
      els.forEach((e, i) => { if (e.type === 'Bar') { bars.push({ from, to: i, end: e }); from = i + 1; } });
      if (from < els.length) bars.push({ from, to: els.length, end: null });
      // order measures with repeats / endings
      const order = []; let start = 0, pass = 1, i = 0, guard = 0, repeatsDone = new Map();
      const endingOf = b => { for (let k = bars[b].from; k < bars[b].to; k++) if (els[k].type === 'Ending') return list(els[k].item.f.Endings).map(Number); return null; };
      let curEndings = null;
      while (i < bars.length && guard++ < 5000) {
        const e = endingOf(i); if (e) curEndings = e;
        const first = els[bars[i].from];
        const closing = bars[i].end && bars[i].end.style === 'MasterRepeatClose';
        const opening = bars[i].end && bars[i].end.style === 'MasterRepeatOpen';
        // an ending bracket closes once a bar with ClosedBracket / repeat close passes
        if (curEndings && !curEndings.includes(pass)) { // skip this bar
          if (closing) { /* skipped ending ends here */ }
          i++; continue;
        }
        order.push(i);
        if (closing) {
          const want = bars[i].end.repeat || 2; // Repeat is the total number of plays (default 2 = a single repeat)
          if (pass < want) { pass++; i = start; curEndings = null; continue; }
          pass = 1; start = i + 1; curEndings = null;
        } else if (opening) { /* MasterRepeatOpen styles the bar that ends before the repeated section */ start = i + 1; pass = 1; }
        i++;
      }
      // emit
      let clock = 0;
      const open = {};
      for (const b of order) {
        const lo = bars[b].from, hi = bars[b].to;
        const baseT = els[lo] ? els[lo].t : 0;
        // measure start time in source = t of first element in the bar
        for (let k = lo; k < hi; k++) {
          const e = els[k]; (out.pos[si] = out.pos[si] || [])[k] === undefined && (out.pos[si][k] = clock + e.t - baseT);   // first-pass play time of every item, for 'play from the cursor'
          if (e.type === 'Tempo' && si === 0) tempos.push({ t: clock + e.t - baseT, bpm: e.tempo * ({ Half: 2, 'Half Dotted': 3, Quarter: 1, 'Quarter Dotted': 1.5, Eighth: 0.5, '8th': 0.5, 'Eighth Dotted': 0.75 }[e.tbase] || 1) });
          if (e.instrument) out.patches.push({ t: clock + e.t - baseT, staff: si, patch: e.patch, bank: e.bank });
          if (e.mpc) {
            const f = e.item.f, ccMap = { vol: 7, pan: 10, bc: 2, mod: 1, foot: 4, portamento: 5, datamsb: 6, bal: 8, exp: 11, fx1: 12, fx2: 13, reverb: 91, tremolo: 92, chorus: 93, detune: 94, phaser: 95 };
            const res = { Whole: 4, Half: 2, Quarter: 1, Eighth: 0.5, Sixteenth: 0.25, 'Thirty-second': 0.125, 'Sixty-fourth': 0.0625 }[f.TimeRes || 'Quarter'] || 1;
            const pts = [1, 2, 3, 4].map(n => f['Pt' + n]).filter(x => x !== undefined).map(x => { const a = x.split(','); return { t: +a[0] || 0, v: +a[1] || 0 }; });
            const base0 = clock + e.t - baseT, ctl = f.Controller || 'vol', sweep = (f.Style || '').startsWith('Linear');
            const put = (t, v) => { if (ctl === 'tempo') { if (si === 0) tempos.push({ t, bpm: v }); } else out.ctls.push({ t, staff: si, ctl, cc: ccMap[ctl], v }); };
            pts.forEach((pt, n) => { put(base0 + pt.t * res, pt.v); if (sweep && pts[n + 1]) { const step = Math.max(1, +f.SweepRes || 1); for (let tt = pt.t + step; tt < pts[n + 1].t; tt += step) put(base0 + tt * res, pt.v + (pts[n + 1].v - pt.v) * (tt - pt.t) / (pts[n + 1].t - pt.t)); } });
          }
          if (e.kind === 'chord' && (e.rest || (!e.dur.grace && !e.muted))) { for (const k of Object.keys(open)) if (e.rest || !e.notes.some(n => String(n.pos) === k)) delete open[k]; }   // a tie only reaches the very next chord: a rest, or a chord without that pitch, ends it
          if (e.kind !== 'chord' || e.rest || e.muted) continue;
          const len = e.len; if (e.dur.grace) continue;
          for (const n of e.notes) {
            const nl = n.voice === 2 && e.dur2 ? e.dur2.len : len;
            const key = n.pos;   // a tie follows the staff position, not the pitch: the note it ties to keeps the tied note's accidental even after a barline
            if (open[key] && open[key].tied) { open[key].parts.push({ idx: e.idx, t: clock + e.t - baseT, len: nl }); open[key].len += nl; open[key].tied = n.tie || e.optTie; continue; }
            const ev = { t: clock + e.t - baseT, len: nl, staffMuted: mutedStaff, midi: n.midi, vel: e.velocity, staff: si, perc: e.perc, patch: e.patch, stac: e.dur.flags.has('Staccato'), acc: e.dur.flags.has('Accent'), src: e };
            ev.tied = n.tie || e.optTie; ev.parts = [{ idx: e.idx, t: ev.t, len: nl }]; events.push(ev); open[key] = ev;
          }
        }
        const lastEl = els[hi - 1];
        const mEnd = bars[b].end ? bars[b].end.t : (lastEl ? lastEl.t + (lastEl.len || 0) : baseT);
        clock += Math.max(0, mEnd - baseT);
        out.total = Math.max(out.total, clock);
      }
    });
    tempos.sort((a, b) => a.t - b.t);
    if (!tempos.length || tempos[0].t > 0) tempos.unshift({ t: 0, bpm: 120 });
    out.analyses = analyses;
    return out;
  };

  NWC.parseDur = parseDur; NWC.parsePos = parsePos; NWC.opts = opts; NWC.list = list;
  NWC.SHARP_ORDER = SHARP_ORDER; NWC.FLAT_ORDER = FLAT_ORDER;

  if (typeof module !== 'undefined' && module.exports) module.exports = NWC; else root.NWC = NWC;
})(typeof self !== 'undefined' ? self : this);
