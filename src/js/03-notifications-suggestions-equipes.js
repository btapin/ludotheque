/* ---------- notifications ---------- */
const NTY={game_new:['Nouveau jeu à valider','plus'],sugg_new:['Modification suggérée','edit'],game_ok:['Jeu validé','check'],game_refused:['Jeu refusé','x'],game_merged:['Jeu fusionné','check'],sugg_ok:['Modification acceptée','check'],sugg_ko:['Modification refusée','x'],comment:['Nouveau commentaire','cmessage-circle'],fb_new:['Nouveau message d’un utilisateur','cmessage-circle'],fb_reply:['Réponse de l’administrateur','cmessage-circle'],fb_done:['Message traité','check'],f7_inv:['Invitation à jouer en ligne','dice'],f7_go:['La partie en ligne commence','dice'],f7_turn:['C’est ton tour','dice'],f7_end:['Partie en ligne terminée','dice'],test:['Notification de test','bell']};
const meName=()=>{const p=S.config.find(c=>c.id==='profile');return p&&p.name||'Quelqu’un'};
const unread=()=>S.notifs.filter(n=>!n.read).length;
const nTime=at=>new Date(num(at)).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const bellBtn=()=>{if(!SHR())return '';const n=unread();return `<button class="bellbtn" data-act="notifs" aria-label="Notifications${n?' ('+n+' non lues)':''}">${ICON('bell')}${n?`<span class="nb">${n>9?'9+':n}</span>`:''}</button>`};
const notify=(to,type,text,ref)=>{try{if(SHR()&&to&&to!==myUid())SHR().notify(to,type,text,ref)}catch(e){}};
let NSEEN=null;
function notifHook(rows){
 const ids=new Set(rows.map(n=>n.id));if(NSEEN===null){NSEEN=ids;return}
 const fresh=rows.filter(n=>!n.read&&!NSEEN.has(n.id));NSEEN=ids;if(!fresh.length)return;
 if(document.hidden){if('Notification' in window&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>fresh.slice(0,3).forEach(n=>r.showNotification((NTY[n.type]||['Ludothèque'])[0],{body:n.text,icon:'icon-192.png',badge:'badge-96.png',tag:n.id,data:{hash:n.to==='admin'?'#admin':'#jeux'}}))).catch(()=>{})}
 else toast((NTY[fresh[0].type]||['Notification'])[0]+' : '+fresh[0].text)}
