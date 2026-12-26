/* Ink-brush art drawn on the canvas. All shapes are original. */
(function (root) {
  const INK = '#1d1a16', RED = '#b83a24', BLUE = '#2f5d8a', PAPER = '#f3ead7', WOOD = '#8b5a32';
  const TINT = { oni: '#d98c4a', kappa: '#7d9a55', kitsune: '#d9762b', tanuki: '#8a6a4c', tengu: '#c9503c', akai: '#c2402a', aoi: '#3b6c9e' };

  // A slightly wobbly ink outline; the wobble is fixed per point so it does not shimmer.
  function blob(c, x, y, rx, ry, fill, seed) {
    c.beginPath();
    for (let i = 0; i <= 18; i++) {
      const a = i / 18 * Math.PI * 2, k = 1 + Math.sin(i % 18 * 2.7 + (seed || 0)) * 0.035;
      const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    c.stroke();
  }
  function line(c, pts, w, col) {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.lineWidth = w; c.strokeStyle = col || INK; c.stroke();
  }
  function poly(c, pts, fill) {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    c.fillStyle = fill; c.fill(); c.stroke();
  }

  function background(c, t, P) {
    c.fillStyle = PAPER; c.fillRect(-20, -20, 440, 400);
    c.fillStyle = 'rgba(184,58,36,.8)'; c.beginPath(); c.arc(312, 62, 30, 0, 7); c.fill();
    const hill = (base, amp, col, off) => {
      c.beginPath(); c.moveTo(-20, 380);
      for (let x = -20; x <= 420; x += 20) c.lineTo(x, base - Math.abs(Math.sin((x + off) / 74)) * amp - Math.sin((x + off) / 23) * 4);
      c.lineTo(420, 380); c.fillStyle = col; c.fill();
    };
    hill(196, 90, 'rgba(29,26,22,.10)', 30); hill(232, 52, 'rgba(29,26,22,.17)', 150);
    // River
    c.fillStyle = 'rgba(47,93,138,.30)'; c.fillRect(-20, P.WATER - 14, 440, 80);
    c.strokeStyle = BLUE; c.lineWidth = 2;
    for (let row = 0; row < 3; row++) for (let i = -1; i < 9; i++) {
      const x = i * 52 + ((t * (14 + row * 7)) % 52) + row * 17, y = P.WATER - 6 + row * 15;
      c.beginPath(); c.arc(x, y, 11, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    }
    // Banks
    c.lineWidth = 3; c.strokeStyle = INK;
    poly(c, [[-20, P.DECK], [P.L, P.DECK], [P.L - 14, 290], [P.L - 6, 380], [-20, 380]], '#6d6253');
    poly(c, [[420, P.DECK], [P.R, P.DECK], [P.R + 14, 290], [P.R + 6, 380], [420, 380]], '#6d6253');
  }

  function shrine(c, lit) {
    c.lineCap = 'round';
    line(c, [[14, 222], [14, 150]], 7, RED); line(c, [[46, 222], [46, 150]], 7, RED);
    line(c, [[2, 146], [30, 140], [58, 146]], 8, INK); line(c, [[10, 162], [50, 162]], 5, RED);
    for (let i = 0; i < 3; i++) {
      c.lineWidth = 2; c.strokeStyle = INK;
      blob(c, 16 + i * 14, 176, 5, 7, i < lit ? '#f4b740' : '#6d6253', i);
      line(c, [[16 + i * 14, 163], [16 + i * 14, 169]], 1.5);
    }
  }

  function bridge(c, w, P) {
    const ns = w.nodes;
    [P.L, P.R].forEach(x => line(c, [[x, P.DECK + 12], [x, P.DECK - 44]], 8, RED));
    line(c, ns.map((n, i) => [n.x, n.y - 30 + Math.sin(Math.PI * i / (ns.length - 1)) * 10]), 2.5, INK);
    for (let i = 2; i < ns.length - 1; i += 3) line(c, [[ns[i].x, ns[i].y], [ns[i].x, ns[i].y - 30 + Math.sin(Math.PI * i / (ns.length - 1)) * 10]], 1.5, INK);
    for (let i = 0; i < ns.length - 1; i++) {
      const a = ns[i], b = ns[i + 1];
      c.save(); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2); c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
      c.fillStyle = i % 2 ? WOOD : '#7a4c29'; c.strokeStyle = INK; c.lineWidth = 1.5;
      c.fillRect(-7, 0, 14, 8); c.strokeRect(-7, 0, 14, 8); c.restore();
    }
  }

  function spirit(c, e, t) {
    const r = e.r, col = TINT[e.adj] || TINT[e.kind];
    c.save(); c.translate(e.x, e.y);
    const flail = !e.grounded;
    c.rotate(flail || e.down ? (e.down && e.grounded ? Math.PI / 2 * 0.8 : e.a) : Math.sin(t * 8 + e.seed) * 0.09);
    c.lineCap = 'round';
    const s = flail ? Math.sin(t * 22) * r * 0.5 : Math.sin(t * 8 + e.seed) * r * 0.25;
    line(c, [[-r * 0.4, r * 0.55], [-r * 0.5 + s, r]], 4); line(c, [[r * 0.4, r * 0.55], [r * 0.5 - s, r]], 4);
    line(c, [[-r * 0.8, 0], [-r * 1.25, flail ? -r * 0.6 + s : r * 0.4 - s * 0.4]], 4); line(c, [[r * 0.8, 0], [r * 1.25, flail ? -r * 0.6 - s : r * 0.4 + s * 0.4]], 4);
    c.lineWidth = 2.5; c.strokeStyle = INK;
    if (e.kind === 'kitsune') {
      blob(c, r * 0.95, r * 0.1, r * 0.55, r * 0.3, col, 3); blob(c, r * 1.3, r * 0.02, r * 0.2, r * 0.18, '#fbf5e6', 2);
      poly(c, [[-r * 0.75, -r * 0.3], [-r * 0.65, -r * 1.2], [-r * 0.15, -r * 0.7]], col);
      poly(c, [[r * 0.75, -r * 0.3], [r * 0.65, -r * 1.2], [r * 0.15, -r * 0.7]], col);
    }
    if (e.kind === 'tanuki') { blob(c, -r * 0.55, -r * 0.7, r * 0.27, r * 0.27, col, 1); blob(c, r * 0.55, -r * 0.7, r * 0.27, r * 0.27, col, 2); }
    if (e.kind === 'oni') {
      poly(c, [[-r * 0.6, -r * 0.6], [-r * 0.45, -r * 1.3], [-r * 0.15, -r * 0.8]], '#fbf5e6');
      poly(c, [[r * 0.6, -r * 0.6], [r * 0.45, -r * 1.3], [r * 0.15, -r * 0.8]], '#fbf5e6');
    }
    blob(c, 0, 0, r * 0.9, r * 0.9, col, e.seed);
    if (e.kind === 'tanuki') { blob(c, 0, r * 0.4, r * 0.45, r * 0.35, '#e9d9b8', 4); c.fillStyle = '#3d2d22'; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.2, r * 0.3, r * 0.2, 0.4, 0, 7); c.ellipse(r * 0.3, -r * 0.2, r * 0.3, r * 0.2, -0.4, 0, 7); c.fill(); }
    if (e.kind === 'kappa') { c.lineWidth = 2.5; blob(c, 0, -r * 0.82, r * 0.5, r * 0.18, '#bfe0e6', 2); }
    // Face
    [-1, 1].forEach(k => {
      c.fillStyle = '#fff8ec'; c.beginPath(); c.arc(k * r * 0.3, -r * 0.18, r * 0.17, 0, 7); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(k * r * 0.3 - r * 0.05, -r * 0.18, r * (flail ? 0.05 : 0.09), 0, 7); c.fill();
      line(c, [[k * r * 0.5, -r * 0.48], [k * r * 0.12, -r * 0.36]], 2);
    });
    c.lineWidth = 2; c.strokeStyle = INK;
    if (e.kind === 'kappa') poly(c, [[-r * 0.25, r * 0.08], [-r * 0.6, r * 0.28], [r * 0.2, r * 0.3], [r * 0.2, r * 0.08]], '#e8b93c');
    else if (e.kind === 'tengu') { blob(c, -r * 0.55, r * 0.08, r * 0.6, r * 0.17, '#e2705c', 1); line(c, [[-r * 0.2, r * 0.45], [r * 0.3, r * 0.45]], 2); }
    else if (flail) blob(c, 0, r * 0.32, r * 0.18, r * 0.2, INK, 1);
    else line(c, [[-r * 0.32, r * 0.28], [-r * 0.1, r * 0.38], [r * 0.1, r * 0.28], [r * 0.32, r * 0.38]], 2);
    c.restore();
    if (e.maxHp > 1) for (let i = 0; i < e.maxHp; i++) { c.fillStyle = i < e.hp ? RED : '#cbbfa3'; c.beginPath(); c.arc(e.x + (i - 1) * 11, e.y - r - 20, 4, 0, 7); c.fill(); }
    if (e.down && e.grounded) { c.fillStyle = INK; c.font = '14px serif'; c.textAlign = 'center'; c.fillText('✦ ✧', e.x + Math.sin(t * 6) * 4, e.y - r - 6); }
  }

  function prop(c, p) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.strokeStyle = INK; c.lineWidth = 2.5;
    if (p.kind === 'iwa') {
      poly(c, [[-18, -4], [-9, -17], [8, -16], [18, -2], [13, 14], [-6, 17], [-17, 9]], '#877f72');
      line(c, [[-7, -10], [0, -2], [8, -5]], 1.5);
    } else {
      blob(c, 0, 0, 14, 17, WOOD, 2); line(c, [[-13, -7], [13, -7]], 3); line(c, [[-13, 7], [13, 7]], 3);
    }
    c.restore();
  }

  // The guardian's great wooden fist, reaching in from off screen.
  function hand(c, x, y, ang, grip) {
    c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = INK; c.lineCap = 'round';
    line(c, [[-190, 0], [-18, 0]], 24, INK); line(c, [[-190, 0], [-18, 0]], 18, WOOD);
    c.lineWidth = 3; blob(c, 0, 0, 21, grip ? 19 : 23, '#a56d3d', 5);
    for (let i = 0; i < 3; i++) line(c, [[4, -12 + i * 11], [20, -11 + i * 11]], grip ? 7 : 9, INK);
    line(c, [[-22, -15], [-22, 15]], 7, RED);
    c.restore();
  }

  root.ART = { background, shrine, bridge, spirit, prop, hand, INK, RED, BLUE };
})(this);
