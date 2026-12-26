/* Simple ink-brush art, drawn as SVG. */
(function (root) {
  const INK = '#1d1a16', RED = '#c23b22', BLUE = '#2f5d8a', GOLD = '#b8860b', PAPER = '#f3ead7';
  const wrap = (vb, body, cls) => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true"><g filter="url(#brush)" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/>`;

  // One shared filter gives every stroke a slightly ragged brush edge.
  const DEFS = `<svg width="0" height="0" style="position:absolute"><filter id="brush" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4"/></filter></svg>`;

  const ENEMY = {
    obake: `<path d="M60 14V26"/><ellipse cx="60" cy="62" rx="30" ry="37" fill="${PAPER}"/><path d="M34 46H86M32 76H88" stroke-width="2"/>${eye(49, 56, 6)}${eye(72, 56, 4)}<path d="M46 74Q60 86 74 74Q70 98 58 92Z" fill="${RED}"/>`,
    kasa: `<path d="M12 62Q60 -8 108 62Q92 52 80 62Q70 50 60 62Q50 50 40 62Q28 52 12 62Z" fill="${RED}"/><path d="M60 62V96Q60 108 76 104"/>${eye(60, 36, 9)}<path d="M50 52Q60 58 70 52"/>`,
    daruma: `<path d="M60 14C24 14 16 56 20 80S38 108 60 108S96 104 100 80S96 14 60 14Z" fill="${RED}"/><ellipse cx="60" cy="50" rx="28" ry="24" fill="${PAPER}"/>${eye(49, 48, 6)}<circle cx="71" cy="48" r="6"/><path d="M38 36Q48 30 56 40M82 36Q72 30 64 40M50 64Q60 58 70 64" stroke-width="5"/>`,
    kitsune: `<path d="M24 16L44 40H76L96 16L98 62L60 106L22 62Z" fill="${PAPER}"/><path d="M38 58L52 64M82 58L68 64" stroke-width="6"/><path d="M30 30L40 44M90 30L80 44M60 44V58" stroke="${RED}" stroke-width="7"/>${eye(60, 98, 6)}`,
    hinotama: `<path d="M60 8C70 34 100 44 96 74S74 110 56 106S22 90 26 64C32 70 38 68 38 60C36 40 56 34 60 8Z" fill="${RED}"/><path d="M60 56C72 68 78 76 74 88S54 100 46 90S46 72 60 56Z" fill="${GOLD}" stroke="none"/>${eye(52, 80)}${eye(68, 80)}`,
    kappa: `<circle cx="60" cy="64" r="36" fill="#7d9c6b"/><path d="M28 36Q36 24 44 34Q52 18 60 32Q68 18 76 34Q84 24 92 36"/><ellipse cx="60" cy="30" rx="20" ry="7" fill="${BLUE}"/>${eye(46, 56)}${eye(74, 56)}<path d="M38 74Q60 66 82 74Q60 98 38 74ZM38 74Q60 80 82 74" fill="${GOLD}"/>`,
    oni: `<path d="M38 34L28 8L52 28M82 34L92 8L68 28" fill="${PAPER}"/><path d="M24 58C24 32 42 26 60 26S96 32 96 58S84 106 60 106S24 84 24 58Z" fill="${RED}"/><path d="M34 46L54 56M86 46L66 56" stroke-width="7"/>${eye(46, 64, 5)}${eye(74, 64, 5)}<path d="M40 82Q60 96 80 82"/><path d="M46 86L50 72L56 90M74 86L70 72L64 90" fill="${PAPER}"/>`,
    tengu: `<path d="M20 70Q0 40 6 18Q24 34 34 36M100 70Q120 40 114 18Q96 34 86 36" fill="${INK}"/><circle cx="60" cy="62" r="36" fill="${RED}"/><path d="M44 30L60 8L76 30Z" fill="${INK}"/><path d="M36 44L54 54M84 44L66 54" stroke="${PAPER}" stroke-width="7"/>${eye(46, 60, 5)}${eye(74, 60, 5)}<ellipse cx="60" cy="78" rx="8" ry="22" fill="${RED}"/><path d="M38 90Q26 104 30 116M82 90Q94 104 90 116M60 104V118" stroke="#777" stroke-width="7"/>`
  };

  const ICON = {
    teki: `<path d="M28 34L20 14L40 28M72 34L80 14L60 28"/><circle cx="50" cy="56" r="28" fill="${RED}"/>${eye(40, 52)}${eye(60, 52)}<path d="M38 70Q50 62 62 70"/>`,
    tataku: `<path d="M18 82L52 48"/><path d="M62 16V30M78 26L68 38M86 46H72M76 68L64 58M44 20L50 34" stroke="${RED}" stroke-width="6"/>`,
    te: `<path d="M34 86C20 70 18 58 24 54S36 62 38 66V24Q42 16 48 24V50V16Q54 8 60 16V50V20Q66 14 72 22V54V34Q78 28 82 36V64Q80 88 60 90Z" fill="${PAPER}"/>`,
    fude: `<path d="M82 10L44 56" stroke-width="8"/><path d="M46 52C24 56 34 78 14 88C44 92 62 74 54 60Z" fill="${INK}"/>`,
    hanmaa: `<path d="M22 88L58 46" stroke-width="9"/><path d="M42 22L60 8L90 42L72 56Z" fill="#777"/>`,
    iwa: `<path d="M12 78L26 42L48 24L74 32L90 60L82 82Z" fill="#8d877b"/><path d="M48 24L44 48L58 60M26 42L44 48"/>`,
    nageru: `<circle cx="72" cy="32" r="13" fill="#8d877b"/><path d="M14 84Q22 40 58 32M20 90Q34 62 56 54M34 92Q46 78 62 72"/>`,
    mizu: `<path d="M50 10C64 36 80 50 80 66A30 26 0 0 1 20 66C20 50 36 36 50 10Z" fill="${BLUE}"/><path d="M34 66Q36 80 48 82" stroke="${PAPER}"/>`,
    kakeru: `<path d="M14 40L40 26L52 52L26 66Z" fill="${PAPER}"/><path d="M48 30Q70 24 82 46M54 40Q68 44 72 66" stroke="${BLUE}" stroke-width="6"/>${[[84, 62], [74, 80], [88, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${BLUE}" stroke="none"/>`).join('')}`,
    ocha: `<path d="M24 42H76L70 82Q50 92 30 82Z" fill="#7d9c6b"/><path d="M38 30Q30 22 40 14M54 30Q46 22 56 12M68 30Q62 22 70 14" stroke-width="3"/>`,
    onigiri: `<path d="M50 12Q58 12 64 24L88 68Q94 84 76 86H24Q6 84 12 68L36 24Q42 12 50 12Z" fill="#fffaf0"/><path d="M34 62H66V86H34Z" fill="${INK}"/>`
  };

  // Faces for the greeting cards: a small sky or gesture for each.
  const sun = (y, c) => `<circle cx="50" cy="${y}" r="18" fill="${c}"/><path d="M12 76H88"/>`;
  Object.assign(ICON, {
    konnichiwa: sun(40, RED) + '<path d="M50 10V14M20 24L24 28M80 24L76 28"/>',
    ohayou: sun(74, GOLD) + '<path d="M50 38V46M24 50L30 56M76 50L70 56"/>',
    konbanwa: `<path d="M60 14A30 30 0 1 0 80 64A24 24 0 0 1 60 14Z" fill="${GOLD}"/>`,
    arigatou: `<path d="M50 80C8 52 20 20 50 36C80 20 92 52 50 80Z" fill="${RED}"/>`,
    douitashi: `<circle cx="50" cy="26" r="13"/><path d="M50 40Q46 66 24 72M46 56L68 84M20 86H84"/>`,
    hai: `<circle cx="50" cy="50" r="32" stroke="${RED}" stroke-width="10"/>`,
    iie: `<path d="M22 22L78 78M78 22L22 78" stroke-width="10"/>`,
    genki: `<circle cx="50" cy="50" r="34"/>${eye(38, 42)}${eye(62, 42)}<path d="M32 60Q50 80 68 60"/>`,
    sayounara: `<path d="M38 84C28 62 30 46 36 40V20M46 44V14M56 44V18M66 48V28M66 48Q70 72 58 84"/><path d="M78 20Q88 32 82 46M86 12Q100 30 92 52" stroke-width="3"/>`,
    sumimasen: `<circle cx="36" cy="40" r="14"/><path d="M36 56V86M36 64L60 46"/><path d="M66 24L76 14M72 38H86M58 18V6" stroke="${RED}"/>`,
    kudasai: `<path d="M14 56Q30 80 50 76M86 56Q70 80 50 76M14 56L26 48L46 62M86 56L74 48L54 62"/><circle cx="50" cy="32" r="12" fill="${GOLD}"/>`,
    o: '', de: '', ni: ''
  });

  const PARTICLE = { o: '◎', de: '⚒', ni: '➜' };

  const api = {
    DEFS,
    enemy: id => wrap('0 0 120 124', ENEMY[id], 'enemy-art'),
    icon: id => (PARTICLE[id] ? `<span class="pmark">${PARTICLE[id]}</span>` : wrap('0 0 100 100', ICON[id], 'icon')),
    hero: () => wrap('0 0 120 124', `<path d="M34 52Q20 100 24 118H96Q100 100 86 52Z" fill="${BLUE}"/><circle cx="60" cy="38" r="20" fill="${PAPER}"/><path d="M38 34Q40 12 60 14Q82 12 82 36Q70 24 60 26Q48 24 38 34Z" fill="${INK}"/>${eye(53, 40, 3)}${eye(68, 40, 3)}<path d="M78 74L112 40" stroke-width="7"/><path d="M110 42Q120 26 114 22Q102 28 106 36Z" fill="${INK}"/>`, 'hero-art'),
    lantern: () => wrap('0 0 120 124', `<path d="M60 4V20M46 22H74M46 100H74M60 102V118" stroke-width="6"/><ellipse cx="60" cy="61" rx="34" ry="39" fill="${RED}"/><path d="M28 48H92M27 74H93" stroke-width="2"/><text x="60" y="73" text-anchor="middle" font-size="34" font-weight="800" fill="${PAPER}" stroke="none">灯</text>`, 'lantern-art'),
    mountain: () => wrap('0 0 360 120', `<path d="M0 110L70 44L104 74L176 12L246 76L282 50L360 110" /><path d="M152 34L168 40L178 28L192 42L206 40" stroke-width="3"/><circle cx="304" cy="26" r="17" fill="${RED}" stroke="none"/>`, 'mountain')
  };
  if (typeof module !== 'undefined') module.exports = api; else root.ART = api;
})(this);
