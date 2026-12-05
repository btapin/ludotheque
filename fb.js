// Connexion à Firebase (comptes, base de données, recherche IA).
// Chargé par index.html ; n'a pas besoin d'être modifié.
const V = '12.19.0';
const B = `https://www.gstatic.com/firebasejs/${V}/`;
const CFG = window.LUDO_FIREBASE || {};
// Notifications sur le téléphone même appli fermée : relais Cloudflare (worker/push.js) et clé publique Web Push de Firebase.
// Ces deux valeurs sont publiques. Tant qu'elles sont vides, les notifications restent dans l'appli.
const PUSH = { url: 'https://ludo-push.tapin-baptiste.workers.dev', vapid: 'BLOMb5kS8xbOJry7Ce99VbmYbWSVECVzbSQfEPzkDq2OvGzTiTHtcu58tk5-m1jlwPIA_c8GWH1IAks5wdihFhU' };


// ---------- Ludothèques partagées entre amis ----------
    // users/{uid}           : { pid, circle: { pid: { color, at } }, v: 2 }
    // users/{uid}/config/*  : réglages privés (feuille en cours…)
    // people/{pid}          : un joueur (relié à un compte quand uid est renseigné)
    // games/{id}            : un jeu, owners = joueurs qui le possèdent
    // plays/{id}            : une partie, visible par son auteur et ses participants
    // invites/{code}        : une invitation
    // live/{id}             : feuille de score en cours, que les autres joueurs peuvent reprendre
    // tables/{id}           : partie de jeu en ligne (Flip 7) : joueurs, invitations, état complet de la partie
