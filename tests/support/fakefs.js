// Faux Firestore en mémoire, pour tester la logique de partage sans réseau.
const DB = window.FAKEDB = window.FAKEDB || new Map();
const L = [];
const ID = '__id__', DEL = { __del: true };
const P = (...p) => p.join('/');
export const documentId = () => ID;
export const deleteField = () => DEL;
export const doc = (db, ...p) => ({ t: 'doc', path: P(...p), id: p[p.length - 1] });
export const collection = (db, ...p) => ({ t: 'col', path: P(...p) });
export const where = (f, op, v) => ({ f, op, v });
export const query = (c, ...w) => ({ t: 'q', path: c.path, w });
const clone = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
const dsnap = (id, d) => ({ id, exists: () => d !== undefined, data: () => clone(d) });
function inCol(path, k) { return k.startsWith(path + '/') && !k.slice(path.length + 1).includes('/'); }
function run(q) {
  const out = [];
  for (const [k, d] of DB) {
    if (!inCol(q.path, k)) continue;
    const id = k.split('/').pop();
    if ((q.w || []).every(({ f, op, v }) => {
      const x = f === ID ? id : d[f];
      if (op === '==') return x === v;
      if (op === 'in') return v.includes(x);
      if (op === 'array-contains') return Array.isArray(x) && x.includes(v);
      if (op === 'array-contains-any') return Array.isArray(x) && x.some(y => v.includes(y));
      return false;
    })) out.push({ id, data: () => clone(d) });
  }
  return { docs: out, size: out.length, metadata: { fromCache: false } };
}
function fire() { queueMicrotask(() => L.forEach(l => l.go())); }
window.FAKEFIRE = fire;
export const arrayUnion = (...v) => ({ __au: v });
export const arrayRemove = (...v) => ({ __ar: v });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function onSnapshot(r, cb, err) {
  const l = { go: () => cb(r.t === 'doc' ? dsnap(r.id, DB.get(r.path)) : run(r.t === 'col' ? { path: r.path, w: [] } : r)) };
  L.push(l); queueMicrotask(l.go);
  return () => { const i = L.indexOf(l); if (i >= 0) L.splice(i, 1); };
}
export const getDoc = async r => dsnap(r.id, DB.get(r.path));
export const getDocFromServer = getDoc;
export const getDocs = async q => run(q.t === 'col' ? { path: q.path, w: [] } : q);
function merge(a, b) { const o = { ...(a || {}) }; for (const [k, v] of Object.entries(b)) { if (v === DEL) delete o[k]; else if (v && typeof v === 'object' && !Array.isArray(v) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) o[k] = merge(o[k], v); else o[k] = clone(v); } return o; }
export async function setDoc(r, d, opt) { window.FAKELOG && window.FAKELOG.push('set ' + r.path); DB.set(r.path, opt && opt.merge ? merge(DB.get(r.path), d) : clone(d)); fire(); }
export async function updateDoc(r, d) { if (!DB.has(r.path)) throw { code: 'not-found' }; let o = clone(DB.get(r.path)); for (const [k, v] of Object.entries(d)) { const ps = k.split('.'); let t = o; for (let i = 0; i < ps.length - 1; i++) t = t[ps[i]] = t[ps[i]] || {}; if (v === DEL) delete t[ps.at(-1)]; else if (v && v.__au) { const c = Array.isArray(t[ps.at(-1)]) ? t[ps.at(-1)] : []; v.__au.forEach(x => { if (!c.some(y => same(x, y))) c.push(clone(x)); }); t[ps.at(-1)] = c; } else if (v && v.__ar) t[ps.at(-1)] = (Array.isArray(t[ps.at(-1)]) ? t[ps.at(-1)] : []).filter(y => !v.__ar.some(x => same(x, y))); else t[ps.at(-1)] = clone(v); } DB.set(r.path, o); fire(); }
export async function deleteDoc(r) { DB.delete(r.path); fire(); }
export function writeBatch() { const ops = []; return { set: (r, d) => ops.push(() => DB.set(r.path, clone(d))), update: (r, d) => ops.push(() => updateDoc(r, d)), delete: r => ops.push(() => DB.delete(r.path)), commit: async () => { for (const o of ops) await o(); fire(); } }; }
// Transaction minimale : lecture puis écriture, sans concurrence réelle.
export async function runTransaction(db, fn) {
  const ops = [];
  const tx = { get: async r => dsnap(r.id, DB.get(r.path)), set: (r, d) => { ops.push(() => DB.set(r.path, clone(d))); return tx; }, update: (r, d) => { ops.push(() => DB.set(r.path, { ...clone(DB.get(r.path)), ...clone(d) })); return tx; }, delete: r => { ops.push(() => DB.delete(r.path)); return tx; } };
  const res = await fn(tx); ops.forEach(o => o()); if (ops.length) fire(); return res;
}
