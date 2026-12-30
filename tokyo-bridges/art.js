/* Ink-style drawings of the bridge, the traveller, the people met and five Tokyo scenes. */
(function (root) {
  const INK = '#1d1a16', RED = '#b83a24', BLUE = '#2f5d8a', PAPER = '#f3ead7', GREEN = '#5d8a3c', GOLD = '#e8b93c';

  function line(c, pts, w, col) {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.lineWidth = w; c.strokeStyle = col || INK; c.stroke();
  }
  function rect(c, x, y, w, h, fill, lw) { c.fillStyle = fill; c.fillRect(x, y, w, h); c.lineWidth = lw || 2; c.strokeStyle = INK; c.strokeRect(x, y, w, h); }
  function disc(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 2; c.strokeStyle = INK; c.stroke(); } }
  function poly(c, pts, fill) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
  function tower(c, x, y, h, col) {
    line(c, [[x - h * 0.28, y], [x - 4, y - h * 0.75], [x, y - h]], 4, col); line(c, [[x + h * 0.28, y], [x + 4, y - h * 0.75], [x, y - h]], 4, col);
    for (let k = 0.15; k < 0.75; k += 0.15) line(c, [[x - h * 0.28 * (1 - k * 1.15), y - h * k], [x + h * 0.28 * (1 - k * 1.15), y - h * k]], 2, col);
  }
  function blocks(c, base, col, win) {
    [[6, 70, 34], [44, 104, 30], [78, 56, 40], [122, 86, 28], [240, 92, 34], [278, 62, 30], [312, 112, 36], [352, 78, 40]].forEach(([x, h, w], i) => {
      c.fillStyle = col; c.fillRect(x, base - h, w, h);
      c.fillStyle = win; for (let y = base - h + 8; y < base - 10; y += 14) for (let k = x + 5; k < x + w - 6; k += 10) if ((k + y + i) % 3) c.fillRect(k, y, 4, 6);
    });
  }

  function scene(c, id, t) {
    const night = id === 'night';
    c.fillStyle = night ? '#2b3150' : PAPER; c.fillRect(-20, -20, 440, 360);
    disc(c, 318, 52, 24, night ? '#f4eccb' : 'rgba(184,58,36,.82)', 0);
    if (id === 'arrive') {
      poly(c, [[40, 176], [120, 100], [142, 112], [156, 100], [240, 176]], 'rgba(47,93,138,.28)');
      rect(c, 40, 96, 12, 80, '#cbbfa3'); rect(c, 30, 80, 32, 18, BLUE);
      const x = (t * 34) % 520 - 60, y = 78 - x * 0.09;
      c.save(); c.translate(x, y); c.rotate(-0.09); c.lineCap = 'round'; line(c, [[-22, 0], [20, 0]], 10, INK); line(c, [[-22, 0], [20, 0]], 7, '#fbf5e6');
      poly(c, [[-4, 0], [-16, 18], [6, 0]], '#cbbfa3'); poly(c, [[-18, -2], [-26, -14], [-12, -2]], RED); c.restore();
    } else if (id === 'train') {
      blocks(c, 168, 'rgba(29,26,22,.16)', 'rgba(243,234,215,.8)');
      rect(c, -20, 134, 440, 7, '#8d8373');
      const x = (t * 70) % 760 - 280;
      for (let i = 0; i < 3; i++) { rect(c, x + i * 82, 102, 78, 32, '#dfe3e0'); c.fillStyle = GREEN; c.fillRect(x + i * 82, 122, 78, 7); for (let k = 0; k < 4; k++) rect(c, x + i * 82 + 8 + k * 17, 108, 11, 11, '#9fc3d6', 1); }
      rect(c, 150, 44, 100, 26, '#fbf5e6'); c.fillStyle = GREEN; c.fillRect(150, 62, 100, 5); c.fillStyle = INK; c.font = 'bold 15px serif'; c.textAlign = 'center'; c.fillText('しんじゅく', 200, 59);
    } else if (id === 'eat') {
      rect(c, 92, 72, 216, 104, '#c9a876'); poly(c, [[80, 76], [106, 48], [294, 48], [320, 76]], '#4a3b30');
      rect(c, 140, 116, 120, 60, '#5a3b28');
      for (let i = 0; i < 4; i++) { const sway = Math.sin(t * 1.6 + i) * 2; poly(c, [[140 + i * 30, 104], [170 + i * 30, 104], [168 + i * 30 + sway, 138], [142 + i * 30 + sway, 138]], '#2f4a6e'); c.fillStyle = '#fbf5e6'; c.font = 'bold 17px serif'; c.textAlign = 'center'; c.fillText(['ラ', 'ー', 'メ', 'ン'][i], 155 + i * 30 + sway / 2, 128); }
      [116, 284].forEach((x, i) => { const s = Math.sin(t * 2 + i) * 3; line(c, [[x, 76], [x + s, 92]], 1.5); c.beginPath(); c.ellipse(x + s, 108, 13, 17, 0, 0, 7); c.fillStyle = '#d4452c'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); });
    } else if (id === 'shop') {
      blocks(c, 176, 'rgba(47,93,138,.30)', 'rgba(243,234,215,.85)');
      [[52, 84, 'セール', RED], [322, 78, 'ふく', BLUE], [248, 96, 'おちゃ', GREEN]].forEach(([x, y, s, col]) => { rect(c, x - 14, y, 28, s.length * 17 + 8, col); c.fillStyle = '#fff8ec'; c.font = 'bold 14px serif'; c.textAlign = 'center'; [...s].forEach((ch, i) => c.fillText(ch, x, y + 18 + i * 17)); });
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fbf5e6' : INK; c.fillRect(130 + i * 24, 166, 18, 10); }
    } else {
      blocks(c, 176, '#171b30', '#f4c95a'); tower(c, 200, 176, 140, '#e0582f');
      for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,248,236,' + (0.3 + 0.5 * Math.abs(Math.sin(t + i))) + ')'; c.fillRect((i * 97) % 400, (i * 41) % 70 + 6, 2, 2); }
    }
    // River and banks
    c.fillStyle = night ? '#1c2a44' : 'rgba(47,93,138,.30)'; c.fillRect(-20, 258, 440, 70);
    c.strokeStyle = night ? '#5c7fb0' : BLUE; c.lineWidth = 2;
    for (let row = 0; row < 3; row++) for (let i = -1; i < 9; i++) { const x = i * 52 + ((t * (12 + row * 6)) % 52) + row * 17; c.beginPath(); c.arc(x, 268 + row * 14, 11, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    poly(c, [[-20, 190], [62, 190], [48, 260], [56, 330], [-20, 330]], '#7a6f5e');
    poly(c, [[420, 190], [338, 190], [352, 260], [344, 330], [420, 330]], '#7a6f5e');
  }

  function rails(c, w) {
    const ns = w.nodes;
    [ns[0].x, ns[ns.length - 1].x].forEach(x => { line(c, [[x, 202], [x, 148]], 8, RED); disc(c, x, 146, 6, GOLD); });
    line(c, ns.map((n, i) => [n.x, n.y - 34 + Math.sin(Math.PI * i / (ns.length - 1)) * 9]), 2.5);
    line(c, ns.map(n => [n.x, n.y + 9]), 2, 'rgba(29,26,22,.55)');
  }

  const COLORS = { thing: '#cfe0ee', link: '#f8e7ad', act: '#f0c3b7', chat: '#d5e4c4' };
  function plank(c, p, word) {
    c.save(); c.translate(p.x, p.y + 7); c.rotate(p.a);
    rect(c, -p.w / 2 + 1, -9, p.w - 2, 20, word ? COLORS[word.type] : '#fbf5e6', 2);
    if (!word) word = { kana: '？' };
    let size = 14; c.font = 'bold ' + size + 'px serif';
    while (c.measureText(word.kana).width > p.w - 6 && size > 7) c.font = 'bold ' + (--size) + 'px serif';
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word.kana, 0, 2); c.textBaseline = 'alphabetic';
    c.restore();
  }

  // A person standing with feet at (x, y). mood: 'idle' | 'happy' | 'puzzled'
  function person(c, kind, x, y, t, walking, mood) {
    const coat = { me: '#3f7d8c', staff: '#31456e', attendant: '#4f6b3a', chef: '#efe6d2', clerk: '#a3476b', local: '#7a5a93' }[kind];
    const hop = mood === 'happy' ? Math.abs(Math.sin(t * 9)) * 7 : 0, sw = walking ? Math.sin(t * 13) * 7 : 0;
    c.save(); c.translate(x, y - hop); c.lineCap = 'round';
    line(c, [[-5, -16], [-6 + sw, 0]], 5); line(c, [[5, -16], [6 - sw, 0]], 5);
    if (kind === 'me') rect(c, -17, -40, 10, 20, RED);
    poly(c, [[-10, -40], [10, -40], [12, -14], [-12, -14]], coat);
    line(c, [[-9, -36], [-15, mood === 'happy' ? -46 : -22]], 4); line(c, [[9, -36], [15, mood === 'happy' ? -46 : -22]], 4);
    c.translate(0, -52); if (mood === 'puzzled') c.rotate(0.22);
    disc(c, 0, 0, 13, '#f2cfa8');
    c.fillStyle = INK; c.beginPath(); c.arc(0, -2, 13.5, Math.PI, 0); c.fill();
    if (kind === 'chef') rect(c, -12, -17, 24, 8, '#fbf5e6');
    if (kind === 'attendant' || kind === 'staff') { rect(c, -13, -17, 26, 7, coat); line(c, [[-15, -10], [15, -10]], 3); }
    if (kind === 'clerk' || kind === 'local') disc(c, kind === 'clerk' ? 0 : 10, -13, 6, INK, 0);
    c.fillStyle = INK; c.fillRect(-6, -1, 3, 3); c.fillRect(3, -1, 3, 3);
    c.beginPath(); c.lineWidth = 1.5; c.strokeStyle = INK;
    if (mood === 'puzzled') c.arc(0, 8, 2.5, 0, 7); else c.arc(0, 3, 4, 0.25, Math.PI - 0.25);
    c.stroke(); c.restore();
    if (mood === 'puzzled') { c.fillStyle = RED; c.font = 'bold 20px serif'; c.textAlign = 'center'; c.fillText('？', x + 16, y - 68); }
  }

  function item(c, b) {
    c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.lineCap = 'round';
    if (b.kind === 'ramen') { line(c, [[2, -14], [20, -22]], 2); line(c, [[6, -11], [23, -18]], 2); poly(c, [[-16, -6], [16, -6], [9, 12], [-9, 12]], RED); disc(c, -4, -8, 5, '#fbf5e6'); disc(c, 6, -7, 5, GREEN); }
    else if (b.kind === 'water') { poly(c, [[-8, -12], [8, -12], [6, 12], [-6, 12]], '#dceef5'); c.fillStyle = '#8fc4dc'; c.fillRect(-6, -3, 12, 13); }
    else if (b.kind === 'ticket') { rect(c, -15, -8, 30, 17, '#f3d9a0'); line(c, [[-9, -2], [9, -2]], 2); line(c, [[-9, 3], [3, 3]], 2); }
    else if (b.kind === 'menu') { rect(c, -10, -13, 20, 26, '#8b5a32'); rect(c, -6, -8, 12, 5, '#fbf5e6', 1); }
    else { disc(c, 0, 2, 11, GREEN); disc(c, 0, -5, 4, '#f4b6c2'); }
    c.restore();
  }

  root.ART = { scene, rails, plank, person, item, INK, BLUE };
})(this);
