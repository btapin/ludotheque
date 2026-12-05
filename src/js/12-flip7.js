/* ---------- Flip 7 : moteur de règles (sans affichage) ----------
   L'état est un objet JSON : il se joue tel quel sur le téléphone (entraînement)
   ou s'enregistre dans Firestore (partie en ligne, tables/{id}.st).
   Chaque décision attendue est dans st.need : tour (piocher / s'arrêter), choix d'une cible, manche suivante. */
const F7E=(()=>{
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const STYLES={prudent:{risk:.22,label:'Prudent'},equilibre:{risk:.32,label:'Équilibré'},temeraire:{risk:.45,label:'Téméraire'}};
 function deck(){let id=0;const d=[{t:'n',v:0}];for(let v=1;v<=12;v++)for(let i=0;i<v;i++)d.push({t:'n',v});['freeze','flip3','second'].forEach(a=>{for(let i=0;i<3;i++)d.push({t:'a',v:a})});[2,4,6,8,10].forEach(v=>d.push({t:'m',v}));d.push({t:'m',v:'x2'});d.forEach(c=>c.id=++id);return shuffle(d)}
 const rs=p=>{if(p.st==='bust')return 0;let s=p.line.reduce((a,c)=>a+c.v,0);if(p.mods.some(c=>c.v==='x2'))s*=2;return s+p.mods.filter(c=>c.v!=='x2').reduce((a,c)=>a+c.v,0)+(p.f7?15:0)};
 const hasSecond=p=>p.acts.some(c=>c.v==='second');
 const fresh=p=>Object.assign(p,{line:[],mods:[],acts:[],pend:[],st:'in',f7:false});
 function init(seats){
  const S={v:1,round:0,dealer:Math.floor(Math.random()*seats.length),deck:deck(),disc:[],phase:'play',need:null,flip7:null,ev:[],evn:0,q:[{k:'round'}],
   seats:seats.map(s=>fresh({id:s.id,name:s.name,bot:!!s.bot,risk:s.bot?(STYLES[s.style]||STYLES.equilibre).risk:0,total:0,last:0}))};
  run(S);return S;
 }
 // ---- outils internes (S = état modifié sur place) ----
 const seat=(S,id)=>S.seats.find(p=>p.id===id);
 const at=(S,i)=>S.seats[(S.dealer+1+i)%S.seats.length];
 const inSeats=S=>S.seats.filter(p=>p.st==='in');
 const ev=(S,o)=>{S.ev.push({n:++S.evn,...o});if(S.ev.length>40)S.ev.splice(0,S.ev.length-40)};
 function draw(S){if(!S.deck.length){S.deck=shuffle(S.disc);S.disc=[];ev(S,{k:'shuffle'})}return S.deck.pop()}
 const take=(p,id)=>{const i=p.pend.findIndex(c=>c.id===id);return i<0?null:p.pend.splice(i,1)[0]};
 function receive(S,p,c,f3){
  ev(S,{k:'draw',s:p.id,c});
  if(c.t==='n'){
   if(p.line.some(x=>x.v===c.v)){
    if(hasSecond(p)){const i=p.acts.findIndex(x=>x.v==='second');S.disc.push(p.acts.splice(i,1)[0],c);ev(S,{k:'saved',s:p.id});return}
    p.line.push(c);p.st='bust';ev(S,{k:'bust',s:p.id});return}
   p.line.push(c);
   if(p.line.length>=7){p.f7=true;p.st='stay';S.flip7=p.id;ev(S,{k:'f7',s:p.id})}
   return}
  if(c.t==='m'){p.mods.push(c);return}
  if(c.v==='second'){
   if(!hasSecond(p)){p.acts.push(c);ev(S,{k:'keep2',s:p.id});return}
   const o=inSeats(S).filter(q=>q!==p&&!hasSecond(q));
   if(!o.length){S.disc.push(c);ev(S,{k:'lost2',s:p.id});return}
   p.pend.push(c);
   if(o.length===1)return give(S,p,c.id,o[0]);
   S.need={t:'target',s:p.id,ak:'second',c:c.id,cands:o.map(q=>q.id)};return}
  p.pend.push(c);
  if(!f3)S.q.unshift({k:'act',s:p.id,c:c.id});
 }
 function give(S,p,cid,t){const c=take(p,cid);if(!c)return;t.acts.push(c);ev(S,{k:'give2',s:p.id,t:t.id})}
 function doAct(S,p,cid,t){
  const c=take(p,cid);if(!c)return;S.disc.push(c);
  if(c.v==='freeze'){t.st='frozen';ev(S,{k:'freeze',s:p.id,t:t.id,pts:rs(t)});return}
  ev(S,{k:'flip3',s:p.id,t:t.id});S.q.unshift({k:'f3',t:t.id,left:3},{k:'f3end',t:t.id});
 }
 function step(S,x){
  const n=S.seats.length;
  if(x.k==='round'){S.round++;S.flip7=null;S.seats.forEach(fresh);ev(S,{k:'deal',s:at(S,-1).id,r:S.round});S.q.unshift({k:'deal',i:0});return}
  if(x.k==='deal'){if(S.flip7||x.i>=n){S.q.unshift({k:'turn',j:0});return}const p=at(S,x.i);S.q.unshift(...(p.st==='in'?[{k:'draw',s:p.id}]:[]),{k:'deal',i:x.i+1});return}
  if(x.k==='turn'){if(S.flip7||!inSeats(S).length){S.q.unshift({k:'endround'});return}const p=at(S,x.j);if(p.st!=='in'){S.q.unshift({k:'turn',j:x.j+1});return}S.need={t:'turn',s:p.id,j:x.j};return}
  if(x.k==='draw'){const p=seat(S,x.s);if(p.st!=='in'||S.flip7)return;receive(S,p,draw(S),!!x.f3);return}
  if(x.k==='act'){const p=seat(S,x.s),c=p.pend.find(y=>y.id===x.c);if(!c)return;
   if(S.flip7||!inSeats(S).length){take(p,x.c);S.disc.push(c);return}
   let cands=inSeats(S);
   // Stop : forcément sur un autre joueur encore dans la manche, sauf si on est le seul. Un joueur sauté vise quelqu'un d'autre.
   if(c.v==='freeze'&&cands.some(q=>q!==p))cands=cands.filter(q=>q!==p);
   if(cands.length===1)return doAct(S,p,x.c,cands[0]);
   S.need={t:'target',s:p.id,ak:c.v,c:x.c,cands:cands.map(q=>q.id)};return}
  if(x.k==='f3'){const t=seat(S,x.t);if(x.left<=0||t.st!=='in'||S.flip7)return;S.q.unshift({k:'draw',s:x.t,f3:true},{k:'f3',t:x.t,left:x.left-1});return}
  if(x.k==='f3end'){const t=seat(S,x.t);S.q.unshift(...t.pend.filter(c=>c.t==='a'&&c.v!=='second').map(c=>({k:'act',s:x.t,c:c.id})));return}
  if(x.k==='endround'){
   S.seats.forEach(p=>{p.last=rs(p);p.total+=p.last;S.disc.push(...p.line,...p.mods,...p.acts,...p.pend)});
   const mx=Math.max(...S.seats.map(p=>p.total)),tie=S.seats.filter(p=>p.total===mx).length>1;
   ev(S,{k:'round',r:S.round,res:S.seats.map(p=>({s:p.id,pts:p.last,tot:p.total,bust:p.st==='bust',f7:p.f7})),tie:mx>=200&&tie});
   S.dealer=(S.dealer+1)%n;
   if(mx>=200&&!tie){S.phase='end';S.q=[];S.need=null;ev(S,{k:'end',w:S.seats.find(p=>p.total===mx).id});return}
   S.need={t:'next'};return}
 }
 function run(S){let guard=0;while(!S.need&&S.q.length&&S.phase==='play'&&guard++<2000)step(S,S.q.shift())}
 // Applique une décision. Renvoie un nouvel état, ou null si la décision n'est pas valable.
 function apply(st,a){
  const S=JSON.parse(JSON.stringify(st)),nd=S.need;if(!nd||!a||a.t!==nd.t)return null;
  if(nd.t!=='next'&&a.s!==nd.s)return null;
  if(nd.t==='turn'){const p=seat(S,nd.s);
   if(a.a==='hit'){S.need=null;S.q.unshift({k:'draw',s:p.id},{k:'turn',j:nd.j+1})}
   else if(a.a==='stay'&&p.line.length){S.need=null;p.st='stay';ev(S,{k:'stay',s:p.id,pts:rs(p)});S.q.unshift({k:'turn',j:nd.j+1})}
   else return null}
  else if(nd.t==='target'){if(!nd.cands.includes(a.to))return null;const p=seat(S,nd.s),t=seat(S,a.to);S.need=null;
   if(nd.ak==='second')give(S,p,nd.c,t);else doAct(S,p,nd.c,t)}
  else if(nd.t==='next'){S.need=null;S.q.unshift({k:'round'})}
  run(S);return S;
 }
 // ---- robots ----
 function bustP(S,p){const n=S.deck.length||1,have=new Set(p.line.map(c=>c.v));return S.deck.filter(c=>c.t==='n'&&have.has(c.v)).length/n}
 function botMove(S){
  const nd=S.need;if(!nd||nd.t==='next')return null;const p=seat(S,nd.s);if(!p||!p.bot)return null;
  if(nd.t==='turn'){
   if(!p.line.length)return{t:'turn',s:p.id,a:'hit'};
   const lead=Math.max(...S.seats.filter(q=>q!==p).map(q=>q.total)),pot=p.total+rs(p);
   if(pot>=200&&pot>lead)return{t:'turn',s:p.id,a:'stay'};
   let pr=bustP(S,p);if(hasSecond(p))pr*=.25;
   const r=p.risk+(p.line.length===6?.12:0)+(lead-p.total>60?.06:0);
   return{t:'turn',s:p.id,a:pr<r?'hit':'stay'}}
  const c=nd.cands.map(id=>seat(S,id)),oth=c.filter(q=>q!==p),pot=q=>q.total+rs(q);let to;
  if(nd.ak==='second')to=c[Math.floor(Math.random()*c.length)];
  else if(nd.ak==='freeze')to=(oth.length?oth:c).sort((a,b)=>pot(b)-pot(a))[0];
  else to=c.includes(p)&&!oth.length?p:(oth.length?oth:c).sort((a,b)=>b.line.length-a.line.length||pot(b)-pot(a))[0];
  return{t:'target',s:p.id,to:to.id};
 }
 return {init,apply,botMove,rs,hasSecond,STYLES};
})();

