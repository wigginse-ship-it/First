/* Song library: remembers saved scores (name, folder, text) and the working draft.
   Always kept on this device (IndexedDB, falling back to localStorage, then memory); when the page is hosted with the
   `db` capability the library is also mirrored to the signed-in person's private storage so it follows them between devices. */
(function (root) {
  'use strict';
  const mem = new Map(); let idb = null, idbTried = false, remote = null, remoteTried = null;
  function openIdb() {
    if (idbTried) return idb; idbTried = true;
    idb = new Promise(res => { try { const rq = indexedDB.open('notation-station', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('songs', { keyPath: 'id' }); rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null); rq.onblocked = () => res(null); } catch (e) { res(null); } });
    return idb;
  }
  const tx = (db, mode, fn) => new Promise((res, rej) => { try { const t = db.transaction('songs', mode), s = t.objectStore('songs'); const r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); } catch (e) { rej(e); } });
  const LS = 'ns.lib.';
  const local = {
    kind: 'device',
    async all() {
      const out = new Map(); mem.forEach((v, k) => out.set(k, v));
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(LS)) { try { const v = JSON.parse(localStorage.getItem(k)); out.set(v.id, v); } catch (e) {} } } } catch (e) {}
      const db = await openIdb(); if (db) { try { const l = await tx(db, 'readonly', s => s.getAll()); (l || []).forEach(v => out.set(v.id, v)); } catch (e) {} }
      return [...out.values()];
    },
    async put(rec) {
      mem.set(rec.id, rec); const db = await openIdb(); let ok = false;
      if (db) { try { await tx(db, 'readwrite', s => s.put(rec)); ok = true; } catch (e) {} }
      if (!ok) { try { localStorage.setItem(LS + rec.id, JSON.stringify(rec)); ok = true; } catch (e) {} }
      return ok;
    },
    async del(id) { mem.delete(id); const db = await openIdb(); if (db) { try { await tx(db, 'readwrite', s => s.delete(id)); } catch (e) {} } try { localStorage.removeItem(LS + id); } catch (e) {} }
  };
  // optional account storage
  async function getRemote() {
    if (remoteTried) return remote; remoteTried = (async () => {
      try {
        const c = root.claude && root.claude.use ? root.claude : null; if (!c) return null;
        const db = await c.use('db'), user = await c.use('user'); if (!db || !user) return null;
        const id = await user.id(); return db.collection('data/users/' + id + '/songs');
      } catch (e) { return null; }
    })(); remote = await remoteTried; return remote;
  }
  const val = d => { if (!d) return null; const x = typeof d.data === 'function' ? d.data() : (d.data !== undefined ? d.data : d); return x && typeof x === 'object' ? x : null; };
  const remoteApi = {
    async all() {
      const c = await getRemote(); if (!c) return []; const snap = await c.get(); const out = [];
      const push = x => { const v = val(x); if (v && v.id && v.text !== undefined) out.push(v); };
      if (Array.isArray(snap)) snap.forEach(push); else if (snap && snap.docs) snap.docs.forEach(push); else if (snap && typeof snap.forEach === 'function') snap.forEach(push);
      return out;
    },
    async put(rec) { const c = await getRemote(); if (!c) return false; await c.doc(rec.id).set(rec); return true; },
    async del(id) { const c = await getRemote(); if (!c) return; await c.doc(id).delete(); }
  };
  const newId = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const L = {
    newId,
    where: async () => (await getRemote()) ? 'your account' : 'this device',
    // list of saved songs (without draft), newest first
    async list() {
      const [a, b] = await Promise.all([local.all(), remoteApi.all().catch(() => [])]); const m = new Map();
      [...a, ...b].forEach(r => { if (r.id === 'draft') return; const o = m.get(r.id); if (!o || (r.modified || 0) > (o.modified || 0)) m.set(r.id, r); });
      return [...m.values()].sort((x, y) => (y.modified || 0) - (x.modified || 0));
    },
    async get(id) { const l = (await local.all()).find(r => r.id === id); if (l) return l; try { return (await remoteApi.all()).find(r => r.id === id) || null; } catch (e) { return null; } },
    async save(rec) { rec.modified = Date.now(); if (!rec.created) rec.created = rec.modified; rec.size = rec.text.length; const ok = await local.put(rec); try { await remoteApi.put(rec); } catch (e) {} return ok; },
    async remove(id) { await local.del(id); try { await remoteApi.del(id); } catch (e) {} },
    async saveDraft(d) { d.id = 'draft'; d.modified = Date.now(); return local.put(d); },
    async loadDraft() { return (await local.all()).find(r => r.id === 'draft') || null; },
    async clearDraft() { return local.del('draft'); }
  };
  root.NWCLib = L;
})(typeof self !== 'undefined' ? self : this);
