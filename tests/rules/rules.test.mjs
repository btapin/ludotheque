// Tests des règles de sécurité Firestore (firestore.rules), joués dans l'émulateur.
// Lancement : cd tests/rules && npm install && npm test   (Java requis pour l'émulateur)
import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where, arrayUnion } from 'firebase/firestore';

const ADMIN = 'tapin.baptiste@gmail.com';
let env;
const db = (uid, email) => (uid ? env.authenticatedContext(uid, { email: email || `${uid}@exemple.fr` }) : env.unauthenticatedContext()).firestore();
const seed = fn => env.withSecurityRulesDisabled(c => fn(c.firestore()));

before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-ludotheque', firestore: { rules: readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 } });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await seed(async f => {
    await setDoc(doc(f, 'users/alice'), { pid: 'P_A', circle: { P_B: {} } });
    await setDoc(doc(f, 'users/bob'), { pid: 'P_B', circle: { P_A: {} } });
    await setDoc(doc(f, 'users/eve'), { pid: 'P_E', circle: {} });
    await setDoc(doc(f, 'users/admin'), { pid: 'P_ADM', circle: {} });
    await setDoc(doc(f, 'games/g1'), { name: 'Azul', createdBy: 'alice', owners: ['P_A'] });
    await setDoc(doc(f, 'plays/p1'), { gameId: 'g1', createdBy: 'alice', players: ['P_A', 'P_B'] });
    await setDoc(doc(f, 'catalog/c1'), { name: 'Azul', createdBy: 'alice', status: 'pending' });
    await setDoc(doc(f, 'invites/CODE1'), { by: 'alice', pid: 'P_X', email: '' });
    await setDoc(doc(f, 'people/P_X'), { name: 'Xavier', uid: '', createdBy: 'alice' });
  });
});

test('sans connexion, rien n’est lisible', async () => {
  await assertFails(getDoc(doc(db(null), 'games/g1')));
  await assertFails(getDoc(doc(db(null), 'users/alice')));
});

test('jeux : création à son nom seulement', async () => {
  await assertSucceeds(setDoc(doc(db('bob'), 'games/g2'), { name: 'Zenith', createdBy: 'bob', owners: ['P_B'] }));
  await assertFails(setDoc(doc(db('bob'), 'games/g3'), { name: 'Faux', createdBy: 'alice', owners: ['P_A'] }));
});

test('jeux : seuls le créateur et les propriétaires modifient', async () => {
  await assertSucceeds(updateDoc(doc(db('alice'), 'games/g1'), { name: 'Azul Pavillon' }));
  await assertFails(updateDoc(doc(db('eve'), 'games/g1'), { name: 'Piraté' }));
  await assertFails(updateDoc(doc(db('alice'), 'games/g1'), { createdBy: 'eve' }));
  await assertFails(deleteDoc(doc(db('eve'), 'games/g1')));
  await assertSucceeds(updateDoc(doc(db('admin', ADMIN), 'games/g1'), { name: 'Azul (corrigé)' }));
});

test('parties : visibles par les participants seulement', async () => {
  await assertSucceeds(getDoc(doc(db('bob'), 'plays/p1')));
  await assertFails(getDoc(doc(db('eve'), 'plays/p1')));
  await assertFails(updateDoc(doc(db('eve'), 'plays/p1'), { gameId: 'x' }));
  await assertSucceeds(updateDoc(doc(db('bob'), 'plays/p1'), { duration: 30 }));
  await assertFails(getDocs(query(collection(db('eve'), 'plays'), where('players', 'array-contains', 'P_A'))));
});

test('parties : les participants ajoutent des commentaires', async () => {
  await assertSucceeds(updateDoc(doc(db('bob'), 'plays/p1'), { comments: arrayUnion({ by: 'P_B', at: 1, text: 'Revanche !' }) }));
  await assertFails(updateDoc(doc(db('eve'), 'plays/p1'), { comments: arrayUnion({ by: 'P_E', at: 2, text: 'Spam' }) }));
});

test('messages à l’administrateur : l’auteur et l’administrateur seulement', async () => {
  const F = { by: 'bob', type: 'bug', text: 'Souci', status: 'new', at: 1, lastAt: 1, replies: [] };
  await assertSucceeds(setDoc(doc(db('bob'), 'feedback/f1'), F));
  await assertFails(setDoc(doc(db('bob'), 'feedback/f2'), { ...F, status: 'done' }));
  await assertFails(setDoc(doc(db('eve'), 'feedback/f3'), F));
  await assertSucceeds(getDoc(doc(db('bob'), 'feedback/f1')));
  await assertFails(getDoc(doc(db('eve'), 'feedback/f1')));
  await assertSucceeds(getDocs(query(collection(db('bob'), 'feedback'), where('by', '==', 'bob'))));
  await assertSucceeds(updateDoc(doc(db('bob'), 'feedback/f1'), { replies: arrayUnion({ at: 2, text: 'Précision' }), lastAt: 2 }));
  await assertFails(updateDoc(doc(db('bob'), 'feedback/f1'), { status: 'done' }));
  await assertSucceeds(updateDoc(doc(db('admin', ADMIN), 'feedback/f1'), { status: 'doing' }));
  await assertSucceeds(getDocs(collection(db('admin', ADMIN), 'feedback')));
});