/* ---------- Flip 7 : affichage (entraînement et parties en ligne) ---------- */
// Nom montré aux autres joueurs : prénom du profil, sinon celui du compte Google, sinon le début de l'adresse.
const f7MyName=()=>{const p=obj(S.config.find(c=>c.id==='profile')).name;return String(p||(user&&(user.displayName||String(user.email||'').split('@')[0]))||'Joueur').trim().slice(0,20)};
const F7=(()=>{
 const COL=['#EA207D','#8E8884','#D2DB2C','#EA4F6B','#3FB8BA','#3DB251','#B754A1','#D97F7C','#8DC85A','#F59527','#EB2228','#3F77C8','#625A60'];
 const BCOL=['#3F77C8','#B754A1','#3DB251','#F59527','#EB2228'];
 const BNAMES=['Bip','Zap','Pixel','Volt','Nano'];
 const ACT={freeze:'Stop',flip3:'Trois à la suite',second:'Seconde Chance'};
 const ASK={freeze:'Qui doit s’arrêter (Stop) ?',flip3:'Qui reçoit trois cartes à la suite ?',second:'À qui donner ta Seconde Chance ?'};
 const AICO={freeze:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" stroke-linecap="round"/>',flip3:'<rect x="3" y="7" width="9" height="13" rx="2"/><rect x="8" y="5" width="9" height="13" rx="2" fill="var(--f7a)"/><rect x="13" y="3" width="8" height="13" rx="2" fill="var(--f7a)"/>',second:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9v6M9 12h6" stroke-linecap="round"/>'};
 const ACOL={freeze:'#9CC3E6',flip3:'#F2B97E',second:'#F1A1B4'};
 const FX={bust:'Doublon !',f7:'Flip 7 !',freeze:'Stop !',flip3:'Trois à la suite !',saved:'Seconde Chance !'};
 const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
 // V : ce qui est à l'écran. mode 'local' (entraînement) ou 'online' (table Firestore).
 let el=null,V=null,quitAt=0,setup=null,busy=false;
 const sleep=ms=>new Promise(r=>setTimeout(r,V&&V.fast?ms*.35:ms));
 // Pendant l'animation, on montre l'état « au fil des événements » : les cartes pas encore tirées à l'écran
 // sont masquées, et les statuts (doublon, stop…) ou totaux de fin de manche n'apparaissent qu'à leur tour.
 function view(S){const rem=V.rem||[];if(!rem.length)return S;
  const hide=new Set(rem.filter(e=>e.k==='draw').map(e=>e.c.id)),stE=new Set(rem.filter(e=>e.k==='bust'||e.k==='f7'||e.k==='stay').map(e=>e.s)),rnd=rem.find(e=>e.k==='round');
  rem.filter(e=>e.k==='freeze').forEach(e=>stE.add(e.t));
  const sav=new Set(rem.filter(e=>e.k==='saved').map(e=>e.s));
  const keep=a=>a.filter(c=>!hide.has(c.id));
  const endLater=rem.some(e=>e.k==='end'||e.k==='round');
  return {...S,...(endLater?{phase:'play'}:{}),seats:S.seats.map(p=>{const q={...p,line:keep(p.line),mods:keep(p.mods),acts:keep(p.acts),pend:keep(p.pend)};if(sav.has(p.id)&&!q.acts.some(c=>c.v==='second'))q.acts=[...q.acts,{t:'a',v:'second',id:'sv-'+p.id}];if(stE.has(p.id)){q.st='in';q.f7=false}if(rnd){const r=rnd.res.find(x=>x.s===p.id);if(r)q.total=r.tot-r.pts}return q})}}
 const S_=()=>V&&V.st&&view(V.st);
 const seatOf=id=>S_()&&S_().seats.find(p=>p.id===id);
 const isMe=id=>V&&id===V.me;
 // Nom affiché : pour un ami, le prénom tel qu'il est enregistré chez moi (pas celui choisi à la création de la partie).
 const dn=p=>{if(!p)return '?';if(V&&V.mode==='online'&&!p.bot){const f=typeof fr==='function'&&fr(p.id||p.pid);if(f&&f.name)return String(f.name)}return String(p.name||'?')};
 const sName=id=>{const p=seatOf(id);return isMe(id)?'Toi':p?dn(p):'?'};
 const subj=id=>isMe(id)?'Tu':sName(id);
 const colOf=p=>p.col||(V.cols&&V.cols[p.id])||'#7D8590';
 const avatar=p=>isMe(p.id)?av('me','sm'):`<span class="f7av" style="background:${colOf(p)}">${esc(dn(p)[0].toUpperCase())}</span>`;
 function evText(e){const S=S_(),me=isMe(e.s),T=e.t&&(isMe(e.t)?'toi':sName(e.t));
  switch(e.k){
   case 'deal':return `Manche ${e.r} : ${me?'tu distribues':sName(e.s)+' distribue'}`;
   case 'stay':return `${subj(e.s)} ${me?'t’arrêtes':'s’arrête'} avec ${e.pts} pts`;
   case 'bust':return me?'Doublon : 0 point cette manche':`Doublon pour ${sName(e.s)} : 0 point cette manche`;
   case 'f7':return `${subj(e.s)} ${me?'réussis':'réussit'} un Flip 7 : +15 points`;
   case 'saved':return `${subj(e.s)} ${me?'utilises ta':'utilise sa'} Seconde Chance`;
   case 'keep2':return `${subj(e.s)} ${me?'gardes':'garde'} une Seconde Chance`;
   case 'lost2':return 'Seconde Chance défaussée : personne ne peut la recevoir';
   case 'give2':return `${subj(e.s)} ${me?'donnes':'donne'} une Seconde Chance à ${T}`;
   case 'freeze':return e.s===e.t?`${subj(e.s)} ${me?'te mets':'se met'} sur Stop avec ${e.pts} pts`:(isMe(e.t)?`${sName(e.s)} t’arrête : tu gardes ${e.pts} pts`:`${subj(e.s)} ${me?'arrêtes':'arrête'} ${T} : ${e.pts} pts gardés`);
   case 'flip3':return isMe(e.t)?`${me?'Tu te donnes':sName(e.s)+' te donne'} trois cartes à la suite`:`${sName(e.t)} reçoit trois cartes à la suite`;
   case 'shuffle':return 'Pioche vide : la défausse est mélangée';
   case 'end':return `${isMe(e.w)?'Tu gagnes':sName(e.w)+' gagne'} la partie`;
   case 'round':return e.tie?'Égalité en tête : une manche de plus pour vous départager':`Fin de la manche ${e.r}`;
  }return ''}
 // ---- cartes ----
 // nw : null si la carte n'est pas nouvelle, sinon le temps déjà écoulé de son animation (un nouvel affichage la reprend là où elle en était au lieu de la rejouer).
const isNw=nw=>nw!=null&&nw!==false;const nwD=nw=>typeof nw==='number'&&nw>0?`animation-delay:-${nw}ms;`:'';
 const numC=(v,s,nw)=>`<div class="f7c f7n ${s}${isNw(nw)?' nw':''}" style="${nwD(nw)}--c:${COL[v]}"><b>${v}</b></div>`;
 const modC=(v,s,nw)=>`<div class="f7c f7m ${s}${isNw(nw)?' nw':''}" style="${nwD(nw)}"><b>${v==='x2'?'×2':'+'+v}</b></div>`;
 const actC=(v,s,nw)=>`<div class="f7c f7a ${s}${isNw(nw)?' nw':''}" style="${nwD(nw)}--ac:${ACOL[v]}" role="img" aria-label="${ACT[v]}"><svg viewBox="0 0 24 24" fill="none" stroke="var(--ac)" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true">${AICO[v]}</svg>${s==='xs'?'':`<span>${v==='second'?(s==='lg'?'Seconde Chance':'2e chance'):v==='flip3'&&s!=='lg'?'Trois':ACT[v]}</span>`}</div>`;
 const anyC=(c,s,nw)=>c.t==='n'?numC(c.v,s,nw):c.t==='m'?modC(c.v,s,nw):actC(c.v,s,nw);
 const backC=(s,n)=>{const k=n==null?0:Math.min(7,Math.ceil(n/14)),sh=[];for(let i=1;i<=k;i++)sh.push(`${i*1.5}px ${i*2}px 0 var(--f7edge)`,`${i*1.5+.5}px ${i*2+.8}px 0 var(--f7edge2)`);return `<div class="f7c f7back ${s}"${k?` style="box-shadow:${sh.join(',')}"`:''}><img src="f7-dos.svg" alt=""></div>`};
 const nwOf=c=>{if(!V.nw.has(c.id))return null;V.anAt=V.anAt||new Map();if(!V.anAt.has(c.id))V.anAt.set(c.id,Date.now());const e=Date.now()-V.anAt.get(c.id);return e>500?null:e};
 // Doublon sauvé par une Seconde Chance : le doublon s'affiche dans la ligne, puis la Seconde Chance vient l'emporter.
 const ghostNum=(p,sz)=>V.ghost&&V.ghost.s===p.id?`<div class="f7gw ${V.ghost.out?'gone':'dup'}">${numC(V.ghost.c.v,sz)}</div>`:'';
 const ghostSec=(p,sz)=>V.ghost&&V.ghost.s===p.id&&V.ghost.out?`<div class="f7gw gone">${actC('second',sz)}</div>`:'';
 const stTxt=p=>p.f7?'Flip 7 !':p.st==='bust'?'Doublon':p.st==='stay'?'S’arrête':p.st==='frozen'?'Stop':S_().need&&S_().need.s===p.id?'Joue…':'En jeu';
 const playing=()=>S_().phase==='play'&&!(S_().need&&S_().need.t==='next');
 const ev=p=>p.st==='bust'||!playing()?'':`(${p.total+F7E.rs(p)})`;
 function oppRow(p){const nw=nwOf,nd=S_().need;return `<div class="f7opp${nd&&nd.s===p.id?' turn':''}${V.shake===p.id?' shake':''}">${avatar(p)}<div class="f7oi"><div><b>${esc(dn(p))}</b>${p.bot&&V.mode==='online'?'<span class="f7bot">robot</span>':''}<span class="st-${p.f7?'f7':p.st}">${stTxt(p)}</span></div><div class="f7mini">${p.line.map(c=>numC(c.v,'xs',nw(c))).join('')}${ghostNum(p,'xs')}${[...p.mods,...p.acts,...p.pend].map(c=>anyC(c,'xs',nw(c))).join('')}${ghostSec(p,'xs')}</div></div><div class="f7os"><b>${p.total}</b><span>${ev(p)}</span></div></div>`}
 const head=(t,sub,extra)=>`<header class="f7top"><button type="button" class="f7x" data-f7="quit" aria-label="Fermer">${ARROW}</button><div class="f7t"><b>${t}</b><span>${sub}</span></div>${extra||''}</header>`;
 // ---- écran de jeu ----
 function render(){
  if(!el||!V)return;
  if(V.mode==='online'&&V.tb&&V.tb.status==='lobby')return renderLobby();
  const S=S_();if(!S){el.innerHTML=`<div class="f7in">${head('Flip 7','Chargement…')}</div>`;return}
  const anim=!!(V.rem&&V.rem.length),meS=seatOf(V.me),nd=S.need,myTurn=nd&&nd.s===V.me&&nd.t==='turn'&&!V.sending&&!anim,myPick=nd&&nd.s===V.me&&nd.t==='target'&&!V.sending&&!anim,turnP=nd&&nd.s&&seatOf(nd.s);
  const sub=V.mode==='local'?'Entraînement · premier à 200 points':`En ligne · ${V.tb.mode==='live'?'direct':'ping-pong'} · premier à 200 points`;
  const stopped=V.tb&&V.tb.status==='stop';
  const mineNd=nd&&nd.s===V.me&&nd.t!=='next';
  // Pendant l'animation, le bandeau suit la carte en cours plutôt que l'état final (« Manche terminée » trop tôt).
  const aS=anim&&V.last&&seatOf(V.last.s);
  const bandT=aS?(isMe(aS.id)?'À toi de jouer':`Au tour de ${esc(sName(aS.id))}`):stopped?'Partie arrêtée':S.phase==='end'?'Partie terminée':mineNd?(V.sending?'C’est envoyé…':nd.t==='target'?'À toi de choisir':'À toi de jouer'):nd&&nd.t==='next'?'Manche terminée':turnP?`Au tour de ${esc(sName(turnP.id))}${turnP.bot?'…':''}`:'…';
  const band=`<div class="f7band${mineNd?' me':''}"><b>${bandT}</b>${V.msg?`<span>${esc(V.msg)}</span>`:''}</div>`;
  const lastTo=V.last&&seatOf(V.last.s);
  const center=`<div class="f7mid"><div class="f7pile"><div class="f7deckw">${S.deck.length?backC('lg',S.deck.length):'<div class="f7c f7empty lg"></div>'}</div><span>Pioche</span></div><div class="f7pile"><div class="f7deckw">${V.last?anyC(V.last.c,'lg',nwOf(V.last.c)):'<div class="f7c f7empty lg"></div>'}</div><span>${lastTo?isMe(lastTo.id)?'Tu viens de tirer':'Pour '+esc(dn(lastTo)):'&nbsp;'}</span></div></div>`;
  let mine='';
  if(meS){const nw=nwOf,rsm=F7E.rs(meS);
   const gh=ghostNum(meS,'md'),slots=Array.from({length:7},(_,i)=>meS.line[i]?numC(meS.line[i].v,'md',nw(meS.line[i])):i===meS.line.length&&gh?gh:'<div class="f7c f7slot md"></div>').join('');
   const extras=[...meS.mods,...meS.acts,...meS.pend];
   mine=`<section class="f7me${V.shake===V.me?' shake':''}"><div class="f7mh"><div><b>Ta ligne</b><span class="st-${meS.f7?'f7':meS.st}">${meS.line.length} chiffre${meS.line.length>1?'s':''} sur 7 · ${stTxt(meS)}</span><div class="f7rs">Manche en cours <b>${rsm} pts</b></div></div><div class="f7tot"><b>${meS.total} pts</b><span>${!playing()?'':meS.st==='bust'?'(rien cette manche)':meS.st==='in'?`(${meS.total+rsm} si tu t’arrêtes)`:`(${meS.total+rsm})`}</span></div></div><div class="f7line">${slots}</div>${extras.length||ghostSec(meS,'md')?`<div class="f7line">${extras.map(c=>anyC(c,'md',nw(c))).join('')}${ghostSec(meS,'md')}</div>`:''}</section>`}
  const btns=meS&&!stopped&&S.phase!=='end'?`<div class="f7btns"><button type="button" class="f7b2" data-f7="stay" ${myTurn&&meS.line.length?'':'disabled'}>Je m’arrête</button><button type="button" class="f7b1" data-f7="hit" ${myTurn?'':'disabled'}>Encore une</button></div>`:'';
  let sheet='';
  if(myPick){const c=nd.cands.map(seatOf);sheet=`<div class="f7sheet"><div class="f7sh"><h2>${ASK[nd.ak]}</h2><div class="f7pick">${c.map(p=>`<button type="button" data-f7="tgt" data-id="${esc(p.id)}">${avatar(p)}<span class="lt"><b>${isMe(p.id)?'Moi':esc(dn(p))}</b><span>${p.line.length} chiffre${p.line.length>1?'s':''} · manche ${F7E.rs(p)} pts · total ${p.total}</span></span></button>`).join('')}</div></div></div>`}
  const rEv=V.roundEv;
  if(!myPick&&!anim&&(S.phase==='end'||stopped||rEv)){
   const rk=S.seats.slice().sort((a,b)=>b.total-a.total),top=rk[0].total,fin=S.phase==='end';
   const w=fin&&rk[0];
   const t=stopped?'Partie arrêtée, sans gagnant':fin?(isMe(w.id)?'Tu gagnes la partie !':`${esc(dn(w))} gagne la partie`):`Fin de la manche ${rEv?rEv.r:S.round}`;
   const res=id=>rEv&&!fin?rEv.res.find(x=>x.s===id):null;
   sheet=`<div class="f7sheet"><div class="f7sh"><h2>${t}</h2>${fin?`<p class="f7sub">${plural(S.round,'manche')} · premier à 200 points</p>`:rEv&&rEv.tie?'<p class="f7sub">Égalité en tête au-delà de 200 : une manche de plus pour vous départager.</p>':''}<div class="f7res">${rk.map((p,i)=>{const r=res(p.id)||{pts:p.last,bust:p.st==='bust',f7:p.f7};return `<div class="${fin&&p.total===top?'win':''}"><span class="f7rk">${i+1}</span>${avatar(p)}<b>${isMe(p.id)?'Toi':esc(dn(p))}</b><span class="f7rl">${stopped?'':r.bust?'Doublon':r.f7?`+${r.pts} · Flip 7`:'+'+r.pts}</span><b class="f7rt">${p.total}</b></div>`}).join('')}</div>${
    fin||stopped?`<div class="f7btns"><button type="button" class="f7b2" data-f7="close">Fermer</button>${V.mode==='local'?'<button type="button" class="f7b1" data-f7="again">Rejouer</button>':''}</div>`
    :`<div class="f7btns"><button type="button" class="f7b1" data-f7="next">${S.need&&S.need.t==='next'?'Manche suivante':'Continuer'}</button></div>`}</div></div>`}
  const fxd=`style="animation-delay:-${Date.now()-(V.fxAt||Date.now())}ms"`;
  // Seconde Chance : « Doublon ! » reste affiché, puis « Seconde Chance ! » arrive et le fait voler hors de l'écran.
  const fxh=V.fx==='dup'?`<div class="f7fx k-bust hold" ${fxd}>${FX.bust}</div>`:V.fx==='combo'?`<div class="f7fx k-bust knock" ${fxd}>${FX.bust}</div><div class="f7fx k-saved slam" ${fxd}>${FX.saved}</div>`:V.fx?`<div class="f7fx k-${V.fx}" ${fxd}>${FX[V.fx]}</div>`:'';
  const menu=V.mode==='online'?(!stopped&&S.phase!=='end'?`<button type="button" class="f7speed" data-f7="menu" aria-label="Options de la partie">•••</button>`:''):`<button type="button" class="f7speed" data-f7="fast" aria-pressed="${!!V.fast}">Rapide</button>`;
  const sk=sheet?(myPick?'p'+nd.c:rEv?'r'+rEv.r:'e'+S.phase+(stopped?'s':'')):'';if(sheet&&sk===V.sheetK)sheet=sheet.replace('class="f7sh"','class="f7sh still"');V.sheetK=sk;
  el.innerHTML=`<div class="f7in">${head(`Flip 7 · Manche ${S.round||1}`,sub,menu)}${band}<div class="f7opps">${S.seats.filter(p=>p.id!==V.me).map(oppRow).join('')}</div>${center}${mine}${btns}</div>${sheet}${fxh}${V.menu?menuSheet():''}`;
 }
 function menuSheet(){const host=V.tb.hostUid===myUid();return `<div class="f7sheet" data-f7="menuclose"><div class="f7sh"><h2>Options de la partie</h2><div class="f7pick">
  <button type="button" data-f7="leave"><span class="lt"><b>Quitter la partie</b><span>Un robot joue à ta place jusqu’à la fin</span></span></button>
  ${host?'<button type="button" data-f7="stopall"><span class="lt"><b>Arrêter la partie pour tout le monde</b><span>Sans gagnant ni perdant</span></span></button>':''}
  <button type="button" data-f7="menuclose"><span class="lt"><b>Revenir au jeu</b></span></button></div></div></div>`}
 // ---- animation des événements reçus ----
 async function play(evs){
  V.rem=evs.slice();
  for(let i=0;i<evs.length;i++){const e=evs[i];
   if(!V)return;V.rem.shift();
   if(e.k==='draw'&&evs[i+1]&&evs[i+1].k==='saved'&&evs[i+1].s===e.s){V.last={c:e.c,s:e.s};V.ghost={s:e.s,c:e.c,out:false};V.fx='dup';V.fxAt=Date.now();V.msg=isMe(e.s)?'Doublon… mais tu as une Seconde Chance':`Doublon pour ${sName(e.s)}… mais une Seconde Chance`;V.shake=e.s;render();await sleep(1100);if(!V)return;V.shake=null;continue}
   if(e.k==='saved'){V.msg=evText(e);if(V.ghost)V.ghost.out=true;V.fx='combo';V.fxAt=Date.now();render();await sleep(1500);if(!V)return;V.fx=null;V.ghost=null;render();continue}
   if(e.k==='draw'){V.last={c:e.c,s:e.s};V.nw.add(e.c.id)}
   const tx=evText(e);if(tx&&e.k!=='round')V.msg=tx;
   if(e.k==='round'){render();await sleep(700);if(!V)return;V.roundEv=e} // on laisse voir la dernière carte avant le résumé
   if(e.k==='deal'&&V.roundEv&&e.r>V.roundEv.r)V.roundEv=null; // quelqu'un a lancé la manche suivante
   if(FX[e.k]){V.fx=e.k;V.fxAt=Date.now();if(e.k==='bust')V.shake=e.s;render();await sleep(e.k==='f7'?1500:1050);if(!V)return;V.fx=null;V.shake=null}
   else if(e.k==='draw'){render();await sleep(evs.length>1?520:300)}
  }
  if(V){V.rem=[];V.nw.clear();if(V.anAt)V.anAt.clear();render()}
 }
 // Nouvel état : on joue les événements jamais vus puis on affiche.
 async function show(st){
  const prev=V.seen||0;V.st=st;
  const evs=(st.ev||[]).filter(e=>e.n>prev);V.seen=st.evn||0;
  if(prev===0&&V.mode==='online'){const r=[...(st.ev||[])].reverse().find(e=>e.k==='draw');if(r)V.last={c:r.c,s:r.s};const m=[...(st.ev||[])].reverse().find(e=>evText(e));if(m)V.msg=evText(m);render();return}
  V.anim=(V.anim||Promise.resolve()).then(()=>play(evs));await V.anim;
 }
 // ---- entraînement (sur ce téléphone) ----
 async function localLoop(){
  while(V&&V.mode==='local'){
   const S=V.st,nd=S.need;
   if(S.phase!=='play'||!nd)return;
   const mv=F7E.botMove(S);
   if(mv){await sleep(nd.t==='turn'?850:500);if(!V||V.st!==S)return;const n=F7E.apply(S,mv);if(!n)return;await show(n);continue}
   if(V.auto){const a=nd.t==='next'?{t:'next'}:F7E.botMove({...S,seats:S.seats.map(p=>p.id===nd.s?{...p,bot:true,risk:.3}:p)});if(a){await sleep(20);const n=F7E.apply(S,a);if(n){V.roundEv=null;await show(n);continue}}}
   return;
  }
 }
 async function act(a){
  if(!V||!V.st)return;
  if(V.mode==='local'){const n=F7E.apply(V.st,a);if(!n)return;if(a.t==='next')V.roundEv=null;await show(n);return localLoop()}
  // en ligne : on enregistre le coup dans la table (avec contrôle de version)
  V.sending=true;render();
  try{const r=await SHR().tableMove(V.id,d=>{if(!d.st)return null;const n=F7E.apply(d.st,a);return n?{st:n}:null});if(!r)toast('Ce coup n’est plus possible : la partie a avancé')}
  catch(e){toast(errMsg(e))}
  V.sending=false;render();
 }
 function startLocal(seats,opt){
  const o=opt||{};
  V={mode:'local',me:'me',fast:!!o.fast,auto:!!o.auto,nw:new Set(),seen:0,msg:'',cols:{}};
  const all=[{id:'me',name:myName()},...seats.map((b,i)=>({id:'b'+i,name:b.name,bot:true,style:b.style}))];
  seats.forEach((b,i)=>V.cols['b'+i]=BCOL[i%BCOL.length]);
  const st=F7E.init(all);render();
  return show(st).then(localLoop);
 }
 // ---- préparation : robots et amis ----
 // Nombre de joueurs autorisé : celui de la fiche du jeu (3 à 18 pour Flip 7 si la fiche ne dit rien).
 const lim=()=>{const g=[...S.games,...(S.gref||[])].find(x=>/flip\s*7/i.test(x.name||''));const mn=Math.max(2,num(g&&g.minPlayers)||3),mx=Math.max(mn,num(g&&g.maxPlayers)||18);return{mn,mx}};
 const nbTxt=(n,L)=>`${n} joueur${n>1?'s':''} (toi compris) · de ${L.mn} à ${L.mx} pour ce jeu`;
 const defBots=n=>Array.from({length:n},(_,i)=>({name:BNAMES[i],style:['prudent','temeraire','equilibre','equilibre','temeraire'][i]}));
 function botEditor(){return `<div class="f7bots">${setup.bots.map((b,i)=>`<div class="f7bot-r"><span class="f7av" style="background:${BCOL[i%BCOL.length]}">${esc((b.name||'?')[0].toUpperCase())}</span><input class="f7in-t" data-f7i="bn" data-i="${i}" value="${esc(b.name)}" maxlength="14" aria-label="Nom du robot ${i+1}"><button type="button" class="f7del" data-f7="bdel" data-i="${i}" aria-label="Retirer ${esc(b.name)}">×</button></div><div class="f7seg sm">${Object.entries(F7E.STYLES).map(([k,s])=>`<button type="button" data-f7="bst" data-i="${i}" data-id="${k}" aria-pressed="${b.style===k}">${s.label}</button>`).join('')}</div>`).join('')}</div>${setup.bots.length+setup.friends.length+1<lim().mx?`<button type="button" class="f7add" data-f7="badd">+ Ajouter un robot</button>`:''}`}
 function renderSetup(){
  const on=setup.online,fl=S.friends.filter(f=>f.linked&&f.uid);
  el.innerHTML=`<div class="f7in f7setup">${head(on?'Flip 7 · Proposer une partie':'Flip 7 · Entraînement',on?'En ligne, avec tes amis':'Contre des robots, sur ce téléphone')}
  ${on?`<section class="f7me"><b>Amis à inviter</b>${fl.length?`<div class="f7pick">${fl.map(f=>`<button type="button" data-f7="fr" data-id="${esc(f.id)}" aria-pressed="${setup.friends.includes(f.id)}">${av(f.id,'sm')}<span class="lt"><b>${esc(f.name)}</b><span>${setup.friends.includes(f.id)?'Invité':'Toucher pour inviter'}</span></span></button>`).join('')}</div>`:'<p class="f7sub" style="margin:0">Aucun ami inscrit dans l’appli pour l’instant : invite-les depuis l’onglet Amis.</p>'}</section>
  <section class="f7me"><b>Mode de jeu</b><div class="f7seg"><button type="button" aria-pressed="true">Ping-pong</button><button type="button" disabled title="Bientôt">Direct · bientôt</button></div><p class="f7sub" style="margin:0">Chacun joue quand il veut : la personne suivante est prévenue quand c’est son tour.</p></section>`:`<div class="f7deck">${numC(7,'lg')}${modC(4,'lg')}${actC('second','lg')}</div>`}
  <section class="f7me"><b>Robots${on?' (facultatif)':''}</b>${botEditor()}</section>
  ${on?'':'<section class="f7me f7rules"><b>Rappel des règles</b><p>À ton tour, pioche une carte ou arrête-toi pour garder tes points. Deux fois le même chiffre : 0 point pour la manche. Sept chiffres différents : Flip 7, +15 points, et la manche s’arrête. Le bonus ×2 double tes chiffres. Premier à 200 points.</p></section>'}
  ${(()=>{const L=lim(),n=1+setup.friends.length+setup.bots.length,ok=n>=L.mn&&n<=L.mx;return `<p class="f7sub" style="text-align:center;margin:0;${ok?'':'color:light-dark(#B4442F,#FF8A73);font-weight:700'}">${nbTxt(n,L)}${n<L.mn?` : ajoute ${L.mn-n===1?'un joueur ou un robot':(L.mn-n)+' joueurs ou robots'}`:n>L.mx?' : retire des joueurs':''}</p>`})()}
  <div class="f7btns"><button type="button" class="f7b1" data-f7="go" ${(()=>{const L=lim(),n=1+setup.friends.length+setup.bots.length;return n>=L.mn&&n<=L.mx&&(!on||setup.friends.length)?'':'disabled'})()}>${on?'Envoyer l’invitation':'Commencer la partie'}</button></div></div>`;
 }
 // ---- salle d'attente (partie en ligne pas encore lancée) ----
 function renderLobby(){
  const tb=V.tb,host=tb.hostUid===myUid(),myInv=(tb.inv||{})[tb.mePid];
  const row=s=>{const st=s.bot?'Robot · '+((F7E.STYLES[s.style]||{}).label||''):s.pid===tb.hostPid?'Organise la partie':({wait:'Invitation envoyée',ok:'A accepté',no:'A refusé'}[(tb.inv||{})[s.pid]]||'');return `<div class="f7opp">${s.pid===tb.mePid?av('me','sm'):`<span class="f7av" style="background:${s.col||'#7D8590'}">${esc(dn({...s,id:s.pid||s.id})[0].toUpperCase())}</span>`}<div class="f7oi"><div><b>${s.pid===tb.mePid?'Toi':esc(dn({...s,id:s.pid||s.id}))}</b></div><span class="f7sub" style="margin:0">${st}</span></div></div>`};
  const okN=tb.seats.filter(s=>s.bot||s.pid===tb.hostPid||(tb.inv||{})[s.pid]==='ok').length,L=lim();
  el.innerHTML=`<div class="f7in">${head('Flip 7 · Partie en ligne','Ping-pong · premier à 200 points')}<div class="f7band"><b>${host?'En attente des réponses':myInv==='ok'?'Tu as accepté : en attente du lancement':`${esc((fr(tb.hostPid)||{}).name||tb.hostName||'Quelqu’un')} te propose une partie`}</b></div><div class="f7opps">${tb.seats.map(row).join('')}</div>
  <div class="f7btns">${host?`<button type="button" class="f7b2" data-f7="cancel">Annuler</button><button type="button" class="f7b1" data-f7="launch" ${okN>=L.mn&&okN<=L.mx?'':'disabled'}>Lancer la partie</button>`:myInv==='wait'?`<button type="button" class="f7b2" data-f7="no">Refuser</button><button type="button" class="f7b1" data-f7="yes">Accepter</button>`:''}</div>
  ${host?`<p class="f7sub" style="text-align:center">${okN<L.mn?`Il faut au moins ${L.mn} joueurs, robots compris : ${okN} pour l’instant. `:''}Au lancement, les invitations sans réponse sont retirées.</p>`:''}</div>`;
 }
 // ---- parties en ligne ----
 function openTable(id){
  const tb=(S.tables||[]).find(t=>t.id===id);if(!tb){toast('Cette partie n’existe plus');return}
  mount();V={mode:'online',id,me:tb.mePid,tb,nw:new Set(),seen:0,msg:'',cols:Object.fromEntries(tb.seats.map(s=>[s.pid||s.id,s.col]))};
  if(tb.st)show(tb.st);else render();
 }
 function onTables(){
  // Robots et manches suivantes : le téléphone qui vient de jouer s'en charge ; sinon n'importe quel joueur après un délai.
  for(const tb of S.tables||[])drive(tb);
  if(!V||V.mode!=='online')return;
  const tb=(S.tables||[]).find(t=>t.id===V.id);
  if(!tb){if(el&&el.isConnected){toast('La partie a été supprimée');close()}return}
  const was=V.tb;V.tb=tb;V.cols=Object.fromEntries(tb.seats.map(s=>[s.pid||s.id,s.col]));
  if(tb.st&&(!was.st||tb.ver!==was.ver))show(tb.st);else render();
 }
 const timers={};
 function drive(tb){
  const st=tb.st;if(tb.status!=='play'||!st||st.phase!=='play'||!st.need)return;
  const nd=st.need,isBot=nd.s&&(st.seats.find(p=>p.id===nd.s)||{}).bot;
  if(!isBot)return; // la manche suivante attend qu'un joueur la lance
  const k=tb.id+':'+tb.ver;if(timers[k])return;
  const mine=tb.lastBy===myUid();
  timers[k]=setTimeout(async()=>{
   try{await SHR().tableMove(tb.id,d=>{if(d.ver!==tb.ver||!d.st)return null;const mv=F7E.botMove(d.st);const n=mv&&F7E.apply(d.st,mv);return n?{st:n}:null})}catch(e){console.warn('flip7 robots',e)}
  },mine?(nd.t==='turn'?1100:700):9000);
 }
 async function sendInvite(){
  const sh=SHR();if(!sh)return;
  const fl=setup.friends.map(id=>fr(id)).filter(Boolean);
  const seats=[{pid:'me',name:f7MyName(),col:'#E0875F'},...fl.map((f,i)=>({pid:f.id,uid:f.uid,name:f.name,col:f.color||BCOL[(i+2)%BCOL.length]})),...setup.bots.map((b,i)=>({id:'b'+i,bot:true,name:String(b.name||BNAMES[i]).slice(0,14),style:b.style,col:BCOL[i%BCOL.length]}))];
  try{const id=await sh.tableCreate({game:'flip7',mode:'pp',seats});
   fl.forEach(f=>notify(f.uid,'f7_inv',`${myName()} te propose une partie de Flip 7`,id));
   toast('Invitation envoyée');setTimeout(()=>openTable(id),300)}catch(e){toast(errMsg(e))}
 }
 async function launch(){
  const tb=V.tb;const keep=tb.seats.filter(s=>s.bot||s.pid===tb.hostPid||(tb.inv||{})[s.pid]==='ok');
  const L=lim();if(keep.length<L.mn||keep.length>L.mx)return toast(`Il faut entre ${L.mn} et ${L.mx} joueurs pour lancer`);
  try{await SHR().tableMove(tb.id,d=>{if(d.status!=='lobby')return null;const seats=d.seats.filter(s=>keep.some(k=>(k.pid||k.id)===(s.pid||s.id)));return{status:'play',seats,st:F7E.init(seats.map(s=>({id:s.pid||s.id,name:s.name,bot:!!s.bot,style:s.style}))),startedAt:Date.now()}});
   keep.filter(s=>s.uid&&s.uid!==myUid()).forEach(s=>notify(s.uid,'f7_go',`La partie de Flip 7 commence`,tb.id))}catch(e){toast(errMsg(e))}
 }
 // ---- montage ----
 function mount(){if(!el){el=document.createElement('div');el.className='f7';el.addEventListener('click',onClick);el.addEventListener('input',onInput)}document.body.appendChild(el);document.body.classList.add('f7on')}
 function open(online){mount();V=null;setup={online:!!online,bots:online?[]:defBots(3),friends:[]};renderSetup()}
 function close(){V=null;setup=null;if(el)el.remove();document.body.classList.remove('f7on')}
 function onInput(e){const t=e.target;if(t.dataset.f7i==='bn'&&setup){setup.bots[+t.dataset.i].name=t.value}}
 async function onClick(e){
  const b=e.target.closest('[data-f7]');if(!b||b.disabled)return;const a=b.dataset.f7;
  if(a==='menuclose'&&e.target!==b&&!e.target.closest('button'))return;
  if(setup&&!V){
   if(a==='quit'||a==='close')return close();
   if(a==='fr'){const i=setup.friends.indexOf(b.dataset.id);if(i<0){if(setup.friends.length+setup.bots.length+1>=lim().mx)return toast(`${lim().mx} joueurs au maximum pour ce jeu`);setup.friends.push(b.dataset.id)}else setup.friends.splice(i,1);return renderSetup()}
   if(a==='badd'){if(setup.friends.length+setup.bots.length+1>=lim().mx)return toast(`${lim().mx} joueurs au maximum pour ce jeu`);setup.bots.push(defBots(5)[setup.bots.length]||{name:'Robot',style:'equilibre'});return renderSetup()}
   if(a==='bdel'){setup.bots.splice(+b.dataset.i,1);return renderSetup()}
   if(a==='bst'){setup.bots[+b.dataset.i].style=b.dataset.id;return renderSetup()}
   if(a==='go'){if(busy)return;busy=true;try{if(setup.online)await sendInvite();else{const bots=setup.bots.map((x,i)=>({...x,name:String(x.name||BNAMES[i]).trim().slice(0,14)||BNAMES[i]}));setup=null;startLocal(bots)}}finally{busy=false}return}
   return}
  if(!V)return;
  if(a==='close')return close();
  if(a==='quit'){if(V.mode==='online'||!V.st||V.st.phase==='end'||Date.now()-quitAt<2500)return close();quitAt=Date.now();V.msg='Touche encore la flèche pour quitter la partie';return render()}
  if(a==='again'){const bots=V.st.seats.filter(p=>p.bot).map(p=>({name:p.name,style:Object.keys(F7E.STYLES).find(k=>F7E.STYLES[k].risk===p.risk)||'equilibre'}));const f=V.fast;return startLocal(bots,{fast:f})}
  if(a==='fast'){V.fast=!V.fast;return render()}
  if(a==='menu'){V.menu=true;return render()}
  if(a==='menuclose'){V.menu=false;return render()}
  if(V.mode==='online'&&V.tb){const sh=SHR(),tb=V.tb;
   if(a==='yes'||a==='no'){try{await sh.tableMove(tb.id,d=>({inv:{...(d.inv||{}),[tb.mePid]:a==='yes'?'ok':'no'}}));if(a==='no'){toast('Invitation refusée');close()}}catch(x){toast(errMsg(x))}return}
   if(a==='launch')return launch();
   if(a==='cancel'){try{await sh.tableDelete(tb.id);close()}catch(x){toast(errMsg(x))}return}
   if(a==='leave'){V.menu=false;try{await sh.tableMove(tb.id,d=>{const st=d.st&&JSON.parse(JSON.stringify(d.st));if(st){const p=st.seats.find(s=>s.id===tb.mePid);if(p){p.bot=true;p.risk=.32;p.name=p.name+' (robot)'}}return{st,left:[...(d.left||[]),tb.mePid]}});close();toast('Tu as quitté la partie : un robot prend ta place')}catch(x){toast(errMsg(x))}return}
   if(a==='stopall'){V.menu=false;try{await sh.tableMove(tb.id,()=>({status:'stop'}));tb.seats.filter(s=>s.uid&&s.uid!==myUid()).forEach(s=>notify(s.uid,'f7_end','La partie de Flip 7 a été arrêtée',tb.id))}catch(x){toast(errMsg(x))}return}
  }
  if(a==='next'){V.roundEv=null;if(V.st&&V.st.need&&V.st.need.t==='next')return act({t:'next'});return render()}
  const nd=V.st&&V.st.need;if(!nd||nd.s!==V.me)return;
  if(a==='hit'||a==='stay')return act({t:'turn',s:V.me,a});
  if(a==='tgt')return act({t:'target',s:V.me,to:b.dataset.id});
 }
 return {open,close,openTable,onTables,startLocal,_state:()=>V&&V.st,_v:()=>V};
})();