function makeShared(FS, db, uid, email, push) {
      const ADMIN = String(email || '').toLowerCase() === 'tapin.baptiste@gmail.com';
      const D = (...p) => FS.doc(db, ...p), C = (...p) => FS.collection(db, ...p);
      const userRef = D('users', uid);
      const clean = d => JSON.parse(JSON.stringify(d));
      const bg = (p, onErr) => { p.catch(onErr); return Promise.resolve(); };
      const chunks = (a, n = 30) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
      let pid = '', circle = {}, started = false;
      const raw = { games: new Map(), plays: new Map(), people: new Map(), config: new Map(), gref: new Map(), reqIn: new Map(), reqOut: new Map(), cat: new Map(), notifs: new Map(), sugg: new Map(), rates: new Map(), live: new Map(), tables: new Map(), fb: new Map() };
      const subsGames = new Map(), subsPlays = new Map(), subsPeople = new Map();
      const fns = { games: [], plays: [], friends: [], config: [], ext: [], gref: [], pend: [], reqs: [], cat: [], notifs: [], sugg: [], rates: [], live: [], fb: [], tables: [] }, errs = [];
      const live = [];
      const toUI = v => v === pid ? 'me' : v, toDB = v => v === 'me' ? pid : v;
      const mArr = (a, f) => Array.isArray(a) ? a.map(f) : a;
      const mKeys = (o, f) => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).map(([k, v]) => [f(k), v])) : o;
      function mapDoc(c, d, f) {
        d = { ...d };
        if (c === 'games') { d.owners = mArr(d.owners, f); if (typeof d.owner === 'string') d.owner = f(d.owner); if (Array.isArray(d.exts)) d.exts = d.exts.map(e => ({ ...e, owners: mArr(e && e.owners, f) })); }
        if (c === 'plays') {
          d.players = mArr(d.players, f); d.winners = mArr(d.winners, f); d.scores = mKeys(d.scores, f);
          if (d.teams) d.teams = mKeys(d.teams, f);
          if (d.sheet && typeof d.sheet === 'object' && d.sheet.values) d.sheet = { ...d.sheet, values: mKeys(d.sheet.values, f) };
          if (Array.isArray(d.history)) d.history = d.history.map(h => ({ ...h, by: f(h && h.by) }));
          if (Array.isArray(d.comments)) d.comments = d.comments.map(c => ({ ...c, by: f(c && c.by) }));
        }
        if (c === 'sheet') { if (typeof d.first === 'string' && d.first) d.first = f(d.first); d.players = mArr(d.players, f); d.values = mKeys(d.values, f); d.teams = mKeys(d.teams, f); d.keep = mKeys(d.keep, f); }
        if (c === 'people' && typeof d.partner === 'string') d.partner = f(d.partner);
        return d;
      }
      // ----- diffusion vers l'appli -----
      let tE = 0;
      function emit() {
        clearTimeout(tE);
        tE = setTimeout(() => {
          const ppl = id => raw.people.get(id);
          const games = [...raw.games.values()].map(d => mapDoc('games', d, toUI));
          const plays = [...raw.plays.values()].map(d => mapDoc('plays', d, toUI));
          const isPend = id => !!(circle[id] && circle[id].pending);
          const pend = Object.keys(circle).filter(id => isPend(id) && ppl(id)).map(id => ({ ...mapDoc('people', ppl(id), toUI), id }));
          const reqs = [...raw.reqIn.values()].filter(r => r.status === 'pending' && !(circle[r.fromPid] && !circle[r.fromPid].pending)).map(r => ({ id: r.id, from: r.fromPid, person: ppl(r.fromPid) ? { ...mapDoc('people', ppl(r.fromPid), toUI), id: r.fromPid } : { id: r.fromPid, name: '…' } }));
          const friends = Object.keys(circle).filter(id => id !== pid && !isPend(id) && ppl(id)).map(id => {
            const p = ppl(id);
            return { ...mapDoc('people', p, toUI), id, color: circle[id] && circle[id].color || p.color || '', linked: !!p.uid, editable: !p.uid ? p.createdBy === uid : p.uid === uid };
          });
          const ext = [...raw.people.values()].filter(p => p.id !== pid && (!circle[p.id] || circle[p.id].pending)).map(p => ({ ...mapDoc('people', p, toUI), linked: !!p.uid }));
          const me = ppl(pid);
          const config = [...[...raw.config.values()].filter(c => !me || c.id !== 'profile'), ...(me ? [{ ...mapDoc('people', me, toUI), id: 'profile' }] : [])];
          const gref = [...raw.gref.values()].filter(g => !raw.games.has(g.id)).map(d => mapDoc('games', d, toUI));
          const cat = [...raw.cat.values()];
          const notifs = [...raw.notifs.values()].sort((a, b) => b.at - a.at), sugg = [...raw.sugg.values()];
          const rates = [...raw.rates.values()];
          const live = [...raw.live.values()].filter(d => d.sheet)
            .map(d => ({ id: d.id, at: d.at, mine: d.holder === uid, holder: toUI(d.holderPid), sheet: mapDoc('sheet', { ...d.sheet, lid: d.id }, toUI) }));
          const fb = [...raw.fb.values()].map(d => ({ ...d, mine: d.by === uid })).sort((a, b) => (b.lastAt || b.at) - (a.lastAt || a.at));
          const tables = [...raw.tables.values()].map(d => ({ ...d, mePid: pid })).sort((a, b) => (b.at || 0) - (a.at || 0));
          const out = { games, plays, friends, config, ext, gref, pend, reqs, cat, notifs, sugg, rates, live, fb, tables };
          for (const k in fns) fns[k].forEach(f => f(out[k], { fromCache: false }));
          fetchMissing();
        }, 30);
      }
      const fail = e => errs.forEach(f => f(e));
      // Joueurs cités dans des jeux ou parties sans être dans le cercle : on récupère au moins leur nom.
      const asked = new Set();
      function fetchMissing() {
        const need = new Set();
        raw.games.forEach(g => (g.owners || []).forEach(o => need.add(o)));
        raw.plays.forEach(p => (p.players || []).forEach(o => need.add(o)));
        raw.gref.forEach(g => (g.owners || []).forEach(o => need.add(o)));
        raw.reqIn.forEach(r => need.add(r.fromPid));
        const miss = [...need].filter(id => typeof id === 'string' && id && id !== 'me' && !raw.people.has(id) && !asked.has(id));
        const missG = [...new Set([...raw.plays.values()].map(p => p.gameId))].filter(id => typeof id === 'string' && id && !raw.games.has(id) && !raw.gref.has(id) && !asked.has('g:' + id));
        for (const ch of chunks(missG)) {
          ch.forEach(id => asked.add('g:' + id));
          FS.getDocs(FS.query(C('games'), FS.where(FS.documentId(), 'in', ch))).then(s => {
            s.docs.forEach(d => raw.gref.set(d.id, { ...d.data(), id: d.id })); if (s.size) emit();
          }).catch(() => {});
        }
        for (const ch of chunks(miss)) {
          ch.forEach(id => asked.add(id));
          FS.getDocs(FS.query(C('people'), FS.where(FS.documentId(), 'in', ch))).then(s => {
            s.docs.forEach(d => raw.people.set(d.id, { ...d.data(), id: d.id })); if (s.size) emit();
          }).catch(() => {});
        }
      }
      // ----- abonnements -----
      function resub(map, keys, make) {
        const want = new Set(keys);
        for (const [k, u] of map) if (!want.has(k)) { u(); map.delete(k); }
        for (const k of want) if (!map.has(k)) map.set(k, make(k));
      }
      function watchQuery(q, target, bucket, key) {
        // bucket : ids vus par cette requête, pour retirer les documents qui en sortent
        const seen = new Set();
        return FS.onSnapshot(q, s => {
          const now = new Set();
          s.docs.forEach(d => { now.add(d.id); raw[target].set(d.id, { ...d.data(), id: d.id }); bucket.set(d.id, (bucket.get(d.id) || new Set()).add(key)); });
          for (const id of seen) if (!now.has(id)) { const b = bucket.get(id); if (b) { b.delete(key); if (!b.size) { bucket.delete(id); raw[target].delete(id); } } }
          seen.clear(); now.forEach(i => seen.add(i));
          emit();
        }, fail);
      }
      const gB = new Map(), pB = new Map(), peB = new Map();
      // Catalogue commun : chaque boîte est reliée à une fiche du catalogue.
      const CATF = ['name', 'photo', 'minPlayers', 'maxPlayers', 'duration', 'durPer', 'minAge', 'complexity', 'types', 'year', 'designer', 'publisher', 'description', 'sheet', 'teams', 'teamsMin', 'teamsMax', 'tSizeMin', 'tSizeMax', 'teamsOpt', 'modes', 'mN', 'crit', 'gzx', 'pCounts', 'strat', 'luck', 'inter'];
      const catFields = g => { const o = {}; CATF.forEach(k => { if (g[k] !== undefined) o[k] = g[k]; }); return o; };
      const nrm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
      let catReady = false, linking = false, linked = false;
      async function autoLink() {
        if (linked || linking || !catReady || !raw.games.size) return;
        linking = true;
        try {
          for (const g of [...raw.games.values()]) {
            if (g.catalogId || g.createdBy !== uid) continue;
            let c = [...raw.cat.values()].find(x => nrm(x.name) === nrm(g.name) && x.status !== 'refused');
            while (c && c.status === 'merged' && c.mergedInto && raw.cat.get(c.mergedInto)) c = raw.cat.get(c.mergedInto);
            let cid = c && c.id;
            if (!cid) {
              cid = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
              const nd = { ...catFields(g), status: 'pending', createdBy: uid, createdAt: Date.now(), fromBox: g.id };
              raw.cat.set(cid, { ...nd, id: cid });
              await FS.setDoc(D('catalog', cid), clean(nd));
            }
            raw.games.set(g.id, { ...g, catalogId: cid });
            await FS.updateDoc(D('games', g.id), { catalogId: cid });
          }
          linked = true;
        } catch (e) { console.warn('catalogue', e); }
        linking = false; emit();
      }
      function refreshCircle() {
        const ids = [...new Set([pid, ...Object.keys(circle)])];
        const ch = chunks(ids).map(c => c.slice().sort().join(','));
        resub(subsPeople, ch, k => watchQuery(FS.query(C('people'), FS.where(FS.documentId(), 'in', k.split(','))), 'people', peB, 'c:' + k));
        resub(subsGames, ['me', ...ch], k => k === 'me'
          ? watchQuery(FS.query(C('games'), FS.where('createdBy', '==', uid)), 'games', gB, 'mine')
          : watchQuery(FS.query(C('games'), FS.where('owners', 'array-contains-any', k.split(','))), 'games', gB, 'o:' + k));
      }
      function run() {
        live.push(FS.onSnapshot(userRef, s => {
          const d = s.data() || {};
          circle = d.circle && typeof d.circle === 'object' ? d.circle : {};
          refreshCircle(); emit();
        }, fail));
        resub(subsPlays, ['p', 'c'], k => watchQuery(k === 'p'
          ? FS.query(C('plays'), FS.where('players', 'array-contains', pid))
          : FS.query(C('plays'), FS.where('createdBy', '==', uid)), 'plays', pB, k));
        live.push(FS.onSnapshot(C('catalog'), s => {
          raw.cat.clear(); s.docs.forEach(d => raw.cat.set(d.id, { ...d.data(), id: d.id })); emit(); catReady = true; autoLink();
        }, fail));
        FS.setDoc(D('accounts', uid), { email: String(email || ''), lastSeen: Date.now() }, { merge: true }).catch(() => {});
        // Notes des jeux (1 à 5 étoiles) : visibles de tous pour calculer les moyennes.
        live.push(FS.onSnapshot(C('ratings'), s => {
          raw.rates.clear(); s.docs.forEach(d => raw.rates.set(d.id, { ...d.data(), id: d.id })); emit();
        }, e => console.warn('notes', e)));
        // Notifications : les miennes, et celles de l'administrateur si c'est moi.
        live.push(FS.onSnapshot(FS.query(C('notifs'), FS.where('to', 'in', ADMIN ? [uid, 'admin'] : [uid])), s => {
          raw.notifs.clear(); s.docs.forEach(d => raw.notifs.set(d.id, { ...d.data(), id: d.id })); emit();
        }, e => console.warn('notifs', e)));
        // Suggestions de modification : les miennes, ou toutes pour l'administrateur.
        live.push(FS.onSnapshot(ADMIN ? FS.query(C('suggestions'), FS.where('status', '==', 'pending')) : FS.query(C('suggestions'), FS.where('by', '==', uid)), s => {
          raw.sugg.clear(); s.docs.forEach(d => raw.sugg.set(d.id, { ...d.data(), id: d.id })); emit();
        }, e => console.warn('suggestions', e)));
        live.push(FS.onSnapshot(FS.query(C('requests'), FS.where('toUid', '==', uid)), s => {
          raw.reqIn.clear(); s.docs.forEach(d => raw.reqIn.set(d.id, { ...d.data(), id: d.id })); emit();
        }, fail));
        // Mes demandes : acceptées -> l'ami devient confirmé ; refusées -> retirées.
        live.push(FS.onSnapshot(FS.query(C('requests'), FS.where('from', '==', uid)), s => {
          s.docs.forEach(d => {
            const r = d.data();
            if (r.status === 'accepted') {
              if (circle[r.toPid] && circle[r.toPid].pending) { const e = { color: circle[r.toPid].color || '', at: circle[r.toPid].at || Date.now() }; circle = { ...circle, [r.toPid]: e }; FS.updateDoc(userRef, { ['circle.' + r.toPid]: e }).catch(() => {}); refreshCircle(); emit(); }
              FS.deleteDoc(d.ref || D('requests', d.id)).catch(() => {});
            } else if (r.status === 'refused') {
              if (circle[r.toPid]) { const n = { ...circle }; delete n[r.toPid]; circle = n; FS.updateDoc(userRef, { ['circle.' + r.toPid]: FS.deleteField() }).catch(() => {}); refreshCircle(); emit(); }
              FS.deleteDoc(D('requests', d.id)).catch(() => {});
            }
          });
        }, fail));
        // Réclamations et suggestions : les miennes, ou toutes pour l'administrateur.
        live.push(FS.onSnapshot(ADMIN ? C('feedback') : FS.query(C('feedback'), FS.where('by', '==', uid)), s => {
          raw.fb.clear(); s.docs.forEach(d => raw.fb.set(d.id, { ...d.data(), id: d.id })); emit();
        }, e => console.warn('retours', e)));
        // Feuilles en cours où je joue : on peut les reprendre si le téléphone de celui qui la tient s'éteint.
        live.push(FS.onSnapshot(FS.query(C('live'), FS.where('players', 'array-contains', pid)), s => {
          raw.live.clear(); s.docs.forEach(d => raw.live.set(d.id, { ...d.data(), id: d.id })); emit();
        }, e => console.warn('feuilles en cours', e)));
        // Parties en ligne où je suis invité ou joueur.
        live.push(FS.onSnapshot(FS.query(C('tables'), FS.where('uids', 'array-contains', uid)), s => {
          raw.tables.clear(); s.docs.forEach(d => raw.tables.set(d.id, { ...d.data(), id: d.id })); emit();
        }, e => console.warn('parties en ligne', e)));
        live.push(FS.onSnapshot(C('users', uid, 'config'), s => {
          raw.config.clear(); s.docs.forEach(d => raw.config.set(d.id, { ...d.data(), id: d.id })); emit();
        }, fail));
      }
      // ----- migration des données d'un ancien compte -----
      async function legacy() {
        const out = {};
        for (const c of ['games', 'plays', 'friends', 'config']) {
          const s = await FS.getDocs(C('users', uid, c));
          out[c] = s.docs.map(d => ({ ...d.data(), id: d.id }));
        }
        return out;
      }
      async function migrate(L) {
        const me = uid, prof = L.config.find(c => c.id === 'profile') || {};
        const map = v => v === 'me' ? me : v;
        const ops = [];
        const strip = d => { const o = { ...d }; delete o.id; return o; };
        ops.push([D('people', me), { name: String(prof.name || 'Moi').slice(0, 40), avatar: prof.avatar || null, photo: prof.photo || '', gender: prof.gender || '', partner: map(prof.partner || ''), uid, createdBy: uid, createdAt: Date.now() }]);
        const circ = {};
        for (const f of L.friends) {
          ops.push([D('people', f.id), { ...strip(f), partner: map(f.partner || ''), uid: '', createdBy: uid, createdAt: Number(f.createdAt) || Date.now() }]);
          circ[f.id] = { color: f.color || '', at: Date.now() };
        }
        for (const g of L.games) ops.push([D('games', g.id), { ...mapDoc('games', strip(g), map), createdBy: uid }]);
        for (const p of L.plays) ops.push([D('plays', p.id), { ...mapDoc('plays', strip(p), map), createdBy: uid, history: [{ by: me, at: Number(p.createdAt) || Date.now(), act: 'create' }] }]);
        // Le profil d'abord : si les nouvelles règles ne sont pas publiées, on s'arrête là sans rien abîmer.
        await FS.setDoc(ops[0][0], clean(ops[0][1]));
        for (const ch of chunks(ops.slice(1), 400)) {
          const b = FS.writeBatch(db); ch.forEach(([r, d]) => b.set(r, clean(d))); await b.commit();
        }
        await FS.setDoc(userRef, { pid: me, circle: circ, v: 2, migratedAt: Date.now() }, { merge: true });
      }
      // Copie partagée de ma feuille en cours, si un autre joueur de la partie a un compte.
      // Prévient le joueur dont c'est le tour (mode ping-pong) et tout le monde en fin de partie.
      function tableNotes(id, a, b) {
        // L'organisateur n'avait pas d'uid dans sa place (parties créées avant 1.11.5) : on le retrouve par hostUid.
        const seatUid = p => (b.seats.find(s => s.pid === p) || {}).uid || (p === b.hostPid ? b.hostUid : '');
        const left = b.left || [];
        if (b.status === 'play' && b.mode === 'pp' && b.st && b.st.need && b.st.need.s) {
          const now = b.st.need.s, was = a && a.st && a.st.need && a.st.need.s, u = seatUid(now);
          if (now !== was && u && u !== uid && !left.includes(now)) api.notify(u, 'f7_turn', 'C’est ton tour dans la partie de Flip 7', id);
        }
        if (b.status === 'end' && a && a.status !== 'end') {
          const w = b.st.seats.slice().sort((x, y) => y.total - x.total)[0];
          for (const s of b.seats) if (!s.bot && seatUid(s.pid) && seatUid(s.pid) !== uid && !left.includes(s.pid)) api.notify(seatUid(s.pid), 'f7_end', `Partie de Flip 7 terminée : ${s.pid === w.id ? 'tu as gagné' : w.name + ' a gagné'}`, id);
        }
      }
      function liveSync(d, force) {
        const id = String(d && d.lid || ''); if (!id || !d.gameId) return;
        const cur = raw.live.get(id);
        if (cur && cur.holder !== uid && !force) return;
        const pl = (Array.isArray(d.players) ? d.players : []).map(toDB);
        const others = pl.filter(x => x !== pid && (raw.people.get(x) || {}).uid);
        if (!others.length) { if (cur) { raw.live.delete(id); FS.deleteDoc(D('live', id)).catch(() => {}); } return; }
        const sheet = mapDoc('sheet', d, toDB); delete sheet.id; delete sheet.lid;
        const nd = { createdBy: cur && cur.createdBy || uid, holder: uid, holderPid: pid, players: [...new Set([pid, ...pl])], at: Date.now(), sheet: clean(sheet) };
        raw.live.set(id, { ...nd, id });
        FS.setDoc(D('live', id), nd).catch(e => console.warn('feuille partagée', e));
      }
      const randCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; const r = crypto.getRandomValues(new Uint32Array(8)); r.forEach(n => s += A[n % A.length]); return s; };
      const api = {
        shared: true, uid,
        get pid() { return pid; },
        // 'ready' : tout est prêt ; 'onboard' : nouveau compte à configurer
        async start() {
          let s, server = true;
          try { s = await FS.getDocFromServer(userRef); } catch (e) { server = false; s = await FS.getDoc(userRef).catch(() => null); }
          const d = s && s.exists() ? s.data() : null;
          try { const b = await FS.getDoc(D('blocked', uid)); if (b.exists()) throw { code: 'blocked' }; } catch (e) { if (e && e.code === 'blocked') throw e; }
          if (d && d.v === 2 && d.pid) { pid = d.pid; circle = d.circle || {}; }
          else if (!server) throw { code: 'unavailable' };
          else {
            const why = d ? 'profil sans partage' : 'profil introuvable';
            let L; try { L = await legacy(); } catch (e) { e.step = 'lecture anciennes données, ' + why; throw e; }
            if (!L.games.length && !L.plays.length && !L.friends.length) return 'onboard';
            try { await migrate(L); } catch (e) { e.step = 'migration, ' + why; throw e; } pid = uid;
          }
          started = true; run(); return 'ready';
        },
        sub(c, f, err) { (fns[c] = fns[c] || []).push(f); if (err) errs.push(err); if (started) emit(); },
        set(c, id, d, onErr) {
          if (c === 'games') {
            const base = raw.games.get(id), out = mapDoc('games', d, toDB);
            out.createdBy = base && base.createdBy || uid; delete out.id; delete out.history;
            out.catalogId = d.catalogId || (base && base.catalogId) || '';
            raw.games.set(id, { ...out, id }); emit();
            return bg(FS.setDoc(D('games', id), clean(out)), onErr);
          }
          if (c === 'plays') {
            const base = raw.plays.get(id), out = mapDoc('plays', d, toDB);
            out.createdBy = base && base.createdBy || uid; delete out.id;
            if (out.comments === undefined && base && Array.isArray(base.comments)) out.comments = base.comments;
            out.history = [...(base && Array.isArray(base.history) ? base.history : []), { by: pid, at: Date.now(), act: base ? 'edit' : 'create' }].slice(-30);
            raw.plays.set(id, { ...out, id }); emit();
            return bg(FS.setDoc(D('plays', id), clean(out)), onErr);
          }
          if (c === 'friends' || (c === 'config' && id === 'profile')) {
            const pId = c === 'friends' ? id : pid, p = raw.people.get(pId);
            const f = { name: String(d.name || '').slice(0, 40), avatar: d.avatar || null, photo: d.photo || '', gender: d.gender || '', partner: toDB(d.partner || '') };
            const jobs = [];
            if (!p) {
              const nd = { ...f, uid: '', createdBy: uid, createdAt: Date.now() };
              raw.people.set(pId, { ...nd, id: pId });
              jobs.push(FS.setDoc(D('people', pId), clean(nd)));
            } else if (p.uid === uid || (!p.uid && p.createdBy === uid)) {
              raw.people.set(pId, { ...p, ...f });
              jobs.push(FS.setDoc(D('people', pId), clean(f), { merge: true }));
            } else if ((p.partner || '') !== f.partner) {
              raw.people.set(pId, { ...p, partner: f.partner });
              jobs.push(FS.updateDoc(D('people', pId), { partner: f.partner }));
            }
            if (c === 'friends' && (!circle[pId] || (circle[pId].color || '') !== (d.color || ''))) {
              circle = { ...circle, [pId]: { color: d.color || '', at: (circle[pId] && circle[pId].at) || Date.now() } };
              jobs.push(FS.setDoc(userRef, { circle: { [pId]: circle[pId] } }, { merge: true }));
              refreshCircle();
            }
            emit();
            return bg(Promise.all(jobs), onErr);
          }
          if (c === 'config') {
            raw.config.set(id, { ...d, id }); emit();
            if (id === 'sheet') liveSync(d, false);
            return bg(FS.setDoc(D('users', uid, 'config', id), clean(d)), onErr);
          }
          return Promise.resolve();
        },
        del(c, id, onErr) {
          if (c === 'friends') {
            const n = { ...circle }; delete n[id]; circle = n; refreshCircle(); emit();
            return bg(FS.updateDoc(userRef, { ['circle.' + id]: FS.deleteField() }), onErr);
          }
          if (c === 'games' || c === 'plays') { raw[c].delete(id); emit(); return bg(FS.deleteDoc(D(c, id)), onErr); }
          if (c === 'config') {
            if (id === 'sheet') { const o = raw.config.get('sheet'), l = o && raw.live.get(String(o.lid || '')); if (l && l.holder === uid) { raw.live.delete(l.id); FS.deleteDoc(D('live', l.id)).catch(() => {}); } }
            raw.config.delete(id); emit(); return bg(FS.deleteDoc(D('users', uid, 'config', id)), onErr);
          }
          return Promise.resolve();
        },
        // Reprendre une feuille tenue par un autre joueur : je deviens celui qui la tient.
        takeSheet(id) {
          const l = raw.live.get(id); if (!l) return null;
          const sh = mapDoc('sheet', { ...l.sheet, lid: id }, toUI);
          raw.live.set(id, { ...l, holder: uid, holderPid: pid, at: Date.now() });
          return sh;
        },
        // Réclamations et suggestions envoyées à l'administrateur, avec un fil de réponses.
        async feedback(type, text, photo, meta) {
          const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), now = Date.now();
          const me = raw.people.get(pid) || {};
          const d = { by: uid, byPid: pid, name: String(me.name || ''), handle: String(me.handle || ''), email: String(email || ''), type: ['bug', 'idea', 'complaint'].includes(type) ? type : 'idea', text: String(text || '').trim().slice(0, 2000), photo: photo || '', status: 'new', at: now, lastAt: now, replies: [], ...(meta || {}) };
          raw.fb.set(id, { ...d, id }); emit();
          await FS.setDoc(D('feedback', id), d);
          api.notify('admin', 'fb_new', `${d.name || 'Quelqu’un'} : ${d.text.slice(0, 140)}`, id);
          return id;
        },
        async fbReply(id, text) {
          const f = raw.fb.get(id); if (!f) return; const r = { at: Date.now(), text: String(text || '').trim().slice(0, 2000), admin: ADMIN && f.by !== uid }; if (!r.text) return;
          raw.fb.set(id, { ...f, replies: [...(f.replies || []), r], lastAt: r.at }); emit();
          const st = r.admin && f.status === 'new' ? { status: 'doing' } : {};
          if (st.status) raw.fb.set(id, { ...raw.fb.get(id), ...st });
          await FS.updateDoc(D('feedback', id), { replies: FS.arrayUnion(r), lastAt: r.at, ...st });
          if (r.admin) api.notify(f.by, 'fb_reply', r.text.slice(0, 160), id); else api.notify('admin', 'fb_new', `${f.name || 'Quelqu’un'} a répondu : ${r.text.slice(0, 120)}`, id);
        },
        // Commentaires sur une partie : chaque participant ajoute les siens.
        async comment(playId, text) {
          const p = raw.plays.get(playId); if (!p) return;
          const c = { by: pid, at: Date.now(), text: String(text || '').trim().slice(0, 500) }; if (!c.text) return;
          raw.plays.set(playId, { ...p, comments: [...(Array.isArray(p.comments) ? p.comments : []), c] }); emit();
          await FS.updateDoc(D('plays', playId), { comments: FS.arrayUnion(c) });
          const me = raw.people.get(pid) || {};
          for (const o of new Set(p.players || [])) { const u = o !== pid && (raw.people.get(o) || {}).uid; if (u) api.notify(u, 'comment', `${me.name || 'Quelqu’un'} : ${c.text.slice(0, 140)}`, playId); }
        },
        async uncomment(playId, at) {
          const p = raw.plays.get(playId); if (!p) return;
          const c = (p.comments || []).find(x => x.by === pid && x.at === at); if (!c) return;
          raw.plays.set(playId, { ...p, comments: p.comments.filter(x => x !== c) }); emit();
          await FS.updateDoc(D('plays', playId), { comments: FS.arrayRemove(c) });
        },
        // ---------- parties en ligne ----------
        async tableCreate(t) {
          const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
          const seats = t.seats.map(s => (s.pid === 'me' ? { ...s, pid, uid } : s));
          const humans = seats.filter(s => !s.bot);
          const d = clean({ game: t.game, mode: t.mode || 'pp', hostUid: uid, hostPid: pid, hostName: (raw.people.get(pid) || {}).name || '',
            uids: [uid, ...humans.filter(s => s.uid && s.uid !== uid).map(s => s.uid)], players: humans.map(s => s.pid), seats,
            inv: Object.fromEntries(humans.filter(s => s.pid !== pid).map(s => [s.pid, 'wait'])), status: 'lobby', ver: 0,
            at: Date.now(), createdAt: Date.now(), lastBy: uid });
          await FS.setDoc(D('tables', id), d);
          raw.tables.set(id, { ...d, id }); emit();
          return id;
        },
        // Applique un changement à une table dans une transaction : fn(données) renvoie les champs modifiés, ou null pour ne rien faire.
        async tableMove(id, fn) {
          const ref = D('tables', id); let before = null;
          const res = await FS.runTransaction(db, async tx => {
            const s = await tx.get(ref); if (!s.exists()) return null;
            const d = s.data(), p = fn(d); if (!p) return null;
            const nd = clean({ ...d, ...p, ver: (d.ver || 0) + 1, at: Date.now(), lastBy: uid });
            if (nd.st && nd.st.phase === 'end' && nd.status === 'play') { nd.status = 'end'; nd.endAt = Date.now(); }
            tx.set(ref, nd); before = d; return nd;
          });
          if (res) { raw.tables.set(id, { ...res, id }); emit(); tableNotes(id, before, res); }
          return res;
        },
        tableDelete(id) { raw.tables.delete(id); emit(); return FS.deleteDoc(D('tables', id)); },
        stop() { live.forEach(u => u()); [subsGames, subsPlays, subsPeople].forEach(m => { m.forEach(u => u()); m.clear(); }); },
        // ----- cercle et invitations -----
        // Ajoute un joueur. S'il a un compte, il reçoit une demande d'ami à accepter.
        async addToCircle(id, direct) {
          let p = raw.people.get(id);
          if (!p) { const s = await FS.getDoc(D('people', id)); if (s.exists()) { p = { ...s.data(), id }; raw.people.set(id, p); } }
          const ask = !direct && p && p.uid && p.uid !== uid;
          circle = { ...circle, [id]: { color: '', at: Date.now(), ...(ask ? { pending: true } : {}) } }; refreshCircle(); emit();
          await FS.setDoc(userRef, { circle: { [id]: circle[id] } }, { merge: true });
          if (ask) await FS.setDoc(D('requests', uid + '_' + id), { from: uid, fromPid: pid, toPid: id, toUid: p.uid, at: Date.now(), status: 'pending' });
          return ask ? 'requested' : 'added';
        },
        async answerRequest(reqId, ok) {
          const r = raw.reqIn.get(reqId); if (!r) return;
          if (ok && !(circle[r.fromPid] && !circle[r.fromPid].pending)) await api.addToCircle(r.fromPid, true);
          raw.reqIn.set(reqId, { ...r, status: ok ? 'accepted' : 'refused' }); emit();
          await FS.updateDoc(D('requests', reqId), { status: ok ? 'accepted' : 'refused', answeredAt: Date.now() });
        },
        async cancelRequest(id) {
          const n = { ...circle }; delete n[id]; circle = n; refreshCircle(); emit();
          await FS.updateDoc(userRef, { ['circle.' + id]: FS.deleteField() });
          await FS.deleteDoc(D('requests', uid + '_' + id)).catch(() => {});
        },
        // ----- pseudos uniques -----
        normHandle: h => String(h || '').trim().replace(/^@+/, '').toLowerCase(),
        handleOk: h => /^[a-z0-9][a-z0-9_.-]{2,19}$/.test(h),
        async handleFree(h) { const s = await FS.getDoc(D('handles', h)); return !s.exists() || s.data().uid === uid; },
        async setHandle(h) {
          h = api.normHandle(h); if (!api.handleOk(h)) throw { code: 'invalid' };
          const me = raw.people.get(pid) || {}, old = me.handle || '';
          if (old === h) return;
          const s = await FS.getDoc(D('handles', h)); if (s.exists() && s.data().uid !== uid) throw { code: 'taken' };
          const b = FS.writeBatch(db);
          b.set(D('handles', h), { uid, pid, at: Date.now() });
          b.update(D('people', pid), { handle: h });
          if (old) b.delete(D('handles', old));
          await b.commit();
          raw.people.set(pid, { ...me, handle: h }); emit();
        },
        // Suppression du compte : le joueur reste dans les parties de ses amis, sans pseudo ni compte relié.
        async wipe() {
          api.stop();
          let me = raw.people.get(pid);
          if (!me && pid) { const s = await FS.getDoc(D('people', pid)); me = s.exists() ? s.data() : {}; }
          if (me && me.handle) await FS.deleteDoc(D('handles', me.handle)).catch(() => {});
          if (pid) await FS.updateDoc(D('people', pid), { uid: '', handle: '', deletedAt: Date.now() }).catch(() => {});
          for (const q of [FS.query(C('requests'), FS.where('from', '==', uid)), FS.query(C('requests'), FS.where('toUid', '==', uid))]) {
            try { const s = await FS.getDocs(q); for (const d of s.docs) await FS.deleteDoc(D('requests', d.id)).catch(() => {}); } catch (_) {}
          }
          for (const c of ['config', 'games', 'plays', 'friends']) {
            try { const s = await FS.getDocs(C('users', uid, c)); for (const d of s.docs) await FS.deleteDoc(D('users', uid, c, d.id)).catch(() => {}); } catch (_) {}
          }
          await FS.deleteDoc(userRef);
        },
        // ----- catalogue, journal, administration -----
        catFields,
        async catalogAdd(cid, fields) {
          const nd = { ...catFields(fields), status: 'pending', createdBy: uid, createdAt: Date.now() };
          raw.cat.set(cid, { ...nd, id: cid }); emit();
          await FS.setDoc(D('catalog', cid), clean(nd));
        },
        async catalogUpdate(cid, fields) {
          const c = raw.cat.get(cid); if (!c || c.createdBy !== uid || c.status !== 'pending') return;
          const f = catFields(fields); raw.cat.set(cid, { ...c, ...f }); emit();
          await FS.setDoc(D('catalog', cid), clean(f), { merge: true });
        },
        notify(to, type, text, ref) {
          const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
          return FS.setDoc(D('notifs', id), { to, from: uid, type, text: String(text || '').slice(0, 200), ref: ref || '', at: Date.now(), read: false })
            .then(() => { if (push && to !== 'admin') push(id); }).catch(e => console.warn('notif', e));
        },
        async readNotifs(ids) {
          for (const id of ids) { const n = raw.notifs.get(id); if (n && !n.read) { raw.notifs.set(id, { ...n, read: true }); FS.updateDoc(D('notifs', id), { read: true }).catch(() => {}); } }
          emit();
          // ménage : notifications lues depuis plus de 30 jours
          const lim = Date.now() - 30 * 864e5;
          for (const n of [...raw.notifs.values()]) if (n.read && n.at < lim) { raw.notifs.delete(n.id); FS.deleteDoc(D('notifs', n.id)).catch(() => {}); }
        },
        async rate(key, v) {
          const id = String(key).replace(/[^A-Za-z0-9_-]/g, '_') + '__' + uid;
          if (!v) { raw.rates.delete(id); emit(); return FS.deleteDoc(D('ratings', id)); }
          const d = { key: String(key), uid, v: Math.max(1, Math.min(5, Math.round(v))), at: Date.now() };
          raw.rates.set(id, { ...d, id }); emit();
          await FS.setDoc(D('ratings', id), d);
        },
        async suggest(cid, gameId, changes, name) {
          const id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          const d = { cid, gameId, name: String(name || ''), changes: clean(changes), by: uid, byPid: pid, status: 'pending', at: Date.now() };
          raw.sugg.set(id, { ...d, id }); emit();
          await FS.setDoc(D('suggestions', id), d);
          return id;
        },
        log(type, label, ref) {
          const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
          FS.setDoc(D('events', id), { uid, pid, type, label: String(label || '').slice(0, 200), ref: ref || '', at: Date.now() }).catch(() => {});
        },
        admin: {
          async saveCatalog(cid, fields, validate) {
            const f = catFields(fields), upd = { ...f, updatedAt: Date.now(), ...(validate ? { status: 'ok', validatedAt: Date.now() } : {}) };
            await FS.setDoc(D('catalog', cid), clean(upd), { merge: true });
            const s = await FS.getDocs(FS.query(C('games'), FS.where('catalogId', '==', cid)));
            for (const d of s.docs) await FS.updateDoc(D('games', d.id), clean(f)).catch(e => console.warn(e));
          },
          async answerSuggestion(sid, ok, fields) {
            const sg = raw.sugg.get(sid); if (!sg) return;
            if (ok) await api.admin.saveCatalog(sg.cid, { ...catFields(raw.cat.get(sg.cid) || {}), ...catFields(fields || sg.changes) }, false);
            await FS.updateDoc(D('suggestions', sid), { status: ok ? 'accepted' : 'refused', answeredAt: Date.now() });
            raw.sugg.delete(sid); emit();
          },
          async fbStatus(id, status) {
            const f = raw.fb.get(id); if (!f) return; raw.fb.set(id, { ...f, status }); emit();
            await FS.updateDoc(D('feedback', id), { status });
            if (status === 'done' && f.status !== 'done') api.notify(f.by, 'fb_done', `Ton message « ${String(f.text).slice(0, 80)} » est traité`, id);
          },
          async setStatus(cid, status) { await FS.updateDoc(D('catalog', cid), { status, ...(status === 'ok' ? { validatedAt: Date.now() } : {}) }); },
          async merge(from, to) {
            const t = raw.cat.get(to); if (!t) return;
            const s = await FS.getDocs(FS.query(C('games'), FS.where('catalogId', '==', from)));
            for (const d of s.docs) await FS.updateDoc(D('games', d.id), clean({ ...catFields(t), catalogId: to }));
            await FS.updateDoc(D('catalog', from), { status: 'merged', mergedInto: to });
          },
          async accounts() {
            const [a, u, b] = await Promise.all([FS.getDocs(C('accounts')), FS.getDocs(C('users')), FS.getDocs(C('blocked'))]);
            const users = new Map(u.docs.map(d => [d.id, d.data()])), blocked = new Set(b.docs.map(d => d.id));
            const ids = [...new Set([...a.docs.map(d => d.id), ...users.keys()])];
            const pids = ids.map(i => (users.get(i) || {}).pid).filter(Boolean), ppl = new Map();
            for (const ch of chunks(pids)) { const q = await FS.getDocs(FS.query(C('people'), FS.where(FS.documentId(), 'in', ch))); q.docs.forEach(d => ppl.set(d.id, d.data())); }
            const acc = new Map(a.docs.map(d => [d.id, d.data()]));
            const out = [];
            for (const i of ids) {
              const us = users.get(i) || {}, p = ppl.get(us.pid) || {}, ac = acc.get(i) || {};
              let plays = null;
              try { if (FS.getCountFromServer) plays = (await FS.getCountFromServer(FS.query(C('plays'), FS.where('createdBy', '==', i)))).data().count; } catch (_) {}
              out.push({ uid: i, email: ac.email || '', lastSeen: ac.lastSeen || 0, joined: us.joinedAt || us.migratedAt || 0, name: p.name || '', handle: p.handle || '', friends: Object.keys(us.circle || {}).length, plays, blocked: blocked.has(i) });
            }
            return out.sort((x, y) => (y.lastSeen || 0) - (x.lastSeen || 0));
          },
          async block(target, on) { if (on) await FS.setDoc(D('blocked', target), { at: Date.now(), by: uid }); else await FS.deleteDoc(D('blocked', target)); },
          async events() {
            const lim = Date.now() - 90 * 864e5;
            try { const old = await FS.getDocs(FS.query(C('events'), FS.where('at', '<', lim))); for (const d of old.docs) await FS.deleteDoc(D('events', d.id)).catch(() => {}); } catch (_) {}
            const q = FS.orderBy && FS.limit ? FS.query(C('events'), FS.orderBy('at', 'desc'), FS.limit(600)) : C('events');
            const s = await FS.getDocs(q);
            return s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => b.at - a.at);
          },
          async counts() {
            const out = {};
            try { const s = await FS.getDocs(FS.query(C('people'), FS.where('uid', '==', ''))); out.unlinked = s.docs.map(d => ({ id: d.id, name: d.data().name || '', createdBy: d.data().createdBy || '', deleted: !!d.data().deletedAt })); } catch (_) {}
            try { const d = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10); if (FS.getCountFromServer) out.plays30 = (await FS.getCountFromServer(FS.query(C('plays'), FS.where('date', '>=', d)))).data().count; } catch (_) {}
            return out;
          },
        },
        async findHandle(h) {
          h = api.normHandle(h); if (!api.handleOk(h)) return null;
          const s = await FS.getDoc(D('handles', h)); if (!s.exists()) return null;
          const hp = s.data().pid, p = await FS.getDoc(D('people', hp)); if (!p.exists()) return null;
          raw.people.set(hp, { ...p.data(), id: hp });
          return { ...mapDoc('people', p.data(), toUI), id: hp, linked: !!p.data().uid };
        },
        async suggestions() {
          // Les joueurs des cercles de mes amis inscrits, que je n'ai pas encore.
          const linked = Object.keys(circle).map(id => raw.people.get(id)).filter(p => p && p.uid && p.uid !== uid);
          const via = new Map();
          for (const p of linked) {
            try {
              const s = await FS.getDoc(D('users', p.uid));
              Object.keys((s.data() || {}).circle || {}).forEach(id => { if (id !== pid && !circle[id] && !via.has(id)) via.set(id, p.name); });
            } catch (_) {}
          }
          const out = [];
          for (const ch of chunks([...via.keys()])) {
            const s = await FS.getDocs(FS.query(C('people'), FS.where(FS.documentId(), 'in', ch)));
            s.docs.forEach(d => { raw.people.set(d.id, { ...d.data(), id: d.id }); out.push({ ...mapDoc('people', d.data(), toUI), id: d.id, via: via.get(d.id), linked: !!d.data().uid }); });
          }
          emit();
          return out;
        },
        async createInvite(forPid, email) {
          const code = randCode();
          await FS.setDoc(D('invites', code), { by: uid, byPid: pid, pid: forPid === 'me' ? '' : (forPid || ''), email: String(email || '').trim().toLowerCase(), at: Date.now(), usedBy: '' });
          return code;
        },
        async readInvite(code) {
          code = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
          const s = await FS.getDoc(D('invites', code));
          if (!s.exists()) return null;
          const inv = { ...s.data(), code };
          const host = (await FS.getDoc(D('users', inv.by))).data() || {};
          const ids = [...new Set([inv.byPid, ...Object.keys(host.circle || {})])].filter(Boolean);
          const people = [];
          for (const ch of chunks(ids)) {
            const q = await FS.getDocs(FS.query(C('people'), FS.where(FS.documentId(), 'in', ch)));
            q.docs.forEach(d => people.push({ ...d.data(), id: d.id }));
          }
          const host_ = people.find(p => p.id === inv.byPid);
          inv.byName = host_ ? host_.name : 'Un ami';
          inv.free = people.filter(p => !p.uid && p.id !== inv.byPid).sort((a, b) => (a.id === inv.pid ? -1 : b.id === inv.pid ? 1 : String(a.name).localeCompare(String(b.name), 'fr')));
          return inv;
        },
        // Rejoindre : soit en devenant un joueur existant (claim), soit avec un nouveau profil.
        async join(inv, claimPid, name) {
          let my;
          if (claimPid) {
            await FS.updateDoc(D('people', claimPid), { uid, invite: inv.code, claimedAt: Date.now() });
            my = claimPid;
          } else {
            my = uid;
            await FS.setDoc(D('people', my), { name: String(name || 'Moi').slice(0, 40), avatar: null, photo: '', gender: '', partner: '', uid, createdBy: uid, createdAt: Date.now() });
          }
          const circ = {};
          if (inv && inv.byPid) circ[inv.byPid] = { color: '', at: Date.now() };
          await FS.setDoc(userRef, { pid: my, circle: circ, v: 2, joinedAt: Date.now() }, { merge: true });
          if (inv) { try { await FS.updateDoc(D('invites', inv.code), { usedBy: uid, usedAt: Date.now() }); } catch (_) {} }
          pid = my; circle = circ; started = true; run();
        },
        // Un compte déjà configuré ouvre une invitation : on ajoute simplement l'ami à son cercle.
        async acceptAsFriend(inv) {
          if (inv.byPid && !circle[inv.byPid]) await api.addToCircle(inv.byPid, true);
          try { await FS.updateDoc(D('invites', inv.code), { usedBy: uid, usedAt: Date.now() }); } catch (_) {}
        },
      };
      return api;
    }