test('feuilles en cours : les joueurs la voient et peuvent la reprendre', async () => {
  const L = { createdBy: 'alice', holder: 'alice', holderPid: 'P_A', players: ['P_A', 'P_B'], at: 1, sheet: { gameId: 'g1' } };
  await assertSucceeds(setDoc(doc(db('alice'), 'live/s1'), L));
  await assertFails(setDoc(doc(db('eve'), 'live/s2'), { ...L, createdBy: 'alice' }));
  await assertSucceeds(getDocs(query(collection(db('bob'), 'live'), where('players', 'array-contains', 'P_B'))));
  await assertFails(getDoc(doc(db('eve'), 'live/s1')));
  await assertFails(updateDoc(doc(db('eve'), 'live/s1'), { holder: 'eve', holderPid: 'P_E' }));
  await assertFails(updateDoc(doc(db('bob'), 'live/s1'), { at: 2 }));
  await assertSucceeds(updateDoc(doc(db('bob'), 'live/s1'), { holder: 'bob', holderPid: 'P_B', at: 2 }));
  await assertFails(updateDoc(doc(db('alice'), 'live/s1'), { at: 3 }));
  await assertSucceeds(updateDoc(doc(db('alice'), 'live/s1'), { holder: 'alice', holderPid: 'P_A', at: 3 }));
  await assertFails(deleteDoc(doc(db('eve'), 'live/s1')));
  await assertSucceeds(deleteDoc(doc(db('alice'), 'live/s1')));
});

test('parties en ligne : réservées aux participants, versions successives', async () => {
  const T = { game: 'flip7', mode: 'pp', hostUid: 'alice', hostPid: 'P_A', uids: ['alice', 'bob'], players: ['P_A', 'P_B'], seats: [], inv: { P_B: 'wait' }, status: 'lobby', ver: 0 };
  await assertFails(setDoc(doc(db('eve'), 'tables/t0'), { ...T, hostUid: 'eve', uids: ['alice', 'bob'] }));
  await assertFails(setDoc(doc(db('alice'), 'tables/t0'), { ...T, ver: 3 }));
  await assertSucceeds(setDoc(doc(db('alice'), 'tables/t1'), T));
  await assertSucceeds(getDocs(query(collection(db('bob'), 'tables'), where('uids', 'array-contains', 'bob'))));
  await assertFails(getDoc(doc(db('eve'), 'tables/t1')));
  await assertSucceeds(updateDoc(doc(db('bob'), 'tables/t1'), { inv: { P_B: 'ok' }, ver: 1 }));
  await assertFails(updateDoc(doc(db('bob'), 'tables/t1'), { status: 'play', ver: 1 }));
  await assertFails(updateDoc(doc(db('bob'), 'tables/t1'), { uids: ['alice', 'bob', 'eve'], ver: 2 }));
  await assertFails(updateDoc(doc(db('eve'), 'tables/t1'), { status: 'stop', ver: 2 }));
  await assertSucceeds(updateDoc(doc(db('alice'), 'tables/t1'), { status: 'play', ver: 2 }));
  await assertFails(deleteDoc(doc(db('bob'), 'tables/t1')));
  await assertSucceeds(deleteDoc(doc(db('alice'), 'tables/t1')));
});

test('jetons de notification : chacun les siens', async () => {
  await assertSucceeds(setDoc(doc(db('alice'), 'pushTokens/alice'), { t: { abc: 1 } }));
  await assertFails(setDoc(doc(db('eve'), 'pushTokens/alice'), { t: { x: 1 } }));
  await assertFails(getDoc(doc(db('bob'), 'pushTokens/alice')));
  await assertSucceeds(getDoc(doc(db('alice'), 'pushTokens/alice')));
});

test('catalogue : proposé en attente, validé par l’administrateur seulement', async () => {
  await assertSucceeds(setDoc(doc(db('bob'), 'catalog/c2'), { name: 'Brass', createdBy: 'bob', status: 'pending' }));
  await assertFails(setDoc(doc(db('bob'), 'catalog/c3'), { name: 'Brass', createdBy: 'bob', status: 'ok' }));
  await assertFails(updateDoc(doc(db('alice'), 'catalog/c1'), { status: 'ok' }));
  await assertSucceeds(updateDoc(doc(db('alice'), 'catalog/c1'), { status: 'pending', year: 2017 }));
  await assertSucceeds(updateDoc(doc(db('admin', ADMIN), 'catalog/c1'), { status: 'ok' }));
});

