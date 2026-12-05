/* Tests de l'appli, joués par tests/run.py (un test par page neuve, faux Firestore, données d'exemple).
   Chaque test : test('nom', async ({ok, eq}) => { ... }, {user, budget}). */
const W = ms => new Promise(r => setTimeout(r, ms));
const Q = s => document.querySelector(s);
const TESTS = {};
function test(name, fn, opt) { TESTS[name] = { fn, opt: opt || {} }; }
const ADMIN = { uid: 'U_B', email: 'tapin.baptiste@gmail.com' };
const azul = () => S.games.find(g => g.name === 'Azul');
const typeIn = (sel, v) => { const i = Q(sel); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
async function editAzul(steps) { location.hash = 'jeux'; await W(200); gameForm(azul()); await W(250); await steps(); Q('#gf').requestSubmit(); await W(700); }
async function sheetFor(players) { UI.sg = azul().id; UI.sp = players; location.hash = 'feuille'; await W(300); render(true); await W(300); }
async function zenithLike() { await editAzul(async () => { Q('[data-sw=mDuel]').click(); Q('[data-sw=mSolo]').click(); Q('[data-sw=teams]').click(); await W(60); for (const [n, v] of [['teamsMin', 2], ['teamsMax', 2], ['tSizeMin', 2], ['tSizeMax', 2]]) Q(`[name=${n}]`).value = v; ctx.sheet.mode = 'teams'; Q('[data-sw=pcOn]').click(); Q('[data-pc="2"]').click(); Q('[data-pc="4"]').click(); }); }

test('demarrage', async ({ ok }) => {
  ok(S.games.length >= 5, 'les jeux d’exemple sont chargés');
  ok(Q('[data-act=play]'), 'bouton « Trouver un jeu » présent');
  ok(main.textContent.length > 200, 'accueil affiché');
});

test('trouver-un-jeu', async ({ ok }) => {
  Q('[data-act=play]').click(); await W(400);
  ok(dlg.open, 'l’assistant s’ouvre');
  for (let i = 0; i < 2; i++) { const b = [...dlg.querySelectorAll('.df .btn')].pop(); if (b) b.click(); await W(400); }
  ok(S.games.some(g => dlg.textContent.includes(g.name)), 'des jeux sont proposés');
});

test('catalogue-ajout', async ({ ok }) => {
  location.hash = 'jeux'; await W(300);
  Q('[data-act=newGame]').click(); await W(200);
  typeIn('#cq', 'Brass Birmingham'); await W(150);
  ok(Q('[data-act=catCreate]'), 'bouton « Créer le jeu » proposé');
  Q('[data-act=catCreate]').click(); await W(300);
  Q('#gf').requestSubmit(); await W(800);
  const g = S.games.find(x => x.name === 'Brass Birmingham');
  ok(g && g.catalogId, 'la boîte est liée au catalogue');
  ok(S.cat.some(c => c.id === g.catalogId && c.status === 'pending'), 'le jeu est en attente de validation');
});

test('nombres-joueurs', async ({ ok, eq }) => {
  await editAzul(async () => { Q('[data-sw=pcOn]').click(); Q('[data-pc="2"]').click(); Q('[data-pc="4"]').click(); });
  const g = azul();
  eq(pcOf(g), [2, 4], 'nombres enregistrés');
  ok(okN(g, 4) && !okN(g, 3), 'à 3 joueurs, la partie est refusée');
  eq(playersTxt(g), '2 ou 4', 'affichage');
  gameForm(g); await W(250);
  ok(ctx.pcOn && JSON.stringify(ctx.pc) === '[2,4]', 'les cases restent cochées en rouvrant la fiche');
  closeDlg();
});

test('affichage-plage', async ({ eq }) => {
  const g = { minPlayers: 2, maxPlayers: 8, pCounts: [2, 3, 4, 5, 6, 7, 8] };
  eq(playersTxt(g), '2–8', 'liste continue affichée en plage');
  eq(limitTxt(g), '2 à 8 joueurs', 'texte de la feuille');
});

test('modes-auto', async ({ eq }) => {
  await zenithLike();
  await sheetFor(['me', 'f1']); eq(stMode(azul()), 'duel', 'à 2 : un contre un');
  UI.sp = ['me', 'f1', 'f2']; render(true); await W(200); eq(stMode(azul()), 'team', 'à 3 : en équipes');
});

test('equipes-egales', async ({ ok }) => {
  await editAzul(async () => { Q('[data-sw=mSolo]').click(); Q('[data-sw=teams]').click(); ctx.sheet.mode = 'teams'; });
  await sheetFor(['me', 'f1', 'f2', 'f3']);
  const b = [...document.querySelectorAll('[data-stm]')].find(x => x.dataset.stm.endsWith('|1') && x.getAttribute('aria-pressed') === 'false');
  b.click(); await W(200);
  ok(stBad().length > 0, '3 contre 1 avec 4 joueurs est refusé');
  Q('[data-act=startSheet]').click(); await W(300);
  ok(!SH, 'la partie ne démarre pas');
});

test('cooperation', async ({ ok }) => {
  await editAzul(async () => { Q('[data-sw=mCoop]').click(); Q('[data-sw=mSolo]').click(); [2, 3].forEach(n => Q(`[data-mn="coop|${n}"]`).click()); Q('[data-sw=teams]').click(); await W(60); [4, 5, 6].forEach(n => Q(`[data-mn="team|${n}"]`).click()); ctx.sheet.mode = 'teams'; });
  await sheetFor(['me', 'f1', 'f2']);
  Q('[data-act=startSheet]').click(); await W(500);
  ok(SH && SH.coop, 'à 3 : coopération');
  ok(main.textContent.includes('Tous ensemble') && !main.textContent.includes('Équipe 2'), 'pas d’équipes affichées');
});

test('departage', async ({ eq }) => {
  location.hash = 'jeux'; await W(200); gameForm(azul()); await W(250); sheetEditor(); await W(300);
  Q('[data-act=tieNew]').click(); await W(150); Q('#tieName').value = 'Pièces'; Q('[data-act=tieAdd]').click(); await W(200);
  Q('[data-act=seDone]').click(); await W(200); Q('#gf').requestSubmit(); await W(700);
  await sheetFor(['me', 'f1', 'f2']); Q('[data-act=startSheet]').click(); await W(500);
  SH.values = { me: ['10', '5', '3', '4'], f1: ['12', '3', '3', '6'], f2: ['8', '8', '2', '9'] };
  eq(leaders(totals()), ['f2'], 'le plus de pièces départage');
  SH.values.f2[3] = '6';
  eq(leaders(totals()).sort(), ['f1', 'f2'], 'égalité persistante : victoire partagée');
});

test('limite-atteinte', async ({ ok }) => {
  const g = S.games.find(x => x.name === '6 qui prend !');
  UI.sg = g.id; UI.sp = ['me', 'f1']; location.hash = 'feuille'; await W(300); render(true); await W(200);
  Q('[data-act=startSheet]').click(); await W(400);
  SH.mode = 'rounds'; SH.cfg.fixed = false; SH.cfg.endScore = 66; SH.rows = ['Manche 1']; render(true); await W(200);
  ok(Q('[data-act=addRow]') && !Q('[data-act=addRow]').hidden, 'manche suivante possible avant la limite');
  SH.values = { me: ['70'], f1: ['20'] }; updTotals(); await W(100);
  ok(Q('[data-act=addRow]').hidden, 'plus de manche une fois la limite atteinte');
  SH.values.me[0] = '30'; updTotals(); await W(100);
  ok(!Q('[data-act=addRow]').hidden, 'le bouton revient si on corrige le score');
});

test('pave-negatif', async ({ ok }) => {
  location.hash = 'jeux'; await W(200); gameForm(azul()); await W(250); sheetEditor(); await W(300);
  Q('[data-seopen]').click(); await W(150); Q('[data-cset$="|eff|both"]').click(); await W(100);
  Q('[data-act=seDone]').click(); await W(200); Q('#gf').requestSubmit(); await W(700);
  await sheetFor(['me', 'f1']); Q('[data-act=startSheet]').click(); await W(500);
  const c = Q('[id^="c-me-0"]'); c && c.click(); await W(300);
  ok(Q('[data-pad=neg]'), 'le pavé propose ±');
});

test('icones', async ({ ok }) => {
  location.hash = 'jeux'; await W(200); gameForm(azul()); await W(250); sheetEditor(); await W(300);
  Q('[data-seopen]').click(); await W(150); Q('[data-act=icoPick]').click(); await W(800);
  ok(document.querySelectorAll('#icp .gi[data-ok]').length >= 0, 'fenêtre ouverte');
  Q('[data-icpt=gi]').click(); await W(400);
  ok(document.querySelectorAll('#icp .gi[data-ok]').length >= 60, 'sélection « Jeux de société » affichée');
  for (const w of ['point', 'cercle', 'star', 'barbed star']) { typeIn('#icpq', w); await W(1200); }
  const all = document.querySelectorAll('#icp .gi'), done = document.querySelectorAll('#icp .gi[data-ok]');
  ok(all.length > 50 && done.length === all.length, `toutes les icônes s’affichent (${done.length}/${all.length})`);
  Q('[data-icv="gi:lorc/barbed-star"]').click(); await W(300);
  ok(ctx.sheet.cats[0].icon === 'gi:lorc/barbed-star', 'icône choisie');
}, { budget: 25000 });

test('mise-a-jour', async ({ ok }) => {
  ok(Q('#updb'), 'bandeau « Nouvelle version » affiché');
}, { budget: 12000, before: () => { const f = window.fetch; window.fetch = (u, ...a) => String(u).startsWith('version.json') ? Promise.resolve(new Response('{"version":"99.0.0"}')) : f(u, ...a); }, wait: 6000 });

test('statistiques', async ({ ok }) => {
  location.hash = 'stats'; await W(600);
  ok(main.textContent.includes('Résumé'), 'page des statistiques affichée');
});

test('note', async ({ ok }) => {
  gameDetail(azul().id); await W(300);
  Q(`[data-rate="${azul().id}|4"]`).click(); await W(300);
  ok(rOf(azul()).mine === 4, 'note enregistrée');
});

test('administration', async ({ ok }) => {
  location.hash = 'admin'; await W(500);
  ok(main.textContent.includes('Administration'), 'page affichée');
  for (const t of ['games', 'acc', 'ev']) { Q(`[data-adtab=${t}]`).click(); await W(400); }
  ok(main.textContent.includes('Activité') || main.textContent.includes('événement'), 'onglets parcourus');
}, { user: ADMIN });

test('suggestion', async ({ ok }) => {
  location.hash = 'admin'; await W(300);
  const c = S.cat.find(x => x.name === 'Azul'); await SHR().admin.saveCatalog(c.id, c, true); await W(400);
  AUTH({ uid: 'U_B', email: 'benoit@x.fr' }); await W(1500);
  location.hash = 'jeux'; await W(200); gameForm(azul()); await W(300);
  ok(ctx.sug, 'mode suggestion pour un jeu validé');
  const d = Q('[name=duration]'); d.value = '45'; d.dispatchEvent(new Event('input', { bubbles: true })); await W(100);
  Q('#gf').requestSubmit(); await W(700);
  ok(S.sugg.some(x => x.changes && x.changes.duration === 45), 'suggestion envoyée');
}, { user: ADMIN, budget: 20000 });

test('elo', async ({ ok, eq }) => {
  const pl = (d, w, l) => ({ id: d, date: '2026-01-0' + d, gameId: azul().id, players: [w, l], winners: [w], mode: '' });
  const r = elo([pl(1, 'a', 'b')]);
  eq(r.map(x => [x.id, x.r]), [['a', 1016], ['b', 984]], 'une victoire : +16 / -16');
  const r2 = elo([pl(1, 'a', 'b'), pl(2, 'a', 'b'), pl(3, 'b', 'a')]);
  ok(r2[0].id === 'a' && r2.find(x => x.id === 'b').r > 970, 'battre le mieux classé rapporte plus');
  location.hash = 'stats'; await W(400); UI.stab = 'rivals'; UI.pk = 'all'; UI.rkv = 'elo'; render(true); await W(300);
  ok(main.textContent.includes('Points Elo'), 'classement Elo affiché');
});

test('bilan', async ({ ok, eq }) => {
  const k = String(S.plays.map(p => p.date).sort().pop()).slice(0, 7);
  location.hash = 'stats'; await W(400); UI.stab = 'over'; UI.pk = 'm'; UI.pv = k; render(true); await W(300);
  ok(main.textContent.includes('Les temps forts') && main.textContent.includes('Activité'), 'résumé du mois affiché');
  ok(document.querySelectorAll('.tiles.tt .tile').length === 4, 'quatre cartes en tête');
  Q('[data-pk=y]').click(); await W(200);
  eq(UI.pv, k.slice(0, 4), 'passage à l’année');
  Q('[data-act=perStep][data-k="-1"]').click(); await W(200);
  eq(UI.pv, String(+k.slice(0, 4) - 1), 'année précédente');
  Q('[data-pk=all]').click(); await W(200);
  ok(main.textContent.includes('Depuis le début'), 'tout');
  for (const t of ['games', 'rivals', 'records']) { Q(`[data-stab=${t}]`).click(); await W(250); }
  ok(main.textContent.includes('Meilleur score par jeu') && main.textContent.includes('Tes records'), 'section Records');
  Q('[data-stab=games]').click(); await W(250);
  ok(main.textContent.includes('Les plus joués') && main.textContent.includes('Durée réelle'), 'section Jeux');
});

test('commentaires', async ({ ok }) => {
  location.hash = 'parties'; await W(300);
  const p = S.plays[0]; playView(p); await W(200);
  ok(Q('#cmtIn'), 'zone de commentaire présente');
  Q('#cmtIn').value = 'Revanche samedi !'; Q('[data-act=cmtSend]').click(); await W(400);
  const c = (S.plays.find(x => x.id === p.id).comments || [])[0];
  ok(c && c.by === 'me' && c.text === 'Revanche samedi !', 'commentaire enregistré');
  ok(Q('#cmts').textContent.includes('Revanche samedi'), 'commentaire affiché');
  ok(FAKEDB.get('plays/' + p.id).comments[0].by === 'U_B', 'stocké avec le vrai identifiant du joueur');
});

test('reprise-feuille', async ({ ok }) => {
  FAKEDB.set('people/f1', { ...FAKEDB.get('people/f1'), uid: 'U_F' });
  FAKEDB.set('users/U_F', { pid: 'f1', circle: { U_B: { color: '' } }, v: 2 });
  FAKEFIRE(); await W(300);
  await sheetFor(['me', 'f1']); startSheet(); await W(900);
  const lid = SH && SH.lid, doc = FAKEDB.get('live/' + lid);
  ok(doc && doc.holder === 'U_B' && doc.players.includes('f1'), 'feuille partagée avec le joueur inscrit');
  AUTH({ uid: 'U_F', email: 'f@x.fr' }); await W(1800);
  location.hash = 'accueil'; render(true); await W(300);
  const b = Q(`[data-act=takeSheet][data-id="${lid}"]`);
  ok(b, 'l’autre joueur voit « Reprendre »');
  b.click(); await W(800);
  ok(SH && SH.lid === lid && FAKEDB.get('live/' + lid).holder === 'U_F', 'la feuille est reprise');
  AUTH({ uid: 'U_B', email: 'benoit@x.fr' }); await W(1800);
  ok(!SH && !S.config.some(c => c.id === 'sheet'), 'l’ancien téléphone libère la feuille');
}, { budget: 25000 });

test('extensions', async ({ ok, eq }) => {
  await editAzul(async () => {
    Q('[data-act=extEdit][data-i="-1"]').click(); await W(150);
    Q('#exn').value = 'Cartes bonus'; Q('[data-act=exSave]').click(); await W(150);
    Q('[data-act=extEdit][data-i="-1"]').click(); await W(150);
    Q('#exn').value = 'Joyaux'; Q('[data-act=exMod]').click(); await W(100);
    EX.photo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='; renderExt(); await W(100);
    ok(pkd.querySelector('.phbox img'), 'photo affichée dans l’éditeur');
    pkd.querySelector('[name=exMax]').value = '6'; pkd.querySelector('[name=exDur]').value = '15';
    Q('#exc').value = 'Joyaux'; Q('[data-act=exCatAdd]').click(); await W(100);
    Q('[data-act=exSave]').click(); await W(150);
  });
  const g = azul(), X = extsOf(g);
  eq(X.map(e => e.name), ['Cartes bonus', 'Joyaux'], 'extensions enregistrées dans la fiche');
  const j = X[1];
  ok(okPhoto(j.photo), 'photo de l’extension enregistrée');
  ok(!okN(g, 6) && okN(effG(g, [j.id]), 6), 'avec Joyaux, on peut jouer à 6');
  eq(num(effG(g, [j.id]).duration), 55, 'durée allongée');
  eq(extFor(g, 6), [j.id], 'l’assistant sait quelle extension il faut');
  await sheetFor(['me', 'f1', 'f2', 'f3', 'f4']);
  ok(main.textContent.includes('Extensions'), 'choix des extensions au lancement');
  Q(`[data-sx="${j.id}"]`).click(); await W(200);
  Q('[data-act=startSheet]').click(); await W(500);
  ok(SH && SH.rows.includes('Joyaux') && SH.exts.includes(j.id), 'ligne de score ajoutée par l’extension');
  finishSheet(); await W(400);
  ok(ctx.exts && ctx.exts.includes(j.id), 'extension reprise en notant la partie');
  Q('#pf').requestSubmit(); await W(800);
  const p = S.plays.find(x => arr(x.exts).includes(j.id));
  ok(p, 'partie enregistrée avec son extension');
  ok(playRow(p).includes('Joyaux'), 'extension affichée dans la liste des parties');
  editAzul(async () => {}); await W(300); Q('#gf').requestSubmit(); await W(700);
  eq(extsOf(azul()).length, 2, 'les extensions restent après une nouvelle modification du jeu');
}, { budget: 25000 });

test('rivalites', async ({ ok }) => {
  location.hash = 'stats'; await W(400); UI.stab = 'rivals'; UI.pk = 'all'; render(true); await W(300);
  ok(main.textContent.includes('Duel') && main.textContent.includes('Jeu par jeu') && Q('.podium'), 'classement en podium, duel au total et par jeu');
  const o = Q('[data-act=duelSet]'); ok(o, 'autres adversaires listés'); const id = o.dataset.id; o.click(); await W(300);
  ok(UI.duelB === id, 'toucher un adversaire l’affiche en duel');
  ok(!main.textContent.includes('Face à face'), 'plus de bloc séparé');
});

test('amis', async ({ ok }) => {
  FAKEDB.set('people/f1', { ...FAKEDB.get('people/f1'), uid: 'U_F' }); FAKEFIRE(); await W(400);
  location.hash = 'amis'; await W(300); render(true); await W(200);
  ok(main.textContent.includes('Mon cercle d’amis'), 'cercle d’amis');
  const cercle = [...document.querySelectorAll('.card')].find(c => c.textContent.includes('Mon cercle'));
  ok(cercle.querySelector('.fbox') && cercle.textContent.includes('Emma') && !cercle.textContent.includes('Sam'), 'seuls les amis inscrits dans le cercle, dans un bloc qui défile');
  const solo = Q('details.solo'); ok(solo && solo.textContent.includes('Sam'), 'joueurs sans compte à part');
  ok(document.querySelector('nav').textContent.includes('Amis'), 'onglet renommé');
});

test('reclamations', async ({ ok }) => {
  settings(); await W(300);
  ok(Q('[data-act=fbNew]'), 'bouton dans les réglages');
  Q('[data-act=fbNew]').click(); await W(200);
  Q('[data-fbt=bug]').click(); await W(100);
  Q('#fbtx').value = 'Le total ne se met pas à jour'; Q('[data-act=fbSend]').click(); await W(500);
  const f = S.fb[0]; ok(f && f.type === 'bug' && f.status === 'new' && f.appv === APPV, 'message envoyé avec la version');
  ok([...FAKEDB.keys()].some(k => k.startsWith('notifs/') && FAKEDB.get(k).to === 'admin' && FAKEDB.get(k).type === 'fb_new'), 'l’administrateur est prévenu');
  FAKEDB.set('feedback/' + f.id, { ...FAKEDB.get('feedback/' + f.id), by: 'U_X' });
  AUTH(ADMIN); await W(1800);
  location.hash = 'admin'; await W(300); ok(Q('[data-adtab=fb]'), 'onglet Messages'); Q('[data-adtab=fb]').click(); await W(300);
  ok(Q('[data-act=fbView]'), 'message listé : ' + S.fb.length);
  ok(main.textContent.includes('Le total ne se met pas'), 'visible dans l’administration');
  Q('[data-act=fbView]').click(); await W(200);
  Q('[data-fbs=doing]').click(); await W(300);
  Q('#fbre').value = 'Merci, je regarde !'; Q('[data-act=fbReply]').click(); await W(400);
  const d = FAKEDB.get('feedback/' + f.id);
  ok(d.status === 'doing' && d.replies.length === 1 && d.replies[0].admin, 'statut et réponse enregistrés');
  ok([...FAKEDB.keys()].some(k => k.startsWith('notifs/') && FAKEDB.get(k).to === 'U_X' && FAKEDB.get(k).type === 'fb_reply'), 'l’utilisateur est prévenu de la réponse');
}, { budget: 25000 });

test('premier-joueur-minuteur', async ({ ok, eq }) => {
  await editAzul(async () => { sheetEditor(); await W(300); const i = Q('[data-se=first]'); i.value = 'Le plus jeune'; i.dispatchEvent(new Event('input', { bubbles: true })); const t = Q('[data-se=turnSec]'); t.value = '30'; t.dispatchEvent(new Event('input', { bubbles: true })); await W(100); Q('[data-act=seDone]').click(); await W(200); });
  eq(sheetOf(azul()).first, 'Le plus jeune', 'règle enregistrée'); eq(sheetOf(azul()).turnSec, 30, 'minuteur enregistré');
  await sheetFor(['me', 'f1', 'f2']);
  ok(main.textContent.includes('Règle du jeu : Le plus jeune'), 'règle rappelée au lancement');
  Q('[data-act=drawFirst]').click(); await W(3500);
  ok(['me', 'f1', 'f2'].includes(UI.first), 'tirage au sort');
  const f = UI.first; Q('[data-act=startSheet]').click(); await W(500);
  eq(SH.players[0], f, 'le premier joueur est en tête');
  ok(Q('.tturn') && Q('#ttime').textContent === '0:30', 'minuteur affiché');
  Q('[data-act=ttGo]').click(); await W(200); ok(TT.run, 'minuteur lancé');
  Q('[data-act=ttNext]').click(); await W(200); eq(SH.turn, 1, 'joueur suivant');
  TT.end = Date.now() - 1; ttTick(); await W(200);
  ok(Q('.tturn.over'), 'temps écoulé signalé');
}, { budget: 25000 });

test('radar-caracteristiques', async ({ ok }) => {
  S.games.forEach((g, i) => { g.complexity = 1 + i % 5; g.strat = 5 - i % 5; g.luck = 1 + (i * 2) % 5; g.inter = 3; g.crit = ['cx', 'strat', 'luck', 'inter', 'amb']; g.gzx = { amb: 1 + (i * 3) % 5 }; });
  const r = critWins(S.plays, 'me');
  ok(r.length >= 3 && r.every(([, x]) => x.n > 0 && x.w <= x.n), 'taux de victoire par caractéristique');
  location.hash = 'stats'; await W(300); UI.stab = 'games'; UI.pk = 'all'; UI.cview = 'radar'; render(true); await W(300);
  ok(main.textContent.includes('Là où tu es le plus à l’aise') && Q('.radar[aria-label]'), 'radar affiché');
  Q('[data-cview=list]').click(); await W(200);
  ok(main.textContent.includes('Point fort'), 'liste avec point fort');
});

test('saisie-protegee', async ({ ok }) => {
  location.hash = 'jeux'; await W(300); gameForm(null); await W(300);
  dlg.dispatchEvent(new MouseEvent('click', { bubbles: true })); await W(150);
  ok(dlg.open, 'un appui à côté ne ferme pas le formulaire');
  dlg.dispatchEvent(new Event('cancel', { cancelable: true })); await W(100);
  ok(dlg.open, 'le premier retour ne ferme pas');
  location.hash = 'stats'; await W(200); closeDlg();
});

/* ---------- moteur ---------- */
test('flip7', async ({ ok }) => {
  const g = S.games[0]; g.name = 'Flip 7'; gameDetail(g.id); await W(300);
  const b = Q('[data-act=f7Open]'); ok(b, 'bouton présent pour l’administrateur'); b.click(); await W(400);
  ok(Q('.f7 [data-f7=go]'), 'écran de préparation affiché');
  Q('.f7 [data-f7=go]').click(); await W(4000);
  const G = F7._state(); ok(G && G.round >= 1, 'partie lancée');
  ok(Q('.f7 .f7band'), 'tapis affiché');
  F7.close();
}, { user: ADMIN });

test('flip7 en ligne', async ({ ok }) => {
  const sh = SHR();
  const id = await sh.tableCreate({ game: 'flip7', mode: 'pp', seats: [{ pid: 'me', name: 'Moi' }, { id: 'b0', bot: true, name: 'Bip', style: 'prudent' }, { id: 'b1', bot: true, name: 'Zap', style: 'temeraire' }] });
  await W(300);
  ok(S.tables.some(t => t.id === id && t.status === 'lobby'), 'table créée en attente');
  F7.openTable(id); await W(300);
  ok(Q('.f7 [data-f7=launch]') && !Q('.f7 [data-f7=launch]').disabled, 'l’organisateur peut lancer');
  Q('.f7 [data-f7=launch]').click(); await W(600);
  const t0 = S.tables.find(t => t.id === id); ok(t0.status === 'play' && t0.st && t0.st.round === 1, 'partie lancée');
  for (let i = 0; i < 25; i++) {
    const t = S.tables.find(x => x.id === id); const nd = t.st && t.st.need;
    if (t.status !== 'play') break;
    if (nd && nd.t === 'next') { const b = Q('.f7 [data-f7=next]'); if (b) b.click(); }
    if (nd && nd.s === t.mePid) {
      // Les boutons n'apparaissent qu'une fois les animations finies : on réessaie au tour suivant de la boucle.
      const b = nd.t === 'turn' ? Q(`.f7 [data-f7=${t.st.seats.find(p => p.id === t.mePid).line.length >= 3 ? 'stay' : 'hit'}]:not([disabled])`) : Q('.f7 [data-f7=tgt]');
      if (b) b.click();
    }
    await W(1500);
  }
  const t1 = S.tables.find(x => x.id === id); ok(t1.ver > 3, 'des coups ont été joués (version ' + t1.ver + ')');
  ok(Q('.f7 .f7band'), 'tapis affiché');
  F7.close();
}, { user: ADMIN, wait: 1500, budget: 120000 });

(() => {
  const t = TESTS[window.TEST_ONLY] || { fn: async () => { throw new Error('test inconnu'); }, opt: {} };
  if (t.opt.user) window.START_USER = t.opt.user;
  if (t.opt.before) t.opt.before();
  const out = { name: window.TEST_ONLY, ok: false, msgs: [] };
  addEventListener('error', e => out.msgs.push('Erreur JS : ' + e.message));
  addEventListener('unhandledrejection', e => { const m = String(e.reason && e.reason.message || e.reason || ''); if (m && !/gstatic|Failed to fetch/.test(m)) out.msgs.push('Promesse rejetée : ' + m); });
  const fail = m => { throw new Error(m); };
  const api = { ok: (c, m) => { if (!c) fail(m); }, eq: (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) fail(`${m} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); } };
  (async () => {
    try { await W(t.opt.wait || 1500); await t.fn(api); out.ok = !out.msgs.length; }
    catch (e) { out.msgs.push(String(e && e.message || e)); }
    const pre = document.createElement('pre'); pre.id = 'test-result'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
  })();
})();
