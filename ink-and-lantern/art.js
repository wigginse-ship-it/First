/* Ink-brush mountain, drawn on canvas. Every function draws around (x, y) = feet. */
(function (root) {
  const INK = '#1d1a16', RED = '#c23b22', BLUE = '#2f5d8a', GOLD = '#d29a1e', PAPER = '#f3ead7', CARD = '#fffaf0', GREEN = '#5f8a52';
  const FONT = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif';
  const TAU = Math.PI * 2;

  function shape(c, fill, path, w = 3) {
    c.beginPath(); path();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); }
  }
  const oval = (c, x, y, rx, ry, fill, w) => shape(c, fill, () => c.ellipse(x, y, rx, ry, 0, 0, TAU), w);
  const box = (c, x, y, w, h, fill, lw) => shape(c, fill, () => c.rect(x, y, w, h), lw);
  const line = (c, pts, w = 4, col = INK) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
  const shadow = (c, x, y, r) => { c.fillStyle = '#0000001f'; c.beginPath(); c.ellipse(x, y, r, r * 0.35, 0, 0, TAU); c.fill(); };
  function text(c, s, x, y, size, col = INK, bold) {
    c.font = `${bold ? 800 : 500} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y);
  }

  // The calligrapher. o: { walk, moving, face: -1|1, tilt, z, lantern }
  function calligrapher(c, x, y, o) {
    const z = o.z || 0;
    shadow(c, x, y, 16);
    c.save(); c.translate(x, y - z);
    const step = o.moving ? Math.sin(o.walk) : 0, bob = o.moving ? Math.abs(Math.cos(o.walk)) * 2.5 : Math.sin(o.walk) * 0.8;
    line(c, [-5, -14, -6 + step * 8, -1], 6); line(c, [5, -14, 6 - step * 8, -1], 6);
    c.translate(0, -bob); c.rotate(o.tilt || 0);
    line(c, [-o.face * 18, -8, o.face * 14, -60], 5, '#6b4a2b'); // the great brush on the back
    shape(c, INK, () => { c.moveTo(o.face * 12, -58); c.quadraticCurveTo(o.face * 26, -72, o.face * 17, -76); c.quadraticCurveTo(o.face * 8, -68, o.face * 12, -58); }, 0);
    shape(c, BLUE, () => { c.moveTo(-11, -38); c.lineTo(11, -38); c.lineTo(15, -10); c.quadraticCurveTo(0, -5, -15, -10); c.closePath(); });
    line(c, [-9, -34, 7, -17], 3, PAPER); box(c, -13, -23, 26, 5, RED, 2);
    const lx = o.face * 26, ly = -27 + Math.sin(o.walk) * 2, glow = 20 + Math.min(o.lantern, 12) * 4;
    const g = c.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, glow); g.addColorStop(0, 'rgba(255,205,90,.65)'); g.addColorStop(1, 'rgba(255,205,90,0)');
    c.fillStyle = g; c.beginPath(); c.arc(lx, ly + 8, glow, 0, TAU); c.fill();
    line(c, [o.face * 12, -26, lx, -40, lx, ly], 2.5, '#6b4a2b'); oval(c, lx, ly + 9, 7, 10, RED, 2); box(c, lx - 4, ly - 3, 8, 3, INK, 0); box(c, lx - 4, ly + 18, 8, 3, INK, 0);
    oval(c, 0, -49, 12, 12, CARD);
    shape(c, INK, () => { c.arc(0, -51, 13, Math.PI * 0.95, Math.PI * 2.05); c.quadraticCurveTo(4, -50, -13, -47); });
    oval(c, -o.face * 3, -65, 6, 5, INK);
    c.fillStyle = INK; c.fillRect(-6 + o.face * 2, -49, 3, 3); c.fillRect(3 + o.face * 2, -49, 3, 3);
    line(c, [-3 + o.face * 2, -43, 3 + o.face * 2, -43], 2);
    c.restore();
  }

  // Mountain spirits. o: { kind, calm, talking, face }. A dim spirit is grey inside a swirl of ink.
  function spirit(c, x, y, t, o) {
    const calm = o.calm, col = (v) => (calm ? v : '#9a958c'), hop = Math.sin(t * 2.2 + x) * 4 - (o.talking ? Math.abs(Math.sin(t * 9)) * 5 : 0);
    const eyes = (ex, ey, r = 4) => { for (const s of [-1, 1]) { if (calm) { c.lineWidth = 2.5; c.strokeStyle = INK; c.beginPath(); c.arc(s * ex, ey + 2, r, Math.PI, TAU); c.stroke(); } else oval(c, s * ex, ey, r, r, INK, 0); } };
    const mouth = (my) => { if (o.talking) oval(c, 0, my, 6, 3 + Math.abs(Math.sin(t * 11)) * 4, RED, 2); else { c.lineWidth = 2.5; c.strokeStyle = INK; c.beginPath(); if (calm) c.arc(0, my - 3, 7, 0.2, Math.PI - 0.2); else c.arc(0, my + 5, 7, Math.PI + 0.3, TAU - 0.3); c.stroke(); } };
    shadow(c, x, y, 22);
    if (calm) { const g = c.createRadialGradient(x, y - 34, 4, x, y - 34, 58); g.addColorStop(0, 'rgba(255,210,110,.55)'); g.addColorStop(1, 'rgba(255,210,110,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - 34, 58, 0, TAU); c.fill(); }
    c.save(); c.translate(x, y - 6 + hop);
    if (o.kind === 'obake') { line(c, [0, -74, 0, -64], 3); oval(c, 0, -34, 25, 31, col(PAPER)); line(c, [-22, -50, 22, -50], 1.5); line(c, [-23, -20, 23, -20], 1.5); eyes(9, -39, 5); mouth(-24); }
    else if (o.kind === 'kappa') { oval(c, 0, -30, 28, 28, col('#7d9c6b')); shape(c, null, () => { c.moveTo(-24, -50); c.lineTo(-16, -60); c.lineTo(-8, -52); c.lineTo(0, -62); c.lineTo(8, -52); c.lineTo(16, -60); c.lineTo(24, -50); }); oval(c, 0, -56, 15, 5, col(BLUE)); eyes(10, -34); shape(c, col(GOLD), () => { c.ellipse(0, -18, 15, 8, 0, 0, TAU); }); mouth(-18); }
    else if (o.kind === 'kitsune') { shape(c, col(PAPER), () => { c.moveTo(-26, -68); c.lineTo(-11, -50); c.lineTo(11, -50); c.lineTo(26, -68); c.lineTo(28, -32); c.lineTo(0, 0); c.lineTo(-28, -32); c.closePath(); }); line(c, [-22, -58, -15, -47], 6, col(RED)); line(c, [22, -58, 15, -47], 6, col(RED)); eyes(11, -34, 5); oval(c, 0, -6, 4, 4, INK, 0); mouth(-17); }
    else if (o.kind === 'karakasa') { shape(c, col(RED), () => { c.moveTo(-34, -26); c.quadraticCurveTo(0, -100, 34, -26); c.quadraticCurveTo(24, -34, 16, -26); c.quadraticCurveTo(8, -34, 0, -26); c.quadraticCurveTo(-8, -34, -16, -26); c.quadraticCurveTo(-24, -34, -34, -26); }); line(c, [0, -26, 0, -4, 10, 0], 5); eyes(10, -48, 6); mouth(-36); }
    else if (o.kind === 'daruma') { oval(c, 0, -32, 29, 33, col(RED)); oval(c, 0, -40, 20, 18, CARD); eyes(8, -43, 4); mouth(-30); line(c, [-12, -14, 12, -14], 3, col(GOLD)); }
    else { // tengu
      for (const s of [-1, 1]) shape(c, col(INK), () => { c.moveTo(s * 20, -44); c.quadraticCurveTo(s * 54, -78, s * 56, -44); c.lineTo(s * 42, -36); c.lineTo(s * 48, -22); c.lineTo(s * 22, -24); });
      oval(c, 0, -38, 26, 28, col(RED)); shape(c, col(INK), () => { c.moveTo(-10, -64); c.lineTo(0, -80); c.lineTo(10, -64); c.closePath(); }); eyes(11, -46); oval(c, 0, -30, 6, 15, col(RED), 2.5); mouth(-9); }
    c.restore();
    if (!calm) { c.save(); c.translate(x, y - 40); c.lineWidth = 4; c.strokeStyle = 'rgba(29,26,22,.4)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 40 + i * 5, t * (1.2 + i * 0.4) + i * 2, t * (1.2 + i * 0.4) + i * 2 + 1.5); c.stroke(); } c.restore(); }
  }

  // Drifting wisps that crowd the path.
  function wisp(c, x, y, t, o) {
    shadow(c, x, y, 13);
    c.save(); c.translate(x, y - 22 + Math.sin(t * 4 + o.walk) * 4); c.rotate((o.tilt || 0) - o.face * 0.15);
    shape(c, o.robe, () => { c.moveTo(0, -20); c.bezierCurveTo(18, -16, 18, 14, 0, 16); c.quadraticCurveTo(-o.face * 22, 18, -o.face * 30, 4); c.quadraticCurveTo(-o.face * 12, 6, -o.face * 14, -4); c.bezierCurveTo(-14, -16, -8, -20, 0, -20); });
    oval(c, o.face * 2 - 5, -4, 3, 4, CARD, 0); oval(c, o.face * 2 + 6, -4, 3, 4, CARD, 0);
    c.restore();
  }

  function satchel(c, s) {
    shadow(c, s.x, s.y, 14);
    c.save(); c.translate(s.x, s.y - s.z); c.rotate(Math.max(-0.6, Math.min(0.6, s.vx / 400)));
    line(c, [-8, -26, 0, -42, 8, -26], 3, '#6b4a2b'); box(c, -13, -28, 26, 24, '#8a5a34'); box(c, -13, -28, 26, 10, '#a8713f'); text(c, '墨', 0, -10, 13, CARD, true);
    c.restore();
  }

  // Loose things that tumble and lift off the ground.
  function object(c, o) {
    shadow(c, o.x, o.y, o.r * Math.max(0.4, 1 - o.z / 200));
    c.save(); c.translate(o.x, o.y - o.z - o.r * 0.8); c.rotate(o.ang);
    const r = o.r;
    if (o.kind === 'can') { box(c, -r * 0.6, -r, r * 1.2, r * 2, RED, 2.5); line(c, [-r * 0.6, -r * 0.4, r * 0.6, -r * 0.4], 2, CARD); }
    else if (o.kind === 'crate') { box(c, -r, -r, r * 2, r * 2, '#c9a15f'); line(c, [-r, -r, r, r], 2.5); line(c, [r, -r, -r, r], 2.5); }
    else if (o.kind === 'cone') { shape(c, '#e07b25', () => { c.moveTo(0, -r * 1.4); c.lineTo(r * 0.8, r); c.lineTo(-r * 0.8, r); c.closePath(); }); line(c, [-r * 0.4, 0, r * 0.4, 0], 4, CARD); }
    else { oval(c, 0, 0, r, r, '#8a5a34'); oval(c, 0, 0, r * 0.45, r * 0.45, PAPER, 2); }
    c.restore();
  }

  function coin(c, o) {
    shadow(c, o.x, o.y, o.r);
    c.save(); c.translate(o.x, o.y - o.z - 4);
    oval(c, 0, 0, o.r, o.r * 0.8, o.value === 500 ? '#e3c25a' : '#cfd3d6', 2.5);
    text(c, String(o.value), 0, 1, o.value === 500 ? 15 : 13, INK, true);
    c.restore();
  }

  // A word card. The border colour is its part of speech.
  function card(c, x, y, t, l) {
    const float = l.flying ? 0 : Math.sin(t * 2.4 + x) * 3;
    shadow(c, x, l.flying ? l.flying.ground : y + 44, l.flying ? 18 : 30);
    c.save(); c.translate(x, y + float); c.rotate(l.flying ? l.flying.spin : Math.sin(t * 1.7 + x) * 0.04);
    if (l.glow) { c.fillStyle = '#d29a1e55'; c.beginPath(); c.arc(0, 0, 60 + Math.sin(t * 6) * 5, 0, TAU); c.fill(); }
    box(c, -48, -34, 96, 68, l.dim ? '#b9ae9a' : l.orb ? '#fde9a9' : CARD, 3);
    const ring = l.ring || (l.orb ? GOLD : RED);
    c.lineWidth = 5; c.strokeStyle = ring; c.strokeRect(-43, -29, 86, 58); c.fillStyle = ring; c.fillRect(-48, 34, 96, 6);
    const fit = (s, y2, size, bold, col) => { let z = size; c.font = `${bold ? 800 : 500} ${z}px ${FONT}`; while (c.measureText(s).width > 78 && z > 8) c.font = `${bold ? 800 : 500} ${--z}px ${FONT}`; text(c, s, 0, y2, z, col, bold); };
    if (l.sub) { fit(l.label, -7, 19, true); fit(l.sub, 14, 12, false, '#5b5347'); } else fit(l.label, 1, 20, true);
    c.restore();
  }

  const sign = (c, x, y, w, col, s, size = 20) => { box(c, x - w / 2, y - 16, w, 32, col); text(c, s, x, y + 1, size, CARD, true); };
  const roof = (c, x, y, w, col) => shape(c, col, () => { c.moveTo(x - w / 2 - 14, y); c.quadraticCurveTo(x, y + 10, x + w / 2 + 14, y); c.lineTo(x + w / 2 - 12, y - 30); c.lineTo(x - w / 2 + 12, y - 30); c.closePath(); });
  const house = (c, x, y, w, h, name, col) => { box(c, x - w / 2, y - h, w, h, col); roof(c, x, y - h + 6, w, INK); sign(c, x, y - h + 24, w * 0.6, RED, name, 17); box(c, x - 24, y - h + 46, 48, h - 46, '#4a4440'); };
  const PROPS = {
    village(c, x, y) { house(c, x, y, 190, 110, 'ふもと', '#d9cdb4'); },
    ropeway(c, x, y, t) { house(c, x, y, 200, 110, 'ロープウェイ', '#cdd8d6'); line(c, [x - 240, y - 190, x + 240, y - 150], 3); const k = (t * 0.08) % 1, cx = x - 220 + k * 440, cy = y - 188 + k * 36; line(c, [cx, cy, cx, cy + 14], 3); box(c, cx - 18, cy + 14, 36, 26, RED); },
    stall(c, x, y) { box(c, x - 85, y - 46, 170, 46, '#8a5a34'); line(c, [x - 80, y - 46, x - 80, y - 112], 8); line(c, [x + 80, y - 46, x + 80, y - 112], 8); roof(c, x, y - 108, 170, RED); sign(c, x, y - 92, 90, GREEN, 'おみせ', 17); for (let i = 0; i < 5; i++) oval(c, x - 60 + i * 30, y - 56, 11, 11, [RED, GOLD, GREEN, BLUE, RED][i], 2); },
    teahouse(c, x, y, t) { house(c, x, y, 190, 110, 'ちゃや', '#e6d3b0'); for (let i = 0; i < 2; i++) oval(c, x - 70 + i * 140, y - 56 + Math.sin(t * 2 + i) * 2, 13, 17, RED); },
    inn(c, x, y) { house(c, x, y, 200, 120, 'やど', '#c9bfd6'); house(c, x, y - 118, 130, 70, '灯', '#c9bfd6'); },
    shrine(c, x, y) { for (let i = 0; i < 3; i++) { const w = 76 - i * 14, by = y - i * 40; box(c, x - w / 2 + 8, by - 32, w - 16, 32, RED, 2); roof(c, x, by - 28, w - 14, INK); } line(c, [x, y - 140, x, y - 172], 4); },
    torii(c, x, y) { for (const s of [-1, 1]) line(c, [x + s * 140, y, x + s * 130, y - 116], 16, RED); line(c, [x - 175, y - 122, x, y - 108, x + 175, y - 122], 18, RED); line(c, [x - 150, y - 86, x + 150, y - 86], 11, RED); },
    stone(c, x, y, t) { box(c, x - 8, y - 34, 16, 34, '#9a958c'); c.fillStyle = `rgba(253,233,169,${0.35 + Math.sin(t * 3 + y) * 0.1})`; c.beginPath(); c.arc(x, y - 46, 24, 0, TAU); c.fill(); box(c, x - 13, y - 58, 26, 24, '#fde9a9'); roof(c, x, y - 56, 14, '#6d6a63'); },
    pine(c, x, y) { line(c, [x, y, x, y - 30], 9, '#4a3628'); for (let i = 0; i < 3; i++) shape(c, GREEN, () => { c.moveTo(x - 32 + i * 7, y - 24 - i * 24); c.lineTo(x, y - 66 - i * 24); c.lineTo(x + 32 - i * 7, y - 24 - i * 24); c.closePath(); }, 2); },
    tree(c, x, y, t) { line(c, [x, y, x - 3, y - 34, x + 6, y - 56], 9, '#4a3628'); const s = Math.sin(t + x) * 2; for (const [dx, dy, r] of [[-22, -62, 24], [16, -74, 28], [30, -52, 18], [-4, -86, 22]]) oval(c, x + dx + s, y + dy, r, r * 0.8, '#eab7b0', 2); },
    bamboo(c, x, y, t) { for (let i = 0; i < 3; i++) { const bx = x + i * 13 - 13, s = Math.sin(t + i + y) * 3; line(c, [bx, y, bx + s, y - 90 - i * 8], 6, GREEN); line(c, [bx + s, y - 70, bx + s + 14, y - 80], 3, GREEN); } }
  };

  root.ART = { INK, RED, BLUE, GOLD, PAPER, CARD, GREEN, FONT, calligrapher, spirit, wisp, satchel, object, coin, card, PROPS, text, shadow, line, oval, shape, box };
})(this);