test('journal d’activité : écrit par chacun, lu par l’administrateur', async () => {
  await assertSucceeds(setDoc(doc(db('bob'), 'events/e1'), { uid: 'bob', type: 'login', at: 1 }));
  await assertFails(setDoc(doc(db('bob'), 'events/e2'), { uid: 'alice', type: 'login', at: 1 }));
  await assertFails(getDoc(doc(db('bob'), 'events/e1')));
  await assertSucceeds(getDoc(doc(db('admin', ADMIN), 'events/e1')));
});

test('notifications : chacun ne lit que les siennes', async () => {
  await assertSucceeds(setDoc(doc(db('bob'), 'notifs/n1'), { to: 'alice', from: 'bob', text: 'Salut', read: false, at: 1 }));
  await assertSucceeds(setDoc(doc(db('bob'), 'notifs/n2'), { to: 'admin', from: 'bob', text: 'Jeu proposé', read: false, at: 1 }));
  await assertSucceeds(getDoc(doc(db('alice'), 'notifs/n1')));
  await assertFails(getDoc(doc(db('eve'), 'notifs/n1')));
  await assertFails(getDoc(doc(db('alice'), 'notifs/n2')));
  await assertSucceeds(getDoc(doc(db('admin', ADMIN), 'notifs/n2')));
  await assertSucceeds(updateDoc(doc(db('alice'), 'notifs/n1'), { read: true }));
  await assertFails(updateDoc(doc(db('alice'), 'notifs/n1'), { text: 'Modifié' }));
});

test('notes : une par personne, de 1 à 5', async () => {
  await assertSucceeds(setDoc(doc(db('bob'), 'ratings/c1__bob'), { key: 'c1', uid: 'bob', v: 4, at: 1 }));
  await assertFails(setDoc(doc(db('bob'), 'ratings/c1__alice'), { key: 'c1', uid: 'bob', v: 4, at: 1 }));
  await assertFails(setDoc(doc(db('bob'), 'ratings/c2__bob'), { key: 'c2', uid: 'bob', v: 9, at: 1 }));
});

test('suggestions : l’auteur et l’administrateur seulement', async () => {
  await assertSucceeds(setDoc(doc(db('bob'), 'suggestions/s1'), { cid: 'c1', by: 'bob', status: 'pending', changes: { duration: 45 } }));
  await assertFails(getDoc(doc(db('eve'), 'suggestions/s1')));
  await assertFails(updateDoc(doc(db('bob'), 'suggestions/s1'), { status: 'accepted' }));
  await assertSucceeds(updateDoc(doc(db('admin', ADMIN), 'suggestions/s1'), { status: 'accepted' }));
});

test('compte bloqué : plus aucun accès', async () => {
  await assertSucceeds(setDoc(doc(db('admin', ADMIN), 'blocked/eve'), { at: 1 }));
  await assertFails(setDoc(doc(db('bob'), 'blocked/alice'), { at: 1 }));
  await assertFails(getDoc(doc(db('eve'), 'games/g1')));
  await assertSucceeds(getDoc(doc(db('bob'), 'games/g1')));
});

test('comptes et pseudos', async () => {
  await assertSucceeds(setDoc(doc(db('bob'), 'accounts/bob'), { email: 'bob@exemple.fr', lastSeen: 1 }));
  await assertFails(getDoc(doc(db('eve'), 'accounts/bob')));
  await assertSucceeds(getDoc(doc(db('admin', ADMIN), 'accounts/bob')));
  await assertSucceeds(setDoc(doc(db('bob'), 'handles/bobby'), { uid: 'bob', pid: 'P_B' }));
  await assertFails(setDoc(doc(db('eve'), 'handles/bobby'), { uid: 'eve', pid: 'P_E' }));
  await assertFails(setDoc(doc(db('eve'), 'handles/A!'), { uid: 'eve', pid: 'P_E' }));
});

test('invitations : lisibles avec le code, jamais listées', async () => {
  await assertSucceeds(getDoc(doc(db('eve'), 'invites/CODE1')));
  await assertFails(getDocs(collection(db('eve'), 'invites')));
});

test('joueurs : un inconnu ne peut pas s’approprier un joueur sans invitation', async () => {
  await assertFails(updateDoc(doc(db('eve'), 'people/P_X'), { uid: 'eve', invite: 'FAUX', claimedAt: 1 }));
  await assertSucceeds(updateDoc(doc(db('eve'), 'people/P_X'), { uid: 'eve', invite: 'CODE1', claimedAt: 1 }));
});

test('données privées : réservées à leur titulaire', async () => {
  await seed(f => setDoc(doc(f, 'users/alice/config/sheet'), { draft: true }));
  await assertSucceeds(getDoc(doc(db('alice'), 'users/alice/config/sheet')));
  await assertFails(getDoc(doc(db('bob'), 'users/alice/config/sheet')));
  await assertFails(setDoc(doc(db('bob'), 'users/alice'), { pid: 'P_B' }));
});
