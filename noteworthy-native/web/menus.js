/* Menu bar, popup/context menus and toolbars. Menu structure, labels, shortcuts and command IDs come from the
   program's own menu resources (web/menudata.js); toolbar art is the program's own bitmaps (web/icons/<id>.png). */
(function (root) {
  'use strict';
  const h = NWCDlg.h;
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform || '') || /Mac OS X/.test(navigator.userAgent || '');
  function shortcut(k) {
    if (!k) return '';
    if (!MAC) return k;
    return k.replace(/Shift\+/g, '⇧').replace(/Ctrl\+/g, '⌘').replace(/Alt\+/g, '⌥').replace(/Spacebar/, 'Space').replace(/Enter/, '↩').replace(/Backspace/, '⌫').replace(/Del\b/, '⌦').replace(/Page Up/, 'PgUp').replace(/Page Dn/, 'PgDn').replace(/Up\b/, '↑').replace(/Dn\b/, '↓').replace(/Plus/, '+').replace(/Hyphen/, '-').replace(/Equal/, '=');
  }

  // ---------- popup menus ----------
  function closePopups() { document.querySelectorAll('.pm').forEach(e => e.remove()); document.removeEventListener('mousedown', outside, true); document.removeEventListener('keydown', escKey, true); }
  function outside(e) { if (!e.target.closest('.pm') && !e.target.closest('.mb-i')) closePopups(); }
  function escKey(e) { if (e.key === 'Escape') closePopups(); }
  // items: [{l,k,id|c,sub,sep,chk,dis,dyn}]  S: {enabled(item), checked(item)}
  function popup(items, x, y, run, S, depth) {
    depth = depth || 0; if (!depth) closePopups(); S = S || {};
    const pm = h('div', { class: 'pm' });
    items.forEach(it => {
      if (it.sep) { pm.append(h('div', { class: 'pm-sep' })); return; }
      const enabled = it.sub ? true : (S.enabled ? S.enabled(it) : true);
      const on = S.checked ? S.checked(it) : false;
      const row = h('div', { class: 'pm-i' + (enabled ? '' : ' dis') + (it.sub ? ' sub' : '') }, h('span', { class: 'pm-c' }, on ? '✓' : ''), h('span', { class: 'pm-l' }, it.l), h('span', { class: 'pm-k' }, it.sub ? '▸' : shortcut(it.k)));
      if (it.sub) {
        let kid = null; const openSub = () => { [...pm.children].forEach(c => { if (c._kid) { c._kid.remove(); c._kid = null; } }); const r = row.getBoundingClientRect(); kid = popup(it.sub, r.right - 2, r.top - 4, run, S, depth + 1); row._kid = kid; };
        row.addEventListener('mouseenter', openSub); row.addEventListener('click', e => { e.stopPropagation(); openSub(); });
      } else {
        row.addEventListener('mouseenter', () => { [...pm.children].forEach(c => { if (c._kid) { c._kid.remove(); c._kid = null; } }); });
        row.addEventListener('click', e => { if (!enabled) { e.stopPropagation(); return; } closePopups(); run(it); });
      }
      pm.append(row);
    });
    document.body.append(pm);
    const r = pm.getBoundingClientRect();
    let nx = x; if (x + r.width > innerWidth - 4) nx = depth ? Math.max(2, x - r.width - 6) : innerWidth - r.width - 4;
    const ny = Math.max(2, Math.min(y, innerHeight - r.height - 4));
    pm.style.left = nx + 'px'; pm.style.top = ny + 'px';
    if (!depth) { document.addEventListener('mousedown', outside, true); document.addEventListener('keydown', escKey, true); }
    return pm;
  }

  // ---------- menu bar ----------
  function menubar(el, run, S) {
    el.innerHTML = ''; let openIdx = -1; const M = root.NWC_MENU;
    const items = M.map((m, i) => { const b = h('div', { class: 'mb-i' }, m.l);
      b.addEventListener('mousedown', e => { e.preventDefault(); if (openIdx === i) { closePopups(); items.forEach(x => x.classList.remove('open')); openIdx = -1; } else show(i); });
      b.addEventListener('mouseenter', () => { if (openIdx >= 0 && openIdx !== i) show(i); }); el.append(b); return b; });
    function show(i) {
      items.forEach(b => b.classList.remove('open')); items[i].classList.add('open'); openIdx = i;
      const r = items[i].getBoundingClientRect(); const sub = S.menuItems ? S.menuItems(M[i]) : M[i].sub;
      popup(sub, r.left, r.bottom, it => { items.forEach(b => b.classList.remove('open')); openIdx = -1; run(it); }, S);
      document.addEventListener('mousedown', function f(e) { if (!e.target.closest('.pm') && !e.target.closest('.mb-i')) { items.forEach(b => b.classList.remove('open')); openIdx = -1; document.removeEventListener('mousedown', f, true); } }, true);
    }
  }

  // ---------- toolbars (item: number = original command id with bitmap; string = custom) ----------
  const I = id => `<img src="icons/${id}.png" width="22" height="18" alt="">`;
  const gly = (code, cls) => `<span class="g ${cls || 'sm'}">${String.fromCharCode(0xF000 + code)}</span>`;
  const dyn = t => `<span class="dynt">${t}</span>`;
  const ts = (a, b) => `<span class="ts">${a}<br>${b}</span>`;
  const txt = t => `<span class="tbt">${t}</span>`;
  const B = (cmd, tip, html, o) => Object.assign({ cmd, tip, html }, o || {});
  const SEP = { sep: true };
  const TOOLBARS = [
    { id: 'r1', items: [2, 3, 4, SEP, 208, 53, 52, 48, 49, 50, 211, 210, SEP, 32, 33, 34, 113, 115, 40, 41, SEP, 11, 37, SEP, 213, 301, 80, 82, 81, 12, 69, SEP, 217, 218, 220, 215] },
    { id: 'r2', items: [B('pal:clef:Treble', 'Treble clef', gly(0x61)), B('pal:clef:Bass', 'Bass clef', gly(0x62)), B('pal:clef:Percussion', 'Percussion clef', gly(0x5D)), B('pop:clef', 'Clef selector (C)', I(145)), SEP,
      B('pop:key', 'Key signature selector (K)', I(146)), B(148, 'Tempo (T)', I(148)), B(151, 'Special ending (S)', I(151)), SEP,
      B('pal:time:3/4', '3/4', ts(3, 4)), B('pal:time:4/4', '4/4', ts(4, 4)), B('pal:time:6/8', '6/8', ts(6, 8)), B('pal:time:Common', 'Common time', gly(0x44, '')), B('pal:time:AllaBreve', 'Alla breve', gly(0x45, '')), SEP,
      B('pal:symbols:ff', 'ff', dyn('ff')), B('pal:symbols:f', 'f', dyn('f')), B('pal:symbols:mf', 'mf', dyn('mf')), 230, 231, B('pal:symbols:mp', 'mp', dyn('mp')), B('pal:symbols:p', 'p', dyn('p')), B('pal:symbols:pp', 'pp', dyn('pp')), B('pop:dyn', 'Dynamic selector (D)', I(149)), SEP,
      B('pal:symbols:Fermata', 'Fermata', '<span class="fer">&#x1D110;</span>'), B('pal:symbols:Breath Mark', 'Breath mark', '<span class="brt">,</span>'), B('pop:symbols', 'Symbols selector (E, U)', '<span class="misc"></span>'), B(158, 'Multi-point controller (L)', '<span class="mpcb"></span>'), SEP, B(302, 'Beautify score: key and time signature, spelling, whole-bar rests, bar lines and beams', '<svg viewBox="0 0 22 22" width="20" height="20"><g fill="#f48fb1" stroke="#c2185b" stroke-width=".8"><circle cx="11" cy="4.6" r="3.4"/><circle cx="17.1" cy="9" r="3.4"/><circle cx="14.8" cy="16.2" r="3.4"/><circle cx="7.2" cy="16.2" r="3.4"/><circle cx="4.9" cy="9" r="3.4"/></g><circle cx="11" cy="11" r="3" fill="#ffd54f" stroke="#f9a825" stroke-width=".8"/></svg>')] },
    { id: 'r3', items: [216, B(20402, 'Click staff to place notes (off: click only positions the cursor, then press Enter)', '<svg class="cpi" viewBox="0 0 22 22" width="20" height="20"><path d="M6 7 L6 19 L9 16.3 L11.2 21 L13.2 20 L11 15.4 L15 15.4 Z" fill="#fff" stroke="#000" stroke-width="1.1" stroke-linejoin="round"/><g stroke="#e8a100" stroke-width="1.4" stroke-linecap="round"><path d="M6 .8V4M1.4 2.6l2.3 2.2M10.6 2.6L8.3 4.8M.8 7.2H3.8M11.2 7.2H8.2"/></g></svg>'), SEP, 96, 98, 97, 99, 100, 169, SEP, 101, 102, 103, 104, 105, 106, 107, SEP, 119, 120, 114, 121, 125, 117, 118, 116, 124, 225, SEP, 111, 112, SEP, 128, 130, 129, 161, SEP, 242, 244] },
  ];
  // toolbar customisation list = every id above ; labels for tooltips come from the menu data
  function labelOfId(id) { let found = null; (function walk(a) { for (const it of a) { if (found) return; if (it.id === id) found = it; if (it.sub) walk(it.sub); } })(root.NWC_MENU); return found; }
  function toolbars(container, run, hidden) {
    container.innerHTML = '';
    TOOLBARS.forEach(tb => {
      const row = h('div', { class: 'row', id: tb.id }, h('span', { class: 'grip' }));
      tb.items.forEach(it => {
        if (it && it.sep) { row.append(h('span', { class: 'sep' })); return; }
        let cmd, tip, html;
        if (typeof it === 'number') { const m = labelOfId(it); cmd = it; tip = m ? (m.l.replace(/\.\.\.$/, '') + (m.k ? '  (' + shortcut(m.k) + ')' : '')) : String(it); html = I(it); }
        else { cmd = it.cmd; tip = it.tip; html = it.html; }
        const b = h('button', { class: 't', title: tip, 'data-c': String(cmd) }); b.innerHTML = html;
        b.addEventListener('mousedown', e => e.preventDefault());
        b.addEventListener('click', e => { if (b.disabled) return; const r = b.getBoundingClientRect(); run(cmd, r.left, r.bottom); });
        row.append(b);
      });
      container.append(row);
    });
  }
  // ---------- full-screen drill-down menu for phones (same menu tree as the menu bar) ----------
  function closeSheet() { document.querySelectorAll('.sh').forEach(e => e.remove()); }
  function sheet(run, S) {
    closeSheet(); const stack = [{ title: 'Notation Station', items: root.NWC_MENU.map(m => ({ l: m.l, sub: m.sub })) }];
    const ov = h('div', { class: 'sh' }); document.body.append(ov);
    function draw() {
      const cur = stack[stack.length - 1]; ov.innerHTML = '';
      const head = h('div', { class: 'sh-h' }, stack.length > 1 ? h('button', { onclick: () => { stack.pop(); draw(); } }, '‹ Back') : h('span', {}), h('b', {}, cur.title), h('button', { onclick: closeSheet }, 'Close'));
      const list = h('div', { class: 'sh-l' });
      cur.items.forEach(it => {
        if (it.sep) { list.append(h('div', { class: 'sh-sep' })); return; }
        const en = it.sub ? true : (S.enabled ? S.enabled(it) : true), on = S.checked && !it.sub ? S.checked(it) : false;
        const row = h('div', { class: 'sh-i' + (en ? '' : ' dis') }, h('span', { class: 'sh-c' }, on ? '✓' : ''), h('span', { class: 'sh-t' }, it.l.replace(/\.\.\.$/, '…')), h('span', { class: 'sh-k' }, it.sub ? '›' : ''));
        row.onclick = () => { if (!en) return; if (it.sub) { stack.push({ title: it.l, items: it.sub }); draw(); } else { closeSheet(); run(it); } };
        list.append(row);
      });
      ov.append(head, list);
    }
    draw();
  }
  root.NWCUI = { popup, closePopups, menubar, toolbars, shortcut, MAC, labelOfId, TOOLBARS, sheet, closeSheet, icon: I };
})(self);