function whatsNew(){const ks=Object.keys(CHANGES);openDlg('Quoi de neuf ?',`<div class="db">${ks.map(v=>`<section class="card"><div class="ch"><h3>Version ${esc(v)}</h3></div><ul class="wn">${CHANGES[v].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div>`)}
function whatsNewOnce(){try{const k='ludo-ver',prev=localStorage.getItem(k);localStorage.setItem(k,APPV);if(prev&&prev!==APPV&&CHANGES[APPV])setTimeout(()=>{if(!dlg.open&&!pkd.open)whatsNew()},1200)}catch(e){}}
function notifPanel(){
 const L=S.notifs.slice(0,60),perm='Notification' in window?Notification.permission:'na';
 openDlg('Notifications',`<div class="db">${perm==='default'?`<section class="card"><div class="row" style="gap:10px;align-items:center"><span class="rmic">${ICON('bell')}</span><span class="lt" style="flex:1;display:grid"><b class="t1">Prévenir sur ce téléphone</b><span class="t3">${FB&&FB.push&&FB.push.ready?'Une alerte même quand l’appli est fermée':'Une alerte quand l’appli tourne en arrière-plan'}</span></span><button class="btn sec" data-act="notifPerm" style="min-height:38px;padding:0 12px;flex:none">Activer</button></div></section>`:''}
 ${FB&&FB.push&&FB.push.ready&&perm!=='default'?`<section class="card"><div class="row" style="gap:10px;align-items:center"><span class="rmic">${ICON('bell')}</span><span class="lt" style="flex:1;display:grid"><b class="t1">Notifications sur ce téléphone</b><span class="t3" id="pushst">${FB.push.state.ok?'Actives, même appli fermée':'Inactives : '+esc(FB.push.state.why)}</span></span><button class="btn sec" data-act="pushTest" style="min-height:38px;padding:0 12px;flex:none">Tester</button></div></section>`:''}
 ${L.length?`<div class="list">${L.map(n=>`<button class="li${n.read?'':' unr'}" data-act="notifGo" data-id="${esc(n.id)}"><span class="rmic">${ICON((NTY[n.type]||['','bell'])[1])}</span><span class="lt"><b class="t1">${esc((NTY[n.type]||['Notification'])[0])}</b><span class="t3">${esc(n.text)}</span><span class="t3">${esc(nTime(n.at))}</span></span>${n.read?'':'<span class="ndot" aria-label="Non lue"></span>'}</button>`).join('')}</div>`:'<p class="hint" style="text-align:center;padding:30px 0">Aucune notification pour l’instant.</p>'}</div>`);
 const ids=L.filter(n=>!n.read).map(n=>n.id);if(ids.length)setTimeout(()=>{try{SHR().readNotifs(ids)}catch(e){}},1500)}
function notifGo(id){const n=S.notifs.find(x=>x.id===id);closeDlg();if(!n)return;
 if(String(n.type).startsWith('f7_'))return F7.openTable(n.ref);
 if(n.type==='fb_new'||n.type==='fb_reply'||n.type==='fb_done'){if(n.type==='fb_new'){AD.tab='fb';if(UI.tab!=='admin')location.hash='admin'}setTimeout(()=>fbView(n.ref),n.type==='fb_new'?400:0);return}
 if(n.type==='comment'){const p=S.plays.find(x=>x.id===n.ref);if(p)return playView(p);location.hash='parties';return}
 if(n.to==='admin'){AD.tab='games';if(UI.tab==='admin')render(true);else location.hash='admin';return}
 const g=S.games.find(x=>x.catalogId===n.ref);if(g)gameDetail(g.id);else location.hash='jeux'}
/* ---------- suggestions de modification ---------- */
const FLAB={name:'Nom',photo:'Photo',minPlayers:'Joueurs min',maxPlayers:'Joueurs max',duration:'Durée',durPer:'Minutes par joueur en plus',minAge:'Âge minimum',complexity:'Complexité',types:'Styles',year:'Année',designer:'Auteur(s)',publisher:'Éditeur',description:'Description',sheet:'Feuille de score',teams:'En équipes',teamsOpt:'Équipes au choix',modes:'Modes de jeu',mN:'Joueurs par mode',crit:'Critères affichés',gzx:'Autres critères',pCounts:'Nombres de joueurs',strat:'Stratégie',luck:'Chance',inter:'Interaction',teamsMin:'Équipes min',teamsMax:'Équipes max',tSizeMin:'Joueurs par équipe min',tSizeMax:'Joueurs par équipe max'};
const normF=(k,v,tm)=>k==='sheet'?JSON.stringify(sheetDoc(sheetOf({sheet:v,teams:tm}))):k==='types'?arr(v).slice().sort().join('|'):k==='pCounts'?nums(v).sort((a,b)=>a-b).join(','):k==='modes'||k==='crit'?arr(v).slice().sort().join('|'):k==='mN'||k==='gzx'?JSON.stringify(Object.keys(v&&typeof v==='object'?v:{}).sort().map(x=>[x,v[x]]).filter(x=>Array.isArray(x[1])?x[1].length:num(x[1]))):k==='teams'||k==='teamsOpt'?String(!!v):['name','photo','designer','publisher','description'].includes(k)?String(v||'').trim():String(num(v)||0);
const fmtF=(k,v)=>k==='photo'?(v?`<img class="sgph" src="${esc(okPhoto(v))}" alt="">`:'Aucune'):k==='sheet'?esc(sheetSummary(sheetOf({sheet:v}))):k==='types'?esc(arr(v).join(', ')||'—'):k==='modes'?esc(arr(v).map(x=>MODEL[x]||x).join(', ')||'—'):k==='crit'?esc(arr(v).map(x=>(GZ.find(y=>y[0]===x)||[x,x])[1]).join(', ')||'—'):k==='mN'?esc(Object.entries(v&&typeof v==='object'?v:{}).map(([m,l])=>`${MODEL[m]||m} : ${joinOu(nums(l).map(String))}`).join(' · ')||'—'):k==='gzx'?esc(Object.entries(v&&typeof v==='object'?v:{}).map(([m,n])=>`${(GZ.find(y=>y[0]===m)||[m,m])[1]} ${n}/5`).join(' · ')||'—'):k==='teams'||k==='teamsOpt'?(v?'Oui':'Non'):k==='pCounts'?(nums(v).length?esc(joinOu(nums(v).map(String))):'Tous'):['strat','luck','inter'].includes(k)?(num(v)?num(v)+'/5':'—'):k==='complexity'?esc(CX[Math.round(num(v))]||'—'):k==='duration'||k==='durPer'?(num(v)?num(v)+' min':'—'):esc(String(v===undefined||v===''||v===null?'—':v));
const SECF={mN:3,crit:4,gzx:4,modes:3,pCounts:3,teamsOpt:3,strat:4,luck:4,inter:4,name:0,photo:1,minPlayers:3,maxPlayers:3,duration:3,durPer:3,minAge:3,teams:3,teamsMin:3,teamsMax:3,tSizeMin:3,tSizeMax:3,complexity:4,types:5,sheet:6,year:7,designer:7,publisher:7,description:7};
function gameFormPost(g,isNew){
 ctx.sug=null;const c=!isNew&&g&&catOf(g);
 if(!(SHR()&&!isAdmin()&&c&&c.status==='ok'))return;
 const f=$('#gf');if(!f)return;ctx.sug={cid:c.id};ctx.sug.base=gameData(f).d;
 const h=dlg.querySelector('.dh h2');if(h)h.textContent='Suggérer une modification';
 f.insertAdjacentHTML('afterbegin',`<p class="sugnote">${ICON('edit')}<span>Ce jeu est validé : les changements de sa fiche sont envoyés à l’administrateur, qui les accepte ou non. Les propriétaires et tes notes perso s’enregistrent tout de suite.</span></p>`);
 sugMark()}
function sugDiff(){const f=$('#gf');if(!f||!ctx||!ctx.sug)return[];const d=gameData(f).d,b=ctx.sug.base;return CAT_KEYS.filter(k=>normF(k,d[k],d.teams)!==normF(k,b[k],b.teams))}
function sugMark(){if(!ctx||!ctx.sug||!dlg.open)return;const f=$('#gf');if(!f)return;const ch=sugDiff();
 [...f.querySelectorAll(':scope > section.card')].forEach((c,i)=>c.classList.toggle('chg',ch.some(k=>SECF[k]===i)));
 f.querySelectorAll('.chgf').forEach(e=>e.classList.remove('chgf'));
 ch.forEach(k=>{const i=f.querySelector(`[name="${k}"]`);const w=i&&i.closest('.f');if(w)w.classList.add('chgf')});
 const b=dlg.querySelector('button[form="gf"]');if(b)b.textContent=ch.length?'Suggérer la modification':'Enregistrer'}
['input','change'].forEach(ev=>document.addEventListener(ev,()=>{if(ctx&&ctx.sug)setTimeout(sugMark,ev==='change'?700:0)}));
document.addEventListener('click',()=>{if(ctx&&ctx.sug)setTimeout(sugMark,30)},true);
/* ---------- équipes : contraintes du jeu ---------- */
const tLim=g=>{g=g||{};const a=Math.min(6,Math.max(2,num(g.teamsMin)||2)),b=Math.max(a,Math.min(6,num(g.teamsMax)||6));return{a,b,pa:num(g.tSizeMin),pb:num(g.tSizeMax)}};
const tLimTxt=L=>{const p=[];if(L.a===L.b)p.push(`${L.a} équipes`);else if(L.a>2||L.b<6)p.push(`de ${L.a} à ${L.b} équipes`);if(L.pa&&L.pb)p.push(L.pa===L.pb?`${L.pa} joueur${L.pa>1?'s':''} par équipe`:`de ${L.pa} à ${L.pb} joueurs par équipe`);else if(L.pa)p.push(`au moins ${L.pa} joueur${L.pa>1?'s':''} par équipe`);else if(L.pb)p.push(`${L.pb} joueur${L.pb>1?'s':''} maximum par équipe`);return p.join(', ')};
const fillTeams=(pl,tms,n)=>{for(const k of Object.keys(tms))if(!pl.includes(k)||!(+tms[k]>=1&&+tms[k]<=n))delete tms[k];for(const id of pl){if(tms[id])continue;const c=range(1,n).map(k=>[k,pl.filter(x=>String(tms[x])===String(k)).length]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);tms[id]=String(c[0][0])}};
const tBad=(L,tms,pl,n)=>(L.pa||L.pb)?range(1,n).filter(k=>{const c=pl.filter(id=>String(tms[id])===String(k)).length;return (L.pa&&c<L.pa)||(L.pb&&c>L.pb)}):[];
const tUneven=(tms,pl,n)=>{if(pl.length%2)return false;const c=range(1,n).map(k=>pl.filter(id=>String(tms[id])===String(k)).length).filter(x=>x>0);return c.length>1&&Math.max(...c)!==Math.min(...c)};
const tAuto=(L,n)=>L.pb?Math.ceil(n/L.pb):L.a;
function tNote(L,tms,pl,n){const t=tLimTxt(L),bad=tBad(L,tms,pl,n);
 if(!bad.length&&tUneven(tms,pl,n))return `<p class="twarn">${ICON('spark')}<span>Avec ${pl.length} joueurs, les équipes doivent avoir le même nombre de joueurs.</span></p>`;
 if(!t)return '';
 return bad.length?`<p class="twarn">${ICON('spark')}<span>${bad.length>1?'Les équipes '+joinFr(bad.map(String))+' ne respectent':'L’équipe '+bad[0]+' ne respecte'} pas la règle : ${esc(t)}.</span></p>`:`<p class="hint">Règle du jeu : ${esc(t)}.</p>`}

/* ---------- réclamations et suggestions ---------- */
const FBT={idea:['Suggestion','cbulb'],bug:['Bug','spark'],complaint:['Réclamation','bell']},FBS={new:'Nouveau',doing:'En cours',done:'Traité'};
let FBN=null;
const fbBadge=st=>`<span class="fbst fb-${esc(st)}">${esc(FBS[st]||st)}</span>`;
const fbUnread=f=>{const r=arr(f.replies&&f.replies.map(x=>x&&x.admin?String(x.at):'')).filter(Boolean);let seen=0;try{seen=num(JSON.parse(localStorage.getItem('ludo-fbseen')||'{}')[f.id])}catch(e){}return r.some(a=>+a>seen)};
function fbRows(L,admin){return L.length?`<div class="list">${L.map(f=>`<button type="button" class="li" data-act="fbView" data-id="${esc(f.id)}"><span class="rmic">${ICON((FBT[f.type]||FBT.idea)[1])}</span><span class="lt"><b class="t1">${esc((FBT[f.type]||FBT.idea)[0])}${admin?' · '+esc(f.handle?'@'+f.handle:f.name||f.email||'?'):''}</b><span class="t3 fbtx">${esc(String(f.text).slice(0,120))}</span><span class="t3">${esc(nTime(f.lastAt||f.at))}${arr(f.replies&&f.replies.map(()=>'x')).length?' · '+plural(f.replies.length,'réponse'):''}</span></span>${fbBadge(f.status)}${!admin&&fbUnread(f)?'<span class="ndot" aria-label="Nouvelle réponse"></span>':''}</button>`).join('')}</div>`:'<p class="hint" style="margin:0">Aucun message.</p>'}
function fbNew(type){FBN={type:FBT[type]?type:'idea',text:'',photo:''};fbForm();show(pkd);pkd.scrollTop=0}
function fbForm(){pkOpts=[];pkCb=null;pkd.dataset.ask='';
 pkd.innerHTML=`<div class="dh"><h2>Écrire à l’administrateur</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db">
 ${seg('fbt',Object.entries(FBT).map(([k,v])=>[k,v[0]]),FBN.type)}
 <label class="f">${FBN.type==='bug'?'Que s’est-il passé ? Qu’attendais-tu ?':FBN.type==='complaint'?'Qu’est-ce qui ne va pas ?':'Ton idée'}<textarea id="fbtx" rows="5" maxlength="2000" placeholder="${FBN.type==='bug'?'Ex. Sur la feuille de score d’Azul, le total ne se met pas à jour quand…':FBN.type==='complaint'?'Explique-nous ce qui te gêne…':'Ex. Ce serait pratique de pouvoir…'}">${esc(FBN.text)}</textarea></label>
 <div class="phrow"><div class="phbox" style="width:96px;height:96px">${FBN.photo?`<img src="${esc(FBN.photo)}" alt="">`:'Pas de capture'}</div><div class="row"><label class="btn sec filebtn">${FBN.photo?'Changer':'Ajouter une capture'}<input type="file" accept="image/*" id="fbfile" aria-label="Capture d’écran"></label>${FBN.photo?'<button type="button" class="btn sec" data-act="fbNoPh">Retirer</button>':''}</div></div>
 <p class="hint" style="margin:0">Facultatif : une capture d’écran aide beaucoup pour un bug. La version de l’appli est jointe automatiquement.</p>
 <p id="fbmsg" class="hint" role="alert" style="color:var(--danger)"></p>
 </div><div class="df"><button class="btn sec" data-act="pkClose">Annuler</button><button class="btn" data-act="fbSend">Envoyer</button></div>`}
function fbView(id){const f=S.fb.find(x=>x.id===id);if(!f)return toast('Message introuvable');const admin=isAdmin()&&!f.mine;
 try{const k=JSON.parse(localStorage.getItem('ludo-fbseen')||'{}');k[id]=Date.now();localStorage.setItem('ludo-fbseen',JSON.stringify(k))}catch(e){}
 pkOpts=[];pkCb=null;pkd.dataset.ask='';
 const msg=(who,at,text,me)=>`<div class="fbm${me?' me':''}"><span class="t3"><b>${esc(who)}</b> · ${esc(nTime(at))}</span><p>${esc(text)}</p></div>`;
 pkd.innerHTML=`<div class="dh"><h2>${esc((FBT[f.type]||FBT.idea)[0])}</h2>${fbBadge(f.status)}<button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db">
 ${admin?`<p class="t3" style="margin:0">${esc(f.handle?'@'+f.handle:f.name||'?')}${f.email?' · '+esc(f.email):''}${f.appv?' · version '+esc(f.appv):''}${f.ua?' · '+esc(String(f.ua).slice(0,80)):''}</p>${seg('fbs',Object.entries(FBS),f.status)}`:''}
 <div class="fbthread">${msg(admin?(f.name||'Utilisateur'):'Toi',f.at,f.text,!admin)}${f.photo&&okPhoto(f.photo)?`<a href="${esc(f.photo)}" target="_blank" rel="noopener" class="fbph"><img src="${esc(f.photo)}" alt="Capture jointe"></a>`:''}${arr(f.replies&&f.replies.map((_,i)=>String(i))).map(i=>{const r=f.replies[+i];return msg(r.admin?(admin?'Toi':'Administrateur'):(admin?(f.name||'Utilisateur'):'Toi'),r.at,r.text,admin?!!r.admin:!r.admin)}).join('')}</div>
 <div class="cmtin"><textarea id="fbre" rows="2" maxlength="2000" placeholder="${admin?'Ta réponse…':'Ajouter une précision…'}" aria-label="Réponse"></textarea><button class="btn" data-act="fbReply" data-id="${esc(id)}">Envoyer</button></div>
 </div>`;show(pkd);const t=pkd.querySelector('.fbthread');if(t)t.lastElementChild&&t.lastElementChild.scrollIntoView({block:'nearest'})}
const fbCard=()=>SHR()&&!isAdmin()?card('Une idée, un souci ?','Envoie une suggestion, signale un bug ou fais une réclamation : l’administrateur te répond ici.',`<button type="button" class="btn sec wide" data-act="fbNew">${ICON('edit')}Écrire à l’administrateur</button>${S.fb.filter(f=>f.mine).length?`<h3 class="rvh" style="margin-top:6px">Mes messages</h3>${fbRows(S.fb.filter(f=>f.mine),false)}`:''}`):'';
