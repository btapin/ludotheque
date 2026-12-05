/* ---------- Flip 7 : partie d'entraînement contre des robots ---------- */
const F7=(()=>{
 const COL=['#EA207D','#8E8884','#D2DB2C','#EA4F6B','#3FB8BA','#3DB251','#B754A1','#D97F7C','#8DC85A','#F59527','#EB2228','#3F77C8','#625A60'];
 const BOTS=[{name:'Bip',risk:.22,style:'joue prudemment',col:'#3F77C8'},{name:'Zap',risk:.45,style:'prend des risques',col:'#B754A1'},{name:'Pixel',risk:.32,style:'joue équilibré',col:'#3DB251'},{name:'Volt',risk:.38,style:'aime tenter sa chance',col:'#F59527'}];
 const ACT={freeze:'Stop',flip3:'Trois à la suite',second:'Seconde Chance'};
 const ASK={freeze:'Qui doit s’arrêter (Stop) ?',flip3:'Qui reçoit trois cartes à la suite ?',second:'À qui donner ta Seconde Chance ?'};
 const AICO={freeze:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" stroke-linecap="round"/>',flip3:'<rect x="3" y="7" width="9" height="13" rx="2"/><rect x="8" y="5" width="9" height="13" rx="2" fill="var(--f7a)"/><rect x="13" y="3" width="8" height="13" rx="2" fill="var(--f7a)"/>',second:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9v6M9 12h6" stroke-linecap="round"/>'};
 const ACOL={freeze:'#9CC3E6',flip3:'#F2B97E',second:'#F1A1B4'};
 let G=null,el=null,waitRes=null,cid=0,setupN=3,quitAt=0;
 const alive=()=>!!(G&&G.on);
 const sleep=ms=>new Promise(r=>setTimeout(r,G&&G.fast?ms*.35:ms));
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function newDeck(){const d=[{t:'n',v:0}];for(let v=1;v<=12;v++)for(let i=0;i<v;i++)d.push({t:'n',v});['freeze','flip3','second'].forEach(a=>{for(let i=0;i<3;i++)d.push({t:'a',v:a})});[2,4,6,8,10].forEach(v=>d.push({t:'m',v}));d.push({t:'m',v:'x2'});d.forEach(c=>c.id=++cid);return shuffle(d)}
 function draw(){if(!G.deck.length){G.deck=shuffle(G.disc);G.disc=[];say('Pioche vide : la défausse est mélangée')}return G.deck.pop()}
 const nm=p=>p.bot?p.name:'Tu';
 const say=m=>{G.msg=m};
 const rs=p=>{if(p.st==='bust')return 0;let s=p.line.reduce((a,c)=>a+c.v,0);if(p.mods.some(c=>c.v==='x2'))s*=2;return s+p.mods.filter(c=>c.v!=='x2').reduce((a,c)=>a+c.v,0)+(p.f7?15:0)};
 const hasSecond=p=>p.acts.some(c=>c.v==='second');
 function bustP(p){const n=G.deck.length||1,have=new Set(p.line.map(c=>c.v));return G.deck.filter(c=>c.t==='n'&&have.has(c.v)).length/n}
 function botHit(p){if(!p.line.length)return true;const lead=Math.max(...G.P.filter(q=>q!==p).map(q=>q.total));if(p.total+rs(p)>=200&&p.total+rs(p)>lead)return false;let pr=bustP(p);if(hasSecond(p))pr*=.25;const r=p.risk+(p.line.length===6?.12:0)+(lead-p.total>60?.06:0);return pr<r}
 function botTarget(p,kind,c){
  const oth=c.filter(q=>q!==p),pot=q=>q.total+rs(q);
  if(kind==='second')return c[Math.floor(Math.random()*c.length)];
  if(kind==='freeze'){if(c.includes(p)&&rs(p)>0&&bustP(p)>p.risk)return p;return oth.length?oth.sort((a,b)=>pot(b)-pot(a))[0]:p}
  return oth.length?oth.sort((a,b)=>b.line.length-a.line.length||pot(b)-pot(a))[0]:p;
 }
 function ask(kind,extra){return new Promise(r=>{G.ask={kind,...(extra||{})};waitRes=v=>{G.ask=null;waitRes=null;r(v)};render()})}
 async function chooseTarget(p,kind,cands){if(p.bot||G.auto){await sleep(500);return botTarget(p,kind,cands)}const id=await ask('target',{akind:kind,cands:cands.map(q=>q.id)});return G.P.find(q=>q.id===id)||cands[0]}
 async function fx(kind,text){G.fx={kind,text,k:++cid};render();await sleep(kind==='flip7'?1500:1050);G.fx=null}
 async function receive(p,c,inF3){
  if(!alive())return 'stop';
  G.last={c,to:p.id};G.nw=c.id;render();await sleep(650);if(!alive())return 'stop';
  if(c.t==='n'){
   if(p.line.some(x=>x.v===c.v)){
    if(hasSecond(p)){const i=p.acts.findIndex(x=>x.v==='second');G.disc.push(p.acts.splice(i,1)[0],c);say(`${nm(p)} ${p.bot?'utilise sa':'utilises ta'} seconde chance`);await fx('second','Seconde chance !');render();return 'saved'}
    p.line.push(c);p.st='bust';say(p.bot?`Doublon pour ${p.name} : 0 point cette manche`:'Doublon : 0 point cette manche');G.shake=p.id;await fx('bust','Doublon !');G.shake=null;render();return 'bust'}
   p.line.push(c);
   if(p.line.length>=7){p.f7=true;p.st='stay';G.flip7=p.id;say(`${nm(p)} ${p.bot?'réussit':'réussis'} un Flip 7 : +15 points`);await fx('flip7','Flip 7 !');render();return 'flip7'}
   render();return 'ok'}
  if(c.t==='m'){p.mods.push(c);render();return 'ok'}
  if(c.v==='second'){
   if(!hasSecond(p)){p.acts.push(c);say(`${nm(p)} ${p.bot?'garde':'gardes'} une seconde chance`);render();return 'ok'}
   const o=G.P.filter(q=>q!==p&&q.st==='in'&&!hasSecond(q));
   if(!o.length){G.disc.push(c);say('Seconde chance défaussée : personne ne peut la recevoir');render();return 'ok'}
   const t=await chooseTarget(p,'second',o);if(!alive())return 'stop';t.acts.push(c);say(`${nm(p)} ${p.bot?'donne':'donnes'} une seconde chance à ${t.bot?t.name:'toi'}`);render();await sleep(600);return 'ok'}
  if(inF3){p.pend.push(c);render();return 'ok'}
  return resolveAction(p,c);
 }
 async function resolveAction(p,c,fromF3){
  let act=G.P.filter(q=>q.st==='in');
  // Stop : forcément sur un autre joueur, sauf si on est seul dans la manche. Un joueur qui a sauté n’est plus dans la manche : il vise donc forcément quelqu’un d’autre.
  if(c.v==='freeze'&&act.some(q=>q!==p))act=act.filter(q=>q!==p);
  if(!act.length){G.disc.push(c);render();return 'ok'}
  p.pend.push(c);render();
  const t=act.length===1?act[0]:await chooseTarget(p,c.v,act);if(!alive())return 'stop';
  p.pend=p.pend.filter(x=>x!==c);G.disc.push(c);
  if(c.v==='freeze'){t.st='frozen';say(t===p?(p.bot?`${p.name} se met sur Stop et garde ${rs(t)} pts`:`Tu te mets sur Stop et gardes ${rs(t)} pts`):(p.bot?(t.bot?`${p.name} arrête ${t.name}`:`${p.name} t’arrête`):`Tu arrêtes ${t.name}`)+` : ${rs(t)} pts gardés`);await fx('freeze','Stop !');render();return 'ok'}
  say(`${t.bot?t.name+' reçoit':'Tu reçois'} trois cartes à la suite`);await fx('flip3','Trois à la suite !');
  for(let i=0;i<3&&t.st==='in'&&!G.flip7&&alive();i++){const r=await receive(t,draw(),true);if(r==='flip7'||r==='stop')break}
  const pend=t.pend.splice(0);
  for(const a of pend){if(!alive())return 'stop';if(G.flip7||!G.P.some(q=>q.st==='in')){G.disc.push(a);continue}await resolveAction(t,a,true)}
  render();return 'ok';
 }
 async function round(){
  G.round++;G.flip7=null;G.last=null;G.phase='play';
  G.P.forEach(p=>Object.assign(p,{line:[],mods:[],acts:[],pend:[],st:'in',f7:false,last:0}));
  const n=G.P.length,at=i=>G.P[(G.dealer+1+i)%n];
  say(`Manche ${G.round} : ${G.dealer===0?'tu distribues':G.P[G.dealer].name+' distribue'}`);render();await sleep(700);
  for(let i=0;i<n&&!G.flip7&&alive();i++){const p=at(i);if(p.st==='in')await receive(p,draw(),false)}
  let k=0;
  while(alive()&&!G.flip7&&G.P.some(p=>p.st==='in')){
   const p=at(k%n);k++;if(p.st!=='in')continue;
   G.turn=p.id;render();
   let ch;
   if(p.bot){await sleep(850);ch=botHit(p)?'hit':'stay'}else ch=G.auto?(await sleep(300),botHit(p)?'hit':'stay'):await ask('turn');
   if(!alive())return;
   if(ch==='stay'){p.st='stay';say(`${nm(p)} ${p.bot?'s’arrête':'t’arrêtes'} avec ${rs(p)} pts`);render();await sleep(550);continue}
   await receive(p,draw(),false);
  }
  if(!alive())return;
  G.turn=null;
  G.P.forEach(p=>{p.last=rs(p);p.total+=p.last;G.disc.push(...p.line,...p.mods,...p.acts,...p.pend)});
  G.dealer=(G.dealer+1)%n;
  const mx=Math.max(...G.P.map(p=>p.total)),tie=G.P.filter(p=>p.total===mx).length>1;
  G.phase=mx>=200&&!tie?'end':'roundEnd';if(mx>=200&&tie)say('Égalité en tête : une manche de plus pour vous départager');render();
  if(G.phase==='roundEnd'){if(G.auto)await sleep(200);else await ask('next')}
 }
 async function run(){try{while(alive()&&G.phase!=='end')await round()}catch(e){console.error('flip7',e);if(alive()){G.err=String(e&&e.message||e);render()}}}
 function start(nBots,opt){
  const o=opt||{};
  G={on:true,fast:!!o.fast,auto:!!o.auto,round:0,dealer:Math.floor(Math.random()*(nBots+1)),deck:newDeck(),disc:[],phase:'play',msg:'',ask:null,fx:null,
   P:[{id:'me',bot:false,name:myName(),total:0},...BOTS.slice(0,nBots).map((b,i)=>({id:'b'+i,bot:true,...b,total:0}))]};
  G.P.forEach(p=>Object.assign(p,{line:[],mods:[],acts:[],pend:[],st:'in',f7:false,last:0}));
  render();return run();
 }
 /* ---------- affichage ---------- */
 const numC=(v,s,nw)=>`<div class="f7c f7n ${s}${nw?' nw':''}" style="--c:${COL[v]}"><b>${v}</b></div>`;
 const modC=(v,s,nw)=>`<div class="f7c f7m ${s}${nw?' nw':''}"><b>${v==='x2'?'×2':'+'+v}</b></div>`;
 const actC=(v,s,nw)=>`<div class="f7c f7a ${s}${nw?' nw':''}" style="--ac:${ACOL[v]}" role="img" aria-label="${ACT[v]}"><svg viewBox="0 0 24 24" fill="none" stroke="var(--ac)" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true">${AICO[v]}</svg>${s==='xs'?'':`<span>${v==='second'?(s==='lg'?'Seconde Chance':'2e chance'):v==='flip3'&&s!=='lg'?'Trois':ACT[v]}</span>`}</div>`;
 const anyC=(c,s,nw)=>c.t==='n'?numC(c.v,s,nw):c.t==='m'?modC(c.v,s,nw):actC(c.v,s,nw);
 const backC=(s,n)=>{
  // Épaisseur du paquet : on la voit à l’œil comme sur une vraie table, sans compter les cartes.
  const k=n==null?0:Math.min(7,Math.ceil(n/14)),sh=[];
  for(let i=1;i<=k;i++)sh.push(`${i*1.5}px ${i*2}px 0 var(--f7edge)`,`${i*1.5+.5}px ${i*2+.8}px 0 var(--f7edge2)`);
  return `<div class="f7c f7back ${s}"${k?` style="box-shadow:${sh.join(',')}"`:''}><img src="f7-dos.svg" alt=""></div>`};
 const stTxt=p=>p.f7?'Flip 7 !':p.st==='bust'?'Doublon':p.st==='stay'?'S’arrête':p.st==='frozen'?'Stop':G.turn===p.id?'Joue…':'En jeu';
 const ev=p=>p.st==='bust'||G.phase!=='play'?'':`(${p.total+rs(p)})`; // en fin de manche, les points sont déjà comptés dans le total
 function oppRow(p){const nw=c=>G.nw===c.id;return `<div class="f7opp${G.turn===p.id?' turn':''}${G.shake===p.id?' shake':''}"><span class="f7av" style="background:${p.col}">${esc(p.name[0])}</span><div class="f7oi"><div><b>${esc(p.name)}</b><span class="st-${p.f7?'f7':p.st}">${stTxt(p)}</span></div><div class="f7mini">${p.line.map(c=>numC(c.v,'xs',nw(c))).join('')}${[...p.mods,...p.acts,...p.pend].map(c=>anyC(c,'xs',nw(c))).join('')}</div></div><div class="f7os"><b>${p.total}</b><span>${ev(p)}</span></div></div>`}
 function render(){
  if(!el||!G)return;
  const me=G.P[0],nw=c=>G.nw===c.id,turnP=G.P.find(p=>p.id===G.turn);
  const head=`<header class="f7top"><button type="button" class="f7x" data-f7="quit" aria-label="Quitter la partie"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button><div class="f7t"><b>Flip 7 · Manche ${G.round||1}</b><span>Entraînement · premier à 200 points</span></div><button type="button" class="f7speed" data-f7="fast" aria-pressed="${G.fast}">Rapide</button></header>`;
  const band=`<div class="f7band${G.ask&&G.ask.kind==='turn'?' me':''}"><b>${G.ask&&G.ask.kind==='turn'?'À toi de jouer':G.ask&&G.ask.kind==='target'?'À toi de choisir':turnP?`Au tour de ${esc(turnP.name)}…`:G.phase==='play'?'Distribution…':'Manche terminée'}</b>${G.msg?`<span>${esc(G.msg)}</span>`:''}</div>`;
  const lastTo=G.last&&G.P.find(p=>p.id===G.last.to);
  const center=`<div class="f7mid"><div class="f7pile"><div class="f7deckw">${G.deck.length?backC('lg',G.deck.length):'<div class="f7c f7empty lg"></div>'}</div><span>Pioche</span></div><div class="f7pile"><div class="f7deckw">${G.last?anyC(G.last.c,'lg',nw(G.last.c)):'<div class="f7c f7empty lg"></div>'}</div><span>${lastTo?lastTo.bot?'Pour '+esc(lastTo.name):'Tu viens de tirer':'&nbsp;'}</span></div></div>`;
  const slots=Array.from({length:7},(_,i)=>me.line[i]?numC(me.line[i].v,'md',nw(me.line[i])):'<div class="f7c f7slot md"></div>').join('');
  const extras=[...me.mods,...me.acts,...me.pend];
  const mine=`<section class="f7me${G.shake==='me'?' shake':''}"><div class="f7mh"><div><b>Ta ligne</b><span class="st-${me.f7?'f7':me.st}">${me.line.length} chiffre${me.line.length>1?'s':''} sur 7 · ${stTxt(me)}</span><div class="f7rs">Manche en cours <b>${rs(me)} pts</b></div></div><div class="f7tot"><b>${me.total} pts</b><span>${G.phase!=='play'?'':me.st==='bust'?'(rien cette manche)':me.st==='in'?`(${me.total+rs(me)} si tu t’arrêtes)`:`(${me.total+rs(me)})`}</span></div></div><div class="f7line">${slots}</div>${extras.length?`<div class="f7line">${extras.map(c=>anyC(c,'md',nw(c))).join('')}</div>`:''}</section>`;
  const my=G.ask&&G.ask.kind==='turn';
  const btns=`<div class="f7btns"><button type="button" class="f7b2" data-f7="stay" ${my&&me.line.length?'':'disabled'}>Je m’arrête</button><button type="button" class="f7b1" data-f7="hit" ${my?'':'disabled'}>Encore une</button></div>`;
  let sheet='';
  if(G.ask&&G.ask.kind==='target'){const c=G.ask.cands.map(id=>G.P.find(p=>p.id===id));sheet=`<div class="f7sheet"><div class="f7sh"><h2>${ASK[G.ask.akind]}</h2><div class="f7pick">${c.map(p=>`<button type="button" data-f7="tgt" data-id="${p.id}">${p.bot?`<span class="f7av" style="background:${p.col}">${esc(p.name[0])}</span>`:av('me','sm')}<span class="lt"><b>${p.bot?esc(p.name):'Moi'}</b><span>${p.line.length} chiffre${p.line.length>1?'s':''} · manche ${rs(p)} pts · total ${p.total}</span></span></button>`).join('')}</div></div></div>`}
  if(G.phase==='roundEnd'||G.phase==='end'){
   const rk=G.P.slice().sort((a,b)=>b.total-a.total),top=rk[0].total,win=rk.filter(p=>p.total===top);
   const t=G.phase==='end'?(win.some(p=>!p.bot)?(win.length>1?'Égalité, tu partages la victoire !':'Tu gagnes la partie !'):`${joinFr(win.map(p=>p.name))} ${win.length>1?'gagnent':'gagne'} la partie`):`Fin de la manche ${G.round}`;
   sheet=`<div class="f7sheet"><div class="f7sh"><h2>${esc(t)}</h2>${G.phase==='end'?`<p class="f7sub">${plural(G.round,'manche')} jouées · premier à 200 points</p>`:''}<div class="f7res">${rk.map((p,i)=>`<div class="${p.total===top&&G.phase==='end'?'win':''}"><span class="f7rk">${i+1}</span>${p.bot?`<span class="f7av" style="background:${p.col}">${esc(p.name[0])}</span>`:av('me','sm')}<b>${p.bot?esc(p.name):'Toi'}</b><span class="f7rl">${p.st==='bust'?'Doublon':p.f7?`+${p.last} · Flip 7`:'+'+p.last}</span><b class="f7rt">${p.total}</b></div>`).join('')}</div>${G.phase==='end'?`<div class="f7btns"><button type="button" class="f7b2" data-f7="quit">Quitter</button><button type="button" class="f7b1" data-f7="again">Rejouer</button></div>`:`<div class="f7btns"><button type="button" class="f7b1" data-f7="next">Manche suivante</button></div>`}</div></div>`}
  const fxh=G.fx?`<div class="f7fx k-${G.fx.kind}" key="${G.fx.k}">${esc(G.fx.text)}</div>`:'';
  el.innerHTML=`<div class="f7in">${head}${band}<div class="f7opps">${G.P.slice(1).map(oppRow).join('')}</div>${center}${mine}${btns}</div>${sheet}${fxh}${G.err?`<div class="f7sheet"><div class="f7sh"><h2>Oups</h2><p class="f7sub">La partie a rencontré un problème : ${esc(G.err)}</p><div class="f7btns"><button type="button" class="f7b1" data-f7="quit">Quitter</button></div></div></div>`:''}`;
  G.nw=null;
 }
 function renderSetup(){
  el.innerHTML=`<div class="f7in f7setup"><header class="f7top"><button type="button" class="f7x" data-f7="close" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button><div class="f7t"><b>Flip 7 · Entraînement</b><span>Contre des robots, sur ce téléphone</span></div></header>
  <div class="f7deck">${numC(7,'lg')}${modC(4,'lg')}${actC('second','lg')}</div>
  <section class="f7me"><b>Combien de robots ?</b><div class="f7seg">${[1,2,3,4].map(n=>`<button type="button" data-f7="n" data-id="${n}" aria-pressed="${n===setupN}">${n}</button>`).join('')}</div><div class="f7bots">${BOTS.slice(0,setupN).map(b=>`<div><span class="f7av" style="background:${b.col}">${b.name[0]}</span><b>${b.name}</b><span>${b.style}</span></div>`).join('')}</div></section>
  <section class="f7me f7rules"><b>Rappel des règles</b><p>À ton tour, pioche une carte ou arrête-toi pour garder tes points. Deux fois le même chiffre : 0 point pour la manche. Sept chiffres différents : Flip 7, +15 points, et la manche s’arrête. Le bonus ×2 double tes chiffres. Premier à 200 points.</p></section>
  <div class="f7btns"><button type="button" class="f7b1" data-f7="go">Commencer la partie</button></div></div>`;
 }
 function open(){
  if(!el){el=document.createElement('div');el.className='f7';el.addEventListener('click',onClick)}
  document.body.appendChild(el);document.body.classList.add('f7on');renderSetup();
 }
 function close(){if(G){G.on=false;if(waitRes)waitRes(null)}G=null;if(el)el.remove();document.body.classList.remove('f7on')}
 function onClick(e){
  const b=e.target.closest('[data-f7]');if(!b||b.disabled)return;const a=b.dataset.f7;
  if(a==='close')return close();
  if(a==='n'){setupN=+b.dataset.id;return renderSetup()}
  if(a==='go'||a==='again'){if(G){G.on=false;if(waitRes)waitRes(null)}const f=G&&G.fast;start(setupN,{fast:f});return}
  if(!G)return;
  if(a==='quit'){if(G.phase==='end'||G.err||Date.now()-quitAt<2500)return close();quitAt=Date.now();say('Touche encore la flèche pour quitter la partie');return render()}
  if(a==='fast'){G.fast=!G.fast;return render()}
  if(!waitRes)return;
  if(a==='hit'||a==='stay'){if(G.ask&&G.ask.kind==='turn')waitRes(a);return}
  if(a==='tgt'){if(G.ask&&G.ask.kind==='target')waitRes(b.dataset.id);return}
  if(a==='next'){if(G.ask&&G.ask.kind==='next')waitRes('next')}
 }
 return {open,close,start,_state:()=>G,_rs:rs};
})();
