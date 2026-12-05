(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  let score = null, fileName = '', player = new NWCPlayer(highlight), lastOn = new Set();
  const native = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.native;

  function highlight(rids, now) {
    const on = new Set(rids);
    for (const r of lastOn) if (!on.has(r)) document.querySelectorAll('.e' + r).forEach(el => el.classList.remove('on'));
    for (const r of on) if (!lastOn.has(r)) document.querySelectorAll('.e' + r).forEach(el => el.classList.add('on'));
    lastOn = on;
    $('time').textContent = fmt(now) + ' / ' + fmt(player.duration());
    if (on.size) { const el = document.querySelector('.e' + rids[0]); if (el) { const r = el.getBoundingClientRect(), st = $('stage').getBoundingClientRect(); if (r.bottom > st.bottom - 40 || r.top < st.top + 10) $('stage').scrollTop += r.top - st.top - 120; } }
  }
  function fmt(s) { s = Math.max(0, s | 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

  async function openBytes(name, u8) {
    player.stop(); lastOn = new Set();
    try {
      const text = await NWC.bytesToText(u8);
      score = NWC.parse(text); fileName = name;
      if (!score.staves.length) throw new Error('This file has no staves.');
      const r = NWCRender.render(score, { width: 1000 });
      $('page').innerHTML = r.svg;
      player.load(score);
      $('name').textContent = (score.info.Title || name);
      document.title = (score.info.Title || name) + ' — NoteWorthy Composer';
      $('time').textContent = '0:00 / ' + fmt(player.duration());
      $('play').disabled = $('stop').disabled = $('save').disabled = false;
      $('stage').scrollTop = 0;
    } catch (e) {
      console.error(e); score = null;
      $('page').innerHTML = '<div id="err">' + String(e.message || e).replace(/</g, '&lt;') + '</div>';
      $('play').disabled = $('stop').disabled = $('save').disabled = true;
    }
  }
  window.openFileB64 = function (name, b64) { // called from the native shell
    const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return openBytes(name, u8);
  };
  async function openFile(f) { openBytes(f.name, new Uint8Array(await f.arrayBuffer())); }

  $('open').onclick = () => native ? native.postMessage({ type: 'open' }) : $('file').click();
  $('file').onchange = e => { if (e.target.files[0]) openFile(e.target.files[0]); e.target.value = ''; };
  $('play').onclick = () => { if (player.playing) { player.stop(); $('play').textContent = '▶ Play'; } else { player.start(0); $('play').textContent = '❚❚ Restart'; } };
  $('stop').onclick = () => { player.stop(); $('play').textContent = '▶ Play'; };
  player.onEnd = () => { $('play').textContent = '▶ Play'; };
  $('tempo').oninput = e => { $('tv').textContent = e.target.value + '%'; player.tempoScale = e.target.value / 100; if (score && !player.playing) $('time').textContent = '0:00 / ' + fmt(player.duration()); };
  $('save').onclick = () => {
    if (!score) return;
    const name = fileName.replace(/\.[^.]+$/, '') + '.nwctxt';
    if (native) native.postMessage({ type: 'save', name, text: score.source });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([score.source], { type: 'text/plain' })); a.download = name; a.click(); }
  };
  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) openFile(f); });
  addEventListener('keydown', e => { if (e.code === 'Space' && score) { e.preventDefault(); $('play').click(); } });
  const q = new URLSearchParams(location.search).get('file');
  if (q) fetch(q).then(r => r.arrayBuffer()).then(b => openBytes(q.split('/').pop(), new Uint8Array(b)));
  window.__nwc = { openBytes };
})();
