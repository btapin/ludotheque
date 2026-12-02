// Restaure une sauvegarde produite par exporter.mjs.
// Usage : node restaurer.mjs sauvegarde.json [--ecrire] [--seulement=collection]
// Sans --ecrire, rien n'est modifié : le script indique seulement ce qu'il ferait.
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp, GeoPoint } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';

const [file, ...opts] = process.argv.slice(2);
if (!file) { console.error('Usage : node restaurer.mjs sauvegarde.json [--ecrire] [--seulement=collection]'); process.exit(1); }
const write = opts.includes('--ecrire');
const only = (opts.find(o => o.startsWith('--seulement=')) || '').split('=')[1];
const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!sa) { console.error('FIREBASE_SERVICE_ACCOUNT manquant'); process.exit(1); }
initializeApp({ credential: cert(JSON.parse(sa)) });
const db = getFirestore();
const dec = v => v && typeof v === 'object' && !Array.isArray(v)
  ? (v.__ts ? new Timestamp(v.__ts[0], v.__ts[1]) : v.__geo ? new GeoPoint(v.__geo[0], v.__geo[1]) : v.__ref ? db.doc(v.__ref)
    : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)])))
  : Array.isArray(v) ? v.map(dec) : v;

const save = JSON.parse(readFileSync(file, 'utf8'));
const paths = Object.keys(save.docs).filter(p => !only || p.split('/')[0] === only);
console.log(`Sauvegarde du ${save.date} : ${paths.length} documents${only ? ` (collection ${only})` : ''}.`);
if (!write) { console.log('Simulation uniquement. Ajoute --ecrire pour restaurer réellement.'); process.exit(0); }
let batch = db.batch(), k = 0;
for (const p of paths) {
  batch.set(db.doc(p), dec(save.docs[p]));
  if (++k % 400 === 0) { await batch.commit(); batch = db.batch(); }
}
await batch.commit();
console.log(`${paths.length} documents restaurés.`);
