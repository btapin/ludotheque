
{
const APPV='1.11.5';
const CHANGES={'1.11.5':['Flip 7 en ligne : l’organisateur de la partie reçoit aussi « C’est ton tour » et la fin de partie'],'1.11.4':['Notifications : petite icône dédiée (carte, pièce et dé) dans la barre du téléphone'],'1.11.3':['Notifications : le bouton « Tester » redemande un jeton neuf au téléphone'],'1.11.2':['Notifications : état du téléphone et bouton « Tester » dans la cloche'],'1.11.1':['Notifications sur le téléphone activées : touche Activer dans la cloche pour les recevoir même appli fermée'],'1.11.0':['Notifications sur le téléphone même appli fermée (invitations, « C’est ton tour »…), dès que le relais est en place'],'1.10.11':['Flip 7 : pendant les animations, le bandeau n’annonce plus « Manche terminée » trop tôt'],'1.10.10':['Flip 7 : quand une Seconde Chance sauve un doublon, l’annonce « Doublon ! » apparaît, puis « Seconde Chance ! » arrive et l’éjecte'],'1.10.9':['Flip 7 : la fin de manche et la fin de partie s’affichent seulement après la dernière animation'],'1.10.8':['Flip 7 : une Seconde Chance utilisée montre d’abord le doublon dans la ligne, puis l’emporte avec elle'],'1.10.7':['Flip 7 : le nombre de joueurs (robots compris) doit respecter le minimum et le maximum de la fiche du jeu pour lancer une partie'],'1.10.6':['Flip 7 : avec Trois à la suite, les cartes apparaissent une par une, et les doublons, Stop et scores de fin de manche s’affichent au bon moment'],'1.10.5':['Flip 7 : les annonces « Flip 7 ! » et « Seconde Chance ! » ont de nouveau leur couleur, et « Stop ! » est plus lisible'],'1.10.4':['Flip 7 en ligne : les joueurs apparaissent avec le prénom que tu leur as donné dans tes amis, y compris dans les parties déjà commencées'],'1.10.3':['Flip 7 en ligne : la manche suivante ne se lance plus toute seule, n’importe quel joueur la lance depuis le résumé ; le résumé ne clignote plus à chaque carte'],'1.10.2':['Flip 7 : les cartes et les annonces ne s’affichent plus en deux fois quand l’écran se met à jour pendant leur animation'],'1.10.1':['Flip 7 en ligne : ton vrai prénom est montré aux autres joueurs, bandeau « À toi de jouer » sans clignotement, résumé de manche qui se ferme tout seul'],'1.10.0':['Flip 7 en ligne (administrateur) : proposer une partie à ses amis avec ou sans robots, invitation, mode ping-pong avec notification « C’est ton tour », quitter (un robot prend la place) ou arrêter la partie'],'1.9.6':['Flip 7 : en fin de manche, le score potentiel entre parenthèses ne s’ajoute plus une deuxième fois'],'1.9.5':['Flip 7 : la pioche s’affiche comme un vrai paquet qui s’amincit au fil des cartes, sans dire combien il en reste'],'1.9.4':['Les mises à jour arrivent tout de suite : la page de l’appli n’est plus gardée en cache par le navigateur'],'1.9.3':['Flip 7 : le bouton « Commencer la partie » lance bien la partie'],'1.9.2':['Flip 7 conforme à la règle française : noms officiels (Stop, Trois à la suite, Seconde Chance), action tirée pendant un Trois à la suite appliquée après les 3 cartes (vers un autre joueur en cas de saut), égalité à 200 points départagée par une manche de plus'],'1.9.1':['Flip 7 : le Gel vise forcément un autre joueur (sauf s’il ne reste que toi), et un Pioche 3 tiré pendant un Pioche 3 va à quelqu’un d’autre'],'1.9.0':['Flip 7 : partie d’entraînement contre des robots (réservée à l’administrateur pour le moment)'],'1.8.0':['Filtre « Seulement ceux que je n’ai pas » dans les autres jeux, plus de mention « à moi » dans Mes jeux, accueil qui s’adapte au moment de la journée, phrases neutres et champ genre retiré'],'1.7.2':["Détail de l'erreur affiché quand le partage ne démarre pas"],'1.7.1':["Icône d'application plus colorée (bleu nuit et terracotta)"],'1.7.0':["Nouvelle icône d'application : carte, pièce et dé, façon 7 Wonders et Zenith"],'1.6.4':['Une fiche en cours de saisie ne se ferme plus en touchant à côté ; le bouton retour demande de confirmer'],'1.6.3':['Remplissage automatique : message clair quand le crédit Gemini est épuisé'],'1.6.2':['L’administrateur ne voit plus « Écrire à l’administrateur » dans ses réglages'],'1.6.1':['Statistiques → Jeux : nouveau radar « Là où tu es le plus à l’aise », le taux de victoire selon les caractéristiques des jeux (stratégie, chance, interaction…)'],'1.6.0':['Nouvelle charte « tapis de jeu » : cartes en relief, titres plus marqués', 'Réglages → Apparence : 6 couleurs au choix, chacune en version claire et sombre', 'Statistiques repensées : une seule période (mois, année ou tout) et 4 sections : Résumé, Jeux, Rivalités, Records', 'Nouveau : podium du classement, durée réelle comparée à la boîte, tes records personnels'],'1.5.2':['Les messages d’erreur s’affichent aussi quand une fenêtre est ouverte'],'1.5.1':['Ton propre profil n’apparaît plus dans ton cercle d’amis'],'1.5.0':['Rivalités : duel au total et jeu par jeu, avec tous les adversaires, au même endroit', 'Onglet Amis : ton cercle d’amis inscrits, et les joueurs sans compte à part', 'Réglages → « Écrire à l’administrateur » : suggestions, bugs et réclamations, avec réponses et suivi', 'Qui commence ? Tirage au sort et rappel de la règle du jeu au lancement', 'Minuteur de tour réglable dans la feuille de score du jeu'],'1.4.2':['Extensions plus lisibles : grandes vignettes avec photo pour les choisir, photo plus grande dans la fiche du jeu'],'1.4.1':['Photo pour chaque extension'],'1.4.0':['Extensions : rattachées à leur jeu, elles peuvent changer les joueurs, la durée, les modes et ajouter des lignes de score', 'On coche les extensions utilisées au lancement de la feuille ou en notant une partie', 'L’assistant propose aussi les jeux jouables grâce à une extension'],'1.3.2':['Quand la limite de points est atteinte, la feuille ne propose plus de manche supplémentaire'],'1.3.1':['Une feuille en cours reste disponible pour les autres joueurs jusqu’à la fin de la partie, même sur plusieurs soirées'],'1.3.0':['Feuille en cours : si le téléphone de celui qui la tient s’éteint, un autre joueur peut la reprendre', 'Classement Elo, global et sur chaque fiche de jeu', 'Bilan du mois et de l’année dans les statistiques, avec un rappel sur l’accueil', 'Commentaires sur les parties, avec une notification pour les autres joueurs'],'1.2.1':['Feuilles par catégories : couleur de la feuille et une ligne sur deux en couleur'],'1.2.0':['Départage par un autre élément qui ne compte pas dans le total (ex. les pièces dans Château Combo) ; si l’égalité persiste, la victoire est partagée'],'1.1.8':['Icônes dessinées : tous les dessins sont téléchargés une seule fois puis gardés, au lieu d’un téléchargement par icône qui finissait par être bloqué'],'1.1.7':['Diagnostic affiché si des icônes ne se chargent pas'],'1.1.6':['Icônes dessinées : si l’appli ne peut pas les fournir, elles sont chargées depuis un serveur de secours'],'1.1.5':['Affichage des icônes dessinées plus fiable : sélection préchargée, téléchargement à l’affichage, nouveaux essais automatiques'],'1.1.4':['Descriptions de ligne plus longues (300 caractères)'],'1.1.3':['Les dessins d’icônes sont hébergés par l’appli : chargement plus rapide et fiable','Plus de bouton « Ajouter une ligne » sur les feuilles par catégories'],'1.1.2':['En coopération ou chacun pour soi, la feuille n’affiche plus d’équipes'],'1.1.1':['Nombre de joueurs affiché « de 2 à 8 » quand tous les nombres sont possibles','Avec un nombre pair de joueurs, les équipes doivent être égales','Nouvelle icône aussi dans le bandeau d’installation'],'1.1.0':['Nouvelle icône : une étagère remplie de jeux'],'1.0.0':['Numéro de version et proposition de mise à jour quand une nouvelle version est prête','Modes de jeu par nombre de joueurs : un contre un, chacun pour soi, en coopération, en équipes','Critères du profil de jeu à choisir parmi une liste plus large','Lignes de score qui ajoutent ou retirent des points, avec un bouton ± sur le pavé']};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const num=(v,d=0)=>{const n=Number(v);return v!==''&&v!==null&&v!==undefined&&Number.isFinite(n)?n:d};
const arr=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'):[];
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const str=(v,n=200)=>typeof v==='string'?v.slice(0,n):(typeof v==='number'?String(v):'');
const PCOL=['#d1493b','#2b59c3','#c48a00','#23895f','#7b4bc4','#d86a1e','#14869a','#c43f7f','#59606e'];
const TYPES=['Stratégie','Plateau','Cartes','Dés','Ambiance','Coopératif','Familial','Déduction','Enquête','Bluff','Gestion','Placement d’ouvriers','Deck-building','Draft','Abstrait','Rapidité','Mots','Escape game','Narratif','Expert','Tuiles','Enchères','Programmation','Majorité'];
const CX=['','Très simple','Simple','Moyen','Exigeant','Expert'];
const SHM={categories:'Par catégories',rounds:'Par manches',total:'Score unique',counter:'Compteur',teams:'Équipes sans score'};
const MONO=[['#fde3da','#8a2d12'],['#dcf1e8','#0b5a43'],['#e7e5fc','#3a3192'],['#fbedd0','#7a4a05'],['#dfeafa','#0f4a86'],['#f9e1ea','#8a2550'],['#e9f1dc','#3b5f10'],['#ece9e4','#4a4844']];
const S={games:[],plays:[],friends:[],config:[],ext:[],gref:[],pend:[],reqs:[],cat:[],notifs:[],sugg:[],rates:[],live:[],fb:[],tables:[]};
const UI={tab:'jeux',q:'',np:'',dur:'',age:'',cx:'',own:'',sort:'name',gtab:'mine',gview:'list',spl:'',types:[],never:false,pg:'',pp:'',pk:'m',pv:'',stab:'over',duelA:'',duelB:'',nf:'',sg:'',sp:['me']};
try{const k=JSON.parse(localStorage.getItem('ludo-ui')||'{}');for(const x of ['sort','pk','stab','gtab','gview'])if(typeof k[x]==='string')UI[x]=k[x];UI.nmine=k.nmine===true}catch(e){}
const keepUI=()=>{try{localStorage.setItem('ludo-ui',JSON.stringify({sort:UI.sort,pk:UI.pk,stab:UI.stab,gtab:UI.gtab,gview:UI.gview,nmine:UI.nmine}))}catch(e){}};
let store=null,ask=null,ctx={},SH=null,aiCtl=null,pkCb=null,pkOpts=[];
const dlg=$('#dlg'),pkd=$('#pk'),main=$('#main');

const initials=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?';
const myName=()=>String(obj(S.config.find(c=>c.id==='profile')).name||'Moi');
const fr=id=>S.friends.find(f=>f.id===id)||S.ext.find(f=>f.id===id)||S.pend.find(f=>f.id===id);
const handleOf=id=>{const p=id==='me'?prof():fr(id);return p&&p.handle?'@'+p.handle:''};
const hdl=(h)=>h?`<span class="hdl">${esc(h)}</span>`:'';
const pName=id=>id==='me'?myName():(fr(id)?String(fr(id).name||'?'):'Ancien joueur');
const pCol=id=>{if(id==='me')return '#2d2d35';const c=fr(id)?.color;return PCOL.includes(c)?c:'#59606e'};
const gById=id=>S.games.find(g=>g.id===id)||S.gref.find(g=>g.id===id);
const gName=id=>gById(id)?String(gById(id).name):'Jeu supprimé';
const owners=g=>{const o=[...new Set(arr(g&&g.owners))];return o.length?o:[typeof(g&&g.owner)==='string'&&g.owner?g.owner:'me']};
const joinFr=l=>l.length<2?(l[0]||''):l.slice(0,-1).join(', ')+' et '+l[l.length-1];
const ownTxt=ids=>ids.includes('me')?(ids.length===1?'Ma collection':'À moi et '+joinFr(ids.filter(i=>i!=='me').map(pName))):'Chez '+joinFr(ids.map(pName));
const isFriend=id=>S.friends.some(f=>f.id===id);
const otherOwners=g=>{const p=partnerOf('me'),o=owners(g),m=o.includes('me');return o.filter(i=>i!=='me'&&isFriend(i)&&!(m&&i===p))};
const hasOther=g=>otherOwners(g).length>0;
const mineOnly=ids=>ids.length===1&&ids[0]==='me';
const peopleIds=()=>['me',...S.friends.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name),'fr')).map(f=>f.id)];
const rawPartner=id=>str(obj(id==='me'?S.config.find(c=>c.id==='profile'):fr(id)).partner,80);
const partnerOf=id=>{const p=rawPartner(id);return p&&p!==id&&(p==='me'||fr(p))&&rawPartner(p)===id?p:''};
const couples=()=>{const out=[];for(const id of peopleIds()){const p=partnerOf(id);if(p&&id<p)out.push([id,p])}return out};
const byName=(a,b)=>String(a.name).localeCompare(String(b.name),'fr');
const byDate=(a,b)=>String(b.date).localeCompare(String(a.date))||num(b.createdAt)-num(a.createdAt);
const dt=d=>new Date(String(d)+'T12:00');
const fmtDate=d=>{const t=dt(d);return isNaN(t)?'':t.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})};
const fmtDay=d=>{const t=dt(d);return isNaN(t)?'':t.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})};
function fmtRel(d){const t=dt(d);if(isNaN(t))return '';const n=new Date();n.setHours(12,0,0,0);const days=Math.round((n-t)/864e5);if(days<=0)return 'aujourd’hui';if(days===1)return 'hier';if(days<7)return `il y a ${days} jours`;if(days<30){const w=Math.round(days/7);return `il y a ${w} semaine${w>1?'s':''}`}return t.getFullYear()===n.getFullYear()?'en '+t.toLocaleDateString('fr-FR',{month:'long'}):'en '+t.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date());
const boxDur=(g,n)=>{const d=num(g&&g.duration),p=num(g&&g.durPer),a=num(g&&g.minPlayers,1);return d?d+(p&&n?Math.max(0,n-a)*p:0):0};
const durRange=g=>{const d=num(g.duration);if(!d)return'';const b=num(g.maxPlayers,0),hi=num(g.durPer)&&b>num(g.minPlayers,1)?boxDur(g,b):d;return hi>d?durTxt(d)+' à '+durTxt(hi):durTxt(d)};
const durTxt=m=>{m=Math.round(num(m));if(!m)return '';return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'')};
const nums=v=>Array.isArray(v)?v.map(Number).filter(Number.isFinite):[];
const pcOf=g=>{const ms=g&&g.mN&&typeof g.mN==='object'?modesOf(g):[];const u=ms.length&&ms.some(m=>m!=='duel'&&nums(g.mN[m]).length)?ms.flatMap(m=>m==='duel'?[2]:nums(g.mN[m]).length?nums(g.mN[m]):range(num(g.minPlayers,1),num(g.maxPlayers,num(g.minPlayers,1)))):nums(g&&g.pCounts);return[...new Set(u.filter(n=>n>0&&n<=20))].sort((a,b)=>a-b)};
const joinOu=l=>l.length<2?(l[0]||''):l.slice(0,-1).join(', ')+' ou '+l[l.length-1];
const okN=(g,n)=>{const pc=pcOf(g);return pc.length?pc.includes(n):n>=num(g.minPlayers,1)&&n<=num(g.maxPlayers,99)};
const isRun=pc=>pc.length>1&&pc[pc.length-1]-pc[0]+1===pc.length;
const playersTxt=g=>{const pc=pcOf(g);if(pc.length===1)return String(pc[0]);if(isRun(pc))return pc[0]+'–'+pc[pc.length-1];if(pc.length)return joinOu(pc.map(String));const a=num(g.minPlayers),b=num(g.maxPlayers);return a&&b&&a!==b?a+'–'+b:String(a||b||'?')};
const pct=(a,b)=>b?Math.round(a/b*100)+' %':'–';
const plural=(n,w,p)=>n+' '+(n>1?(p||w+'s'):w);
const jeux=n=>plural(n,'jeu','jeux');
const ICON=n=>`<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const players=p=>arr(p.players);
const winners=p=>arr(p.winners);
const normCat=c=>{c=obj(c);const kind=['num','check','win'].includes(c.kind)?c.kind:'num',dv=num(c.div,1);return{id:str(c.id,24)||uid().slice(0,10),name:str(c.name,40),icon:okIcon(str(c.icon,60)),icol:['blue','green','yellow','purple','red','orange','pink','teal','brown','gray'].includes(c.icol)?c.icol:'',desc:str(c.desc,300),color:['blue','green','yellow','purple','red','orange','pink','teal','brown','gray'].includes(c.color)?c.color:'',kind,sign:num(c.sign,1)<0?-1:num(c.sign,1)===0?0:1,count:c.count!==false,mul:num(c.mul??c.coef,1)||1,div:dv>0?dv:1,rnd:['floor','round','exact'].includes(c.rnd)?c.rnd:'floor',pts:num(c.pts,0)}};
const sheetOf=g=>{const s=obj(g&&g.sheet);const mode=SHM[s.mode]?s.mode:g&&g.teams?'teams':'rounds';const raw=Array.isArray(s.cats)&&s.cats.length?s.cats:arr(s.rows).map(n=>({name:n}));const cats=raw.filter(c=>c&&typeof c.name==='string').slice(0,40).map(normCat);return{mode,rows:cats.map(c=>c.name),cats,lowerWins:!!s.lowerWins,roundTotal:Math.max(0,num(s.roundTotal)),maxRounds:Math.max(0,Math.round(num(s.maxRounds))),perPlayer:Math.max(0,Math.round(num(s.perPlayer))),endScore:Math.max(0,num(s.endScore)),autoLast:s.autoLast!==false,roundLabel:str(s.roundLabel,20)||(mode==='counter'?'Tour':'Manche'),color:str(s.color,10),stripes:!!s.stripes,tie:str(s.tie,24),tieDir:s.tieDir==='less'?'less':'more',desc:str(s.desc,300),start:num(s.start),elim:s.elim!==false,lastOne:s.lastOne!==false,first:str(s.first,80),turnSec:Math.max(0,Math.min(3600,Math.round(num(s.turnSec))))}};
const seg=(k,opts,v)=>`<div class="seg">${opts.map(([val,t])=>`<button type="button" data-${k}="${esc(val)}" aria-pressed="${String(val)===String(v)}">${t}</button>`).join('')}</div>`;
const toast=m=>{const t=$('#toast'),host=[pkd,dlg].find(x=>x&&x.open)||document.body;if(t.parentNode!==host)host.appendChild(t);t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)};
const note=m=>{const n=$('#note');n.textContent=m||'';n.hidden=!m};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const fmtN=n=>Number.isInteger(n)?String(n):String(Math.round(n*100)/100).replace('.',',');
const empty=(t,p,btn)=>`<div class="empty"><h2>${t}</h2><p>${p}</p>${btn||''}</div>`;
const card=(title,hint,body,cls)=>`<section class="card ${cls||''}"><div class="ch"><h3>${title}</h3>${hint?`<p class="hint">${hint}</p>`:''}</div>${body}</section>`;
const DET=new Map();let detN=0;
const det=(title,fn)=>{const k='d'+(++detN);DET.set(k,{title,fn});if(DET.size>400)DET.delete(DET.keys().next().value);return k};
const tile=(label,val,small,cls,dk)=>dk?`<button type="button" class="tile tap ${cls||''}" data-det="${dk}"><span>${label}</span><b>${val}</b>${small?`<small>${small}</small>`:''}</button>`:`<div class="tile ${cls||''}"><span>${label}</span><b>${val}</b>${small?`<small>${small}</small>`:''}</div>`;
const dPlays=(list,empty)=>()=>list.length?`<div class="list">${list.slice().sort(byDate).map(playRow).join('')}</div>`:`<p class="hint">${empty||'Aucune partie.'}</p>`;
const dDur=list=>()=>{const l=list.filter(p=>num(p.duration)>0).sort((a,b)=>num(b.duration)-num(a.duration));return l.length?`<div class="list">${l.map(playRow).join('')}</div>`:'<p class="hint">Aucune durée notée.</p>'};
const dGames=list=>()=>{const c={};list.forEach(p=>c[p.gameId]=(c[p.gameId]||0)+1);const e=Object.entries(c).sort((a,b)=>b[1]-a[1]);return `<div class="list">${e.map(([id,n])=>`<button class="li" data-g="${esc(id)}">${thumb(gById(id)||{name:'?'},'sm')}<span class="lt"><b class="t1">${esc(gName(id))}</b><span class="t3">${plural(n,'partie')}</span></span>${ICON('chev')}</button>`).join('')}</div>`};
const dDays=list=>()=>{const c={};list.forEach(p=>(c[p.date]=c[p.date]||[]).push(p));return Object.entries(c).sort((a,b)=>b[0].localeCompare(a[0])).map(([d,ps])=>`<h3 class="dday">${esc(fmtDate(d))} · ${plural(ps.length,'partie')}</h3><div class="list">${ps.map(playRow).join('')}</div>`).join('')};
const dPeople=(vs)=>()=>{const e=Object.entries(vs).sort((a,b)=>b[1].n-a[1].n);return e.length?`<div class="list">${e.map(([id,x])=>`<button class="li" data-f="${esc(id)}">${av(id,'md')}<span class="lt"><b class="t1">${esc(whoCap(id))}</b><span class="t3">${plural(x.n,'partie')} ensemble · ${plural(x.me,'victoire')} contre ${plural(x.them,'défaite')}</span></span>${ICON('chev')}</button>`).join('')}</div>`:'<p class="hint">Aucun adversaire.</p>'};
const wonBy=(list,who)=>list.filter(p=>p.mode!=='coop'&&players(p).includes(who)&&winners(p).includes(who));
function openDet(k){const d=DET.get(k);if(!d)return;pkOpts=[];pkCb=null;pkd.innerHTML=`<div class="dh"><h2>${esc(d.title)}</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db">${d.fn()}</div>`;show(pkd);pkd.scrollTop=0}
function bars(rows,color){const mx=Math.max(1,...rows.map(r=>r[1]));return `<div class="bars">${rows.map(([t,v,c,ic])=>`<div class="br"><span>${ic||''}</span><span class="t" title="${esc(t)}">${esc(t)}</span><div class="track"><i style="width:${(v/mx*100).toFixed(1)}%;--c:${c||color||'var(--acc)'}"></i></div><span class="v">${v}</span></div>`).join('')}</div>`}
function gStats(){const m={};for(const p of S.plays){const s=m[p.gameId]||(m[p.gameId]={n:0,last:''});s.n++;if(String(p.date)>s.last)s.last=String(p.date)}return m}
function pStats(list){const m={};for(const p of list){const ws=winners(p),coop=p.mode==='coop';for(const id of players(p)){const s=m[id]||(m[id]={n:0,nc:0,wc:0,g:{},last:'',min:0});s.n++;s.min+=num(p.duration);if(!coop){s.nc++;if(ws.includes(id))s.wc++}s.g[p.gameId]=(s.g[p.gameId]||0)+1;if(String(p.date)>s.last)s.last=String(p.date)}}return m}
const topKey=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
/* ---------- personnages illustrés et photos ---------- */
const hsh=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const SKIN=['#fbe0cf','#f3c9a8','#e8b38a','#d19a6a','#b07a4f','#8a5a36','#5e3b22'];
const HAIRC=['#1f1a19','#3b2619','#6b4226','#9a5a2c','#c98d4a','#e2c27a','#efe3c8','#b8461f','#8e8e93','#e9e9ea','#3f63c9','#d9679b','#2f8f63','#7a4fc4'];
const SHIRT=['#2b59c3','#d1493b','#23895f','#c48a00','#7b4bc4','#14869a','#2d2d35','#e8e4dc','#d86a1e','#c43f7f'];
const BGS=['#e8eefc','#fde8e4','#e3f4ea','#fff2d6','#efe7fb','#e0f3f6','#ececee','#fbe6f0','#fdebd9','#e6efe0'];
const AVO={s:['Peau',SKIN.length],h:['Coiffure',12],hc:['Cheveux',HAIRC.length],e:['Yeux',5],m:['Bouche',5],f:['Barbe',5],a:['Accessoire',8],sc:['Haut',SHIRT.length],bg:['Fond',BGS.length]};
const AVN={h:['Chauve','Court','Rasé','Raie','Bouclé','Long','Carré','Chignon','Queue','Crête','Afro','Frange'],e:['Points','Rieurs','Clin d’œil','Grands','Sereins'],m:['Sourire','Rire','Neutre','Surpris','Malicieux'],f:['Aucune','Barbe','Moustache','Courte','Bouc'],a:['Aucun','Lunettes rondes','Lunettes carrées','Lunettes de soleil','Casquette','Bonnet','Casque audio','Boucles d’oreilles']};
function avNorm(a){a=obj(a);const o={};for(const k in AVO){const n=Math.floor(num(a[k],0)),L=AVO[k][1];o[k]=((n%L)+L)%L}return o}
function avRand(seed){let x=(seed===undefined?Math.random()*2147483647:seed)|0;const r=()=>{x=(Math.imul(x,1103515245)+12345)&0x7fffffff;return x/0x7fffffff};const o={};for(const k in AVO)o[k]=Math.floor(r()*AVO[k][1]);if(r()<.65)o.f=0;if(r()<.5)o.a=0;if(o.h===0&&r()<.7)o.h=1;return o}
const AVC=new Map();
function avSVG(a){
 a=avNorm(a);const key=Object.values(a).join('.');if(AVC.has(key))return AVC.get(key);
 const sk=SKIN[a.s],hc=HAIRC[a.hc],sh=SHIRT[a.sc],bg=BGS[a.bg],ink='#2a2330',dk='rgba(0,0,0,.13)',acc=SHIRT[(a.sc+3)%SHIRT.length];
 const P=(d,f,x='')=>`<path d="${d}" fill="${f}"${x}/>`,L=(d,c=ink,w=2.2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
 const court=P('M31 44C30 27 39 21 50 21s20 6 19 23c-3-8-9-12-19-12s-16 4-19 12z',hc);
 let back='',front='';
 switch(a.h){
  case 1:front=court;break;
  case 2:front=P('M32 40C32 28 40 23 50 23s18 5 18 17c-4-6-10-8-18-8s-14 2-18 8z',hc,' opacity=".75"');break;
  case 3:front=P('M30 46C28 27 40 20 52 21c11 1 18 9 17 25-2-9-8-14-16-14-4 5-12 9-23 14z',hc);break;
  case 4:front=[[32,40],[34,31],[40,25],[47,22],[54,22],[61,25],[66,31],[68,40],[44,29],[56,29]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="${hc}"/>`).join('');break;
  case 5:back=P('M29 44C27 25 39 18 50 18s23 7 21 26l3 34c-8 5-40 5-48 0z',hc);front=P('M31 43C31 28 40 22 50 22s19 6 19 21c-6-8-14-11-22-10-6 1-12 5-16 10z',hc);break;
  case 6:back=P('M28 44C27 25 39 18 50 18s23 7 22 26l1 20c-6 3-40 3-46 0z',hc);front=P('M31 40C32 27 40 22 50 22s18 5 19 18c-12-4-26-4-38 0z',hc);break;
  case 7:back=`<circle cx="50" cy="17" r="9" fill="${hc}"/>`;front=court;break;
  case 8:back=P('M64 28c11 5 14 24 8 38-3-12-7-20-12-26z',hc);front=court;break;
  case 9:front=P('M31 44C30 27 39 21 50 21s20 6 19 23c-3-8-9-12-19-12s-16 4-19 12z',hc,' opacity=".22"')+P('M44 31C44 19 47 12 50 9s6 9 6 22c-4-2-8-2-12 0z',hc);break;
  case 10:back=`<circle cx="50" cy="37" r="27" fill="${hc}"/>`;front=P('M31 42C31 30 40 25 50 25s19 5 19 17c-5-6-12-8-19-8s-14 2-19 8z',hc);break;
  case 11:back=P('M29 46C27 26 39 19 50 19s23 7 21 27l1 12c-6 2-38 2-44 0z',hc);front=P('M31 40C31 27 40 21 50 21s19 6 19 19l-1 1H32z',hc);break;
 }
 const eyes=[`<circle cx="43" cy="46" r="2.6" fill="${ink}"/><circle cx="57" cy="46" r="2.6" fill="${ink}"/>`,L('M40 47q3-3.5 6 0')+L('M54 47q3-3.5 6 0'),`<circle cx="43" cy="46" r="2.6" fill="${ink}"/>`+L('M54 46.5q3 2 6 0'),`<ellipse cx="43" cy="46" rx="4" ry="4.5" fill="#fff"/><ellipse cx="57" cy="46" rx="4" ry="4.5" fill="#fff"/><circle cx="43.6" cy="46.6" r="2.3" fill="${ink}"/><circle cx="57.6" cy="46.6" r="2.3" fill="${ink}"/>`,L('M40 46q3 2.5 6 0')+L('M54 46q3 2.5 6 0')][a.e];
 const mouth=[L('M44 56q6 5 12 0'),P('M43 55h14q-1 8-7 8t-7-8z','#5a2230'),L('M45 58h10'),`<ellipse cx="50" cy="58" rx="3" ry="3.6" fill="#5a2230"/>`,L('M44 57q6 3 12-2')][a.m];
 const beardP='M31 46c0 14 6 26 19 26s19-12 19-26c-3 6-6 9-10 9-3-3-6-4-9-4s-6 1-9 4c-4 0-7-3-10-9z',must='M43 54c3-2 5-2 7 0 2-2 4-2 7 0-2 3-5 3-7 1-2 2-5 2-7-1z';
 const fh=['',P(beardP,hc),P(must,hc),P(beardP,hc,' opacity=".3"'),P('M45 61c2 5 8 5 10 0-3 1-7 1-10 0z',hc)+P(must,hc,' opacity=".85"')][a.f];
 const glass=c=>`<circle cx="43" cy="46" r="5.6" fill="${c}" stroke="${ink}" stroke-width="1.8"/><circle cx="57" cy="46" r="5.6" fill="${c}" stroke="${ink}" stroke-width="1.8"/>`+L('M48.6 46h2.8',ink,1.8);
 const rect=c=>`<rect x="37" y="41.5" width="12" height="9" rx="2" fill="${c}" stroke="${ink}" stroke-width="1.8"/><rect x="51" y="41.5" width="12" height="9" rx="2" fill="${c}" stroke="${ink}" stroke-width="1.8"/>`+L('M49 46h2',ink,1.8);
 const acs=['',glass('rgba(255,255,255,.15)'),rect('rgba(255,255,255,.15)'),rect('#1f1a19'),
  P('M29 37C30 22 40 17 50 17s20 5 21 20z',acc)+P('M52 35c12 0 22 2 28 5-8 2-20 1-28-1z',acc,' opacity=".85"'),
  P('M29 39C29 21 40 14 50 14s21 7 21 25z',acc)+P('M28 34h44v7H28z',acc)+P('M28 34h44v7H28z','rgba(0,0,0,.15)')+`<circle cx="50" cy="12" r="4.5" fill="${acc}"/>`,
  L('M28 46C28 24 38 17 50 17s22 7 22 29','#2d2d35',3.5)+`<rect x="24" y="40" width="8" height="13" rx="3" fill="#2d2d35"/><rect x="68" y="40" width="8" height="13" rx="3" fill="#2d2d35"/>`,
  `<circle cx="31" cy="53" r="2.2" fill="#e2b13c"/><circle cx="69" cy="53" r="2.2" fill="#e2b13c"/>`][a.a];
 const svg=`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${back}${P('M16 104C16 80 32 72 50 72s34 8 34 32z',sh)}${P('M43 60h14v14c-4 3-10 3-14 0z',sk)}${P('M43 63h14v4c-4 2-10 2-14 0z',dk)}<circle cx="31" cy="47" r="4.5" fill="${sk}"/><circle cx="69" cy="47" r="4.5" fill="${sk}"/><ellipse cx="50" cy="45" rx="19" ry="21" fill="${sk}"/><circle cx="38.5" cy="53" r="3.2" fill="#ff6b6b" opacity=".16"/><circle cx="61.5" cy="53" r="3.2" fill="#ff6b6b" opacity=".16"/>${fh}${eyes}${a.h===0?'':L('M39 39.5q4-2.5 8 0',hc,2.2)+L('M53 39.5q4-2.5 8 0',hc,2.2)}${L('M50 48q-2 4 0 6',dk,1.8)}${mouth}${front}${acs}</svg>`;
 AVC.set(key,svg);return svg;
}
const okPhoto=v=>typeof v==='string'&&((v.startsWith('data:image/')&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)&&v.length<900000)||/^https:\/\/upload\.wikimedia\.org\/[^"'<>\s]+$/.test(v))?v:'';
const prof=()=>obj(S.config.find(c=>c.id==='profile'));
const person=id=>id==='me'?prof():(fr(id)||{});
const gOf=id=>{const g=(person(id)||{}).gender;return g==='m'||g==='f'?g:''};
const agr=(id,m,f,n)=>n; // tournures neutres partout
const avOf=id=>{const p=person(id);return p.avatar&&typeof p.avatar==='object'?p.avatar:avRand(hsh(id==='me'&&SHR()?SHR().pid:id))};
function avRaw(p,cls){const ph=okPhoto(p.photo),c=cls?' '+cls:'';return ph?`<span class="av${c}"><img src="${esc(ph)}" alt="" loading="lazy"></span>`:`<span class="av${c}">${avSVG(p.avatar&&typeof p.avatar==='object'?p.avatar:avRand(hsh(p.id||p.name||'')))}</span>`}
function av(id,cls){const p=person(id),ph=okPhoto(p.photo),c=cls?' '+cls:'';return ph?`<span class="av${c}"><img src="${esc(ph)}" alt="" loading="lazy"></span>`:`<span class="av${c}">${avSVG(avOf(id))}</span>`}
function drawImg(im,max,square){let w=im.naturalWidth,h=im.naturalHeight,sx=0,sy=0,sw=w,sh=h;if(!w||!h)throw new Error('image');if(square){const m=Math.min(w,h);sx=(w-m)/2;sy=(h-m)/2;sw=sh=m;w=h=m}const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,sx,sy,sw,sh,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
function blobToData(blob,max,square){return new Promise((res,rej)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{try{res(drawImg(im,max,square))}catch(e){rej(e)}finally{URL.revokeObjectURL(u)}};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('image'))};im.src=u})}
async function urlToData(src,max){try{const r=await fetch(src,{mode:'cors'});if(!r.ok)throw 0;return await blobToData(await r.blob(),max,false)}catch(e){return src}}
const GAMEDESC=/board game|card game|tabletop|dice game|party game|deck-building|cooperative game|strategy game|jeu de soci|jeu de plateau|jeu de cartes|jeu de d[ée]s|jeu d.ambiance|jeu coop|jeu de strat|jeu de r[ôo]le/i;
const normTxt=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
async function wikiImages(q,hint){
 const out=[],seen=new Set(),qn=normTxt(q).replace(/\(.*?\)/g,'').trim(),words=qn.split(/[^a-z0-9]+/).filter(w=>w.length>1);
 const titleOk=t=>{const n=normTxt(t);return words.every(w=>n.includes(w))};
 const run=async(lang,params,trusted)=>{try{const r=await fetch(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages|description&piprop=thumbnail&pithumbsize=600&pilicense=any&${params}`);const j=await r.json();const pages=Object.values(obj(obj(j.query).pages)).sort((a,b)=>num(a.index,0)-num(b.index,0));for(const p of pages){const t=obj(p.thumbnail).source;if(typeof t!=='string'||!okPhoto(t)||seen.has(t)||/\.svg/i.test(t))continue;if(!trusted&&!(GAMEDESC.test(String(p.description||''))&&titleOk(p.title)))continue;seen.add(t);out.push({src:t,title:String(p.title||'')})}}catch(e){}};
 const tasks=[run('fr','generator=search&gsrlimit=10&gsrsearch='+encodeURIComponent(q+' jeu de société')),run('en','generator=search&gsrlimit=10&gsrsearch='+encodeURIComponent(q+' board game'))];
 if(hint)tasks.unshift(run('en','redirects=1&titles='+encodeURIComponent(String(hint).slice(0,120)),true));
 await Promise.all(tasks);
 return out.slice(0,6);
}
/* ---------- stockage ---------- */
function localStore(){
 const key='ludo-data-v1';let data={};try{data=JSON.parse(localStorage.getItem(key))||{}}catch(e){}
 const subs={};const persist=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}};
 const emit=c=>(subs[c]||[]).forEach(f=>f(Object.entries(data[c]||{}).map(([id,d])=>({...d,id}))));
 return{sub(c,f){(subs[c]=subs[c]||[]).push(f);emit(c)},async set(c,id,d){(data[c]=data[c]||{})[id]=d;persist();emit(c)},async del(c,id){if(data[c])delete data[c][id];persist();emit(c)}};
}
function dbStore(db){return{sub:(c,f,err)=>db.collection(c).onSnapshot(s=>f(s.docs.map(d=>({...d.data(),id:d.id})),s.metadata),err),set:(c,id,d)=>db.collection(c).doc(id).set(d),del:(c,id)=>db.collection(c).doc(id).delete()}}
const errMsg=e=>{const c=String(e&&e.code||'');return c.includes('permission')?'Accès refusé par la base : vérifie les règles Firestore.':c.includes('exhausted')||c.includes('quota')?'Quota de la base atteint, réessaie plus tard.':'L’enregistrement a échoué, réessaie.'};
async function save(c,id,d){if(!store){toast('Chargement en cours, patiente un instant…');return false}try{await store.set(c,id,d);return true}catch(e){toast(errMsg(e));return false}}
async function del(c,id){if(!store)return false;try{await store.del(c,id);return true}catch(e){toast(errMsg(e));return false}}


