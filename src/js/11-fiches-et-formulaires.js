/* ---------- fiche d'un jeu ---------- */
function gameDetail(id){
 const g=gById(id);if(!g)return;
 const ps=S.plays.filter(p=>p.gameId===id).sort(byDate),st=pStats(ps),sh=sheetOf(g),o=owners(g),cx=Math.round(num(g.complexity));
 const wr=Object.entries(st).filter(([,s])=>s.wc).sort((a,b)=>b[1].wc-a[1].wc).slice(0,5).map(([pid,s])=>[pName(pid),s.wc,pCol(pid),av(pid,'sm')]);
 let rec=null;ps.forEach(p=>Object.entries(obj(p.scores)).forEach(([pid,v])=>{v=num(v,NaN);if(Number.isFinite(v)&&(!rec||(sh.lowerWins?v<rec.v:v>rec.v)))rec={v,pid,date:p.date}}));
 const me=st.me,mins=ps.reduce((s,p)=>s+num(p.duration),0);
 const sub=[str(g.designer,80),num(g.year)?String(num(g.year)):'',ownTxt(o)].filter(Boolean).join(' · ');
 ctx={kind:'detail',id};
 const ph=okPhoto(g.photo),m=MONO[hsh(g.name)%MONO.length];
 openDlg('',`<div class="db">
  <div class="hero" ${ph?'':`style="background:${m[0]};color:${m[1]}"`}>${ph?`<img src="${esc(ph)}" alt="">`:`<span>${esc(initials(g.name))}</span>`}</div>
  <div class="gtitle"><h2>${esc(g.name)}</h2>${sub?`<p>${esc(sub)}</p>`:''}</div>
  <div class="tiles">${tile('Joueurs',pcOf(g).length&&!isRun(pcOf(g))?esc(playersTxt(g)):num(g.minPlayers)&&num(g.maxPlayers)&&num(g.minPlayers)!==num(g.maxPlayers)?`${num(g.minPlayers)} à ${num(g.maxPlayers)}`:esc(playersTxt(g)),(()=>{const all=extsOf(g).map(e=>e.id),x=effG(g,all);return all.length&&num(x.maxPlayers)>num(g.maxPlayers)?`jusqu’à ${num(x.maxPlayers)} avec extension`:''})())}${tile('Durée',num(g.duration)?durRange(g):'–',num(g.durPer)?`+${durTxt(g.durPer)} par joueur en plus`:'')}${tile('Âge',num(g.minAge)?`Dès ${num(g.minAge)} ans`:'–')}${rateTile(g)}</div>
  ${arr(g.types).length?`<div class="tags">${arr(g.types).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>`:''}
  ${gzView(g)}${rateCard(g)}
  ${g.description?`<p class="desc">${esc(g.description)}</p>`:''}
  ${card('Ton bilan',ps.length?'':'Aucune partie notée pour ce jeu.',ps.length?`<div class="tiles">${tile('Parties',ps.length,mins?durTxt(mins)+' de jeu':'','',det('Parties de '+g.name,dPlays(ps)))}${tile('Tes victoires',me?me.wc:0,me&&me.nc?pct(me.wc,me.nc):'','',det('Tes victoires à '+g.name,dPlays(wonBy(ps,'me'),'Pas encore de victoire à ce jeu.')))}${tile('Record',rec?esc(fmtN(rec.v)):'–',rec?esc(pName(rec.pid)):'','',rec?det('Record à '+g.name,dPlays(ps.filter(p=>p.date===rec.date&&num(obj(p.scores)[rec.pid],NaN)===rec.v))):'')}${tile('Dernière partie',esc(fmtRel(ps[0].date)),'')}</div>`:'')}
  ${(()=>{const d=durStats(id);return d.n?card('Durée réelle',`Mesurée sur ${plural(d.n,'partie')}${num(g.duration)?`, la boîte annonce ${durRange(g)}`:''}.`,`<div class="tiles">${tile('En moyenne',durTxt(Math.round(d.avg)))}${Object.entries(d.by).sort((a,b)=>a[0]-b[0]).map(([k,x])=>tile(`À ${k} joueur${k>1?'s':''}`,durTxt(Math.round(x.avg)),plural(x.n,'partie'))).join('')}</div>`):''})()}
  ${wr.length?card('Qui gagne le plus','',bars(wr)):''}
  ${extsOf(g).length?card('Extensions','',`<div class="list">${extsOf(g).map(e=>{const n=ps.filter(p=>arr(p.exts).includes(e.id));return `<button type="button" class="li" data-det="${det(e.name,dPlays(n,'Pas encore jouée avec cette extension.'))}">${thumb(e)}<span class="lt"><b class="t1">${esc(e.name)}</b><span class="t3">${esc(extSum(e))}${arr(e.owners).length?' · '+esc(ownTxt(arr(e.owners))):''}</span></span><span class="t3" style="white-space:nowrap">${n.length?plural(n.length,'partie'):'jamais jouée'}</span></button>`}).join('')}</div>`):''}
  ${(()=>{const e=elo(ps);return e.length>1&&ps.filter(p=>p.mode!=='coop').length>=3?card('Classement Elo','Sur les parties de ce jeu. Battre un joueur bien classé rapporte plus. Départ à 1000 points.',eloList(e,x=>plural(x.n,'partie'))):''})()}
  ${ps.length?`<div><h3 style="font-size:18px;font-weight:800;margin:6px 0 10px">Dernières parties</h3><div class="list">${ps.slice(0,8).map(playRow).join('')}</div></div>`:''}
  ${g.notes?card('Notes','',`<p class="notes">${esc(g.notes)}</p>`):''}
  ${isAdmin()&&/flip\s*7/i.test(g.name)?card('Jouer en ligne','Avec tes amis, chacun sur son téléphone, ou contre des robots. Réservé à l’administrateur pour le moment.',`${f7List()}<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn" style="flex:1" data-act="f7Online">${ICON('users')}Proposer une partie</button><button type="button" class="btn sec" style="flex:1" data-act="f7Open">${ICON('play')}S’entraîner</button></div>`):''}
  <p class="hint">Feuille de score : ${esc(SHM[sh.mode])}${sh.lowerWins?', le score le plus bas gagne':''}.${canEditGame(g)?'':` Ce jeu est géré par ${esc(joinFr(o.filter(isLinked).map(pName)))}.`}</p>
 </div>`,`<button class="btn sec" data-act="sheetFor" data-game="${esc(id)}">${ICON('grid')}Lancer une partie</button><button class="btn" data-act="newPlay" data-game="${esc(id)}">Noter une partie</button>`,canEditGame(g)?`<button class="iconbtn" data-act="editGame" aria-label="Modifier le jeu">${ICON('edit')}</button>`:'');
}

/* ---------- formulaire de jeu ---------- */
function ownerZone(){
 const cp=couples();
 return `${cp.length?`<div class="chips">${cp.map(([a,b])=>`<button type="button" class="chip pick" data-ownc="${esc(a+'|'+b)}" aria-pressed="${ctx.owners.includes(a)&&ctx.owners.includes(b)}">${avStack([a,b])}${esc(pName(a))} et ${esc(pName(b))}</button>`).join('')}</div>`:''}<div class="chips">${peopleIds().map(id=>`<button type="button" class="chip pick" data-own="${esc(id)}" aria-pressed="${ctx.owners.includes(id)}">${av(id,'sm')}${esc(id==='me'?'Moi':pName(id))}</button>`).join('')}</div>`;
}
const refreshOwners=()=>{const z=$('#ownz');if(z)z.innerHTML=ownerZone()};
const catRow=v=>`<div class="catrow"><span class="n"></span><input value="${esc(v)}" maxlength="40" placeholder="Nom de la catégorie" aria-label="Catégorie de score"><button type="button" class="iconbtn" data-act="rmCat" aria-label="Retirer la catégorie">${ICON('x')}</button></div>`;
function numberCats(){dlg.querySelectorAll('#cats .catrow .n').forEach((n,i)=>n.textContent=i+1)}
function setCats(rows){const c=$('#cats');if(!c)return;c.innerHTML=(rows.length?rows:['']).map(catRow).join('');numberCats()}
async function aiSheet(btn){
 const name=($('#gname')||{}).value?.trim(),box=$('#aisheet');if(!name)return toast('Tape d’abord le nom du jeu');
 btn.disabled=true;box.innerHTML='<p class="hint">Recherche de la feuille de score…</p>';
 try{const r=obj(await ask.json(`Donne la feuille de score officielle du jeu de société "${name.slice(0,80)}". Réponds uniquement avec un objet JSON : {"mode": "categories" si on additionne des points par catégories, "rounds" si on compte manche par manche, "total" si un seul score final, "rows": les catégories de score en français dans l'ordre de la feuille officielle (tableau vide si mode n'est pas categories), "lowerWins": true seulement si le score le plus bas gagne}.`));
  if(!SHM[r.mode])throw {code:'invalid_json'};
  setMode(r.mode);setCats(arr(r.rows).map(x=>x.slice(0,40)).slice(0,30));setSwitch('lowerWins',!!r.lowerWins);
  box.innerHTML=`<p class="hint">Feuille proposée : ${esc(SHM[r.mode])}${r.mode==='categories'?' ('+arr(r.rows).length+' catégories)':''}. Vérifie et ajuste si besoin.</p>`;
 }catch(e){box.innerHTML='<p class="hint">Pas de proposition pour ce jeu. Ajoute les catégories à la main.</p>'}
 finally{btn.disabled=false}
}
function gameForm(g,preset){
 const isNew=!g;g=g||{minPlayers:'',maxPlayers:'',duration:'',minAge:'',complexity:0,types:[]};
 const sh=sheetOf(g);
 const types=[...new Set([...TYPES,...S.games.flatMap(x=>arr(x.types)),...arr(g.types)])];
 ctx={kind:'game',id:g.id,cx:Math.round(num(g.complexity)),sheetMode:isNew&&!g.sheet?'rounds':sh.mode,photo:okPhoto(g.photo),wiki:'',teams:!!g.teams,sheet:JSON.parse(JSON.stringify(isNew&&!g.sheet?{...sh,mode:'rounds'}:sh)),owners:isNew?((preset&&preset.owners)||['me']):owners(g),lowerWins:sh.lowerWins,pcOn:pcOf(g).length>0,pc:pcOf(g),mDuel:modesOf(g).includes('duel'),mSolo:modesOf(g).includes('solo'),mCoop:modesOf(g).includes('coop'),mN:{solo:mNof(g,'solo'),coop:mNof(g,'coop'),team:mNof(g,'team')},crit:critOf(g),gzx:{...(g.gzx&&typeof g.gzx==='object'?g.gzx:{})},teamsOpt:!!g.teamsOpt,exts:JSON.parse(JSON.stringify(extsOf(g))),gz:{strat:num(g.strat),luck:num(g.luck),inter:num(g.inter)}};
 openDlg(isNew?'Nouveau jeu':'Modifier le jeu',`<form id="gf" class="db">
  ${card('Le jeu','',`<label class="f">Nom du jeu<input name="name" id="gname" required maxlength="80" value="${esc(g.name||'')}" autocomplete="off" placeholder="Azul, Les Aventuriers du Rail…"></label>${ask?`<button type="button" class="btn acc" data-act="aiFill">${ICON('spark')}Remplir automatiquement</button>`:''}<div id="ai" class="ai"></div>`)}
  ${card('Photo','',`<div id="gph">${gPhotoZone()}</div><div id="phpicks" class="ai"></div>`)}
  ${card('À qui il appartient','Plusieurs choix possibles, par exemple un couple.',`<div id="ownz" class="stack" style="gap:10px">${ownerZone()}</div>`)}
  ${card('Infos de jeu','',`<div class="g2">${stepper('minPlayers',g.minPlayers,1,'Joueurs min')}${stepper('maxPlayers',g.maxPlayers,1,'Joueurs max')}<div class="pcz" style="grid-column:1/-1">${switchRow('pcOn',ctx.pcOn,'Seulement certains nombres de joueurs')}<div id="pcchips" class="chips"${ctx.pcOn?'':' hidden'}>${range(1,12).map(i=>`<button type="button" class="chip" data-pc="${i}" aria-pressed="${ctx.pc.includes(i)}">${i}</button>`).join('')}</div><p class="hint" id="pchint"${ctx.pcOn?'':' hidden'}>Ex. Zenith : 2 ou 4 joueurs.</p></div>${stepper('duration',g.duration,5,'Durée (min)')}${stepper('durPer',g.durPer,5,'+ min / joueur en plus')}${stepper('minAge',g.minAge,1,'Âge minimum')}</div><p class="hint">La durée correspond au nombre minimum de joueurs. Si elle augmente avec chaque joueur, indique les minutes à ajouter. Ex. Ancient Knowledge : 60 min à 2, puis +30 min par joueur.</p><div class="mdz"><b>Modes de jeu</b><span class="hint">Coche tous les modes possibles : avec le nombre de joueurs, la feuille choisira le bon.</span></div>${switchRow('mDuel',ctx.mDuel,'Un contre un')}${mnRow('solo')}${mnRow('coop')}${switchRow('teams',ctx.teams,'En équipes')}<div id="mn-team"${ctx.teams?'':' hidden'}>${mnChips('team')}</div><div id="tlim" class="g2"${ctx.teams?'':' hidden'}>${stepper('teamsMin',g.teamsMin,1,'Équipes min')}${stepper('teamsMax',g.teamsMax,1,'Équipes max')}${stepper('tSizeMin',g.tSizeMin,1,'Joueurs par équipe min')}${stepper('tSizeMax',g.tSizeMax,1,'Joueurs par équipe max')}</div><p class="hint">Par exemple Codenames ou Zenith : en notant une partie, tu répartiras les joueurs en équipes et choisiras l’équipe gagnante.</p>`)}
  ${card('Profil du jeu','Choisis les critères à afficher, puis place le curseur. Touche-le à nouveau pour l’effacer.',`<div id="gzbox">${gzEdit()}</div>`)}
  ${card('Styles de jeu','',`<div class="chips" id="gtypes">${typeChips(types,arr(g.types))}</div><div class="srow"><input id="newType" placeholder="Autre style…" maxlength="30" autocomplete="off" aria-label="Nouveau style"><button type="button" class="btn sec" data-act="addType">Ajouter</button></div>`)}
  ${card('Feuille de score','Comment on compte les points dans ce jeu.',`<div id="shsum">${sheetSummary(ctx.sheet)}</div><button type="button" class="btn sec" data-act="sheetEditor">${ICON('grid')}Personnaliser la feuille</button>`)}
  ${card('Extensions','Les extensions de ce jeu. Celles qui changent les règles peuvent modifier les joueurs, la durée, les modes ou la feuille de score.',`<div id="extz">${extZone()}</div>`)}
  ${card('Plus d’infos','',`<label class="f">Année<input name="year" inputmode="numeric" maxlength="4" value="${num(g.year)||''}" autocomplete="off"></label><label class="f">Auteur(s)<input name="designer" maxlength="120" value="${esc(g.designer||'')}"></label><label class="f">Éditeur<input name="publisher" maxlength="120" value="${esc(g.publisher||'')}"></label><label class="f">Description<textarea name="description" rows="3" maxlength="800">${esc(g.description||'')}</textarea></label><label class="f">Notes perso<textarea name="notes" rows="2" maxlength="1000" placeholder="Extensions, variantes, à qui il plaît…">${esc(g.notes||'')}</textarea></label>`)}
  ${isNew?'':`<button type="button" class="btn danger wide" data-act="delGame">Supprimer ce jeu</button>`}
 </form>`,`<button class="btn sec" data-act="close">Annuler</button><button class="btn" form="gf" type="submit">Enregistrer</button>`);
 gameFormPost(g,isNew);
}
/* ---------- extensions dans la fiche du jeu ---------- */
let EX=null,EXi=-1;
function extZone(){return `${ctx.exts.length?`<div class="list">${ctx.exts.map((e,i)=>`<button type="button" class="li" data-act="extEdit" data-i="${i}">${thumb(e)}<span class="lt"><b class="t1">${esc(e.name)}</b><span class="t3">${esc(extSum(e))}${arr(e.owners).length?' · '+esc(ownTxt(arr(e.owners))):''}</span></span>${ICON('edit')}</button>`).join('')}</div>`:''}<button type="button" class="btn sec" data-act="extEdit" data-i="-1">${ICON('plus')}Ajouter une extension</button>`}
function extEdit(i){EXi=i;EX=i>=0?JSON.parse(JSON.stringify(ctx.exts[i])):{id:uid().slice(0,10),name:'',owners:[...ctx.owners],mod:false,minPlayers:0,maxPlayers:0,duration:0,modes:[],cats:[]};renderExt();show(pkd);pkd.scrollTop=0}
function extRead(){const v=q=>(pkd.querySelector(q)||{}).value||'';EX.name=v('#exn').trim().slice(0,60);EX.minPlayers=num(v('[name=exMin]'));EX.maxPlayers=num(v('[name=exMax]'));EX.duration=num(v('[name=exDur]'));if(EX.minPlayers&&EX.maxPlayers&&EX.minPlayers>EX.maxPlayers)[EX.minPlayers,EX.maxPlayers]=[EX.maxPlayers,EX.minPlayers]}
function renderExt(){pkOpts=[];pkCb=null;const cat=ctx.sheet&&ctx.sheet.mode==='categories',base=['duel','solo','coop','team'].filter(m=>m==='team'?ctx.teams:m==='duel'?ctx.mDuel:m==='solo'?ctx.mSolo:ctx.mCoop);
 pkd.dataset.ask='';pkd.innerHTML=`<div class="dh"><h2>${EXi>=0?'Modifier l’extension':'Nouvelle extension'}</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db">
 <div class="phrow"><div class="phbox" style="width:96px;height:96px">${okPhoto(EX.photo)?`<img src="${esc(EX.photo)}" alt="">`:'Pas de photo'}</div><div class="row"><label class="btn sec filebtn">${okPhoto(EX.photo)?'Changer la photo':'Ajouter une photo'}<input type="file" accept="image/*" id="xfile" aria-label="Photo de l’extension"></label>${okPhoto(EX.photo)?'<button type="button" class="btn sec" data-act="exNoPh">Retirer</button>':''}</div></div>
 <label class="f">Nom de l’extension<input id="exn" maxlength="60" value="${esc(EX.name)}" placeholder="Ex. Le Pavillon d’été" autocomplete="off"></label>
 <div class="f">À qui elle appartient<div class="chips">${peopleIds().map(id=>`<button type="button" class="chip pick" data-act="exOwn" data-id="${esc(id)}" aria-pressed="${arr(EX.owners).includes(id)}">${av(id,'sm')}${esc(pName(id))}</button>`).join('')}</div></div>
 <div class="switchrow"><button type="button" class="switch" role="switch" data-act="exMod" aria-checked="${!!EX.mod}" aria-label="Elle modifie le jeu"></button><span>Elle modifie le jeu</span></div>
 <p class="hint" style="margin:0">${EX.mod?'Ne remplis que ce qui change. Les valeurs s’appliquent quand l’extension est cochée au lancement de la partie.':'Une simple extension (cartes, tuiles en plus) : rien à régler, elle sera juste notée dans les parties.'}</p>
 ${EX.mod?`<div class="g2">${stepper('exMin',EX.minPlayers,1,'Joueurs min')}${stepper('exMax',EX.maxPlayers,1,'Joueurs max')}${stepper('exDur',EX.duration,5,'Minutes en plus')}</div>
 <div class="f">Modes ajoutés<div class="chips">${['duel','solo','coop','team'].filter(m=>!base.includes(m)).map(m=>`<button type="button" class="chip" data-act="exModeT" data-id="${m}" aria-pressed="${arr(EX.modes).includes(m)}">${esc(MODEL[m])}</button>`).join('')||'<span class="hint">Le jeu de base a déjà tous les modes.</span>'}</div></div>
 <div class="f">Lignes de score en plus${cat?`${arr(EX.cats).length?`<div class="chips">${arr(EX.cats).map((c,i)=>`<button type="button" class="chip" data-act="exCatDel" data-i="${i}" aria-label="Retirer ${esc(c)}">${esc(c)} ${ICON('x')}</button>`).join('')}</div>`:''}<div class="srow"><input id="exc" maxlength="40" placeholder="Ex. Statues" autocomplete="off" aria-label="Nouvelle ligne de score"><button type="button" class="btn sec" data-act="exCatAdd">Ajouter</button></div>`:'<span class="hint">Possible seulement pour une feuille par catégories.</span>'}</div>`:''}
 <p id="exmsg" class="hint" role="alert" style="color:var(--danger)"></p>
 ${EXi>=0?`<button type="button" class="btn danger wide" data-act="exDel">Supprimer l’extension</button>`:''}
 </div><div class="df"><button class="btn sec" data-act="pkClose">Annuler</button><button class="btn" data-act="exSave">${EXi>=0?'Enregistrer':'Ajouter'}</button></div>`}
const extRefresh=()=>{const z=$('#extz');if(z)z.innerHTML=extZone()};
function gameData(f){
 const fd=new FormData(f),name=String(fd.get('name')||'').trim();
 let a=num(fd.get('minPlayers')),b=num(fd.get('maxPlayers'));if(a&&b&&a>b)[a,b]=[b,a];if(ctx.pcOn&&ctx.pc.length){a=ctx.pc[0];b=ctx.pc[ctx.pc.length-1]}
 let ta=num(fd.get('teamsMin')),tb=num(fd.get('teamsMax'));if(ta&&tb&&ta>tb)[ta,tb]=[tb,ta];
 let sa=num(fd.get('tSizeMin')),sb=num(fd.get('tSizeMax'));if(sa&&sb&&sa>sb)[sa,sb]=[sb,sa];
 const old=ctx.id?gById(ctx.id):null;
 const types=[...dlg.querySelectorAll('#gtypes [aria-pressed=true]')].map(x=>x.dataset.tg);
 const own=ctx.owners.filter(o=>o==='me'||fr(o)),tm=!!ctx.teams;
 return{name,own,d:{exts:ctx.exts.map(e=>({...e,owners:arr(e.owners).filter(o=>o==='me'||fr(o))})),photo:okPhoto(ctx.photo),name:name.slice(0,80),owners:own.length?own:['me'],minPlayers:a||b||1,maxPlayers:b||a||1,duration:num(fd.get('duration')),durPer:num(fd.get('durPer')),minAge:num(fd.get('minAge')),complexity:ctx.cx||0,types,year:num(fd.get('year')),designer:String(fd.get('designer')||'').slice(0,120),publisher:String(fd.get('publisher')||'').slice(0,120),description:String(fd.get('description')||'').slice(0,800),notes:String(fd.get('notes')||'').slice(0,1000),sheet:sheetDoc(ctx.sheet),teams:tm,modes:(()=>{const m=[...(ctx.mDuel?['duel']:[]),...(ctx.mSolo?['solo']:[]),...(ctx.mCoop?['coop']:[]),...(tm?['team']:[])];return m.length?m:['solo']})(),mN:Object.fromEntries(['solo','coop','team'].filter(k=>(k==='team'?tm:ctx['m'+k[0].toUpperCase()+k.slice(1)])&&ctx.mN[k].length).map(k=>[k,[...ctx.mN[k]].sort((a,b)=>a-b)])),crit:[...ctx.crit],gzx:Object.fromEntries(Object.entries(ctx.gzx).filter(([k,v])=>ctx.crit.includes(k)&&num(v)>0)),teamsOpt:tm&&(!!ctx.mDuel||!!ctx.mSolo||!!ctx.mCoop),pCounts:ctx.pcOn?ctx.pc.filter(n=>n>0):[],strat:ctx.gz.strat||0,luck:ctx.gz.luck||0,inter:ctx.gz.inter||0,teamsMin:tm?Math.min(6,ta):0,teamsMax:tm?Math.min(6,tb):0,tSizeMin:tm?sa:0,tSizeMax:tm?sb:0,createdAt:old?num(old.createdAt):Date.now()}}}
async function saveGame(f){
 const {name,own,d}=gameData(f);if(!name)return toast('Donne un nom au jeu');
 const id=ctx.id||uid(),old=gById(id);
 if(!own.length&&!ctx.catId)return toast('Indique à qui appartient le jeu');
 if(ctx.catId){const c=S.cat.find(x=>x.id===ctx.catId);try{await SHR().admin.saveCatalog(ctx.catId,d,ctx.validate);closeDlg();toast(ctx.validate?'Jeu validé':'Fiche enregistrée, sans changer son statut');if(ctx.validate&&c&&!c.fromBox)notify(c.createdBy,'game_ok',`${d.name} est validé et rejoint le catalogue`,c.id)}catch(e){toast(errMsg(e))}return}
 if(ctx.sug&&old){const ch=sugDiff(),keep={...old};delete keep.id;
  if(!await save('games',id,{...keep,owners:d.owners,notes:d.notes,exts:d.exts}))return;
  if(!ch.length){closeDlg();toast('Jeu modifié');return}
  const changes=Object.fromEntries(ch.map(k=>[k,d[k]]));
  try{const sid=await SHR().suggest(ctx.sug.cid,id,changes,old.name);notify('admin','sugg_new',`${meName()} propose de modifier ${old.name} : ${ch.map(k=>(FLAB[k]||k).toLowerCase()).join(', ')}`,sid);logEv('game_suggest',`a suggéré une modification de ${old.name}`,ctx.sug.cid);closeDlg();toast('Suggestion envoyée à l’administrateur')}catch(e){toast(errMsg(e))}
  return}
 const c=old&&catOf(old);
 if(!old&&SHR()){const cid='c'+uid();try{await SHR().catalogAdd(cid,catPick(d));d.catalogId=cid;if(isAdmin())await SHR().admin.setStatus(cid,'ok');else notify('admin','game_new',`${d.name}, proposé par ${meName()}`,cid)}catch(e){console.warn(e)}}
 if(await save('games',id,d)){
  if(c&&SHR()){try{if(isAdmin()&&c.status==='ok')await SHR().admin.saveCatalog(c.id,d,false);else if(c.status==='pending'&&c.createdBy===myUid())await SHR().catalogUpdate(c.id,catPick(d))}catch(e){console.warn(e)}}
  closeDlg();toast(old?'Jeu modifié':SHR()&&!isAdmin()?'Jeu ajouté · en attente de validation':'Jeu ajouté');logEv(old?'game_edit':'game_create',old?`a modifié ${d.name}`:`a proposé ${d.name}`,id);if(UI.tab==='feuille')render(true)}
}

/* ---------- formulaire de partie ---------- */
const TCOL=['#2b59c3','#d1493b','#23895f','#c48a00','#7b4bc4','#14869a'];
function teamFix(){const L=tLim(gById(ctx.gameId));ctx.tN=Math.min(L.b,Math.max(L.a,ctx.tN||tAuto(L,ctx.players.length)));ctx.tms=ctx.tms||{};fillTeams(ctx.players,ctx.tms,ctx.tN)}
const teamName=(k,tms,pl)=>{const m=pl.filter(id=>String(tms[id])===String(k));return m.length?joinFr(m.map(i=>i==='me'?'toi':pName(i))):'Équipe '+k};
function teamZone(){teamFix();const ks=range(1,ctx.tN).map(String);
 return card('Équipes','Touche un numéro pour placer chaque joueur dans son équipe.',`<div class="prows">${ctx.players.map(id=>`<div class="prow">${av(id,'md')}<span>${esc(pName(id))}</span><div class="tpick">${ks.map(k=>`<button type="button" data-tm="${esc(id)}|${k}" aria-pressed="${ctx.tms[id]===k}" style="--tc:${TCOL[(k-1)%TCOL.length]}" aria-label="${esc(pName(id))} dans l’équipe ${k}">${k}</button>`).join('')}</div></div>`).join('')}</div><div class="row" style="gap:8px">${ctx.tN<tLim(gById(ctx.gameId)).b?`<button type="button" class="btn sec" data-act="tAdd">${ICON('plus')}Équipe</button>`:''}${ctx.tN>tLim(gById(ctx.gameId)).a?`<button type="button" class="btn sec" data-act="tDel">Retirer une équipe</button>`:''}</div>${tNote(tLim(gById(ctx.gameId)),ctx.tms,ctx.players,ctx.tN)}`)
 +card('Équipe gagnante','Touche la couronne de l’équipe qui a gagné. Les scores sont facultatifs.',`<div class="prows">${ks.map(k=>`<div class="prow"><span class="tdot" style="--tc:${TCOL[(k-1)%TCOL.length]}">${k}</span><span>${esc(teamName(k,ctx.tms,ctx.players))}</span><input inputmode="decimal" placeholder="Score" data-tsc="${k}" value="${esc(ctx.tsc[k]??'')}" aria-label="Score de l’équipe ${k}"><button type="button" class="crown" data-wt="${k}" aria-pressed="${ctx.wt===k}" aria-label="L’équipe ${k} a gagné">${ICON('crown')}</button></div>`).join('')}</div>`)}
function pzone(){
 const comp=ctx.mode==='comp';
 return card('Type de partie','',seg('mode',[['comp','Chacun pour soi'],['team','En équipes'],['coop','Coopérative']],ctx.mode))
 +card('Qui a joué ?','',`<div class="chips">${peopleIds().map(id=>`<button type="button" class="chip pick" data-pick="${esc(id)}" aria-pressed="${ctx.players.includes(id)}">${av(id,'sm')}${esc(pName(id))}</button>`).join('')}</div><div class="srow"><input id="nfp" placeholder="Ajouter quelqu’un…" maxlength="40" autocomplete="off" aria-label="Prénom du nouvel ami"><button type="button" class="btn sec" data-act="addFriendInline">Ajouter</button></div>`)
 +(ctx.players.length?(ctx.mode==='team'?(ctx.players.length<2?'':teamZone()):comp?card('Scores et gagnants',ctx.sheet?'Totaux repris de la feuille de score. Touche la couronne pour changer le gagnant.':'Touche la couronne pour désigner le gagnant. Sinon, le meilleur score l’emporte.',`<div class="prows">${ctx.players.map(id=>`<div class="prow">${av(id,'md')}<span>${esc(pName(id))}</span><input inputmode="decimal" placeholder="Score" data-score="${esc(id)}" value="${esc(ctx.scores[id]??'')}" aria-label="Score de ${esc(pName(id))}"${ctx.sheet?' readonly':''}><button type="button" class="crown" data-win="${esc(id)}" aria-pressed="${ctx.winners.includes(id)}" aria-label="${esc(pName(id))} a gagné">${ICON('crown')}</button></div>`).join('')}</div>`)
  :card('Résultat de l’équipe','',seg('res',[['win','Victoire'],['loss','Défaite']],ctx.result))):'')
 +(ctx.sheet?sheetTable(ctx.sheet,ctx.players):'');
}
function sheetTable(sh,pl){const rows=arr(sh.rows),vals=obj(sh.values);if(!rows.length)return '';return card('Détail de la feuille','',`<div class="scroll"><table class="tb"><thead><tr><th></th>${pl.map(id=>`<th class="n">${esc(pName(id))}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${esc(r)}</td>${pl.map(id=>`<td class="n">${esc(str((Array.isArray(vals[id])?vals[id]:[])[i],12))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
const playExtZone=()=>{const X=extsOf(gById(ctx.gameId));return X.length?`<div class="f" style="margin-top:12px">Extensions utilisées${extChips(X,ctx.exts,'px')}</div>`:''};
const refreshPzone=()=>{const z=$('#pzone');if(z)z.innerHTML=pzone()};
const gameBtn=()=>{const g=gById(ctx.gameId);return `<button type="button" class="pickbtn" data-act="pickGame">${g?thumb(g,'xs')+`<span>${esc(g.name)}</span>`:'<span class="ph">Choisir un jeu…</span>'}<span class="sp"></span>${ICON('down')}</button>`};
function playForm(p,gameId,fromSheet){
 const isNew=!p||!p.id;
 if(!p){const g=gById(gameId);p={gameId:gameId||'',date:today(),duration:g?boxDur(g,1):'',players:['me'],winners:[],scores:{},mode:g&&arr(g.types).includes('Coopératif')?'coop':g&&g.teams?'team':'comp',result:'win'}}
 ctx={kind:'play',id:p.id,gameId:p.gameId||'',fromSheet:!!fromSheet,timed:!!p.timed,sheet:p.sheet&&typeof p.sheet==='object'?p.sheet:null,players:players(p),winners:winners(p),scores:Object.fromEntries(Object.entries(obj(p.scores)).map(([k,v])=>[k,fmtN(num(v))])),mode:['coop','team'].includes(p.mode)?p.mode:'comp',result:p.result==='loss'?'loss':'win',tms:Object.fromEntries(Object.entries(obj(p.teams)).map(([k,v])=>[k,String(v)])),tN:Math.max(2,...Object.values(obj(p.teams)).map(Number).filter(Number.isFinite)),exts:fromSheet&&SH?arr(SH.exts):arr(p.exts),wt:String(p.winTeam||''),tsc:Object.fromEntries(Object.entries(obj(p.teamScores)).map(([k,v])=>[k,fmtN(num(v))]))};
 openDlg(fromSheet?'Enregistrer la partie':isNew?'Noter une partie':'Modifier la partie',`<form id="pf" class="db">
  ${card('Jeu et date','',`<div id="gbtn">${gameBtn()}</div><div id="xz">${playExtZone()}</div><div class="g2"><label class="f">Date<input type="date" name="date" value="${esc(/^\d{4}-\d{2}-\d{2}$/.test(p.date)?p.date:today())}"></label>${stepper('duration',p.duration,5,'Durée (min)')}</div>`)}
  <div id="pzone" class="stack">${pzone()}</div>
  ${card('Notes','',`<textarea name="notes" rows="2" maxlength="1000" placeholder="Lieu, extension, moment mémorable…" aria-label="Notes">${esc(p.notes||'')}</textarea>`)}
  ${!isNew&&histHTML(p)?card('Historique','',histHTML(p)):''}
  ${isNew?'':'<button type="button" class="btn danger wide" data-act="delPlay">Supprimer cette partie</button>'}
 </form>`,`<button class="btn sec" data-act="close">${fromSheet?'Retour':'Annuler'}</button><button class="btn" form="pf" type="submit">Enregistrer</button>`);
}
async function savePlay(f){
 const fd=new FormData(f),gameId=ctx.gameId;
 if(!gameId||!gById(gameId)&&!ctx.id)return toast('Choisis un jeu');
 if(!ctx.players.length)return toast('Ajoute au moins un joueur');
 const scores={};for(const id of ctx.players){const v=String(ctx.scores[id]??'').replace(',','.').trim();if(v!==''&&Number.isFinite(+v))scores[id]=+v}
 const lw=sheetOf(gById(gameId)).lowerWins;
 let w=ctx.mode==='coop'?(ctx.result==='win'?[...ctx.players]:[]):ctx.winners.filter(x=>ctx.players.includes(x));
 let team=null;
 if(ctx.mode==='team'){teamFix();{const L=tLim(gById(ctx.gameId));if(tBad(L,ctx.tms,ctx.players,ctx.tN).length)return toast(`Équipes à revoir : ${tLimTxt(L)}`);if(tUneven(ctx.tms,ctx.players,ctx.tN))return toast('Avec un nombre pair de joueurs, les équipes doivent être égales')}const ts={};for(const [k,v] of Object.entries(ctx.tsc||{})){const n=String(v).replace(',','.').trim();if(n!==''&&Number.isFinite(+n)&&+k<=ctx.tN)ts[k]=+n}
  let wt=ctx.wt;if(!wt&&Object.keys(ts).length){const v=Object.values(ts),b=lw?Math.min(...v):Math.max(...v),best=Object.keys(ts).filter(k=>ts[k]===b);if(best.length===1)wt=best[0]}
  w=wt?ctx.players.filter(id=>ctx.tms[id]===wt):[];team={teams:{...ctx.tms},teamScores:ts,winTeam:wt||''}}
 if(ctx.mode!=='coop'&&!w.length&&Object.keys(scores).length){const v=Object.values(scores),b=lw?Math.min(...v):Math.max(...v);w=Object.keys(scores).filter(k=>scores[k]===b)}
 const id=ctx.id||uid(),old=S.plays.find(p=>p.id===id),date=String(fd.get('date')||'');
 if(!old){const dd=/^\d{4}-\d{2}-\d{2}$/.test(date)?date:today(),dup=S.plays.find(p=>p.gameId===gameId&&p.date===dd);if(dup&&ctx.dupOk!==gameId+dd){ctx.dupOk=gameId+dd;const by=Array.isArray(dup.history)&&dup.history[0]?dup.history[0].by:'me',box=$('#dupw')||(()=>{f.insertAdjacentHTML('afterbegin','<p class="note" id="dupw" role="alert" style="margin:0"></p>');return $('#dupw')})();box.innerHTML=`<b>Une partie de ${esc(gName(gameId))} à cette date existe déjà</b>${by!=='me'?` (notée par ${esc(pName(by))})`:''}. S’il s’agit d’une autre partie, touche à nouveau « Enregistrer ». Sinon, annule.`;box.scrollIntoView({block:'nearest'});const b=document.querySelector('button[form="pf"]');if(b)b.textContent='Enregistrer quand même';return}}
 const d={gameId,date:/^\d{4}-\d{2}-\d{2}$/.test(date)?date:today(),duration:num(fd.get('duration')),players:ctx.players,winners:w,scores,mode:ctx.mode,result:ctx.mode==='coop'?ctx.result:'',...(team||{}),notes:String(fd.get('notes')||'').slice(0,1000),createdAt:old?num(old.createdAt):Date.now()};
 if(ctx.timed)d.timed=true;
 if(ctx.exts.length)d.exts=ctx.exts.filter(i=>extsOf(gById(gameId)).some(e=>e.id===i));
 if(ctx.sheet)d.sheet={rows:arr(ctx.sheet.rows),values:Object.fromEntries(ctx.players.map(id=>[id,(Array.isArray(obj(ctx.sheet.values)[id])?ctx.sheet.values[id]:[]).map(x=>str(x,12))]))};
 const fromSheet=ctx.fromSheet;
 if(await save('plays',id,d)){closeDlg();toast(old?'Partie modifiée':'Partie enregistrée');if(!old)setTimeout(()=>askRate(d.gameId),900);logEv(old?'play_edit':'play_create',`a ${old?'modifié':'noté'} une partie de ${(gById(d.gameId)||{}).name||'jeu'}`,id);if(fromSheet){dropDraft();await del('config','sheet');location.hash='parties'}}
}

/* ---------- joueurs ---------- */
async function newFriend(name){
 name=String(name||'').trim().slice(0,40);if(!name){toast('Indique un prénom');return null}
 if(name.toLowerCase()===myName().toLowerCase()||S.friends.some(f=>String(f.name).toLowerCase()===name.toLowerCase())){toast(name+' est déjà dans la liste');return null}
 if(SHR()){if(!SUGG)await loadSugg();const c=dupCandidate(name);if(c){const r=await askDup(c);if(!r)return null;if(r==='add'){try{await addPerson(c.id)}catch(e){toast(errMsg(e));return null}return null}}}
 const id=uid(),d={name,color:PCOL[S.friends.length%PCOL.length],avatar:avRand(),photo:'',partner:'',createdAt:Date.now()};
 if(!await save('friends',id,d))return null;
 if(!fr(id))S.friends.push({...d,id});
 return id;
}
function personDoc(id){const base={...(id==='me'?prof():fr(id)||{})};delete base.id;return base}
const savePerson=(id,patch)=>save(id==='me'?'config':'friends',id==='me'?'profile':id,{...personDoc(id),...patch});
async function setPartner(a,b){
 const oa=rawPartner(a),ob=b?rawPartner(b):'';
 if(b&&rawPartner(b)!==a)await savePerson(b,{partner:a});
 if(oa&&oa!==b&&(oa==='me'||fr(oa))&&rawPartner(oa)===a)await savePerson(oa,{partner:''});
 if(ob&&ob!==a&&(ob==='me'||fr(ob))&&rawPartner(ob)===b)await savePerson(ob,{partner:''});
}
const partnerBtn=()=>`<button type="button" class="pickbtn" data-act="pickPartner">${ctx.partner?av(ctx.partner,'sm')+`<span>${esc(pName(ctx.partner))}</span>`:'<span class="ph">Personne</span>'}<span class="sp"></span>${ICON('down')}</button>`;
function avatarEditor(){pkOpts=[];pkCb=null;pkd.innerHTML=`<div class="dh"><h2>Avatar</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db"><div style="display:flex;justify-content:center"><span id="avprev">${avPreview()}</span></div>${seg('avm',[['illu','Personnage'],['photo','Photo']],ctx.mode)}<div id="avzone" class="stack" style="gap:12px">${avZone()}</div></div><div class="df"><button class="btn" data-act="avDone">Valider</button></div>`;show(pkd);pkd.scrollTop=0}
const refreshAvBtn=()=>{const b=$('#avbtn');if(b)b.innerHTML=avPreview()+`<span class="badge2">${ICON('edit')}</span>`};
function friendForm(id){
 const isMe=id==='me',f=isMe?{...prof(),name:myName()}:fr(id);if(!f)return;
 const s=pStats(S.plays)[id],own=S.games.filter(g=>owners(g).includes(id)).sort(byName);
 const ph=okPhoto(f.photo);
 ctx={kind:'friend',id,gender:f.gender==='m'||f.gender==='f'?f.gender:'',color:isMe?'':pCol(id),avatar:avNorm(avOf(id)),photo:ph,mode:ph?'photo':'illu',sugg:avSugg(),partner:partnerOf(id)};
 const vs=s?Object.entries(s.g).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([g,n])=>[gName(g),n]):[];
 openDlg(isMe?'Ton profil':String(f.name),`<form id="ff" class="db">
  ${card('Identité','',`<div class="avhead"><button type="button" class="avedit" id="avbtn" data-act="editAvatar" aria-label="Changer l’avatar">${avPreview()}<span class="badge2">${ICON('edit')}</span></button><label class="f">Prénom<input name="name" required maxlength="40" value="${esc(f.name)}" autocomplete="off"${canEditPerson(id)?'':' readonly'}></label></div>${canEditPerson(id)?'':`<p class="hint">${isLinked(id)?`${esc(f.name)} a son compte et gère son profil (prénom, avatar).`:'Ce profil a été créé depuis un autre compte : seul ce compte peut le modifier.'} Tu peux choisir sa couleur et le couple.</p>`}<label class="f">En couple avec<span id="pbtn">${partnerBtn()}</span></label><p class="hint">Les jeux d’un couple peuvent ensuite être attribués aux deux d’un seul geste.</p>${SHR()&&isMe?`<label class="f">Pseudo<span class="search" style="padding-left:12px"><span style="color:var(--mute);font-weight:800">@</span><input name="handle" maxlength="20" autocomplete="off" autocapitalize="none" value="${esc(prof().handle||'')}" placeholder="pseudo"></span></label><p class="hint">Unique : tes amis peuvent t’ajouter avec @pseudo.</p>`:SHR()&&handleOf(id)?`<p class="hint">Pseudo : <b>${esc(handleOf(id))}</b></p>`:''}`)}
  ${SHR()&&!isMe?card('Compte',isLinked(id)?`${esc(f.name)} a un compte dans l’appli : vos parties communes apparaissent aussi sur son compte.`:`${esc(f.name)} n’a pas encore de compte.`,isLinked(id)?'':`<button type="button" class="btn sec wide" data-act="invite" data-id="${esc(id)}">${ICON('share')}Inviter ${esc(f.name)}</button>`):''}
  ${isMe?'':card('Couleur dans les graphiques','',`<div class="chips">${PCOL.map(c=>`<button type="button" class="swatch" style="--c:${c}" data-col="${c}" aria-pressed="${ctx.color===c}" aria-label="Couleur ${c}"></button>`).join('')}</div>`)}
  ${s&&!isMe?card('Ses statistiques','',`<div class="tiles">${tile('Parties',s.n,'','',det('Parties '+deWho(id),dPlays(S.plays.filter(p=>players(p).includes(id)))))}${tile('Victoires',s.wc,s.nc?pct(s.wc,s.nc):'','',det('Victoires '+deWho(id),dPlays(wonBy(S.plays,id),'Aucune victoire.')))}</div>${vs.length?bars(vs):''}`):''}
  ${own.length&&!isMe?card(`Sa collection (${own.length})`,'',`<div class="chips">${own.map(g=>`<button type="button" class="chip" data-g="${esc(g.id)}">${esc(g.name)}</button>`).join('')}</div>`):''}
  ${isMe?'':`<button type="button" class="btn danger wide" data-act="delFriend">${SHR()?'Retirer de mes joueurs':'Supprimer ce joueur'}</button>`}
 </form>`,`<button class="btn sec" data-act="close">Annuler</button><button class="btn" form="ff" type="submit">Enregistrer</button>`);
}
async function saveFriend(f){
 const name=String(new FormData(f).get('name')||'').trim().slice(0,40);if(!name)return toast('Indique un prénom');
 if(ctx.id==='me'&&SHR()){const hv=String(new FormData(f).get('handle')||'').trim();if(hv&&SHR().normHandle(hv)!==(prof().handle||'')&&!await setHandleUI(hv))return}
 const id=ctx.id,look={avatar:avNorm(ctx.avatar),photo:ctx.mode==='photo'?okPhoto(ctx.photo):'',partner:ctx.partner||'',gender:ctx.gender==='m'||ctx.gender==='f'?ctx.gender:''};
 const prevP=rawPartner(id);
 const data=id==='me'?{...personDoc('me'),name,...look}:{...personDoc(id),name,color:PCOL.includes(ctx.color)?ctx.color:PCOL[0],...look,createdAt:num(fr(id)?.createdAt,Date.now())};
 if(!await save(id==='me'?'config':'friends',id==='me'?'profile':id,data))return;
 if(prevP!==look.partner||(look.partner&&rawPartner(look.partner)!==id)){
  const pp=look.partner;
  if(prevP&&prevP!==pp&&(prevP==='me'||fr(prevP))&&rawPartner(prevP)===id)await savePerson(prevP,{partner:''});
  if(pp){const op=rawPartner(pp);if(op&&op!==id&&(op==='me'||fr(op))&&rawPartner(op)===pp)await savePerson(op,{partner:''});await savePerson(pp,{partner:id})}
 }
 closeDlg();toast(id==='me'?'Profil enregistré':'Joueur modifié');
}

/* ---------- réglages ---------- */
function settings(){
 ctx={kind:'settings'};
 openDlg('Réglages',`<div class="db">
  <button class="li" data-f="me" style="background:var(--card);border:1px solid var(--line);border-radius:18px">${av('me','lg')}<span class="lt"><b class="t1">${esc(myName())}</b><span class="t3">Modifier ton prénom, ton avatar, ton couple</span></span>${ICON('chev')}</button>
  ${fbCard()}
  ${card('Apparence','Automatique suit le réglage du téléphone.',seg('thm',[['light','Clair'],['dark','Sombre'],['system','Automatique']],(()=>{try{return localStorage.getItem('ludo-theme')||'system'}catch(e){return 'system'}})())+`<b style="font-size:15px;margin-top:4px">Couleur du tapis</b>${palGrid()}<p class="hint">Chaque couleur a une version claire et une version sombre. Ton choix ne change que ce téléphone.</p>`)}
  ${!isStandalone()?card('Application','Installe Ludothèque sur ton téléphone pour l’ouvrir depuis son icône, en plein écran.',`<button type="button" class="btn sec wide" data-act="instShow">Installer l’application</button>`):''}
  ${typeof user!=='undefined'&&user?card('Compte',`Connecté avec ${esc(user.email||'')}.`,`<button type="button" class="btn sec" data-act="logout">Se déconnecter</button>`):''}
  ${isAdmin()?`<a class="li" href="#admin" data-act="close" style="background:var(--card);border:1px solid var(--line);border-radius:18px;text-decoration:none;color:inherit"><span class="rmic">${ICON('grid')}</span><span class="lt"><b class="t1">Administration</b><span class="t3">Jeux à valider${S.cat.filter(c=>c.status==='pending').length?' ('+S.cat.filter(c=>c.status==='pending').length+')':''}, comptes, activité</span></span>${ICON('chev')}</a>`:''}
  <button class="li" data-act="advanced" style="background:var(--card);border:1px solid var(--line);border-radius:18px"><span class="rmic">${ICON('more')}</span><span class="lt"><b class="t1">Paramètres avancés</b><span class="t3">Sauvegarde, restauration${typeof user!=='undefined'&&user?', suppression du compte':''}</span></span>${ICON('chev')}</button>
  <p class="hint" style="text-align:center">Ludothèque · version ${APPV} · <button class="link" data-act="whatsNew">Quoi de neuf ?</button></p>
 </div>`);
}
function advanced(){closeDlg();pkOpts=[];pkCb=null;
 pkd.innerHTML=`<div class="dh"><h2>Paramètres avancés</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db">
 ${card('Sauvegarde','Télécharge un fichier avec tous tes jeux, joueurs et parties. Garde-le en lieu sûr (Drive, mail, ordinateur).',`<button type="button" class="btn sec wide" data-act="expFile">${ICON('down')}Télécharger la sauvegarde</button>`)}
 ${card('Restaurer','Choisis un fichier de sauvegarde : les éléments sont ajoutés ou mis à jour, rien n’est effacé.',`<label class="btn sec wide" style="cursor:pointer">${ICON('plus')}Choisir un fichier<input type="file" id="impfile" accept=".json,application/json" hidden></label>`)}
 ${typeof user!=='undefined'&&user?card('Supprimer mon compte','Ton compte, ton pseudo et ton e-mail sont effacés. Tes amis gardent vos parties.',`<button type="button" class="btn danger wide" data-act="delAccount">Supprimer mon compte</button>`):''}
 </div>`;show(pkd);pkd.scrollTop=0}
function expFile(){const data=JSON.stringify({app:'ludotheque',v:7,date:new Date().toISOString(),games:S.games,friends:S.friends,plays:S.plays,profile:prof()},null,1);
 const b=new Blob([data],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='ludotheque-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Sauvegarde téléchargée')}
async function doImport(text){
 let d;try{d=JSON.parse(text)}catch(e){return toast('Ce fichier n’est pas une sauvegarde lisible')}
 if(!d||d.app!=='ludotheque')return toast('Ce fichier n’est pas une sauvegarde de Ludothèque')
 const ok=s=>typeof s==='string'&&/^[A-Za-z0-9_~:@+-]{1,100}$/.test(s);let n=0;
 for(const c of ['games','friends','plays'])for(const r of (Array.isArray(d&&d[c])?d[c]:[])){if(!r||!ok(r.id))continue;const{id,...rest}=r;if(await save(c,id,rest))n++;else return}
 if(d&&d.profile&&typeof d.profile==='object'){const{id,...rest}=d.profile;await save('config','profile',{...rest,name:str(rest.name,40)||'Moi'})}
 toast(n+' éléments importés');closePk();closeDlg();
}
function arm(btn,label){if(btn.dataset.armed)return true;btn.dataset.armed='1';const t=btn.textContent;btn.textContent=label||'Touche encore pour confirmer';setTimeout(()=>{if(btn.isConnected){delete btn.dataset.armed;btn.textContent=t}},4000);return false}

