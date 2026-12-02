// Exporte toute la base Firestore (collections et sous-collections) dans un fichier JSON.
// Identifiants : variable d'environnement FIREBASE_SERVICE_ACCOUNT (le JSON du compte de service).
// Usage : node exporter.mjs sortie.json
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp, GeoPoint, DocumentReference } from 'firebase-admin/firestore';
import { writeFileSync } from 'node:fs';

const out = process.argv[2] || 'sauvegarde.json';
const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!sa) { console.error('FIREBASE_SERVICE_ACCOUNT manquant'); process.exit(1); }
initializeApp({ credential: cert(JSON.parse(sa)) });
const db = getFirestore();

// Les types Firestore particuliers sont marqués pour pouvoir être restaurés à l'identique.
const enc = v => v instanceof Timestamp ? { __ts: [v.seconds, v.nanoseconds] }
  : v instanceof GeoPoint ? { __geo: [v.latitude, v.longitude] }
  : v instanceof DocumentReference ? { __ref: v.path }
  : Array.isArray(v) ? v.map(enc)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))
  : v;

const docs = {};
let n = 0;
async function walk(cols) {
  for (const col of cols) {
    const snap = await col.get();
    for (const d of snap.docs) {
      docs[d.ref.path] = enc(d.data()); n++;
      await walk(await d.ref.listCollections());
    }
    // documents « fantômes » (sans données) qui ont des sous-collections
    for (const ref of await col.listDocuments()) if (!(ref.path in docs)) await walk(await ref.listCollections());
  }
}
await walk(await db.listCollections());
writeFileSync(out, JSON.stringify({ version: 1, date: new Date().toISOString(), projet: JSON.parse(sa).project_id, documents: n, docs }));
console.log(`${n} documents exportés dans ${out}`);