/* ---------- partage entre amis ---------- */
const SHR=()=>store&&store.shared?store.api:null;
const myUid=()=>user?user.uid:'';
const isLinked=id=>id!=='me'&&!!(fr(id)||{}).linked;
// Un jeu est modifiable par ses propriétaires, et par celui qui l'a créé tant qu'aucun propriétaire inscrit ne le gère.
const canEditGame=g=>{if(!SHR()||!g)return true;const o=owners(g);return o.includes('me')||(g.createdBy===myUid()&&!o.some(isLinked))};
const canEditPerson=id=>{if(!SHR()||id==='me')return true;const f=fr(id);return !f||f.editable!==false};
const inviteURL=code=>location.origin+location.pathname+'?invite='+encodeURIComponent(code);
function inviteText(name,code){return `${name?name+', j':'J'}e t’invite sur Ma ludothèque : tu y retrouveras nos jeux, nos parties et nos statistiques. Crée ton compte avec ce lien : ${inviteURL(code)} (code d’invitation : ${code})`}
function inviteFlow(id){
 const nm=id?pName(id):'';pkOpts=[];pkCb=null;
 pkd.innerHTML=`<div class="dh"><h2>${id?'Inviter '+esc(nm):'Inviter quelqu’un'}</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db">
 <p style="margin:0">${id?`${esc(nm)} recevra un lien pour créer son compte. En se connectant, ${esc(nm)} retrouvera ses jeux, vos parties et ses statistiques.`:'La personne invitée recevra un lien pour créer son compte, puis choisira son profil parmi tes joueurs pas encore inscrits.'}</p>
 <label class="f">Son adresse e-mail (facultatif)<input id="invmail" type="email" autocomplete="off" placeholder="prenom@exemple.fr"></label>
 <p class="hint">Si tu l’indiques, seule cette adresse pourra utiliser l’invitation.</p>
 <div id="invres"></div></div><div class="df"><button class="btn sec" data-act="pkClose">Fermer</button><button class="btn" data-act="invMake" data-id="${esc(id||'')}">Créer l’invitation</button></div>`;show(pkd);pkd.scrollTop=0}
