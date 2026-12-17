/* Engraver: turns a parsed NWC score into an SVG string using the NWC2STDA music font.
   Glyph map (code = U+F000 + n): 61 treble, 62 bass, 63 alto, 64 # 65 natural 66 b 67 x 68 bb,
   69 whole 6A half 6B filled head, 6C-72 rests (whole..64th), 82-85 flags up, 87-8A flags down,
   44 C 45 cut-C, 7A dot, 41 accent, 43 tenuto, 50-57 ppp..fff, 30-39 digits, 5D percussion clef. */
(function (root) {
  'use strict';
  const NWC = root.NWC || (typeof require !== 'undefined' ? require('./nwc.js') : null);
  const F = 40;               // music font size (px); one staff space = 8px
  const SP = 8, HP = 4;       // staff space, half space (one "Pos" step)
  const ch = n => String.fromCharCode(0xF000 + n);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const num = x => Math.round(x * 100) / 100;
  const HEAD_W = 500 / 2048 * F; // ≈ 9.8px
  const DYN = { ppp: 0x50, pp: 0x51, p: 0x52, mp: 0x53, mf: 0x54, f: 0x55, ff: 0x56, fff: 0x57 };
  const FLAG_UP = [0, 0x82, 0x83, 0x84, 0x85], FLAG_DN = [0, 0x87, 0x88, 0x89, 0x8A];
  const FLAG_UP_TOP = 834 / 2048 * F; // distance from glyph origin to stem tip, up-flags
  const REST_GLYPH = { Whole: [0x6C, 2], Half: [0x6D, 0], '4th': [0x6E, 0], '8th': [0x6F, 1], '16th': [0x70, 0], '32nd': [0x71, -1], '64th': [0x72, -2] };
  const SHARPS_T = { F: 4, C: 1, G: 5, D: 2, A: -1, E: 3, B: 0 }, FLATS_T = { B: 0, E: 3, A: -1, D: 2, G: -2, C: 1, F: -3 };

  function noteW(gap) { return 15 + 21 * Math.log2(1 + Math.max(gap, 0.0625) * 4); }
  function normSig(sig) { sig = String(sig || '4/4'); return sig === 'Common' ? 'C' : (sig === 'AllaBreve' || sig === 'C/') ? 'C/' : sig; }
  function timeWidth(sig) { sig = normSig(sig); if (sig === 'C' || sig === 'C/') return 24; const [a, b] = sig.split('/'); return Math.max(String(a).length, String(b).length) * 13 + 12; }
  function keyPositions(sig, clefType) {
    const M = NWC.CLEF_MIDDLE[clefType] || 34;
    let delta = 34 - M; delta = ((((delta + 3) % 7) + 7) % 7) - 3;
    const out = [];
    for (const t of NWC.list(sig)) {
      if (!/^[A-Ga-g][#b]$/.test(t)) continue;
      const L = t[0].toUpperCase(), sharp = t[1] === '#';
      out.push({ sharp, pos: (sharp ? SHARPS_T : FLATS_T)[L] + delta });
    }
    return out;
  }

  function render(score, opts) {
    opts = opts || {};
    const SC = !!opts.scroll; let W = opts.width || 1000; /* editor view: the staff runs in from the very left edge and the clef sits about two staff spaces in */ const MX = SC ? 12 : 68; let usable = W - 2 * MX;
    const out = [];
    const layout = { items: [], systems: [] };
    let rid = 0;
    const staves = [];
    score.staves.forEach((s, i) => { if (s.props.Visible !== 'N') staves.push({ s, i, a: NWC.analyzeStaff(s) }); });
    const info = score.info || {};

    // ----- split into measures -----
    for (const st of staves) {
      const ms = []; let cur = { els: [], startT: 0, bar: null }; let ek = 0;
      for (const e of st.a.els) {
        e.rid = rid++; e.idx = ek++; e.sid = st.i + '_' + e.idx;
        if (e.type === 'Bar') { cur.bar = e; ms.push(cur); cur = { els: [], startT: e.t, bar: null }; } else cur.els.push(e);
      }
      // a plain bar line typed at the very end (Tab) stays an ordinary bar line: the staff always finishes with its own, empty, closing measure and the thick ending bar
      if (cur.els.length || !ms.length || (ms[ms.length - 1].bar && (!ms[ms.length - 1].bar.style || ms[ms.length - 1].bar.style === 'Single'))) ms.push(cur);
      // state at the start of each measure (after any leading Clef/Key)
      let clef = 'Treble', shift = 0, key = '', clefSeen = false;   // no Clef object yet: treble is only implied, nothing is drawn
      for (const m of ms) {
        for (const e of m.els) { if (e.kind === 'chord') break; if (e.type === 'Clef') { clef = e.clef; shift = e.shift; clefSeen = true; } if (e.type === 'Key') key = e.key; }
        m.clef = clef; m.shift = shift; m.key = key; m.clefSeen = clefSeen;
        // track mid-measure changes too so the next measure's state is right
        for (const e of m.els) { if (e.type === 'Clef') { clef = e.clef; shift = e.shift; clefSeen = true; } if (e.type === 'Key') key = e.key; }
      }
      st.ms = ms;
      // lyrics -> chords
      const lyr = (st.s.lyrics[0] || '').replace(/\r/g, '');
      const syl = lyr.split(/(?<=-)|\s+/).filter(x => x.length);
      let li = 0;
      for (const m of ms) for (const e of m.els) {
        if (e.kind !== 'chord' || e.rest || e.dur.grace || !e.notes.length) continue;
        if (e.opts.Lyric === 'Never') continue;
        if (li < syl.length) { const t = syl[li++]; e.lyric = t === '_' ? '' : t.replace(/_/g, ' '); }
      }
    }
    const nMeas = Math.max(0, ...staves.map(s => s.ms.length));
    const hasChord = st => st.ms.some(m => m.els.some(e => e.kind === 'chord'));
    const anyMusic = staves.some(hasChord);
    for (const st of staves) st.short = anyMusic && !hasChord(st) && st.ms.length <= 1 && !(st.ms[0] && st.ms[0].bar); // brand-new empty staff: stays short until it has content

    const LEAD = 12; // breathing room after a bar line / header before the first note
    // ----- measure widths -----
    const meas = [];
    for (let m = 0; m < nMeas; m++) {
      const slots = new Map(); const get = tl => { const k = Math.round(tl * 1000); if (!slots.has(k)) slots.set(k, { tl: k / 1000, acc: 0, grace: 0 }); return slots.get(k); };
      get(0);
      let mlen = 0, prefix = 0, prefixH = 0, tailW = 0;
      for (const st of staves) {
        const M = st.ms[m]; if (!M) continue;
        let pw = 0;
        for (const e of M.els) {
          if (e.hidden) continue;
          const tl = e.t - M.startT;
          if (e.kind === 'chord') {
            const sl = get(tl);
            if (e.dur.grace) sl.grace = Math.max(sl.grace, 13);
            else {
              const na = e.notes.filter(n => n.acc).length; if (na) sl.acc = Math.max(sl.acc, 12 + (na > 2 ? 8 : 0));
              const ps = e.notes.map(n => n.pos).sort((a, b) => a - b); const sec = ps.some((v, i) => i && v - ps[i - 1] === 1);
              // room the glyphs themselves need to the right of the note column: head, displaced second, dots, flag
              const flag = !e.rest && e.dur.beats !== undefined && e.dur.beats <= 0.5 ? 4 : 0;
              sl.min = Math.max(sl.min || 0, 17 + (sec ? 10 : 0) + (e.dur.dots || 0) * 5 + flag);
            }
          }
          if (e.type === 'TimeSig') pw += timeWidth(e.sig);
          if (e.type === 'Clef' && m > 0) pw += 0; // widths handled below
        }
        // mid-song clef/key changes
        // a Clef entered before the bar line (after the measure's notes) is a small courtesy clef at the end of the measure; one after the bar line is a full-size clef at the start of the next
        const fc = M.els.findIndex(e => e.kind === 'chord');
        M.tailClefs = M.els.filter((e, k) => !e.hidden && e.type === 'Clef' && fc >= 0 && k > fc);
        M.prefixItems = M.els.filter(e => !e.hidden && (e.type === 'Clef' || e.type === 'Key' || e.type === 'TimeSig') && !M.tailClefs.includes(e));
        tailW = Math.max(tailW, M.tailClefs.length * 22);
        M.prefW = 0;
        for (const e of M.prefixItems) {
          if (e.type === 'TimeSig') M.prefW += timeWidth(e.sig);
          else if (e.type === 'Clef') M.prefW += 30 + 4;
          else if (e.type === 'Key') M.prefW += keyPositions(e.key, M.clef).length * 8 + 8;
        }
        M.prefH = M.prefixItems.reduce((a, e) => a + (e.type === 'TimeSig' ? timeWidth(e.sig) : 0), 0);
        prefix = Math.max(prefix, M.prefW); prefixH = Math.max(prefixH, M.prefH);
        const end = M.bar ? M.bar.t - M.startT : Math.max(0, ...M.els.map(e => e.kind === 'chord' ? e.t - M.startT + e.len : 0));
        mlen = Math.max(mlen, end);
      }
      const keys = [...slots.keys()].sort((a, b) => a - b);
      const ordered = keys.map(k => slots.get(k));
      let slotsW = 0;
      // gaps between successive onsets; the measure's shortest gap (capped at an eighth) is the reference duration
      const gaps = ordered.map((sl, i) => (i + 1 < ordered.length ? ordered[i + 1].tl : Math.max(mlen, sl.tl + 0.25)) - sl.tl);
      const ref = Math.min(0.5, Math.max(0.125, ...[Math.min(...gaps.filter(g => g > 0.0001))].filter(isFinite)));
      const INC = 10.5; // about one notehead width: each doubling of duration adds one increment (LilyPond/Gould practice)
      ordered.forEach((sl, i) => {
        const g = Math.max(gaps[i], 0.0625);
        sl.pre = sl.acc + sl.grace;
        sl.base = Math.max(sl.min || 17, INC * (Math.log2(g / ref) + 2.4)) + 2;
        sl.w = sl.pre + sl.base; slotsW += sl.w;
      });
      // an empty measure stays compact: its bar line follows the clef / time signature closely (about 7 units) and a bare measure is about 25 wide
      const empty = !ordered.some(sl => sl.min); if (empty) slotsW = 0;
      if (!empty) slotsW += tailW;
      const lead = empty ? Math.max(-3, 25 - (m > 0 ? prefix : prefixH)) : LEAD;   /* -3: the time signature's own trailing space already counts in its width */
      meas.push({ slots, ordered, mlen, prefix, prefixH, slotsW, lead, natural: prefix + slotsW + lead });
    }

    const barXs = [];
    if (SC) { let tot = 0; meas.forEach(mm => { tot += mm.natural; }); W = Math.max(opts.width || 1000, Math.ceil(2 * MX + 70 + tot + 120)); usable = W - 2 * MX; }
    // ----- group staves for brackets/braces -----
    const vis = staves; // visible, in order
    const joinsNext = k => { const w = NWC.list(vis[k].s.props.WithNextStaff); return w.length ? w : null; };

    // ----- systems -----
    const headerFor = (m) => {
      let w = 0;
      for (const st of vis) { const M = st.ms[m]; if (!M) { w = Math.max(w, 21); continue; } const nk = M.key ? keyPositions(M.key, M.clef).length : 0; w = Math.max(w, nk ? 25 + nk * 8 : 21); }
      return w + 10;
    };
    const systems = [];
    for (let m = 0; m < nMeas;) {
      const first = m; let sum = 0; const hdr = headerFor(m);
      while (m < nMeas) {
        const w = meas[m].natural;
        if (m > first && sum + w + hdr > usable) break;
        sum += w; m++;
        const prevBar = vis[0] && vis[0].ms[m - 1] && vis[0].ms[m - 1].bar;
        if (!SC && prevBar && prevBar.item.f.SysBreak === 'Y') break;
      }
      systems.push({ from: first, to: m, hdr, sum });
    }

    // ----- header text -----
    let y = SC ? 24 : 40;
    if (!SC && info.Title) { out.push(`<text x="${W / 2}" y="${y + 14}" class="title" text-anchor="middle">${esc(info.Title)}</text>`); y += 34; }
    if (!SC && info.Author) { out.push(`<text x="${W - MX}" y="${y}" class="sub" text-anchor="end">${esc(info.Author)}</text>`); }
    if (!SC && info.Lyricist) { out.push(`<text x="${MX}" y="${y}" class="sub">${esc(info.Lyricist)}</text>`); }
    if (!SC && (info.Author || info.Lyricist)) y += 22;
    y += SC ? 34 : 24;

    const yOf = (top, pos) => top + 16 - pos * HP;
    const glyph = (code, x, yy, cls) => `<text x="${num(x)}" y="${num(yy)}" class="m${cls ? ' ' + cls : ''}">${ch(code)}</text>`;
    const line = (x1, y1, x2, y2, w, cls) => `<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}" stroke-width="${w}"${cls ? ` class="${cls}"` : ''}/>`;
    const fontFor = (style) => { const f = score.fonts[style] || {}; return `font-family:'${f.Typeface || 'Times New Roman'}',Georgia,serif;font-size:${Math.round((+f.Size || 10) * 1.3)}px;font-weight:${f.Bold === 'Y' ? 700 : 400};font-style:${f.Italic === 'Y' ? 'italic' : 'normal'}`; };

    for (let si = 0; si < systems.length; si++) {
      const S = systems[si];
      const last = si === systems.length - 1;
      // vertical positions
      let cur = y; const tops = [];
      for (const st of vis) {
        cur += 30; tops.push(cur); cur += 32;
        cur += 14 + (st.s.lyrics[0] ? 16 : 0);
      }
      const bottomY = cur;
      // horizontal scale
      const pfxOf = (mm, m) => m === S.from ? mm.prefixH : mm.prefix;
      const fixed = S.hdr + meas.slice(S.from, S.to).reduce((a, mm, i) => a + pfxOf(mm, S.from + i) + mm.lead, 0);
      const slotTotal = meas.slice(S.from, S.to).reduce((a, mm) => a + mm.slotsW, 0);
      let f = (usable - fixed) / slotTotal; if (last) f = Math.min(f, 1.25); f = Math.max(f, 0.55); if (SC) f = 1;
      const x0 = MX, x1 = SC ? MX + fixed + slotTotal + 70 : !opts.fullWidth && last && f === Math.min(f, 1.25) && (fixed + slotTotal * f) < usable ? MX + fixed + slotTotal * f : MX + usable;
      layout.systems.push({ x0, x1, y0: tops[0] - 34, y1: bottomY, staffs: vis.map((st, k) => ({ s: st.i, top: tops[k] })) });

      vis.forEach((st, k) => {
        const top = tops[k];
        if (S.from > 0 && S.from >= st.ms.length) { st.ends = st.ends || {}; st.ends[si] = -1; return; } // staff already ended in an earlier system
        st.endX = null; const lineSlot = out.length; out.push(''); st.lineSlot = lineSlot; st.lineTop = top; st.lineX0 = SC ? 0 : x0; st.lineX1 = x1;
        const M0 = st.ms[S.from];
        // header: clef + key
        const clefT = M0 ? M0.clef : 'Treble';
        const cx = x0 + 6;
        const h0 = out.length;
        const ceAny = M0 && M0.els.filter(e => e.type === 'Clef').pop();
        if (M0 && M0.clefSeen && !(ceAny && ceAny.hidden)) {   // only a clef that is really in the score is drawn
        if (clefT === 'Treble') out.push(glyph(0x61, cx, yOf(top, -4)));
        else if (clefT === 'Bass') out.push(glyph(0x62, cx, yOf(top, -4)));
        else if (clefT === 'Alto' || clefT === 'Tenor') out.push(glyph(0x63, cx, yOf(top, -4)));
        else out.push(glyph(0x5D, cx, yOf(top, -4)));
        { const ce = ceAny; if (ce && out.length > h0) { const seg = out.splice(h0).join(''); out.push(`<g class="e${ce.sid}">${seg}</g>`); } }
        }
        if (M0 && M0.key) {
          let kx = cx + 36; const k0 = out.length;
          for (const p of keyPositions(M0.key, M0.clef)) { out.push(glyph(p.sharp ? 0x64 : 0x66, kx, yOf(top, p.pos))); kx += 8; }
          const ke = M0.els.filter(e => e.type === 'Key').pop(); if (ke && out.length > k0) { const seg = out.splice(k0).join(''); out.push(`<g class="e${ke.sid}">${seg}</g>`); }
        }
        if (st.s.label && si === 0 && opts.staffLabels !== false && !SC) { const lb = st.s.label.length > 10 ? (st.s.abbr || st.s.label.slice(0, 9) + '.') : st.s.label; out.push(`<text x="${x0 - 20}" y="${top + 36}" class="lbl" text-anchor="end">${esc(lb)}</text>`); }
      });
      // left system line, braces, brackets (NWC joins every staff of a system with one line)
      const lx = SC ? 1 : x0;
      if (vis.length > 1) out.push(line(lx, tops[0], lx, tops[vis.length - 1] + 32, 1.4, 'sl'));
      let k = 0;
      while (k < vis.length) {
        let j = k; while (j < vis.length - 1 && joinsNext(j)) j++;
        if (j > k) {
          out.push(line(lx, tops[k], lx, tops[j] + 32, 1.4, 'sl'));
          const w = joinsNext(k) || [];
          const kinds = new Set(); for (let q = k; q < j; q++) (joinsNext(q) || []).forEach(x => kinds.add(x));
          if (kinds.has('Brace')) {
            const ya = tops[k], yb = tops[j] + 32, mid = (ya + yb) / 2, bx = x0 - 3;
            out.push(`<path d="M${bx},${ya} C${bx - 11},${ya + (mid - ya) * 0.4} ${bx - 2},${mid - 14} ${bx - 13},${mid} C${bx - 2},${mid + 14} ${bx - 11},${yb - (yb - mid) * 0.4} ${bx},${yb}" class="brace"/>`);
          } else if (kinds.has('Bracket')) {
            out.push(line(x0 - 6, tops[k] - 1, x0 - 6, tops[j] + 33, 3, 'sl'));
            out.push(line(x0 - 6, tops[k] - 1, x0, tops[k] - 1, 1.6, 'sl')); out.push(line(x0 - 6, tops[j] + 33, x0, tops[j] + 33, 1.6, 'sl'));
          }
        } else if (!SC) out.push(line(x0, tops[k], x0, tops[k] + 32, 1.4, 'sl'));
        k = j + 1;
      }

      // measures
      let mx = x0 + S.hdr;
      for (let m = S.from; m < S.to; m++) {
        const MM = meas[m];
        const pfx = m === S.from ? MM.prefixH : MM.prefix;
        if (m === S.from) { const LS = layout.systems[si]; LS.noteStart = mx + pfx; LS.keyX = x0 + 6 + 30; LS.timeX = x0 + S.hdr; } const mw = pfx + MM.slotsW * f + MM.lead;
        // slot x positions
        let sx = mx + pfx + MM.lead; const slotX = new Map();
        for (const sl of MM.ordered) { slotX.set(Math.round(sl.tl * 1000), { x: sx, noteX: sx + sl.pre * 1 + 2, w: sl.w * f, pre: sl.pre }); sx += sl.w * f; }
        const slotAt = tl => { const key = Math.round(tl * 1000); if (slotX.has(key)) return slotX.get(key); let bestK = 0; for (const kk of slotX.keys()) if (kk <= key && kk >= bestK) bestK = kk; return slotX.get(bestK); };

        vis.forEach((st, k) => {
          const top = tops[k], M = st.ms[m]; if (!M) return;
          // prefix items
          let px = mx + 2;
          for (const e of M.prefixItems || []) {
            { const nk = e.type === 'Key' ? keyPositions(e.key, M.clef).length : 0, hd = m === S.from;   // header clef/key sit left of the time signature: give each its real spot so it can be clicked and highlighted
              const li = e.type === 'Clef' ? { x: hd ? x0 + 6 : px, w: 26 } : e.type === 'Key' ? { x: hd ? x0 + 42 : px, w: Math.max(10, nk * 8) } : { x: px, w: 14 };
              layout.items.push({ s: st.i, i: e.idx, x: li.x, w: li.w, top, sys: si }); }
            const p0 = out.length;
            if (e.type === 'Clef') { if (m === S.from) continue; const ct = e.clef; out.push(glyph(ct === 'Treble' ? 0x61 : ct === 'Bass' ? 0x62 : 0x63, px, yOf(top, -4))); px += 34; }
            else if (e.type === 'Key') { if (m === S.from) continue; for (const p of keyPositions(e.key, M.clef)) { out.push(glyph(p.sharp ? 0x64 : 0x66, px, yOf(top, p.pos))); px += 8; } px += 8; }
            else if (e.type === 'TimeSig') {
              const sg = normSig(e.sig);
              if (sg === 'C') out.push(glyph(0x44, px, yOf(top, -2))); else if (sg === 'C/') out.push(glyph(0x45, px, yOf(top, -2)));
              else { const [a, b] = sg.split('/'); const dg = s => [...String(s)].map(c => ch(0x30 + +c)).join('');
                out.push(`<text x="${num(px + 2)}" y="${num(yOf(top, 0))}" class="m">${dg(a)}</text><text x="${num(px + 2)}" y="${num(yOf(top, -4))}" class="m">${dg(b)}</text>`); }
              px += timeWidth(e.sig);
            }
            if (out.length > p0) { const seg = out.splice(p0).join(''); out.push(`<g class="e${e.sid}">${seg}</g>`); }
          }
          (M.tailClefs || []).forEach((e, k, arr) => {
            const ct = e.clef, tx = mx + mw - 4 - (arr.length - k) * 22;
            layout.items.push({ s: st.i, i: e.idx, x: tx, w: 18, top, sys: si });
            out.push(`<g class="e${e.sid}">${glyph(ct === 'Treble' ? 0x61 : ct === 'Bass' ? 0x62 : 0x63, tx, yOf(top, ct === 'Treble' ? -2.9 : -1.45), 'csm')}</g>`);
          });
          // collect placed chords
          const placed = [];
          let graceN = 0;
          for (const e of M.els) {
            if (e.hidden) continue; const o0 = out.length;
            const tl = e.t - M.startT, sl = slotAt(tl);
            if (e.kind !== 'chord' && e.type !== 'Clef' && e.type !== 'Key' && e.type !== 'TimeSig') { const li = { s: st.i, i: e.idx, x: sl.x + 2, top, sys: si }; const pp = e.item && e.item.f && e.item.f.Pos; if (e.type === 'Instrument') li.pos = 9.5; else if (pp !== undefined && pp !== '' && !isNaN(+pp)) li.pos = +pp; layout.items.push(li); }
            if (e.kind === 'chord') {
              let x;
              if (e.dur.grace) { x = sl.x + 2 + graceN * 11; graceN++; } else { x = sl.noteX; graceN = 0; }
              layout.items.push({ s: st.i, i: e.idx, x, top, sys: si, chord: true, notes: e.notes.map(n => n.pos), rest: e.rest });
              const g = drawChord(e, x, top, out, score);
              if (g) placed.push(g);
              if (e.lyric) out.push(`<text x="${num(x + HEAD_W / 2)}" y="${num(top + 32 + 30)}" class="lyr" text-anchor="middle">${esc(e.lyric)}</text>`);
            } else if (e.type === 'Dynamic') {
              const st2 = (e.style || '').toLowerCase();
              if (DYN[st2] !== undefined) out.push(glyph(DYN[st2], sl.x + 2, yOf(top, e.pos), 'dyn'));
              else out.push(`<text x="${num(sl.x + 2)}" y="${num(yOf(top, e.pos))}" class="dyn2">${esc(e.style)}</text>`);
            } else if (e.type === 'Text') {
              const just = e.item.f.Justify; const anchor = just === 'Center' ? 'middle' : just === 'Right' ? 'end' : 'start';
              const tx = just === 'Center' ? mx + mw / 2 : sl.x + 2;
              out.push(`<text x="${num(tx)}" y="${num(yOf(top, e.pos))}" text-anchor="${anchor}" style="${fontFor(e.item.f.Font)}">${esc(e.text)}</text>`);
            } else if (e.type === 'Tempo' && k === 0) {
              const ty = yOf(top, +e.item.f.Pos || 8);
              const bg = { Half: 0x46, '8th': 0x48 }[e.tbase] || 0x47;
              out.push(`<text x="${num(sl.x + 2)}" y="${num(ty)}" class="tempo">${e.text ? esc(e.text) + ' ' : ''}${e.item.f.Visibility === 'Never' ? '' : `<tspan class="m" style="font-size:24px">${ch(bg)}</tspan> = ${e.tempo}`}</text>`);
            } else if (e.type === 'User' && e.item.user === 'ChordPlay.nw' && e.item.f.Name) {
              out.push(`<text x="${num(sl.x + 2)}" y="${num(yOf(top, +e.item.f.Pos || 8))}" class="chordname">${esc(e.item.f.Name)}</text>`);
            } else if (e.type === 'Flow') {
              out.push(`<text x="${num(mx + mw - 6)}" y="${num(top - 12)}" text-anchor="end" class="flow">${esc(e.item.f.Style || '')}</text>`);
            } else if (e.type === 'DynamicVariance') {
              const sty = e.item.f.Style || '', yy = yOf(top, +e.item.f.Pos || -8), x0 = sl.x + 2, len = Math.max(28, Math.min(80, mx + mw - 8 - x0));
              if (/^Cresc/i.test(sty)) out.push(line(x0, yy, x0 + len, yy - 4.5, 1, 'sl'), line(x0, yy, x0 + len, yy + 4.5, 1, 'sl'));
              else if (/^(Decresc|Dimin)/i.test(sty)) out.push(line(x0, yy - 4.5, x0 + len, yy, 1, 'sl'), line(x0, yy + 4.5, x0 + len, yy, 1, 'sl'));
              else out.push(`<text x="${num(x0)}" y="${num(yy + 4)}" class="dyn2">${/Sforz/i.test(sty) ? 'sfz' : esc(sty)}</text>`);
            } else if (e.type === 'TempoVariance') {
              const sty = e.item.f.Style || '', yy = yOf(top, +e.item.f.Pos || 8), x0 = sl.x + 6;
              if (sty === 'Fermata') out.push(`<path d="M${num(x0 - 8)},${num(yy)} Q${num(x0)},${num(yy - 11)} ${num(x0 + 8)},${num(yy)}" class="arc" style="stroke-width:1.6"/><circle cx="${num(x0)}" cy="${num(yy - 3)}" r="1.6" class="fill"/>`);
              else if (sty === 'Breath Mark') out.push(`<text x="${num(x0)}" y="${num(yy)}" class="dyn2" style="font-size:22px">,</text>`);
              else out.push(`<text x="${num(sl.x + 2)}" y="${num(yy)}" class="lbl">${esc(sty.toLowerCase().replace(/^(\w+)$/, (m, w) => w) + (/^(Ritardando|Accelerando|Ritenuto)$/.test(sty) ? '.' : ''))}</text>`);
            } else if (e.type === 'Pedal') {
              const yy = yOf(top, +e.item.f.Pos || -14);
              out.push(`<text x="${num(sl.x + 2)}" y="${num(yy)}" class="lbl">${/Released?/i.test(e.item.f.Style || '') ? '*' : 'Ped.'}</text>`);
            } else if (e.type === 'PerformanceStyle') {
              out.push(`<text x="${num(sl.x + 2)}" y="${num(yOf(top, +e.item.f.Pos || 8))}" class="lbl">${esc((e.item.f.Style || '').toLowerCase())}</text>`);
            } else if (e.type === 'Instrument') {   // in-line instrument change: always labelled (its name, else the General MIDI name of the patch)
              let inm = e.item.f.Name; if (!inm) { try { for (const g of ((typeof window !== 'undefined' && window.NWC_ITREES) || {})['General Midi'] || []) for (const x of g.i) if (+x[1] === +e.item.f.Patch) inm = x[0]; } catch (x) {} }
              const lab = (inm || 'Patch') + ' [#' + String((+e.item.f.Patch || 0) + 1).padStart(3, '0') + ']', tw = lab.length * 5.4;
              // sits just under the staff; steps right past any low notes / dynamics that would collide with it
              const obs = []; for (const q of M.els) { if (q.hidden) continue; const qs = slotAt(q.t - M.startT);
                if (q.kind === 'chord' && !q.rest && q.notes.length) { const lo = Math.min(...q.notes.map(n => n.pos)), reach = lo >= 0 && q.dur.base !== 'Whole' ? lo - 7 : lo; if (reach <= -3) obs.push([qs.noteX - 4, qs.noteX + 16]); }   // heads below the staff, or a down-stem hanging below it
                else if (q.type === 'Dynamic' && q.pos <= -5) obs.push([qs.x, qs.x + 26]); }
              const clear = (a, b) => !obs.some(o => a < o[1] && b > o[0]);
              let lx = sl.x + 2, anchor = 'start';
              if (!(clear(lx, lx + tw) && lx + tw <= mx + mw - 2)) {   // not enough clear room starting here: end the label at the change instead (it usually closes a measure), else step right past the obstacles
                if (clear(sl.x - tw - 2, sl.x) && sl.x - tw >= mx) { lx = sl.x; anchor = 'end'; }
                else if (mx + mw - 2 - tw >= x0 + 4 && clear(mx + mw - 2 - tw, mx + mw - 2)) { lx = mx + mw - 2 - tw; }   // too tight for the label to start at the change: run it back from the bar line (below the staff it can pass under the clef/time signature)
                else { for (let g = 0; g < 40; g++) { const hit = obs.find(o => lx < o[1] && lx + tw > o[0]); if (!hit) break; lx = hit[1] + 2; } if (lx + tw > mx + mw) lx = sl.x + 2; }
              }
              out.push(`<text x="${num(lx)}" y="${num(top + 46)}" class="lbl" text-anchor="${anchor}" style="font-style:italic">${esc(lab)}</text>`);
            } else if (e.type === 'Ending' && k === 0) {
              out.push(`<path d="M${num(mx + 2)},${num(top - 22)} v-9 h${num(mw - 6)}" class="ending"/><text x="${num(mx + 6)}" y="${num(top - 24)}" class="endn">${esc((e.item.f.Endings || '').split(',').join(', '))}.</text>`);
            }
            if (e.kind !== 'chord' && out.length > o0) { const seg = out.splice(o0).join(''); out.push(`<g class="e${e.sid}">${seg}</g>`); }   // wrapped so a selection recolours the object itself
          }
          drawBeamsAndSlurs(placed, top, out, M, st, m === S.to - 1);
          // bar line
          const bx = mx + mw;
          if (st.short) { st.endX = mx + (M.prefH || 0) + 20; drawBar('SectionClose', st.endX, top, out); return; }
          let style = M.bar ? (M.bar.style || 'Single') : null;
          if (M.bar) layout.items.push({ s: st.i, i: M.bar.idx, x: bx, top, sys: si, bar: true });
          const hasMusic = M.els.some(e => e.kind === 'chord');
          if (!M.bar && m === st.ms.length - 1) { const eb = st.s.props.EndingBar || 'Section Close'; style = eb === 'Double' ? 'Double' : eb === 'Single' ? 'Single' : eb.startsWith('Open') ? null : 'SectionClose'; }
          if (style && !(M.bar && M.bar.hidden)) { const o1 = out.length; drawBar(style, bx, top, out); st.endX = bx; if (M.bar) { const seg = out.splice(o1).join(''); out.push(`<g class="e${M.bar.sid}">${seg}</g>`); } } else st.endX = null;
          // connect bars across joined staves
          if (k < vis.length - 1 && joinsNext(k) && (joinsNext(k).includes('ConnectBars') || joinsNext(k).includes('Brace') || joinsNext(k).includes('Bracket')) && style && vis[k + 1].ms[m] && !vis[k + 1].short)
            out.push(line(bx, top + 32, bx, tops[k + 1], 1, 'sl'));
        });
        barXs[m] = { a: mx, b: mx + mw };
        mx += mw;
      }
      vis.forEach(st => {
        if (st.lineSlot === undefined) return;
        let xe = st.lineX1; if (st.short) xe = st.endX; else if (st.endX != null && S.to >= st.ms.length) xe = st.endX;
        let ls = ''; for (let l = 0; l < 5; l++) ls += line(st.lineX0, st.lineTop + l * SP, xe, st.lineTop + l * SP, 1, 'sl');
        out[st.lineSlot] = ls; st.lineSlot = undefined;
      });
      y = bottomY + 20;
    }
    if (SC) {
      const sb = opts.startBar || 1, x1 = layout.systems[0] ? layout.systems[0].x1 : W;
      out.push(`<rect class="ruler" x="0" y="0" width="${W}" height="26"/>`);
      let prevB = layout.systems[0] ? layout.systems[0].x0 : 0;
      barXs.forEach((b, m) => { if (!b) return; out.push(`<line class="rl" x1="${num(b.b)}" y1="0" x2="${num(b.b)}" y2="26"/>`); out.push(`<text class="rn" x="${num((prevB + b.b) / 2)}" y="18" text-anchor="middle">${sb + m}</text>`); prevB = b.b; });
      const lastB = barXs.length ? barXs[barXs.length - 1].b : 0; if (x1 > lastB + 10) out.push(`<text class="rn" x="${num((lastB + x1) / 2)}" y="18" text-anchor="middle">${sb + barXs.length}</text>`);
      layout.scroll = true;
    }
    if (!SC && (info.Copyright1 || info.Copyright2)) {
      out.push(`<text x="${W / 2}" y="${y + 20}" text-anchor="middle" class="copy">${esc(info.Copyright1 || '')}${info.Copyright2 ? ' — ' + esc(info.Copyright2) : ''}</text>`); y += 40;
    }
    const H = y + 20;
    return { layout, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out.join('')}</svg>`, width: W, height: H };
  }

  function drawBar(style, x, top, out) {
    const L = (xx, w) => `<line x1="${num(xx)}" y1="${top}" x2="${num(xx)}" y2="${top + 32}" stroke-width="${w}" class="sl"/>`;
    const dots = (xx) => `<circle cx="${num(xx)}" cy="${top + 12}" r="1.7" class="fill"/><circle cx="${num(xx)}" cy="${top + 20}" r="1.7" class="fill"/>`;
    switch (style) {
      case 'Double': out.push(L(x - 3, 1), L(x, 1)); break;
      case 'SectionClose': out.push(L(x - 4, 1), L(x - 1, 3.2)); break;
      case 'SectionOpen': out.push(L(x - 4, 3.2), L(x - 0.5, 1)); break;
      case 'MasterRepeatClose': case 'LocalRepeatClose': out.push(L(x - 6, 1), L(x - 1, 3.2), dots(x - 11)); break;
      case 'MasterRepeatOpen': case 'LocalRepeatOpen': out.push(L(x - 4, 3.2), L(x - 0.5, 1), dots(x + 5)); break;
      default: out.push(L(x, 1));
    }
  }

  // Draws a chord/rest at x; returns placement info for beams and slurs.
  function drawChord(e, x, top, out, score) {
    const yOf = pos => top + 16 - pos * HP;
    const cls = `n e${e.sid}`;
    const parts = [];
    const glyph = (code, gx, gy, c) => `<text x="${num(gx)}" y="${num(gy)}" class="m${c ? ' ' + c : ''}">${ch(code)}</text>`;
    const line = (x1, y1, x2, y2, w) => `<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}" stroke-width="${w}"/>`;
    const small = e.dur.grace ? 'sm' : '';
    const dotAfter = (gx, pos) => { const p = pos % 2 === 0 ? pos + 1 : pos; return glyph(0x7A, gx, yOf(p), small); };
    const hidden = e.hidden;
    const groups = [];
    const v1 = e.notes.filter(n => n.voice === 1), v2 = e.notes.filter(n => n.voice === 2);
    if (e.type === 'RestChord') { groups.push({ notes: v2, dur: e.dur2 || e.dur, dir: 'down' }); }
    else if (v1.length && v2.length) { groups.push({ notes: v1, dur: e.dur, dir: 'up' }, { notes: v2, dur: e.dur2 || e.dur, dir: 'down' }); }
    else if (e.notes.length) groups.push({ notes: e.notes, dur: e.dur, dir: null });

    // rests (Rest, or RestChord's voice-1 rest)
    if (e.rest || e.type === 'RestChord') {
      const [code, pos] = REST_GLYPH[e.dur.base] || REST_GLYPH['4th'];
      const off = e.type === 'RestChord' ? 4 : 0;
      const o = e.opts.VertOffset ? +e.opts.VertOffset : 0;
      if (!hidden) {
        parts.push(glyph(code, x, yOf(pos + off + o)));
        if (e.dur.dots) parts.push(glyph(0x7A, x + 12, yOf(pos + off + 1 + o)));
      }
    }
    let info = null;
    for (const g of groups) {
      if (!g.notes.length) continue;
      const sorted = g.notes.slice().sort((a, b) => a.pos - b.pos);
      const top_ = sorted[sorted.length - 1].pos, bot = sorted[0].pos;
      let dir = g.dir; const so = e.opts.Stem;
      if (!dir) { if (so === 'Up') dir = 'up'; else if (so === 'Down') dir = 'down'; else { const ext = Math.abs(top_) >= Math.abs(bot) ? top_ : bot; dir = ext > 0 ? 'down' : ext < 0 ? 'up' : 'down'; } }
      const base = g.dur.base;
      const headCode = base === 'Whole' ? 0x69 : base === 'Half' ? 0x6A : 0x6B;
      const hw = base === 'Whole' ? 651 / 2048 * F : HEAD_W;
      // head placement with seconds displaced
      const placedHeads = [];
      const seq = dir === 'up' ? sorted : sorted.slice().reverse();
      let prev = null, prevDisp = false;
      for (const n of seq) {
        const adj = prev !== null && Math.abs(n.pos - prev) === 1 && !prevDisp;
        const disp = adj; prevDisp = disp; prev = n.pos;
        placedHeads.push({ n, hx: x + (disp ? (dir === 'up' ? hw - 1 : -hw + 1) : 0) });
      }
      const accN = sorted.filter(n => n.acc);
      accN.sort((a, b) => b.pos - a.pos);
      accN.forEach((n, i) => {
        const code = { '#': 0x64, 'b': 0x66, 'n': 0x65, 'x': 0x67, 'v': 0x68 }[n.acc];
        const w = { '#': 9, 'b': 7, 'n': 6, 'x': 9, 'v': 13 }[n.acc];
        const shiftCol = i % 2 ? 0 : 0;
        parts.push(glyph(code, x - w - 3 - (n.pos <= (accN[i - 1] ? accN[i - 1].pos : 99) - 6 || i === 0 ? 0 : 9), yOf(n.pos), small));
      });
      for (const ph of placedHeads) {
        const n = ph.n; const o = e.opts.VertOffset && g === groups[0] ? +e.opts.VertOffset : 0;
        const hcode = /x/.test(n.head) ? 0x58 : /d/.test(n.head) ? 0x59 : headCode;
        if (!hidden) parts.push(glyph(hcode, ph.hx, yOf(n.pos + o), small));
        // ledger lines
        if (!hidden && !e.opts.NoLegerLines) {
          if (n.pos >= 6) for (let p = 6; p <= n.pos; p += 2) parts.push(line(ph.hx - 3, yOf(p), ph.hx + hw + 3, yOf(p), 1));
          if (n.pos <= -6) for (let p = -6; p >= n.pos; p -= 2) parts.push(line(ph.hx - 3, yOf(p), ph.hx + hw + 3, yOf(p), 1));
        }
        if (g.dur.dots && !hidden) { const dx = x + hw + 4 + (placedHeads.some(h => h.hx > x) ? hw - 1 : 0); parts.push(dotAfter(dx, n.pos)); if (g.dur.dots > 1) parts.push(dotAfter(dx + 5, n.pos)); }
      }
      // articulations
      const fl = g.dur.flags;
      const artDir = dir === 'up' ? -1 : 1; // opposite the stem: stem up -> below
      const artPos = dir === 'up' ? bot - 2 : top_ + 2;
      const artY = (p) => yOf(Math.abs(p) < 4 ? (dir === 'up' ? Math.min(p, -5) : Math.max(p, 5)) : p);
      let art = dir === 'up' ? bot - 2 : top_ + 2; if (art % 2 === 0 && Math.abs(art) <= 4) art += dir === 'up' ? -1 : 1;
      if (!hidden) {
        if (fl.has('Staccato')) { parts.push(glyph(0x7A, x + hw / 2 - 1.2, yOf(art), small)); art += dir === 'up' ? -2 : 2; }
        if (fl.has('Accent')) { parts.push(glyph(0x41, x + hw / 2 - 4.7, yOf(art), small)); art += dir === 'up' ? -2 : 2; }
        if (fl.has('Tenuto')) { parts.push(glyph(0x43, x + hw / 2 - 5.4, yOf(art), small)); }
      }
      // stem
      const hasStem = base !== 'Whole' && !hidden;
      let stemX = dir === 'up' ? x + HEAD_W - 0.8 + (placedHeads.some(h => h.hx > x) ? HEAD_W - 1 : 0) : x + 0.8 - (placedHeads.some(h => h.hx < x) ? HEAD_W - 1 : 0);
      if (dir === 'up') stemX = x + HEAD_W - 0.9; else stemX = x + 0.9;
      const len = (e.dur.grace ? 22 : 28) + ((g.dur.beams > 2) ? (g.dur.beams - 2) * 4 : 0);
      let yA = yOf(dir === 'up' ? bot : top_), yB = dir === 'up' ? yOf(top_) - len : yOf(bot) + len;
      if (dir === 'up' && yB > top + 16) yB = top + 16; if (dir === 'down' && yB < top + 16) yB = top + 16;
      const rec = { e, g, dir, x, stemX, yA, yB, hasStem, beams: g.dur.beams, tie: sorted.some(n => n.tie), slur: g.dur.flags.has('Slur'), topY: yOf(top_), botY: yOf(bot), beamTag: e.opts.Beam, triplet: g.dur.triplet, rid: e.rid, parts, small };
      if (!info) info = rec; else info.second = rec;
      if (hasStem) parts.push(`<line class="stem" x1="${num(stemX)}" y1="${num(yA)}" x2="${num(stemX)}" y2="${num(yB)}" stroke-width="1.2" data-s="${num(stemX)}"/>`);
      rec.stemIdx = parts.length - 1;
    }
    out.push(`<g class="${cls}" data-t="${e.t}">`); const startIdx = out.length;
    for (const p of parts) out.push(p);
    out.push('</g>');
    if (info) { info.outStart = startIdx; info.outEnd = out.length - 1; }
    return info ? Object.assign(info, { _out: out }) : null;
  }

  function drawBeamsAndSlurs(placed, top, out, M, st, lastInSystem) {
    const flagged = new Set();
    // beams: First .. End runs
    let run = null;
    const closeRun = () => {
      if (!run || run.length < 2) { run = null; return; }
      const dir = run.dirs;
      const x0 = run[0].stemX, x1 = run[run.length - 1].stemX;
      const tip = r => r.yB; let t0 = tip(run[0]), t1 = tip(run[run.length - 1]);
      const slope = Math.max(-10, Math.min(10, (t1 - t0) * 0.6));
      const mid = (t0 + t1) / 2;
      let b0 = mid - slope / 2;
      // ensure every stem is at least 20px long
      const up = run[0].dir === 'up';
      const at = (x) => b0 + slope * (x - x0) / Math.max(1, x1 - x0);
      let adj = 0;
      for (const r of run) { const yb = at(r.stemX); const need = up ? (r.yA - 20) : (r.yA + 20); if (up && yb > need) adj = Math.min(adj, need - yb); if (!up && yb < need) adj = Math.max(adj, need - yb); }
      b0 += adj;
      const maxB = Math.max(...run.map(r => r.beams));
      const yy = x => b0 + slope * (x - x0) / Math.max(1, x1 - x0);
      let svg = '';
      for (const r of run) { r.yB = yy(r.stemX); r.parts[r.stemIdx] = `<line class="stem" x1="${num(r.stemX)}" y1="${num(r.yA)}" x2="${num(r.stemX)}" y2="${num(r.yB)}" stroke-width="1.2"/>`; }
      const th = 4, gap = 6, sgn = up ? 1 : -1;
      const poly = (xa, xb, lvl) => { const ya = yy(xa) + sgn * lvl * gap, yb = yy(xb) + sgn * lvl * gap; return `<polygon points="${num(xa - 0.6)},${num(ya)} ${num(xb + 0.6)},${num(yb)} ${num(xb + 0.6)},${num(yb + sgn * th)} ${num(xa - 0.6)},${num(ya + sgn * th)}" class="fill"/>`; };
      svg += poly(x0, x1, 0);
      for (let lvl = 1; lvl < maxB; lvl++) {
        let i = 0;
        while (i < run.length) {
          if (run[i].beams > lvl) { let j = i; while (j + 1 < run.length && run[j + 1].beams > lvl) j++;
            if (j > i) svg += poly(run[i].stemX, run[j].stemX, lvl);
            else { const sx = run[i].stemX; const toward = i === 0 || (i + 1 < run.length && run[i + 1].beams <= lvl && i > 0 && false) ? 1 : (i === run.length - 1 ? -1 : 1); svg += poly(Math.min(sx, sx + toward * 8), Math.max(sx, sx + toward * 8), lvl); }
            i = j + 1; } else i++;
        }
      }
      // triplet number
      if (run.every(r => r.triplet) && run.length >= 3 || run.some(r => r.triplet === 'First')) {
        const tx = (x0 + x1) / 2; const ty = up ? yy(tx) - 6 - (maxB - 1) * gap : yy(tx) + 14 + (maxB - 1) * gap;
        svg += `<text x="${num(tx - 3)}" y="${num(ty)}" class="m" style="font-size:22px">${String.fromCharCode(0xF073)}</text>`;
      }
      // put beam svg into the first element's group
      run[0].parts.push(svg);
      run.forEach(r => flagged.add(r)); run = null;
    };
    for (const p of placed) {
      if (!p.hasStem) { closeRun(); continue; }
      const tag = p.beamTag === true ? 'Mid' : p.beamTag;
      if (tag === 'First') { closeRun(); run = [p]; }
      else if ((tag === 'Mid' || tag === 'End') && run) { run.push(p); if (tag === 'End') closeRun(); }
      else { closeRun(); }
    }
    closeRun();
    // flags for unbeamed notes
    for (const p of placed) {
      if (!p.hasStem || flagged.has(p) || !p.beams) continue;
      const lvl = Math.min(p.beams, 4);
      if (p.dir === 'up') p.parts.push(`<text x="${num(p.stemX - 0.6)}" y="${num(p.yB + FLAG_UP_TOP)}" class="m${p.small ? ' sm' : ''}">${ch(FLAG_UP[lvl])}</text>`);
      else p.parts.push(`<text x="${num(p.stemX - 0.6)}" y="${num(p.yB)}" class="m${p.small ? ' sm' : ''}">${ch(FLAG_DN[lvl])}</text>`);
    }
    // triplet marks for unbeamed
    for (const p of placed) {
      if (p.triplet === 'First' && !flagged.has(p)) {
        const idx = placed.indexOf(p); const q = placed[idx + 2] || placed[placed.length - 1];
        const tx = (p.x + q.x) / 2 + 3, up = p.dir === 'up';
        p.parts.push(`<text x="${num(tx)}" y="${num(up ? Math.min(p.yB, q.yB) - 6 : Math.max(p.yB, q.yB) + 14)}" class="m" style="font-size:22px">${String.fromCharCode(0xF073)}</text>`);
      }
    }
    // ties and slurs: arcs to the next placed chord (carried across barlines within a system)
    const arcTo = (p, nx, x2) => {
      const x1 = p.x + HEAD_W / 2; x2 = x2 === undefined ? nx.x + HEAD_W / 2 : x2;
      const below = p.dir === 'up';
      const y1 = (below ? p.botY + 5 : p.topY - 5), y2 = nx ? (below ? nx.botY + 5 : nx.topY - 5) : y1;
      const c = below ? 6 : -6;
      return `<path d="M${num(x1)},${num(y1)} Q${num((x1 + x2) / 2)},${num((y1 + y2) / 2 + c * 1.8)} ${num(x2)},${num(y2)}" class="arc"/>`;
    };
    if (st && st._carry && placed.length) { out.push(arcTo(st._carry, placed[0])); }
    if (st) st._carry = null;
    for (let i = 0; i < placed.length; i++) {
      const p = placed[i], nx = placed[i + 1];
      if (!(p.tie || p.slur)) continue;
      if (!nx && st && !lastInSystem) { st._carry = p; continue; }
      const x1 = p.x + HEAD_W / 2, x2 = nx ? nx.x + HEAD_W / 2 : p.x + 40;
      const below = p.dir === 'up';
      const y1 = (below ? p.botY + 5 : p.topY - 5), y2 = nx ? (below ? nx.botY + 5 : nx.topY - 5) : y1;
      const c = below ? 6 : -6;
      p.parts.push(`<path d="M${num(x1)},${num(y1)} Q${num((x1 + x2) / 2)},${num((y1 + y2) / 2 + c * 1.8)} ${num(x2)},${num(y2)}" class="arc"/>`);
    }
    // rewrite groups in out (parts arrays are shared references already written) -> patch
    for (const p of placed) { out.splice(p.outStart, p.outEnd - p.outStart, ...p.parts); shiftAfter(placed, p, p.parts.length - (p.outEnd - p.outStart)); }
  }
  function shiftAfter(placed, p, delta) { if (!delta) return; let seen = false; for (const q of placed) { if (q === p) { seen = true; q.outEnd += delta; continue; } if (seen) { q.outStart += delta; q.outEnd += delta; } } }

  const api = { render, F, SP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NWCRender = api;
})(typeof self !== 'undefined' ? self : this);
