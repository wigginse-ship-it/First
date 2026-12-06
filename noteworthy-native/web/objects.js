/* Notation object schemas: one definition drives both Insert-X dialogs and Edit>Properties.
   Field names/values follow the nwctxt format (see nwc2api.chm and the program's own selector palettes). */
(function (root) {
  'use strict';
  const D = NWCDlg, NWC = root.NWC;
  const GMTREE = () => (root.NWC_ITREES && root.NWC_ITREES['General Midi']) || [];
  const MPCS = ['tempo', 'vol', 'pan', 'bc', 'pitch', 'mod', 'foot', 'portamento', 'datamsb', 'bal', 'exp', 'fx1', 'fx2', 'reverb', 'tremolo', 'chorus', 'detune', 'phaser'];
  const MPCL = { tempo: 'Tempo', vol: 'Volume', pan: 'Pan', bc: 'Breath control', pitch: 'Pitch bend', mod: 'Modulation', foot: 'Foot control', portamento: 'Portamento', datamsb: 'Data entry', bal: 'Balance', exp: 'Expression', fx1: 'Effects 1', fx2: 'Effects 2', reverb: 'Reverb', tremolo: 'Tremolo', chorus: 'Chorus', detune: 'Detune', phaser: 'Phaser' };
  const FONTS = ['StaffSymbols', 'StaffCueSymbols', 'StaffItalic', 'StaffBold', 'StaffLyric', 'PageTitleText', 'PageText', 'PageSmallText', 'User1', 'User2', 'User3', 'User4', 'User5', 'User6'];
  const f = (k, label, type, extra) => Object.assign({ k, label, type: type || 'text' }, extra || {});
  const sel = (k, label, opts, extra) => f(k, label, 'select', Object.assign({ opts }, extra));
  const POS = (def) => f('Pos', 'Staff position (half-spaces, 0 = centre)', 'number', { def: String(def), tab: 'Placement' });
  const PLACE = [POS(8), f('Wide', 'Preserve width', 'check', { tab: 'Placement' }), sel('Justify', 'Justification', ['', 'Left', 'Center', 'Right'], { tab: 'Placement', omit: '' }), sel('Placement', 'Placement', ['', 'BestFit', 'BestFitForward', 'AsStaffSignature', 'AtNextNote'], { tab: 'Placement', omit: '' })];
  const VIS = [sel('Visibility', 'Show on printed page', ['Default', 'Always', 'TopStaff', 'SingleStaff', 'MultiStaff', 'Never'], { tab: 'Visibility', omit: 'Default' }), sel('Color', 'Item color', ['Default', 'Highlight 1', 'Highlight 2', 'Highlight 3', 'Highlight 4', 'Highlight 5', 'Highlight 6', 'Highlight 7'], { tab: 'Visibility', omit: 'Default', numeric: true })];
  const OBJ = {
    Clef: { title: 'Clef', fields: [sel('Type', 'Clef', ['Treble', 'Bass', 'Alto', 'Tenor', 'Percussion'], { def: 'Treble' }), sel('OctaveShift', 'Octave shift', ['None', 'Octave Up', 'Octave Down'], { omit: 'None' })], vis: true },
    Key: { title: 'Key Signature', fields: [sel('Preset', 'Key', ['(custom)'].concat(['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'A#m', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm', 'Abm']), { virtual: true }), f('Signature', 'Accidentals (e.g. Bb,Eb)', 'text', { def: 'C' }), sel('Tonic', 'Tonic', ['C', 'D', 'E', 'F', 'G', 'A', 'B'], { def: 'C' })], vis: true, special: 'key' },
    TimeSig: { title: 'Time Signature', fields: [f('Beats', 'Beats per measure', 'number', { def: '4', virtual: true }), sel('BeatVal', 'Value of beat', ['1', '2', '4', '8', '16', '32'], { def: '4', virtual: true }), sel('Style', 'Style', ['Standard', 'Common time', 'Alla breve'], { def: 'Standard', virtual: true })], special: 'time', vis: true },
    Bar: { title: 'Bar Line', fields: [sel('Style', 'Style', ['Single', 'Double', 'SectionOpen', 'SectionClose', 'MasterRepeatOpen', 'MasterRepeatClose', 'LocalRepeatOpen', 'LocalRepeatClose', 'Transparent', 'BrokenSingle', 'BrokenDouble'], { def: 'Single', omit: 'Single' }), f('Repeat', 'Repeat count (local repeats)', 'number', { omit: '' })], vis: true },
    Ending: { title: 'Special Ending', fields: [f('Endings', 'Endings (comma list: 1,2,3,…  D = default D.S./D.C.)', 'text', { def: '1' }), f('ClosedBracket', 'Closed bracket', 'check')], vis: true },
    Instrument: { title: 'Instrument Change', fields: [f('Name', 'Name', 'text', { q: true, def: '' }), f('Patch', 'MIDI patch (0-127)', 'number', { def: '0' }), f('Bank', 'Bank select  MSB,LSB', 'text', { def: '0,0', omit: '0,0' }), f('Trans', 'Transposition (semitones)', 'number', { def: '0' }), f('DynVel', 'Default dynamic velocities (8 values)', 'text', { def: '10,30,45,60,75,92,108,127' })], place: [POS(13)], vis: true, special: 'instr' },
    Tempo: { title: 'Tempo', fields: [f('Tempo', 'Tempo (beats per minute)', 'number', { def: '100' }), sel('Base', 'Base', ['Eighth', 'Eighth Dotted', 'Quarter', 'Quarter Dotted', 'Half', 'Half Dotted'], { def: 'Quarter', omit: 'Quarter' }), f('Text', 'Optional text expression', 'text', { q: true, omit: '' })], place: [POS(8)], vis: true },
    Dynamic: { title: 'Dynamic', fields: [sel('Style', 'Dynamic', ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'], { def: 'mf' }), f('Velocity', 'Override velocity (blank = default)', 'number', { opt: true, omit: '' }), f('Volume', 'Override channel volume (blank = none)', 'number', { opt: true, omit: '' })], place: [POS(-8)], vis: true, special: 'dyn' },
    DynamicVariance: { title: 'Dynamic Variance', fields: [sel('Style', 'Style', ['Crescendo', 'Decrescendo', 'Diminuendo', 'Rinforzando', 'Sforzando'], { def: 'Crescendo' })], place: [POS(-8)], vis: true },
    Flow: { title: 'Flow Direction', fields: [sel('Style', 'Direction', ['Coda', 'Segno', 'Fine', 'ToCoda', 'DaCapo', 'DCalCoda', 'DCalFine', 'DalSegno', 'DSalCoda', 'DSalFine'], { def: 'Coda' })], place: [POS(8)], vis: true },
    PerformanceStyle: { title: 'Performance Style', fields: [sel('Style', 'Style', ['Ad Libitum', 'Animato', 'Cantabile', 'Con brio', 'Dolce', 'Espressivo', 'Grazioso', 'Legato', 'Maestoso', 'Marcato', 'Meno mosso', 'Poco a poco', 'Più mosso', 'Semplice', 'Simile', 'Solo', 'Sostenuto', 'Sotto Voce', 'Staccato', 'Subito', 'Tenuto', 'Tutti', 'Volta Subito'], { def: 'Legato' })], place: [POS(-8)], vis: true },
    SustainPedal: { title: 'Sustain Pedal', fields: [sel('Status', 'Pedal', ['Down', 'Released'], { def: 'Down', omit: 'Down' })], place: [POS(-14)], vis: true },
    TempoVariance: { title: 'Tempo Variance', fields: [sel('Style', 'Style', ['Breath Mark', 'Caesura', 'Fermata', 'Accelerando', 'Allargando', 'Rallentando', 'Ritardando', 'Ritenuto', 'Rubato', 'Stringendo'], { def: 'Fermata' }), f('Pause', 'Pause (seconds, fermata/caesura)', 'number', { def: '0' })], place: [POS(6)], vis: true },
    Text: { title: 'Text Expression', fields: [f('Text', 'Text', 'text', { q: true, def: '' }), sel('Font', 'Font', FONTS, { def: 'StaffItalic' })], place: [POS(8)], vis: true },
    RestMultiBar: { title: 'Multi-measure Rest', fields: [f('NumBars', 'Number of bars', 'number', { def: '4' }), f('PrintOnce', 'Print once', 'check'), sel('WhenHidden', 'When hidden', ['ShowBars,ShowRests', 'ShowBars', 'ShowRests', 'Nothing'], { def: 'ShowBars,ShowRests' })], vis: true },
    Spacer: { title: 'Spacer', fields: [f('Width', 'Width', 'number', { def: '20' })], vis: true },
    Boundary: { title: 'Boundary Change', fields: [sel('Style', 'Style', ['Collapse', 'EndCollapse', 'Gap', 'NewSystem'], { def: 'NewSystem' }), f('Width', 'Gap width', 'number', { def: '200', omit: '' }), f('NewPage', 'Start a new page', 'check')], vis: true },
    MPC: { title: 'Multi-point Controller', fields: [sel('Controller', 'Controller', MPCS.map(c => ({ v: c, l: MPCL[c] })), { def: 'vol' }), sel('Style', 'Style', ['Absolute', 'Linear Sweep'], { def: 'Absolute' }), sel('TimeRes', 'Time resolution', ['Whole', 'Half', 'Quarter', 'Eighth', 'Sixteenth', 'Thirty-second', 'Sixty-fourth'], { def: 'Quarter' }), f('SweepRes', 'Sweep resolution', 'number', { def: '1' }),
      ...[1, 2, 3, 4].flatMap(n => [f('T' + n, 'Point ' + n + ' time offset', 'number', { def: String((n - 1) * 4), virtual: true }), f('V' + n, 'Point ' + n + ' value', 'number', { def: '64', virtual: true })].concat(n > 1 ? [f('E' + n, 'Enable point ' + n, 'check', { virtual: true })] : []))], place: [POS(12), f('Wide', 'Preserve width', 'check', { tab: 'Placement' })], vis: true, special: 'mpc' },
  };
  const unq = s => String(s || '').replace(/^"|"$/g, '').replace(/\\"/g, '"').replace(/\\\\/g, '\\').replace(/\\n/g, '\n');
  const quote = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  const COLORS = ['Default', 'Highlight 1', 'Highlight 2', 'Highlight 3', 'Highlight 4', 'Highlight 5', 'Highlight 6', 'Highlight 7'];

  function fieldsFor(type) { const o = OBJ[type]; const place = o.place || []; return { obj: o.fields, place: place.length ? place.concat(PLACE.slice(place.length === 1 ? 1 : 2)) : [], vis: o.vis ? VIS : [] }; }
  function toFormField(fd, values) {
    const o = Object.assign({}, fd); const key = fd.k; const v = values[key];
    const val = v === undefined ? (fd.def === undefined ? '' : fd.def) : v;
    const opts = fd.opts ? fd.opts.map(x => typeof x === 'object' ? x : { v: x, l: x === '' ? '(default)' : x }) : null;
    return { key, label: fd.label, type: fd.type === 'number' ? 'number' : fd.type, options: opts, value: fd.type === 'check' ? (val === true || val === 'Y') : val };
  }
  // read existing item into form values
  function valuesFromLine(type, line) {
    const r = NWC.rawFields(line), v = {}, o = OBJ[type];
    for (const k of r.keys) v[k] = r.vals[k];
    const all = fieldsFor(type); [...all.obj, ...all.place, ...all.vis].forEach(fd => { if (fd.q && v[fd.k] !== undefined) v[fd.k] = unq(v[fd.k]); if (fd.type === 'check') v[fd.k] = v[fd.k] === 'Y' || v[fd.k] === ''; });
    if (v.Color !== undefined && /^\d+$/.test(v.Color)) v.Color = COLORS[+v.Color] || 'Default';
    if (type === 'TimeSig') { const s = v.Signature || '4/4'; if (s === 'Common') { v.Style = 'Common time'; v.Beats = 4; v.BeatVal = 4; } else if (s === 'AllaBreve') { v.Style = 'Alla breve'; v.Beats = 2; v.BeatVal = 2; } else { const m = /^(\d+)\/(\d+)$/.exec(s) || [0, 4, 4]; v.Beats = m[1]; v.BeatVal = m[2]; v.Style = 'Standard'; } }
    if (type === 'MPC') [1, 2, 3, 4].forEach(n => { const p = (v['Pt' + n] || '').split(','); if (v['Pt' + n] !== undefined) { v['T' + n] = p[0]; v['V' + n] = p[1]; if (n > 1) v['E' + n] = true; } });
    return v;
  }
  function lineFromValues(type, v, base) { // base: existing raw fields to preserve unknown keys
    const all = fieldsFor(type); const flds = [...all.obj, ...all.place, ...all.vis]; const r = base ? NWC.rawFields(base) : { type, keys: [], vals: {} }; r.type = type;
    const set = (k, val) => { if (val === null || val === undefined) { r.keys = r.keys.filter(x => x !== k); delete r.vals[k]; } else { if (!(k in r.vals)) r.keys.push(k); r.vals[k] = val; } };
    for (const fd of flds) {
      if (fd.virtual) continue; let val = v[fd.k];
      if (fd.type === 'check') { set(fd.k, val ? 'Y' : null); continue; }
      if (val === undefined || val === null) continue; val = String(val);
      if (fd.k === 'Color') { const i = COLORS.indexOf(val); set('Color', i > 0 ? String(i) : null); continue; }
      if (val === (fd.omit !== undefined ? fd.omit : '\u0000') || (fd.omit === undefined && val === '' && !fd.q) ) { if (fd.omit !== undefined || val === '') { set(fd.k, null); continue; } }
      if (val === '' && fd.omit !== undefined && !fd.q) { set(fd.k, null); continue; }
      if (fd.k === 'Pos' && val === '') { set('Pos', null); continue; }
      set(fd.k, fd.q ? quote(val) : val);
    }
    if (type === 'Key') { const m = /^([A-G])/.exec(v.Tonic || 'C'); set('Tonic', m ? m[1] : 'C'); }
    if (type === 'TimeSig') { let s; if (v.Style === 'Common time') s = 'Common'; else if (v.Style === 'Alla breve') s = 'AllaBreve'; else s = (+v.Beats || 4) + '/' + (v.BeatVal || 4); set('Signature', s); }
    if (type === 'MPC') { [1, 2, 3, 4].forEach(n => { if (n === 1 || v['E' + n]) set('Pt' + n, (v['T' + n] || 0) + ',' + (v['V' + n] || 0)); else set('Pt' + n, null); }); }
    if (type === 'Dynamic') { for (const k of ['Velocity', 'Volume']) set(k, null); const o = []; if (v.Volume !== '' && v.Volume !== undefined) o.push('Volume=' + v.Volume); if (v.Velocity !== '' && v.Velocity !== undefined) o.push('Velocity=' + v.Velocity); if (o.length) set('Opts', o.join(',')); }
    // key order: type-specific first is fine
    return NWC.buildLine(r);
  }
  // Open the dialog; resolves with the new line (or null)
  async function dialog(type, existingLine, preset, title) {
    const o = OBJ[type]; const all = fieldsFor(type);
    const values = existingLine ? valuesFromLine(type, existingLine) : Object.assign({}, preset || {});
    if (type === 'Dynamic' && existingLine) { const op = NWC.rawFields(existingLine).vals.Opts || ''; op.split(',').forEach(x => { const [k, val] = x.split('='); if (k === 'Velocity' || k === 'Volume') values[k] = val; }); }
    if (type === 'Key' && existingLine) { values.Preset = '(custom)'; }
    const tabs = [{ title: o.title, fields: all.obj.map(fd => toFormField(fd, values)) }];
    if (all.place.length) tabs.push({ title: 'Placement', fields: all.place.map(fd => toFormField(fd, values)) });
    if (all.vis.length) tabs.push({ title: 'Visibility', fields: all.vis.map(fd => toFormField(fd, values)) });
    // special wiring
    const wire = () => {
      if (type === 'Key') { const p = tabs[0].fields.find(x => x.key === 'Preset'); p.onchange = inp => { const hit = (root.NWC_PAL.key || []).find(e => e.l === inp.value); if (!hit) return; const r = NWC.rawFields(hit.lines[0]); const body = inp.closest('.d-body'); body.querySelector('[data-k=Signature]').value = r.vals.Signature; body.querySelector('[data-k=Tonic]').value = r.vals.Tonic; }; }
      if (type === 'Instrument') { const tree = GMTREE(); const opts = [{ v: '', l: '(choose predefined…)' }].concat(tree.flatMap(g => g.i.map(([n, v]) => ({ v: n + '|' + v, l: g.g + ' › ' + n })))); tabs[0].fields.unshift({ key: 'Predef', label: 'Predefined instrument', type: 'select', options: opts, value: (opts.find(o => o.v && o.v.split('|')[0] === values.Name && o.v.split('|')[1] === String(values.Patch)) || opts.find(o => o.v && o.v.split('|')[1] === String(values.Patch)) || { v: '' }).v, virtualField: true, onchange: inp => { if (!inp.value) return; const [n, v] = inp.value.split('|'); const b = inp.closest('.d-body'); b.querySelector('[data-k=Name]').value = n; b.querySelector('[data-k=Patch]').value = v; } }); }
    };
    wire();
    const res = await D.form((existingLine ? '' : 'Insert ') + (title || o.title) + (existingLine ? ' Properties' : ''), { tabs }, { width: 460 });
    if (!res) return null;
    return lineFromValues(type, res, existingLine);
  }
  // Note / rest property dialog; edits several items at once via "no change" entries
  const NOTE_FLAGS = ['Staccato', 'Staccatissimo', 'Tenuto', 'Accent', 'Marcato', 'Slur', 'Grace'];
  async function noteDialog(lines) {
    const rs = lines.map(l => NWC.rawFields(l)); const first = rs[0]; const multi = rs.length > 1;
    const dur = r => (r.vals.Dur || '').split(',').filter(Boolean), opts = r => (r.vals.Opts || '').split(',').filter(Boolean);
    const same = fn => { const v = fn(rs[0]); return rs.every(r => fn(r) === v) ? v : null; };
    const tri = fn => { const v = same(r => fn(r) ? 'on' : 'off'); return multi && v === null ? '' : (v || ''); };
    const triOpts = multi ? [{ v: '', l: '(no change)' }, { v: 'on', l: 'On' }, { v: 'off', l: 'Off' }] : [{ v: 'off', l: 'Off' }, { v: 'on', l: 'On' }];
    const BASE = ['Whole', 'Half', '4th', '8th', '16th', '32nd', '64th'];
    const optOf = (r, name) => { const x = opts(r).find(o => o === name || o.startsWith(name + '=')); return x ? (x.includes('=') ? x.split('=')[1] : 'on') : ''; };
    const fields = [
      { key: 'base', label: 'Duration', type: 'select', options: (multi ? [{ v: '', l: '(no change)' }] : []).concat(BASE.map(b => ({ v: b, l: b }))), value: same(r => dur(r).find(x => BASE.includes(x))) || '' },
      { key: 'dots', label: 'Dots', type: 'select', options: (multi ? [{ v: '', l: '(no change)' }] : []).concat([{ v: '0', l: 'None' }, { v: '1', l: 'Dotted' }, { v: '2', l: 'Double dotted' }]), value: same(r => dur(r).includes('DblDotted') ? '2' : dur(r).includes('Dotted') ? '1' : '0') || '' },
      ...NOTE_FLAGS.map(fl => ({ key: 'fl_' + fl, label: fl, type: 'select', options: triOpts, value: tri(r => dur(r).includes(fl)) })),
      { key: 'stem', label: 'Stem', type: 'select', options: (multi ? [{ v: '*', l: '(no change)' }] : []).concat([{ v: '', l: 'Auto' }, { v: 'Up', l: 'Up' }, { v: 'Down', l: 'Down' }]), value: multi ? '*' : optOf(first, 'Stem') === 'on' ? '' : optOf(first, 'Stem') },
      { key: 'muted', label: 'Muted (not played)', type: 'select', options: triOpts, value: tri(r => opts(r).includes('Muted')) },
      { key: 'lyric', label: 'Lyric syllable', type: 'select', options: (multi ? [{ v: '*', l: '(no change)' }] : []).concat([{ v: '', l: 'Default' }, { v: 'Always', l: 'Always' }, { v: 'Never', l: 'Never' }]), value: multi ? '*' : (optOf(first, 'Lyric') === 'on' ? '' : optOf(first, 'Lyric')) },
      { key: 'nolegger', label: 'No leger lines', type: 'select', options: triOpts, value: tri(r => opts(r).includes('NoLegerLines')) },
      { key: 'onstem', label: 'Articulations on stem', type: 'select', options: triOpts, value: tri(r => opts(r).includes('ArticulationsOnStem')) },
    ];
    const res = await D.form(multi ? 'Notation Properties (' + rs.length + ' items)' : 'Note Properties', fields, { width: 400 });
    if (!res) return null;
    return rs.map(r => {
      let d = dur(r);
      if (res.base) { const i = d.findIndex(x => BASE.includes(x)); if (i >= 0) d[i] = res.base; else d.unshift(res.base); }
      if (res.dots !== '') { d = d.filter(x => x !== 'Dotted' && x !== 'DblDotted'); if (res.dots === '1') d.push('Dotted'); if (res.dots === '2') d.push('DblDotted'); }
      for (const fl of NOTE_FLAGS) { const v = res['fl_' + fl]; if (v === '') continue; d = d.filter(x => x !== fl); if (v === 'on') d.push(fl); }
      let o = opts(r);
      const setOpt = (name, val) => { o = o.filter(x => x !== name && !x.startsWith(name + '=')); if (val) o.push(val === true ? name : name + '=' + val); };
      if (res.stem !== '*') setOpt('Stem', res.stem || null);
      if (res.lyric !== '*') setOpt('Lyric', res.lyric || null);
      for (const [k, name] of [['muted', 'Muted'], ['nolegger', 'NoLegerLines'], ['onstem', 'ArticulationsOnStem']]) if (res[k] !== '') setOpt(name, res[k] === 'on');
      if (d.length) { if (!('Dur' in r.vals)) r.keys.unshift('Dur'); r.vals.Dur = d.join(','); }
      if (o.length) { if (!('Opts' in r.vals)) r.keys.push('Opts'); r.vals.Opts = o.join(','); } else { r.keys = r.keys.filter(k => k !== 'Opts'); delete r.vals.Opts; }
      return NWC.buildLine(r);
    });
  }
  root.NWCObj = { OBJ, dialog, noteDialog, valuesFromLine, lineFromValues, MPCL, unq, quote, hasSchema: t => !!OBJ[t] };
})(self);
