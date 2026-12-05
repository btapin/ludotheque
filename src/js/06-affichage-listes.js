/* ---------- briques d'affichage ---------- */
function thumb(g,cls){const ph=okPhoto(g&&g.photo),c=cls?' '+cls:'';if(ph)return `<span class="th${c}"><img src="${esc(ph)}" alt="" loading="lazy"></span>`;const m=MONO[hsh(g?g.name:'?')%MONO.length];return `<span class="th${c}" style="background:${m[0]};color:${m[1]}">${esc(initials(g?g.name:'?'))}</span>`}
const avStack=(ids,max=3)=>`<span class="avs">${ids.slice(0,max).map(i=>av(i,'sm')).join('')}${ids.length>max?`<span class="av sm">+${ids.length-max}</span>`:''}</span>`;
const appbar=(title,sub,left)=>`<header class="appbar">${left||''}<div style="flex:1;min-width:0"><h1>${title}</h1>${sub?`<div class="sub">${sub}</div>`:''}</div>${bellBtn()}<button class="mebtn" data-act="settings" aria-label="Réglages et profil">${av('me','md')}</button></header>`;

function render(force){
 if(document.body.classList.contains('locked'))return;
 const navTab=UI.tab==='feuille'?'parties':UI.tab;
 document.body.classList.toggle('insheet',UI.tab==='feuille');
 document.querySelectorAll('nav.tabs a').forEach(x=>{const on=x.hash==='#'+navTab;x.classList.toggle('on',on);on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current')});
 if(UI.tab==='feuille'&&SH&&main.dataset.sheet===SH.id&&!force)return;
 main.dataset.sheet='';
 const a=document.activeElement,aid=a&&main.contains(a)?a.id:'',pos=a&&a.selectionStart;
 ({accueil:renderHome,jeux:renderGames,parties:renderPlays,amis:renderFriends,stats:renderStats,feuille:renderSheet,admin:renderAdmin}[UI.tab]||renderHome)();
 if(dlg.open&&ctx.kind==='wiz'&&ctx.step===1)renderWiz();
 if(aid){const e=document.getElementById(aid);if(e){e.focus();try{e.setSelectionRange(pos,pos)}catch(_){}}}
 if(dlg.open&&ctx.kind==='filters')refreshFilters();
}

/* ---------- jeux ---------- */
const NPS=[['','Tous'],['1','Solo'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6+']];
const npOk=(g,np)=>!np||(np==='6'?(pcOf(g).length?pcOf(g).some(x=>x>=6):num(g.maxPlayers,0)>=6):okN(g,+np));
function ownMatch(g,v){const o=owners(g);if(!v)return true;if(v==='mine')return o.includes('me');if(v==='friends')return hasOther(g);if(v.startsWith('p:'))return o.includes(v.slice(2));if(v.startsWith('c:')){const [a,b]=v.slice(2).split('|');return o.includes(a)&&o.includes(b)}return true}
function ownOpts(){const set=new Set();S.games.forEach(g=>owners(g).forEach(o=>set.add(o)));return [['','Tous les jeux'],['mine','Mes jeux'],['friends','Jeux des amis'],...couples().map(([a,b])=>['c:'+a+'|'+b,pName(a)+' et '+pName(b)]),...[...set].filter(o=>o!=='me'&&(fr(o))).map(o=>['p:'+o,'Chez '+pName(o)])]}
const FDEF=()=>[
 ['np','Nombre de joueurs',[['','Peu importe'],['1','Solo'],['2','2 joueurs'],['3','3 joueurs'],['4','4 joueurs'],['5','5 joueurs'],['6','6 et plus']]],
 ['dur','Temps disponible',[['','Peu importe'],['15','15 min'],['30','30 min'],['45','45 min'],['60','1 h'],['90','1 h 30'],['120','2 h'],['180','3 h']]],
 ['age','Âge du plus jeune joueur',[['','Tous âges'],...[3,5,6,8,10,12,14].map(a=>[String(a),a+' ans'])]],
 ['cx','Complexité',[['','Toutes'],...range(1,5).map(i=>[String(i),CX[i]])]]];
const SORTS=[['name','Nom'],['most','Plus joués'],['recent','Joués récemment'],['never','Jamais joués d’abord'],['short','Plus courts'],['long','Plus longs'],['simple','Plus simples'],['complex','Plus complexes'],['added','Ajoutés récemment']];
function filtered(){
 const gs=gStats(),dur=num(UI.dur),age=num(UI.age),cx=num(UI.cx),q=normTxt(UI.q.trim());
 const list=S.games.filter(g=>(!q||normTxt(g.name).includes(q))&&npOk(g,UI.np)&&(UI.gtab==='others'?hasOther(g)&&!(UI.nmine&&owners(g).includes('me')):owners(g).includes('me'))&&(!dur||(num(g.duration)&&boxDur(g,UI.np&&UI.np!=='6'?+UI.np:num(g.minPlayers,1))<=dur))&&(!age||num(g.minAge)<=age)&&(!cx||Math.round(num(g.complexity))===cx)&&(!UI.types.length||UI.types.every(t=>arr(g.types).includes(t)))&&(!UI.never||!gs[g.id]));
 const st=g=>gs[g.id]||{n:0,last:''};
 const sorts={name:byName,most:(a,b)=>st(b).n-st(a).n||byName(a,b),recent:(a,b)=>st(b).last.localeCompare(st(a).last)||byName(a,b),never:(a,b)=>(st(a).n?1:0)-(st(b).n?1:0)||st(a).last.localeCompare(st(b).last)||byName(a,b),long:(a,b)=>num(b.duration)-num(a.duration),simple:(a,b)=>num(a.complexity,9)-num(b.complexity,9)||byName(a,b),complex:(a,b)=>num(b.complexity)-num(a.complexity)||byName(a,b),short:(a,b)=>num(a.duration,9999)-num(b.duration,9999),added:(a,b)=>num(b.createdAt)-num(a.createdAt)};
 list.sort(sorts[UI.sort]||byName);
 return {list,gs};
}
const activeCount=()=>['np','dur','age','cx'].filter(k=>UI[k]).length+UI.types.length+(UI.never?1:0);
function activeChips(){
 const out=[],d=FDEF();
 for(const [k,,opts] of d){if(k==='sort'||!UI[k])continue;const o=opts.find(x=>x[0]===UI[k]);if(o)out.push([k,(k==='dur'?'Max ':'')+o[1]])}
 UI.types.forEach(t=>out.push(['t:'+t,t]));if(UI.never)out.push(['never','Jamais joués']);
 return out.length?`<div class="hs" style="margin-top:12px">${out.map(([k,l])=>`<button class="chip rm" data-rmf="${esc(k)}">${esc(l)}${ICON('x')}</button>`).join('')}</div>`:'';
}
function gameRow(g,s,noOwn){const o=owners(g);return `<button class="li" data-g="${esc(g.id)}">${thumb(g)}<span class="lt"><b class="t1">${esc(g.name)}${catBadge(g)}</b><span class="meta">${rateMini(g)}<span>${ICON('users')}${esc(playersTxt(g))}</span>${num(g.duration)?`<span>${ICON('clock')}${durRange(g)}</span>`:''}${num(g.minAge)?`<span>${num(g.minAge)} ans+</span>`:''}</span><span class="t3">${s?`Joué ${s.n} fois · ${esc(fmtRel(s.last))}`:'Jamais joué'}${mineOnly(o)||noOwn?'':' · '+esc(ownTxt(o))}</span></span>${ICON('chev')}</button>`}
function gameList(list,gs,noOwn){return UI.gview==='grid'?`<div class="ggrid">${list.map(g=>{const s=gs[g.id];return `<button class="gcard" data-g="${esc(g.id)}">${thumb(g)}<b>${esc(g.name)}</b><span class="t3">${esc(playersTxt(g))} j.${num(g.duration)?' · '+durRange(g):''}</span></button>`}).join('')}</div>`:`<div class="list">${list.map(g=>gameRow(g,gs[g.id],noOwn)).join('')}</div>`}
function renderGames(){
 const head=appbar('Jeux');
 if(!S.games.length){main.innerHTML=head+empty('Commence ta ludothèque','Tape le nom d’un jeu : ses infos et la photo de la boîte peuvent être retrouvées automatiquement. Tu peux aussi ajouter les jeux de tes amis.',`<button class="btn" data-act="newGame">${ICON('plus')}Ajouter un jeu</button>`);return}
 const mineN=S.games.filter(g=>owners(g).includes('me')).length,othN=S.games.filter(hasOther).length,oth=UI.gtab==='others';
 const {list,gs}=filtered(),n=activeCount(),total=oth?othN:mineN;
 const tabs=`<div class="seg" style="margin-bottom:14px">${[['mine','Mes jeux',mineN],['others','Autres jeux',othN]].map(([k,t,c])=>`<button type="button" data-gtab="${k}" aria-pressed="${UI.gtab===k}">${t}<span class="cnt">${c}</span></button>`).join('')}</div>`;
 const fab=oth?`<button class="fab" data-act="newFriendGame">${ICON('plus')}Ajouter le jeu d’un·e ami·e</button>`:`<button class="fab" data-act="newGame">${ICON('plus')}Ajouter un jeu</button>`;
 if(!total){main.innerHTML=head+tabs+(oth?empty('Aucun jeu de tes amis pour l’instant','Ajoute les jeux de tes amis pour pouvoir les noter dans tes parties et tes statistiques.',`<button class="btn" data-act="newFriendGame">${ICON('plus')}Ajouter le jeu d’un·e ami·e</button>`):empty('Ta collection est vide','Ajoute tes propres jeux ici.',`<button class="btn" data-act="newGame">${ICON('plus')}Ajouter un jeu</button>`));return}
 let body;
 if(!list.length)body=empty('Aucun jeu ne correspond','Élargis un critère pour retrouver tes jeux.','<button class="btn sec" data-act="reset">Tout afficher</button>');
 else if(oth){const grp={},mp=partnerOf('me');list.forEach(g=>{const o=otherOwners(g),k=o.slice().sort().join('|');(grp[k]=grp[k]||{o,games:[]}).games.push(g)});body=Object.values(grp).sort((a,b)=>ownTxt(a.o).localeCompare(ownTxt(b.o),'fr')).map(x=>`<div class="ghead">${avStack(x.o)}<h2>${esc(ownTxt(x.o))}</h2><span class="t3">${jeux(x.games.length)}</span></div>${gameList(x.games,gs,true)}`).join('')}
 else body=gameList(list,gs,true);
 main.innerHTML=head+tabs+`<div class="tools">
  <div class="srow"><label class="search">${ICON('search')}<input id="q" type="search" placeholder="Rechercher un jeu" value="${esc(UI.q)}" autocomplete="off" aria-label="Rechercher un jeu"></label><button class="btn sec" data-act="filters">${ICON('filter')}Filtres${n?` <span class="badge">${n}</span>`:''}</button></div>
  <div class="toolrow"><button class="pill" data-act="pickSort" style="flex:1;min-width:0">Trier : <b style="overflow:hidden;text-overflow:ellipsis">${esc((SORTS.find(x=>x[0]===UI.sort)||SORTS[0])[1])}</b>${ICON('down')}</button><button class="vbtn" data-gview="list" aria-pressed="${UI.gview!=='grid'}" aria-label="Affichage en liste">${ICON('list')}</button><button class="vbtn" data-gview="grid" aria-pressed="${UI.gview==='grid'}" aria-label="Affichage en grille">${ICON('grid3')}</button></div>
  ${oth?`<div class="hs" style="margin-top:12px"><button type="button" class="chip" data-act="nmine" aria-pressed="${!!UI.nmine}">Seulement ceux que je n’ai pas</button></div>`:''}${activeChips()}
 </div>
 <div class="count"><span>${list.length===total?jeux(total):`${list.length} jeu${list.length>1?'x':''} sur ${total}`}</span>${n||UI.q?'<button class="link" data-act="reset">Tout afficher</button>':''}</div>
 ${body}${fab}`;
}
function filtersBody(){
 const used=new Set(S.games.flatMap(g=>arr(g.types)));
 const types=[...TYPES.filter(t=>used.has(t)),...[...used].filter(t=>!TYPES.includes(t)).sort()];
 return FDEF().map(([k,label,opts])=>`<section class="card"><h3>${label}</h3><div class="chips">${opts.map(([v,t])=>`<button class="chip" data-fk="${k}" data-fv="${esc(v)}" aria-pressed="${UI[k]===v}">${esc(t)}</button>`).join('')}</div></section>`).join('')
 +(types.length?`<section class="card"><div class="ch"><h3>Styles</h3><p class="hint">Les jeux doivent avoir tous les styles choisis.</p></div><div class="chips">${types.map(t=>`<button class="chip" data-ft="${esc(t)}" aria-pressed="${UI.types.includes(t)}">${esc(t)}</button>`).join('')}</div></section>`:'')
 +`<section class="card"><label class="switchrow"><button type="button" class="switch" role="switch" data-fnever="1" aria-checked="${UI.never}" aria-label="Seulement les jeux jamais joués"></button>Seulement les jeux jamais joués</label></section>`;
}
function filtersSheet(){ctx={kind:'filters'};openDlg('Filtres',`<div class="db" id="fbody">${filtersBody()}</div>`,`<button class="btn sec" data-act="reset">Réinitialiser</button><button class="btn" data-act="close" id="fcount"></button>`);refreshFilters()}
function refreshFilters(){const b=$('#fbody');if(!b)return;const st=b.parentNode.scrollTop;b.innerHTML=filtersBody();b.parentNode.scrollTop=st;const c=$('#fcount');if(c){const n=filtered().list.length;c.textContent=n?`Voir ${n} jeu${n>1?'x':''}`:'Aucun jeu'}}

/* ---------- parties ---------- */
function resultTxt(p){
 if(p.mode==='coop')return p.result==='win'?'Victoire collective':'Défaite collective';
 if(p.mode==='team'){const wt=String(p.winTeam||''),ts=obj(p.teamScores);if(!wt)return 'Pas d’équipe gagnante notée';const m=players(p).filter(id=>String(obj(p.teams)[id])===wt);return `Gagné par l’équipe de ${joinFr(m.map(i=>i==='me'?'toi':pName(i)))}${ts[wt]!==undefined?` · ${fmtN(num(ts[wt]))} pts`:''}`}
 const ws=winners(p).filter(w=>players(p).includes(w)),sc=obj(p.scores);
 if(!ws.length)return 'Pas de gagnant noté';
 const score=ws.length===1&&sc[ws[0]]!==undefined?` · ${fmtN(num(sc[ws[0]]))} pts`:'';
 return (ws.length>1?'Égalité : ':'Gagné par ')+joinFr(ws.map(i=>i==='me'?'toi':pName(i)))+score;
}
function playRow(p){const g=gById(p.gameId),ws=p.mode==='coop'?[]:winners(p);return `<button class="li" data-p="${esc(p.id)}">${thumb(g||{name:'?'},'sm')}<span class="lt"><b class="t1">${esc(gName(p.gameId))}</b><span class="meta"><span>${esc(fmtDay(p.date))}</span>${num(p.duration)?`<span>${ICON('clock')}${durTxt(p.duration)}</span>`:''}</span><span class="t3" style="color:var(--sub)">${esc(resultTxt(p))}${extNames(g,p.exts).length?' · + '+esc(joinFr(extNames(g,p.exts))):''}</span></span><span class="avs">${players(p).slice(0,4).map(id=>ws.includes(id)?`<span class="win-av">${av(id,'sm')}</span>`:av(id,'sm')).join('')}${players(p).length>4?`<span class="av sm">+${players(p).length-4}</span>`:''}</span></button>`}
function draft(){const d=S.config.find(c=>c.id==='sheet');return d&&typeof d.gameId==='string'&&!gone.has(String(d.id))?d:null}
function renderPlays(){
 const d=SH||draft(),total=S.plays.length;
 const banner=d?`<button class="banner" data-act="openSheet">${thumb(gById(d.gameId)||{name:'?'},'sm')}<span class="lt"><b class="t1">Partie en cours</b><span class="t3" style="color:var(--sub)">${esc(gName(d.gameId))} · touche pour reprendre la feuille de score</span></span>${ICON('chev')}</button>`+liveBanners():liveBanners();
 const head=appbar('Parties',total?`${plural(total,'partie')} notée${total>1?'s':''}`:'');
 if(!total){main.innerHTML=head+banner+empty('Note ta première partie',S.games.length?'Note une partie terminée, ou ouvre une feuille de score pour compter les points pendant la partie.':'Ajoute d’abord un jeu dans l’onglet Jeux.',S.games.length?`<div class="actions" style="width:100%;max-width:420px"><button class="btn" data-act="newPlay">Noter une partie</button><button class="btn sec" data-act="openSheet">Feuille de score</button></div>`:'<a class="btn" href="#jeux">Aller aux jeux</a>');return}
 const list=S.plays.filter(p=>(!UI.pg||p.gameId===UI.pg)&&(!UI.pp||players(p).includes(UI.pp))).sort(byDate);
 const groups=[];let cur=null;for(const p of list){const k=String(p.date).slice(0,7);if(!cur||cur.k!==k)groups.push(cur={k,items:[]});cur.items.push(p)}
 main.innerHTML=head+banner+`<div class="actions"><button class="btn" data-act="newPlay">${ICON('plus')}Noter une partie</button><button class="btn sec" data-act="openSheet">${ICON('grid')}Lancer une partie</button></div>
 <div class="filters"><button class="pill" data-act="pickPG">Jeu : <b>${esc(UI.pg?gName(UI.pg):'tous')}</b>${ICON('down')}</button><button class="pill" data-act="pickPP">Joueur : <b>${esc(UI.pp?pName(UI.pp):'tout le monde')}</b>${ICON('down')}</button>${UI.pg||UI.pp?'<button class="link" data-act="resetPlays" style="align-self:center">Effacer</button>':''}</div>
 ${groups.map(g=>{const t=dt(g.k+'-01');return `<h2 class="month">${esc(isNaN(t)?'Date inconnue':t.toLocaleDateString('fr-FR',{month:'long',year:'numeric'}))}<small>${plural(g.items.length,'partie')}</small></h2><div class="list">${g.items.map(playRow).join('')}</div>`}).join('')}
 ${list.length?'':'<div class="empty" style="margin-top:16px"><h2>Aucune partie pour ce filtre</h2></div>'}`;
}

/* ---------- joueurs ---------- */
function renderFriends(){
 const st=pStats(S.plays),gcount={};S.games.forEach(g=>owners(g).forEach(o=>gcount[o]=(gcount[o]||0)+1));
 const row=id=>{const s=st[id],p=partnerOf(id),fav=s&&topKey(s.g);const l2=s?`${plural(s.n,'partie')}${s.nc?` · ${pct(s.wc,s.nc)} de victoires`:''}`:'Pas encore de partie';const l3=[p?`En couple avec ${pName(p)}`:'',fav?`Préfère ${gName(fav[0])}`:'',gcount[id]?jeux(gcount[id]):''].filter(Boolean).join(' · ');return `<button class="li" data-f="${esc(id)}">${av(id,'lg')}<span class="lt"><b class="t1">${esc(pName(id))}${id==='me'?' <span class="t3">(toi)</span>':isLinked(id)&&!SHR()?' <span class="lnk">inscrit</span>':''}</b>${hdl(handleOf(id))}<span class="meta"><span>${esc(l2)}</span></span>${l3?`<span class="t3">${p?ICON('heart').replace('class="ico"','class="ico" style="width:13px;height:13px;vertical-align:-2px"')+' ':''}${esc(l3)}</span>`:''}</span>${ICON('chev')}</button>`};
 const others=S.friends.slice().sort((a,b)=>(st[b.id]?.n||0)-(st[a.id]?.n||0)||byName(a,b));
 const sh=!!SHR(),circle=sh?others.filter(f=>f.linked):others,solo=sh?others.filter(f=>!f.linked):[];
 const add=`<form id="nfForm" class="srow"><label class="search">${ICON('plus')}<input id="nf" maxlength="40" placeholder="${sh?'@pseudo ou prénom':'Ajouter quelqu’un (prénom)'}" value="${esc(UI.nf)}" autocomplete="off" aria-label="Ajouter un ami"></label><button class="btn" type="submit">Ajouter</button></form>`;
 main.innerHTML=appbar('Amis',sh?`${plural(circle.length,'ami')} dans ton cercle`:plural(others.length,'ami'))+reqCards()+`<div class="stack">
 ${card(sh?'Mon cercle d’amis':'Mes amis',sh?'Les amis inscrits dans l’appli : vous partagez vos parties, vos jeux et vos statistiques.':'',`${circle.length?`<div class="fbox">${circle.map(f=>row(f.id)).join('')}</div>`:''}${sh&&!circle.length?'<p class="hint" style="margin:10px 0 0">Personne pour l’instant : invite tes amis ou ajoute-les par leur @pseudo.</p>':''}`)}
 ${card('Ajouter un ami',sh?'Avec son @pseudo s’il est inscrit : il recevra une demande. Sinon, invite-le à rejoindre l’appli.':'',add+(sh?`<button class="btn sec wide" data-act="invite" style="margin-top:10px">${ICON('share')}Inviter un ami dans l’appli</button>`:''))}
 ${sh?suggCard():''}
 ${solo.length?`<details class="card solo"><summary><span class="lt"><b class="t1">Joueurs sans compte</b><span class="t3">${plural(solo.length,'joueur')} · enfants, amis sans l’appli…</span></span>${ICON('down')}</summary><p class="hint" style="margin:0 0 8px">Ils apparaissent dans tes parties. Invite-les pour qu’ils retrouvent leurs parties sur leur propre compte.</p><div class="fbox">${solo.map(f=>row(f.id)).join('')}</div></details>`:''}
 </div>`;
 if(SHR()&&(!SUGG||suggKey!==linkedKey()))loadSugg();
}

/* ---------- accueil ---------- */
// Feuilles tenues par un autre joueur : on peut les reprendre (téléphone éteint, batterie vide…).
const othersLive=()=>S.live.filter(x=>!x.mine&&!(SH&&SH.lid===x.id)&&gById(x.sheet.gameId));
function f7Info(t){const st=t.st,nd=st&&st.need,me=t.mePid,inv=(t.inv||{})[me],sn=s=>!s.bot&&fr(s.pid)&&fr(s.pid).name||s.name,nm=id=>{const s=t.seats.find(x=>(x.pid||x.id)===id);return s?(id===me?'toi':sn(s)):'?'};
 const others=t.seats.filter(s=>(s.pid||s.id)!==me).map(sn);
 const title=`Flip 7 avec ${joinFr(others.slice(0,3))}${others.length>3?'…':''}`;
 if(t.status==='lobby')return{title,txt:t.hostUid===myUid()?'En attente des réponses':inv==='ok'?'Tu as accepté · en attente du lancement':`${(fr(t.hostPid)||{}).name||t.hostName||'Quelqu’un'} te propose une partie`,hot:inv==='wait',act:inv==='wait'?'Répondre':'Ouvrir'};
 if(t.status==='play'&&nd){const mine=nd.s===me,nx=nd.t==='next';return{title,txt:mine?'À toi de jouer':nx?'Manche terminée · à toi de lancer la suivante':`Au tour de ${nm(nd.s)}`,hot:mine||nx,act:mine?'Jouer':nx?'Lancer':'Voir'}}
 if(t.status==='end'||(st&&st.phase==='end')){const w=st&&st.seats.slice().sort((a,b)=>b.total-a.total)[0];return{title,txt:w?`Terminée · ${w.id===me?'tu as gagné':nm(w.id)+' a gagné'}`:'Terminée',act:'Voir'}}
 if(t.status==='stop')return{title,txt:'Arrêtée, sans gagnant',act:'Voir'};return{title,txt:'',act:'Ouvrir'}}
const f7Visible=()=>(S.tables||[]).filter(t=>{const me=t.mePid;if(!t.seats.some(s=>s.pid===me))return false;if((t.inv||{})[me]==='no'||(t.left||[]).includes(me))return false;return t.status==='lobby'||t.status==='play'||Date.now()-(t.at||0)<2*864e5});
function f7Banners(){return f7Visible().filter(t=>t.status==='lobby'||t.status==='play').map(t=>{const i=f7Info(t),g=S.games.find(x=>/flip\s*7/i.test(x.name));return `<button class="banner" data-act="f7Table" data-id="${esc(t.id)}">${thumb(g||{name:'Flip 7'},'sm')}<span class="lt"><b class="t1">${esc(i.title)}</b><span class="t3" style="color:${i.hot?'var(--acc)':'var(--sub)'}">${esc(i.txt)}</span></span><b style="color:var(--acc);font-size:14px">${i.act}</b></button>`}).join('')}
function f7List(){const l=f7Visible();return l.length?`<div class="list" style="margin-bottom:10px">${l.map(t=>{const i=f7Info(t);return `<button class="li" data-act="f7Table" data-id="${esc(t.id)}"><span class="lt"><b class="t1">${esc(i.title)}</b><span class="t3"${i.hot?' style="color:var(--acc)"':''}>${esc(i.txt)}</span></span>${ICON('chev')}</button>`}).join('')}</div>`:''}
function liveBanners(){return othersLive().map(x=>`<button class="banner" data-act="takeSheet" data-id="${esc(x.id)}">${thumb(gById(x.sheet.gameId)||{name:'?'},'sm')}<span class="lt"><b class="t1">Feuille en cours chez ${esc(pName(x.holder))}</b><span class="t3" style="color:var(--sub)">${esc(gName(x.sheet.gameId))} · ${esc(nTime(x.at))} · si son téléphone s’est éteint, reprends-la ici</span></span><b style="color:var(--acc);font-size:14px">Reprendre</b></button>`).join('')}
function liveHook(){const mine=SH||draft();if(!mine||!mine.lid)return;const x=S.live.find(l=>l.id===mine.lid&&!l.mine);if(!x)return;
 if(PAD)closePad();dropDraft();del('config','sheet');toast(`${pName(x.holder)} a repris la feuille de ${gName(x.sheet.gameId)}`);render(true)}
function draftBanner(){const d=SH||draft();return d?`<button class="banner" data-act="openSheet">${thumb(gById(d.gameId)||{name:'?'},'sm')}<span class="lt"><b class="t1">Partie en cours · ${esc(gName(d.gameId))}</b><span class="t3" style="color:var(--sub)">${plural(arr(d.players).length,'joueur')} · touche pour reprendre la feuille</span></span><b style="color:var(--acc);font-size:14px">Reprendre</b></button>`:''}
function renderHome(){
 const now=new Date(),h=now.getHours(),mk=iso(now).slice(0,7),pd=new Date(now.getFullYear(),now.getMonth()-1,1),pk=iso(pd).slice(0,7);
 const name=myName()==='Moi'?'':' '+myName();
 const head=`<header class="appbar"><div style="flex:1;min-width:0"><div class="sub" style="margin:0 0 3px">${esc(now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase()))}</div><h1>${h>=18||h<5?'Bonsoir':'Bonjour'}${esc(name)} !</h1></div>${bellBtn()}<button class="mebtn" data-act="settings" aria-label="Réglages et profil">${av('me','md')}</button></header>`;
 if(!S.games.length){main.innerHTML=head+`<section class="hplay"><h2>Bienvenue dans ta ludothèque</h2><p>Commence par ajouter tes jeux : leurs infos et la photo de la boîte peuvent être retrouvées automatiquement.</p><div class="hpa"><button class="btn play" data-act="newGame">${ICON('plus')}Ajouter un jeu</button></div></section>`;return}
 const P=S.plays.filter(p=>String(p.date).startsWith(mk)),prev=S.plays.filter(p=>String(p.date).startsWith(pk)).length;
 const mins=P.reduce((s,p)=>s+num(p.duration),0),ps=pStats(P),me=ps.me;
 const gc={};P.forEach(p=>gc[p.gameId]=(gc[p.gameId]||0)+1);const top=Object.entries(gc).sort((a,b)=>b[1]-a[1])[0];
 const diff=P.length-prev,pm=pd.toLocaleDateString('fr-FR',{month:'long'});
 const tiles=`<div class="tiles home">${tile('Parties jouées',P.length,diff>0?`+${diff} par rapport à ${pm}`:diff<0?`${diff} par rapport à ${pm}`:prev?`autant qu’en ${pm}`:'','',det('Parties du mois',dPlays(P)))}${tile('Temps de jeu',mins?durTxt(mins):'–',P.length&&mins?`soit ${Math.round(mins/P.length)} min par partie`:'','',det('Temps de jeu du mois',dDur(P)))}${tile('Tes victoires',me?me.wc:0,me&&me.nc?`${pct(me.wc,me.nc)} des parties`:'','',det('Tes victoires du mois',dPlays(wonBy(P,'me'),'Pas encore de victoire ce mois-ci.')))}${tile('Jeu du mois',top?esc(gName(top[0])):'–',top?`joué ${top[1]} fois`:'','name',top?det(gName(top[0])+' ce mois-ci',dPlays(P.filter(p=>p.gameId===top[0]))):'')}</div>`;
 const last=S.plays.slice().sort(byDate).slice(0,3);
 const gs=gStats(),cut=iso(new Date(Date.now()-120*864e5));
 const dusty=S.games.filter(g=>owners(g).includes('me')&&(!gs[g.id]||gs[g.id].last<cut)).sort((a,b)=>(gs[a.id]?gs[a.id].last:'').localeCompare(gs[b.id]?gs[b.id].last:'')||byName(a,b)).slice(0,10);
 const rank=Object.entries(ps).filter(([,s])=>s.nc).sort((a,b)=>b[1].wc/b[1].nc-a[1].wc/a[1].nc||b[1].wc-a[1].wc).slice(0,3);
 main.innerHTML=head+`<div class="stack">
 <section class="hplay"><h2>${h<5||h>=22?'Encore une partie avant de dormir ?':h<12?(now.getDay()%6===0?'Une partie ce week-end ?':'À quoi on joue aujourd’hui ?'):h<17?'Une partie cet après-midi ?':'Envie de jouer ce soir ?'}</h2><p>Dis qui est là et combien de temps vous avez : l’appli te propose les jeux qui collent.</p><div class="hpa"><button class="btn play" data-act="play"><svg class="ico" style="width:22px;height:22px" aria-hidden="true"><use href="#i-play"/></svg>Trouver un jeu</button><button class="btn hp2" data-act="openSheet">${ICON('grid')}Lancer une partie</button></div></section>
 ${draftBanner()}${f7Banners()}${liveBanners()}${bilanCard()}
 <div><div class="shd"><h2>Ce mois-ci</h2><a class="link" href="#stats">Toutes les stats</a></div>${tiles}</div>
 <div><div class="shd"><h2>Dernières parties</h2>${last.length?'<a class="link" href="#parties">Tout voir</a>':''}</div>${last.length?`<div class="list">${last.map(playRow).join('')}</div>`:'<p class="hint">Tes parties apparaîtront ici. Touche « Jouer » pour lancer la première.</p>'}</div>
 ${dusty.length?`<div><div class="shd" style="display:block"><h2>À ressortir de l’étagère</h2><p class="hint" style="margin-top:2px">Tes jeux jamais joués ou oubliés depuis plus de 4 mois.</p></div><div class="hs">${dusty.map(g=>`<button class="dcard" data-g="${esc(g.id)}">${thumb(g)}<b>${esc(g.name)}</b><span class="t3">${gs[g.id]?'Dernière partie '+esc(fmtRel(gs[g.id].last)):'Jamais joué'}</span></button>`).join('')}</div></div>`:''}
 ${rank.length?`<div><div class="shd"><h2>Classement du mois</h2></div><div class="list" style="padding:0 14px">${rank.map(([id,s],i)=>`<button class="li" data-f="${esc(id)}" style="padding:10px 0"><span class="rank${i===0?' r1':''}">${i+1}</span>${av(id,'md')}<span class="lt"><b class="t1" style="font-size:16px">${esc(id==='me'?'Toi':pName(id))}</b><span class="t3">${plural(s.wc,'victoire')} sur ${plural(s.nc,'partie')}</span></span><span class="pctv">${pct(s.wc,s.nc)}</span></button>`).join('')}</div></div>`:''}
 </div>`;
}

