/* Generic modal dialog engine: tabs, text/number/select/check/textarea/range/html fields. */
(function (root) {
  'use strict';
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const k in (attrs || {})) { if (k === 'class') e.className = attrs[k]; else if (k === 'style') e.style.cssText = attrs[k]; else if (k.startsWith('on')) e[k] = attrs[k]; else if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]); } for (const c of kids.flat()) if (c !== null && c !== undefined) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
  let open = null;

  function buildField(f, get) {
    const opt = o => typeof o === 'object' ? o : { v: o, l: o };
    let inp, row;
    switch (f.type || 'text') {
      case 'select': inp = h('select', {}, (f.options || []).map(o => { o = opt(o); return h('option', { value: o.v }, o.l); })); inp.value = f.value === undefined ? '' : String(f.value); break;
      case 'check': inp = h('input', { type: 'checkbox' }); inp.checked = !!f.value; break;
      case 'textarea': inp = h('textarea', { rows: f.rows || 6 }); inp.value = f.value || ''; break;
      case 'range': inp = h('input', { type: 'range', min: f.min, max: f.max, step: f.step || 1 }); inp.value = f.value; break;
      case 'number': inp = h('input', { type: 'number', min: f.min, max: f.max, step: f.step || 1 }); inp.value = f.value; break;
      case 'info': return h('div', { class: 'd-info' }, f.text);
      case 'html': return f.node;
      default: inp = h('input', { type: 'text' }); inp.value = f.value === undefined ? '' : f.value;
    }
    inp.dataset.k = f.key; if (f.onchange) inp.addEventListener('input', () => f.onchange(inp)); if (f.disabled) inp.disabled = true;
    if (f.type === 'range') { const out = h('span', { class: 'd-rv' }, String(f.value)); inp.addEventListener('input', () => { out.textContent = inp.value; }); row = h('label', { class: 'd-row' }, h('span', { class: 'd-l' }, f.label), h('span', { class: 'd-c' }, inp, out)); }
    else if (f.type === 'check') row = h('label', { class: 'd-row d-chk' }, inp, h('span', {}, f.label));
    else row = h('label', { class: 'd-row' + (f.type === 'textarea' ? ' d-ta' : '') }, h('span', { class: 'd-l' }, f.label), h('span', { class: 'd-c' }, inp));
    return row;
  }
  function collect(box) {
    const out = {};
    box.querySelectorAll('[data-k]').forEach(i => { out[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; });
    return out;
  }
  // form(title, fields | {tabs:[{title,fields}]}, {ok:'OK', cancel:true, width, extra:[buttons]})
  function form(title, spec, o) {
    o = o || {};
    return new Promise(res => {
      if (open) open.close(null);
      const tabs = Array.isArray(spec) ? [{ title: '', fields: spec }] : spec.tabs;
      const body = h('div', { class: 'd-body' }); const panes = [];
      const tabbar = h('div', { class: 'd-tabs' });
      tabs.forEach((t, i) => { const p = h('div', { class: 'd-pane' }, t.fields.map(f => buildField(f))); panes.push(p); body.append(p);
        if (tabs.length > 1) tabbar.append(h('button', { class: 'd-tab', type: 'button', onclick: () => show(i) }, t.title)); });
      const show = i => { panes.forEach((p, k) => { p.style.display = k === i ? '' : 'none'; }); [...tabbar.children].forEach((b, k) => b.classList.toggle('on', k === i)); };
      show(0);
      const ok = h('button', { class: 'def', type: 'button' }, o.ok || 'OK'), cancel = h('button', { type: 'button' }, 'Cancel');
      const btns = h('div', { class: 'd-btns' }, (o.extra || []).map(b => h('button', { type: 'button', onclick: () => { const v = collect(body); close(null); b.run(v); } }, b.label)), h('span', { style: 'flex:1' }), o.cancel === false ? null : cancel, ok);
      const box = h('div', { class: 'd-box', style: o.width ? 'width:' + o.width + 'px' : '' }, h('h3', {}, title), tabs.length > 1 ? tabbar : null, body, btns);
      const ov = h('div', { class: 'd-ov' }, box); document.body.append(ov);
      function close(v) { ov.remove(); open = null; document.removeEventListener('keydown', key, true); res(v); }
      const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(null); } else if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') { e.preventDefault(); e.stopPropagation(); const v = collect(body); close(v); } };
      document.addEventListener('keydown', key, true);
      ok.onclick = () => close(collect(body)); cancel.onclick = () => close(null);
      open = { close };
      const first = body.querySelector('input:not([type=checkbox]),select,textarea'); if (first) { first.focus(); if (first.select) first.select(); }
    });
  }
  // message(title, text) -> Promise
  function message(title, text, o) { return form(title, [{ type: 'info', text }], Object.assign({ cancel: false }, o)); }
  function confirm(title, text, ok) { return form(title, [{ type: 'info', text }], { ok: ok || 'OK' }).then(v => !!v); }
  // custom(title, node, {ok, cancel}) -> Promise<bool>
  function custom(title, node, o) { return form(title, [{ type: 'html', node }], o).then(v => !!v); }
  root.NWCDlg = { form, message, confirm, custom, h, isOpen: () => !!open };
})(self);
