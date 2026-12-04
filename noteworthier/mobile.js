/* Noteworthier mobile / desktop-shell layer: on-screen key pad, tap-to-enter that survives scrolling,
   pinch zoom, PWA install + file handling, and the hook the Mac app uses to open files. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const coarse = matchMedia('(pointer: coarse)').matches || innerWidth <= 860;
  const store = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) { } } };
  const press = (k, o = {}) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...o }));

  /* ---------- key pad ---------- */
  let chord = false;
  const pad = document.createElement('div'); pad.id = 'pad'; pad.setAttribute('role', 'toolbar'); pad.setAttribute('aria-label', 'Note entry keys');
  const rows = [
    ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(l => ({ t: l, cls: 'ltr', id: 'k' + l, f: () => press(l.toLowerCase(), chord ? { shiftKey: true } : {}), title: 'Enter ' + l })),
    [
      { t: 'Rest', cls: 'sm', f: () => press('r') }, { t: 'Bar', cls: 'sm', f: () => press('/') },
      { t: 'Chord', cls: 'sm', id: 'kChord', toggle: true, f: b => { chord = !chord; b.classList.toggle('on', chord); } },
      { t: '◀', rep: 1, f: () => press('ArrowLeft') }, { t: '▶', rep: 1, f: () => press('ArrowRight') },
      { t: '▲', rep: 1, f: () => press('ArrowUp') }, { t: '▼', rep: 1, f: () => press('ArrowDown') },
    ],
    [
      { t: '8va▲', cls: 'sm', f: () => press('ArrowUp', { shiftKey: true }) }, { t: '8va▼', cls: 'sm', f: () => press('ArrowDown', { shiftKey: true }) },
      { t: 'Bar◀', cls: 'sm', rep: 1, f: () => press('ArrowLeft', { altKey: true }) }, { t: 'Bar▶', cls: 'sm', rep: 1, f: () => press('ArrowRight', { altKey: true }) },
      { t: 'Staff▲', cls: 'sm', f: () => press('Tab', { shiftKey: true }) }, { t: 'Staff▼', cls: 'sm', f: () => press('Tab') },
      { t: '⌫', rep: 1, f: () => press('Backspace') }, { t: 'Del', cls: 'sm', rep: 1, f: () => press('Delete') },
    ],
    [
      { t: 'Undo', cls: 'sm', rep: 1, f: () => $('bUndo').click() }, { t: 'Redo', cls: 'sm', rep: 1, f: () => $('bRedo').click() },
      { t: 'Copy', cls: 'sm', f: () => press('c', { ctrlKey: true }) }, { t: 'Cut', cls: 'sm', f: () => press('x', { ctrlKey: true }) }, { t: 'Paste', cls: 'sm', f: () => press('v', { ctrlKey: true }) },
      { t: 'Select', cls: 'sm', id: 'kSel', toggle: true, f: b => { sel = !sel; b.classList.toggle('on', sel); } },
      { t: '▶ Play', cls: 'sm go', id: 'kPlay', f: () => $('bPlay').click() },
    ],
  ];
  let sel = false; // when on, ◀ ▶ extend the selection (Shift+arrow)
  const hold = { t: 0, i: 0 };
  const stopHold = () => { clearTimeout(hold.t); clearInterval(hold.i); };
  rows.forEach(r => {
    const row = document.createElement('div'); row.className = 'pr';
    r.forEach(k => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pk ' + (k.cls || ''); b.textContent = k.t; if (k.id) b.id = k.id; if (k.title) b.title = k.title;
      b.setAttribute('aria-label', k.title || k.t);
      const fire = () => {
        if (sel && /^[◀▶]$/.test(k.t)) press(k.t === '◀' ? 'ArrowLeft' : 'ArrowRight', { shiftKey: true }); else k.f(b);
      };
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); fire(); if (k.rep) { stopHold(); hold.t = setTimeout(() => { hold.i = setInterval(fire, 70); }, 420); } });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, stopHold));
      b.addEventListener('contextmenu', e => e.preventDefault());
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); fire(); } });
      row.appendChild(b);
    });
    pad.appendChild(row);
  });
  const foot = document.querySelector('.foot'); foot.parentNode.insertBefore(pad, foot);
  const setPad = on => { document.body.classList.toggle('pad-on', on); store.set('nwpad', on ? '1' : '0'); const t = $('bPad'); if (t) t.classList.toggle('on', on); window.dispatchEvent(new Event('resize')); };
  const pb = document.createElement('button'); pb.className = 'btn'; pb.id = 'bPad'; pb.textContent = 'Keys pad'; pb.title = 'On-screen note entry keys';
  pb.onclick = () => setPad(!document.body.classList.contains('pad-on'));
  $('bParts').parentNode.insertBefore(pb, $('bParts'));
  const saved = store.get('nwpad'); setPad(saved === null ? coarse : saved === '1');
  // play button mirrors playback state
  new MutationObserver(() => { const p = $('bPlay'), k = $('kPlay'); const on = p.classList.contains('on'); k.classList.toggle('on', on); k.textContent = on ? '■ Stop' : '▶ Play'; }).observe($('bPlay'), { attributes: true, attributeFilter: ['class'] });

  /* ---------- touch: a tap enters/selects, a drag scrolls ---------- */
  const score = $('score');
  score.setPointerCapture = () => { };           // synthetic taps have no real pointer to capture
  let tap = null;
  const ptSynth = (type, t) => new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'mouse', pointerId: 1, button: 0, buttons: type === 'pointerdown' ? 1 : 0, isPrimary: true, clientX: t.x, clientY: t.y });
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !score.contains(e.target)) return;
    tap = tap ? null : { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, ok: true };
  }, true);
  document.addEventListener('pointermove', e => { if (tap && e.pointerId === tap.id && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 9) tap.ok = false; }, true);
  document.addEventListener('pointercancel', e => { if (e.pointerType === 'touch') tap = null; }, true);
  document.addEventListener('pointerup', e => {
    if (e.pointerType !== 'touch' || !tap || e.pointerId !== tap.id) return;
    const t = tap; tap = null;
    if (!score.contains(e.target) || !t.ok || performance.now() - t.t > 450) return;
    score.dispatchEvent(ptSynth('pointerdown', t)); score.dispatchEvent(ptSynth('pointerup', t));
  }, true);
  score.addEventListener('contextmenu', e => { if (coarse) e.preventDefault(); });

  /* ---------- pinch to zoom ---------- */
  const zoom = $('zoom'); let pin = null;
  const dist = ts => Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
  score.addEventListener('touchstart', e => { if (e.touches.length === 2) { tap = null; pin = { d: dist(e.touches), z: +zoom.value }; } }, { passive: true });
  score.addEventListener('touchmove', e => {
    if (!pin || e.touches.length !== 2) return;
    const z = Math.max(+zoom.min, Math.min(+zoom.max, Math.round(pin.z * dist(e.touches) / pin.d * 20) / 20));
    if (z !== +zoom.value) { zoom.value = z; zoom.dispatchEvent(new Event('input', { bubbles: true })); }
  }, { passive: true });
  score.addEventListener('touchend', e => { if (e.touches.length < 2) pin = null; }, { passive: true });
  // tapping the score closes the parts drawer
  score.addEventListener('pointerup', () => document.body.classList.remove('parts-open'));

  /* ---------- PWA: install, offline shell, open files from the OS ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
  if ('launchQueue' in window) launchQueue.setConsumer(async p => { if (!p.files || !p.files.length) return; try { const fs = await Promise.all(p.files.map(h => h.getFile())); window.openFiles(fs); } catch (_) { } });

  /* ---------- Mac app: files opened from Finder / dock / drag onto the icon ---------- */
  if (window.nwNative) {
    document.body.classList.add('native');
    nwNative.onOpen(f => window.openFiles([new File([f.data], f.name)]));
    nwNative.ready();
  }
})();