async function invMake(t){
 const id=t.dataset.id,mail=($('#invmail')||{}).value||'',box=$('#invres');t.disabled=true;
 try{const code=await SHR().createInvite(id,mail);logEv('invite',`a invité ${id?pName(id):'quelqu’un'}`,code);const nm=id?pName(id):'',txt=inviteText(nm,code);
  box.innerHTML=`<div class="invbox"><span class="t3">Code d’invitation</span><b class="invcode">${esc(code)}</b><span class="t3" style="word-break:break-all">${esc(inviteURL(code))}</span></div>`;
  t.outerHTML=`<button class="btn" data-act="invShare" data-code="${esc(code)}" data-name="${esc(nm)}">${ICON('share')}Partager</button>`;
  pkd.querySelector('.df .btn.sec').outerHTML=`<button class="btn sec" data-act="invCopy" data-code="${esc(code)}" data-name="${esc(nm)}">Copier le message</button>`;
 }catch(e){t.disabled=false;box.innerHTML=`<p class="hint" style="color:var(--danger)">${esc(e&&String(e.code).includes('permission')?'Les règles Firestore ne sont pas à jour : voir le guide.':'Impossible de créer l’invitation, vérifie ta connexion.')}</p>`}
}
async function invShare(t,copy){const txt=inviteText(t.dataset.name,t.dataset.code);
 if(!copy&&navigator.share){try{await navigator.share({title:'Ma ludothèque',text:txt});return}catch(e){if(e&&e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(txt);toast('Message copié : colle-le dans un SMS, WhatsApp ou un mail')}catch(e){toast('Copie impossible : note le code '+t.dataset.code)}}
// Joueurs des cercles de mes amis inscrits
let SUGG=null,suggBusy=false,suggKey='';
const linkedKey=()=>S.friends.filter(f=>f.linked).map(f=>f.id).sort().join();
async function loadSugg(force){if(!SHR()||suggBusy||(SUGG&&!force&&suggKey===linkedKey()))return;suggBusy=true;suggKey=linkedKey();try{SUGG=await SHR().suggestions()}catch(e){SUGG=[]}suggBusy=false;if(UI.tab==='amis')render(true)}
function suggCard(){if(!SHR())return '';const l=(SUGG||[]).filter(p=>!fr(p.id)||S.ext.some(x=>x.id===p.id)).filter(p=>!S.friends.some(f=>f.id===p.id));
 if(!l.length)return '';
 return card('Les joueurs de tes amis','Ajoute-les à tes joueurs plutôt que de les recréer : vos parties seront regroupées.',`<div class="list">${l.map(p=>`<div class="li" style="cursor:default">${avRaw(p,'md')}<span class="lt"><b class="t1">${esc(p.name)}${p.linked?' <span class="lnk">inscrit</span>':''}</b>${hdl(p.handle?'@'+p.handle:'')}<span class="t3">Joue avec ${esc(p.via)}${p.linked?' · une demande lui sera envoyée':''}</span></span><button class="btn sec" style="min-height:38px;padding:0 14px" data-act="addSugg" data-id="${esc(p.id)}">Ajouter</button></div>`).join('')}</div>`)}
async function addSugg(id){if(!SHR())return;try{await addPerson(id)}catch(e){toast(errMsg(e))}}
// Doublons : un joueur du même nom existe déjà chez un ami
function dupCandidate(name){const n=normTxt(name);return [...(SUGG||[]),...S.ext].find(p=>normTxt(p.name)===n&&!S.friends.some(f=>f.id===p.id))}
function askDup(c){return new Promise(res=>{pkOpts=[];pkCb=null;dupRes=res;pkd.innerHTML=`<div class="dh"><h2>${esc(c.name)} existe déjà</h2><button class="x" data-act="dupNo" aria-label="Fermer">${ICON('x')}</button></div><div class="db"><div class="li" style="cursor:default;border:1px solid var(--line);border-radius:14px">${avRaw(c,'md')}<span class="lt"><b class="t1">${esc(c.name)}</b><span class="t3">${c.via?'Joue avec '+esc(c.via):'Déjà dans des parties ou des jeux'}${c.linked?' · inscrit':''}</span></span></div><p style="margin:0">Si c’est la même personne, ajoute-la plutôt que d’en créer une nouvelle : ses parties et ses jeux seront regroupés.</p></div><div class="df"><button class="btn sec" data-act="dupNew">Créer un autre joueur</button><button class="btn" data-act="dupAdd">C’est ${esc(c.name)}</button></div>`;show(pkd)})}
let dupRes=null;
// Écran d'accueil d'un nouveau compte
let OB={inv:null,pick:'',err:''};
async function renderOnboard(sh,code){
 document.body.classList.add('locked');
 code=code||(()=>{try{return localStorage.getItem('ludo-invite')||''}catch(e){return ''}})();
 if(code&&(!OB.inv||OB.inv.code!==code)){main.innerHTML='<p class="hint">Lecture de l’invitation…</p>';try{OB.inv=await sh.readInvite(code);OB.err=OB.inv?'':'Code d’invitation introuvable.';if(OB.inv)OB.pick=OB.inv.free.some(p=>p.id===OB.inv.pid)?OB.inv.pid:''}catch(e){OB.inv=null;OB.err='Impossible de lire l’invitation. Vérifie ta connexion.'}}
 const inv=OB.inv;
 main.innerHTML=`<div class="auth onb">${inv?`<div><h2>Bienvenue !</h2><p class="hint" style="margin-top:6px">${esc(inv.byName)} t’invite à rejoindre Ma ludothèque. Qui es-tu ?</p></div>
 ${inv.used||inv.usedBy?'<p class="note">Cette invitation a déjà été utilisée.</p>':''}
 <div class="list">${inv.free.map(p=>`<button type="button" class="li obp" data-obp="${esc(p.id)}" aria-pressed="${OB.pick===p.id}">${avRaw(p,'md')}<span class="lt"><b class="t1">${esc(p.name)}</b><span class="t3">Joueur de ${esc(inv.byName)}</span></span><span class="obr"></span></button>`).join('')}
 <button type="button" class="li obp" data-obp="" aria-pressed="${OB.pick===''}"><span class="av md" style="background:var(--soft)">${ICON('plus')}</span><span class="lt"><b class="t1">Je ne suis pas dans la liste</b><span class="t3">Créer mon propre profil</span></span><span class="obr"></span></button></div>
 <div id="obname" ${OB.pick?'hidden':''}><label class="f">Ton prénom<input id="obn" maxlength="40" autocomplete="given-name"></label></div>
 <label class="f">Ton pseudo (unique)<span class="search" style="padding-left:12px"><span style="color:var(--mute);font-weight:800">@</span><input id="obh" maxlength="20" autocomplete="off" autocapitalize="none" placeholder="pseudo"></span></label>
 <button class="btn wide" data-act="obJoin">Rejoindre</button>
 <button class="link" data-act="obNoInv">Je n’ai pas d’invitation</button>`
 :`<div><h2>Bienvenue !</h2><p class="hint" style="margin-top:6px">Tu as reçu une invitation ? Saisis le code reçu pour retrouver vos jeux et vos parties.</p></div>
 <form id="obCode" class="srow"><label class="search"><input id="obc" maxlength="12" placeholder="Code d’invitation" autocomplete="off" style="text-transform:uppercase" value="${esc(code||'')}" aria-label="Code d’invitation"></label><button class="btn" type="submit">Valider</button></form>
 <div class="obsep"><span>ou</span></div>
 <div class="stack" style="gap:10px"><h3 style="margin:0;font-size:18px">Créer ma ludothèque</h3><label class="f">Ton prénom<input id="obn" maxlength="40" autocomplete="given-name"></label><label class="f">Ton pseudo (unique)<span class="search" style="padding-left:12px"><span style="color:var(--mute);font-weight:800">@</span><input id="obh" maxlength="20" autocomplete="off" autocapitalize="none" placeholder="pseudo"></span></label></div>
 <button class="btn wide" data-act="obFresh">Commencer</button>`}
 <p id="obMsg" class="hint" role="alert" style="color:var(--danger)">${esc(OB.err)}</p>
 <button class="link" data-act="logout" style="align-self:center">Se déconnecter</button></div>`;
}
async function obFinish(sh,inv,pick,name){
 const m=$('#obMsg'),h=sh.normHandle(($('#obh')||{}).value||'');
 if(!sh.handleOk(h)){if(m)m.textContent='Choisis un pseudo de 3 à 20 caractères (lettres, chiffres, point, tiret ou tiret bas).';return}
 try{if(!await sh.handleFree(h)){if(m)m.textContent='Ce pseudo est déjà pris, choisis-en un autre.';return}}catch(e){}
 if(m)m.textContent='Un instant…';
 try{await sh.join(inv,pick,name);try{sh.log('signup',inv?`a rejoint l’appli (invitation de ${inv.byName})`:'a créé sa ludothèque','')}catch(e){}try{await sh.setHandle(h)}catch(e){toast('Pseudo non enregistré, choisis-le dans l’onglet Joueurs')}try{localStorage.removeItem('ludo-invite')}catch(e){}OB={inv:null,pick:'',err:''};startShared(sh)}
 catch(e){console.warn(e);if(m)m.textContent=String(e&&e.code).includes('permission')?(inv&&inv.email?'Cette invitation est réservée à une autre adresse e-mail.':'Accès refusé : ce joueur est peut-être déjà relié à un compte, ou les règles Firestore ne sont pas à jour.'):'Impossible de terminer, vérifie ta connexion.'}
}
function startShared(sh){
 whatsNewOnce();
 try{const k='ludo-seen-'+new Date().toISOString().slice(0,10);if(!localStorage.getItem(k)){localStorage.setItem(k,'1');sh.log('login','a ouvert l’appli','')}}catch(e){}
 store={shared:true,api:sh,sub:sh.sub,set:(c,id,d)=>sh.set(c,id,d,e=>toast(errMsg(e))),del:(c,id)=>sh.del(c,id,e=>toast(errMsg(e)))};
 document.body.classList.remove('locked');route();subscribeAll(true);loadSugg();pendingInvite(sh);
}
// Un compte déjà configuré ouvre un lien d'invitation : on propose d'ajouter l'ami.
async function pendingInvite(sh){let code='';try{code=localStorage.getItem('ludo-invite')||''}catch(e){}if(!code)return;try{localStorage.removeItem('ludo-invite')}catch(e){}
 let inv=null;try{inv=await sh.readInvite(code)}catch(e){}if(!inv||inv.by===myUid())return;
 pkOpts=[];pkCb=null;pkd.innerHTML=`<div class="dh"><h2>Invitation de ${esc(inv.byName)}</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db"><p style="margin:0">Tu as déjà ton compte. Ajoute ${esc(inv.byName)} à tes joueurs pour voir ses jeux et partager vos parties.</p></div><div class="df"><button class="btn sec" data-act="pkClose">Plus tard</button><button class="btn" data-act="invAccept" data-code="${esc(code)}">Ajouter ${esc(inv.byName)}</button></div>`;pkd._inv=inv;show(pkd)}

function reqCards(){if(!SHR())return '';let h='';
 if(!prof().handle)h+=card('Choisis ton pseudo','Il te rend unique : tes amis peuvent t’ajouter avec, sans risque de confusion entre deux prénoms identiques.',`<form id="hdForm" class="srow"><label class="search"><span style="color:var(--mute);font-weight:800">@</span><input id="hdin" maxlength="20" autocomplete="off" autocapitalize="none" placeholder="pseudo" aria-label="Pseudo"></label><button class="btn" type="submit">Valider</button></form><p class="hint" id="hdmsg">3 à 20 caractères : lettres, chiffres, point, tiret ou tiret bas.</p>`);
 if(S.reqs.length)h+=card('Demandes d’amis',S.reqs.length>1?'Ces personnes veulent t’ajouter à leurs joueurs.':'Cette personne veut t’ajouter à ses joueurs.',`<div class="list">${S.reqs.map(r=>`<div class="li" style="cursor:default">${avRaw(r.person,'md')}<span class="lt"><b class="t1">${esc(r.person.name||'?')}</b>${hdl(r.person.handle?'@'+r.person.handle:'')}</span><span class="rqb"><button class="btn sec" data-act="reqNo" data-id="${esc(r.id)}">Refuser</button><button class="btn" data-act="reqOk" data-id="${esc(r.id)}">Accepter</button></span></div>`).join('')}</div>`);
 if(S.pend.length)h+=card('Demandes envoyées','En attente de réponse.',`<div class="list">${S.pend.map(p=>`<div class="li" style="cursor:default">${avRaw(p,'md')}<span class="lt"><b class="t1">${esc(p.name)}</b>${hdl(p.handle?'@'+p.handle:'')}</span><button class="btn sec" style="min-height:38px;padding:0 14px" data-act="reqCancel" data-id="${esc(p.id)}">Annuler</button></div>`).join('')}</div>`);
 return h?`<div class="stack" style="margin-bottom:16px">${h}</div>`:''}
async function setHandleUI(v,msgEl){const sh=SHR();if(!sh)return false;const h=sh.normHandle(v);
 if(!sh.handleOk(h)){if(msgEl)msgEl.textContent='3 à 20 caractères : lettres, chiffres, point, tiret ou tiret bas.';else toast('Pseudo invalide');return false}
 try{await sh.setHandle(h);toast('Ton pseudo : @'+h);return true}catch(e){const m=e&&e.code==='taken'?'Ce pseudo est déjà pris.':errMsg(e);if(msgEl)msgEl.textContent=m;else toast(m);return false}}
async function addPerson(id){const r=await SHR().addToCircle(id);logEv(r==='requested'?'friend_req':'friend_ok',r==='requested'?`a envoyé une demande d’amitié à ${(fr(id)||{}).name||'quelqu’un'}`:`a ajouté ${(fr(id)||{}).name||'quelqu’un'}`,id);const p=fr(id)||{};toast(r==='requested'?`Demande envoyée à ${p.name||'ce joueur'}`:`${p.name||'Ce joueur'} fait maintenant partie de tes joueurs`);loadSugg(true)}
/* ---------- extensions ---------- */
// Une extension est rangée dans la fiche de son jeu de base (g.exts). Si « mod » est coché,
// elle peut changer les joueurs min/max, ajouter des minutes, des modes et des lignes de score.
function extsOf(g){return (Array.isArray(g&&g.exts)?g.exts:[]).filter(e=>e&&typeof e.id==='string'&&typeof e.name==='string')}
const extName=(g,id)=>(extsOf(g).find(e=>e.id===id)||{}).name||'';
const extNames=(g,ids)=>arr(ids).map(i=>extName(g,i)).filter(Boolean);
function effG(g,ids){const X=extsOf(g).filter(e=>arr(ids).includes(e.id)&&e.mod);if(!g||!X.length)return g;const o={...g},b0=num(g.minPlayers,1),b1=num(g.maxPlayers,b0);
 const P=X.filter(e=>num(e.minPlayers)||num(e.maxPlayers));
 if(P.length){const a=Math.min(b0,...P.map(e=>num(e.minPlayers)||b0)),b=Math.max(b1,...P.map(e=>num(e.maxPlayers)||b1));o.minPlayers=a;o.maxPlayers=b;
  const add=new Set(P.flatMap(e=>range(num(e.minPlayers)||b0,num(e.maxPlayers)||b1)));
  if(nums(g.pCounts).length)o.pCounts=[...new Set([...nums(g.pCounts),...add])].sort((x,y)=>x-y);
  if(g.mN&&typeof g.mN==='object')o.mN=Object.fromEntries(Object.entries(g.mN).map(([m,l])=>[m,nums(l).length?[...new Set([...nums(l),...add])].sort((x,y)=>x-y):l]))}
 const dm=X.reduce((s,e)=>s+num(e.duration),0);if(dm)o.duration=num(g.duration)+dm;
 const em=X.flatMap(e=>arr(e.modes));if(em.length){o.modes=[...new Set([...modesOf(g),...em])];if(em.includes('team'))o.teams=true}
 const cs=X.flatMap(e=>arr(e.cats));if(cs.length){const sh=sheetOf(g);if(sh.mode==='categories')o.sheet={...obj(g.sheet),mode:'categories',cats:[...sh.cats,...cs.map(n=>normCat({name:n}))],rows:[...sh.cats.map(c=>c.name),...cs]}}
 return o}
// Extensions qui permettent de jouer à n quand le jeu de base ne le permet pas.
function extFor(g,n){const M=extsOf(g).filter(e=>e.mod&&(num(e.minPlayers)||num(e.maxPlayers)));for(const e of M)if(okN(effG(g,[e.id]),n))return[e.id];const all=M.map(e=>e.id);return all.length&&okN(effG(g,all),n)?all:null}
function extSum(e){if(!e.mod)return 'Ne change pas les règles de base';const p=[];if(num(e.minPlayers)||num(e.maxPlayers))p.push(num(e.minPlayers)&&num(e.maxPlayers)?`${e.minPlayers} à ${e.maxPlayers} joueurs`:num(e.maxPlayers)?`jusqu’à ${e.maxPlayers} joueurs`:`dès ${e.minPlayers} joueur${e.minPlayers>1?'s':''}`);if(num(e.duration))p.push(`+${e.duration} min`);arr(e.modes).forEach(m=>p.push(MODEL[m]||m));if(arr(e.cats).length)p.push(plural(arr(e.cats).length,'ligne')+' de score');return p.join(' · ')||'Modifie le jeu'}

const extChips=(X,sel,k)=>`<div class="xpick">${X.map(e=>`<button type="button" data-${k}="${esc(e.id)}" aria-pressed="${arr(sel).includes(e.id)}">${thumb(e)}<b>${esc(e.name)}</b><span class="xck">${ICON('check')}</span></button>`).join('')}</div>${X.filter(e=>arr(sel).includes(e.id)&&e.mod).map(e=>`<p class="hint" style="margin:6px 0 0">${esc(e.name)} : ${esc(extSum(e))}</p>`).join('')}`;
const PALS=[["sauge", "Sauge", "#cfe3d6", "#0c1712", "#f2b840"], ["lavande", "Lavande", "#dcd7f1", "#110f1c", "#f4b740"], ["peche", "Pêche", "#f8dcc9", "#1a110d", "#3d9a86"], ["ciel", "Ciel", "#d3e5f5", "#0b1220", "#f3b63f"], ["citron", "Citron", "#f3ebbd", "#15140a", "#ef7f55"], ["rose", "Rose thé", "#f6d7df", "#1a0d12", "#f2b33d"]];
const curPal=()=>{try{const p=localStorage.getItem('ludo-pal');return PALS.some(x=>x[0]===p)?p:'sauge'}catch(e){return 'sauge'}};
// Couleur de la barre du navigateur : suit la couleur du tapis et le mode clair/sombre.
function applyPal(p){const r=document.documentElement;if(p&&p!=='sauge')r.dataset.pal=p;else delete r.dataset.pal;const x=PALS.find(y=>y[0]===(p||'sauge'))||PALS[0];document.querySelectorAll('meta[name=theme-color]').forEach(m=>{const dk=r.dataset.theme?r.dataset.theme==='dark':/dark/.test(m.media);m.content=dk?x[3]:x[2]})}
const palGrid=()=>`<div class="palg">${PALS.map(([k,n,l,d,g])=>`<button type="button" data-pal="${k}" aria-pressed="${curPal()===k}"><i><b style="background:${l}"></b><b style="background:${d}"></b><em style="background:${g}"></em></i>${esc(n)}</button>`).join('')}</div>`;