window.LUDO_MAKE_SHARED = makeShared;

async function boot() {
  if (!CFG.apiKey || /A_REMPLIR/.test(String(CFG.apiKey))) return null;
  const [A, AU, FS] = await Promise.all([
    import(B + 'firebase-app.js'),
    import(B + 'firebase-auth.js'),
    import(B + 'firebase-firestore.js'),
  ]);
  const app = A.initializeApp(CFG);

  // App Check (facultatif) : seulement si une clé reCAPTCHA v3 est renseignée dans config.js.
  if (CFG.appCheckKey) {
    try {
      const AC = await import(B + 'firebase-app-check.js');
      AC.initializeAppCheck(app, { provider: new AC.ReCaptchaV3Provider(CFG.appCheckKey), isTokenAutoRefreshEnabled: true });
    } catch (e) { console.warn('App Check', e); }
  }

  const auth = AU.getAuth(app);
  let db;
  try {
    db = FS.initializeFirestore(app, { localCache: FS.persistentLocalCache({ tabManager: FS.persistentMultipleTabManager() }) });
  } catch (e) {
    db = FS.getFirestore(app);
  }

  const models = {};
  async function getModel(name) {
    if (models[name]) return models[name];
    const AI = await import(B + 'firebase-ai.js');
    const ai = AI.getAI(app, { backend: new AI.GoogleAIBackend() });
    return (models[name] = AI.getGenerativeModel(ai, {
      model: name,
      generationConfig: { responseMimeType: 'application/json', temperature: 0, maxOutputTokens: 1500 },
    }, { timeout: 25000 }));
  }
  // Modèles essayés dans l'ordre si le précédent est indisponible ou sans quota gratuit.
  // Le dernier modèle qui a fonctionné est essayé en premier, puis les plus rapides.
  let okModel = '';
  try { okModel = localStorage.getItem('ludo-ai-model') || ''; } catch (_) {}
  const MODELS = [...new Set([okModel, CFG.aiModelForce, 'gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-2.5-flash-lite', CFG.aiModel].filter(Boolean))];
  function classify(e) {
    const msg = String((e && (e.message || e.code)) || e);
    const st = Number(e && e.customErrorData && e.customErrorData.status) || Number((msg.match(/\[(\d{3})\b/) || [])[1]) || 0;
    if (/app.?check|attestation/i.test(msg)) return 'app_check';
    if (st === 404 || /not found|is not supported|unknown model|no longer available/i.test(msg)) return 'model';
    if (/prepayment credits|prepay/i.test(msg)) return 'no_credits';
    if (st === 429 || /RESOURCE_EXHAUSTED|quota|too many requests/i.test(msg)) return /limit:\s*0\b|limit of 0/i.test(msg) ? 'model' : 'rate_limited';
    if (st === 403 || /has not been used|is disabled|SERVICE_DISABLED|api-not-enabled|PERMISSION_DENIED/i.test(msg)) return 'not_enabled';
    if (/network|failed to fetch|timeout|timed out|aborted/i.test(msg)) return navigator.onLine ? 'model' : 'offline';
    return 'upstream_error';
  }

  // ---- notifications sur le téléphone (Firebase Cloud Messaging + relais Cloudflare) ----
  // pushState : où en est l'inscription de ce téléphone (affiché dans le panneau des notifications).
  const pushState = { ok: false, why: 'pas encore essayé' };
  async function registerPush(fresh) {
    const no = why => { pushState.ok = false; pushState.why = why; return false; };
    if (!PUSH.url || !PUSH.vapid) return no('relais non configuré');
    if (!auth.currentUser) return no('pas connecté');
    if (!('Notification' in window) || !navigator.serviceWorker) return no('non pris en charge par ce navigateur');
    if (Notification.permission !== 'granted') return no(Notification.permission === 'denied' ? 'notifications refusées dans les réglages du téléphone' : 'notifications pas encore autorisées');
    try {
      const M = await import(B + 'firebase-messaging.js');
      if (!(await M.isSupported())) return no('non pris en charge par ce navigateur');
      const reg = await navigator.serviceWorker.ready, msg = M.getMessaging(app);
      // fresh : on jette le jeton gardé en mémoire par le SDK (il peut être périmé côté Firebase) et on en redemande un.
      if (fresh) { try { await M.deleteToken(msg); } catch (_) {} try { const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (_) {} }
      const tok = await M.getToken(msg, { vapidKey: PUSH.vapid, serviceWorkerRegistration: reg });
      if (!tok) return no('aucun jeton reçu');
      await FS.setDoc(FS.doc(db, 'pushTokens', auth.currentUser.uid), { t: { [tok]: Date.now() } }, { merge: true });
      pushState.ok = true; pushState.why = ''; return true;
    } catch (e) { console.warn('notifications téléphone', e); return no(String(e && (e.code || e.message) || e).slice(0, 140)); }
  }
  // Envoie une notification de test à soi-même, et renvoie la réponse du relais.
  async function testPush() {
    if (!auth.currentUser) return 'pas connecté';
    const id = 'test' + Date.now().toString(36);
    try { await FS.setDoc(FS.doc(db, 'notifs', id), { to: auth.currentUser.uid, from: auth.currentUser.uid, type: 'test', text: 'Les notifications arrivent bien sur ce téléphone.', ref: '', at: Date.now(), read: false }); }
    catch (e) { return 'notification non créée : ' + (e.code || e.message); }
    try {
      const t = await auth.currentUser.getIdToken();
      const r = await fetch(PUSH.url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t }, body: JSON.stringify({ id }) });
      return r.status + ' ' + (await r.text()).slice(0, 200);
    } catch (e) { return 'relais injoignable : ' + (e.message || e); }
  }
  async function sendPush(id) {
    if (!PUSH.url || !auth.currentUser) return;
    try {
      const t = await auth.currentUser.getIdToken();
      await fetch(PUSH.url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t }, body: JSON.stringify({ id }) });
    } catch (e) { console.warn('relais notifications', e); }
  }

  return {
    onAuth: cb => AU.onAuthStateChanged(auth, cb),
    signIn: (e, p) => AU.signInWithEmailAndPassword(auth, e, p),
    signUp: (e, p) => AU.createUserWithEmailAndPassword(auth, e, p),
    reset: e => AU.sendPasswordResetEmail(auth, e),
    signOut: () => AU.signOut(auth),
    async deleteAccount(pw, sh) {
      const u = auth.currentUser; if (!u) throw { code: 'auth/no-current-user' };
      await AU.reauthenticateWithCredential(u, AU.EmailAuthProvider.credential(u.email, pw));
      if (sh) await sh.wipe();
      await AU.deleteUser(u);
    },
    store(uid) {
      const col = c => FS.collection(db, 'users', uid, c);
      // Les écritures sont appliquées tout de suite en local, puis envoyées dès que le réseau le permet.
      const bg = (p, onErr) => { p.catch(onErr); return Promise.resolve(); };
      return {
        sub: (c, f, err) => FS.onSnapshot(col(c), s => f(s.docs.map(d => ({ ...d.data(), id: d.id })), s.metadata), err),
        set: (c, id, d, onErr) => bg(FS.setDoc(FS.doc(col(c), id), JSON.parse(JSON.stringify(d))), onErr),
        del: (c, id, onErr) => bg(FS.deleteDoc(FS.doc(col(c), id)), onErr),
      };
    },
    shared: (uid, email) => makeShared(FS, db, uid, email, sendPush),
    push: { ready: !!(PUSH.url && PUSH.vapid), register: registerPush, state: pushState, test: testPush },
    aiEnabled: CFG.ai !== false,
    async askJSON(prompt, opts = {}) {
      if (!navigator.onLine) throw { code: 'offline' };
      let last = null;
      for (const name of MODELS) {
        let res;
        try {
          const m = await getModel(name);
          res = await m.generateContent(prompt, opts.signal ? { signal: opts.signal } : undefined);
        } catch (e) {
          if (opts.signal && opts.signal.aborted) throw { code: 'cancelled' };
          console.warn('AI', name, e);
          const code = classify(e);
          last = { code, message: String((e && e.message) || e).slice(0, 300), model: name };
          if (code === 'model') continue; // modèle indisponible : on essaie le suivant
          throw last;
        }
        if (opts.signal && opts.signal.aborted) throw { code: 'cancelled' };
        try { localStorage.setItem('ludo-ai-model', name); } catch (_) {}
        const t = res.response.text();
        try { return JSON.parse(t); } catch (_) {}
        const a = t.indexOf('{'), b = t.lastIndexOf('}');
        if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (_) {} }
        throw { code: 'invalid_json', text: t };
      }
      if (last && /fetch|timeout|abort/i.test(last.message || '')) last.code = 'network';
      throw last || { code: 'upstream_error' };
    },
  };
}

if (!window.LUDO_TEST) boot()
  .then(fb => { window.LUDO_FB = fb; })
  .catch(e => { console.error('Firebase', e); window.LUDO_FB = null; window.LUDO_FB_ERR = String(e && e.message || e); })
  .finally(() => dispatchEvent(new Event('ludo-fb')));
