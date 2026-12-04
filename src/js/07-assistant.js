/* ---------- assistant « Jouer » ---------- */
const WTIMES=[['15','15 min'],['30','30 min'],['45','45 min'],['60','1 h'],['120','2 h'],['any','Sans limite']];
const WWEIGHT={light:[1,2],mid:[3,3],heavy:[4,5]};
function placeOpts(){const out=[['me','Chez moi']],seen=new Set([partnerOf('me')]);couples().forEach(([a,b])=>{if(a!=='me'&&b!=='me'){out.push(['c:'+a+'|'+b,`Chez ${pName(a)} et ${pName(b)}`]);seen.add(a);seen.add(b)}});const set=new Set();S.games.forEach(g=>owners(g).forEach(o=>{if(o!=='me'&&!seen.has(o)&&fr(o))set.add(o)}));[...set].sort((a,b)=>pName(a).localeCompare(pName(b),'fr')).forEach(o=>out.push(['p:'+o,'Chez '+pName(o)]));out.push(['all','Tous les jeux']);return out}
function placeMatch(g,v){const o=owners(g);if(v==='all')return true;if(v==='me'){const p=partnerOf('me');return o.includes('me')||(!!p&&o.includes(p))}if(v.startsWith('c:')){const [a,b]=v.slice(2).split('|');return o.includes(a)||o.includes(b)}if(v.startsWith('p:'))return o.includes(v.slice(2));return true}
function wizMoods(){const c={};S.games.forEach(g=>arr(g.types).forEach(t=>c[t]=(c[t]||0)+1));const l=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);if(S.games.some(g=>num(g.maxPlayers)===2))l.push('Duel');return l}
function suggest(){
 const n=Math.max(ctx.np||0,ctx.who.length),t=num(ctx.time),gs=gStats(),now=Date.now(),out=[];
 for(const g of S.games){
  if(!placeMatch(g,ctx.place))continue;
  let xs=[];if(!okN(g,n)){xs=extFor(g,n);if(!xs)continue}
  const G=xs.length?effG(g,xs):g;
  const mn=num(G.minPlayers,1),mx=num(G.maxPlayers,99);
  const d=estDur(G,n);if(t&&d&&d>t)continue;
  const cx=Math.round(num(g.complexity)),w=WWEIGHT[ctx.weight];if(w&&cx&&(cx<w[0]||cx>w[1]))continue;
  const types=arr(g.types),mm=ctx.moods.filter(m=>types.includes(m)||(m==='Duel'&&mx===2));if(ctx.moods.length&&!mm.length)continue;
  let score=0;const why=xs.length?['Avec '+joinFr(extNames(g,xs))]:[],s=gs[g.id];
  if(ctx.fresh){if(!s){score+=4;why.push('Jamais joué')}else{const days=(now-dt(s.last))/864e5;if(days>60){score+=Math.min(4,days/60);why.push('Dernière partie '+fmtRel(s.last))}}}
  else if(s){score+=Math.min(3,s.n/3);if(s.n>2)why.push(`Joué ${s.n} fois`)}
  if((n>mn&&n<mx)||mn===mx){score+=1;why.push(`Idéal à ${n}`)}
  if(t&&d){score+=1-(t-d)/t*.5;why.push((durStats(g.id).n?'Environ ':'Tient en ')+durTxt(d))}
  score+=mm.length*2;mm.forEach(m=>why.push(m));
  const ps=S.plays.filter(p=>p.gameId===g.id&&p.mode!=='coop').sort(byDate);
  if(ps.length>1){const w0=winners(ps[0]);if(w0.length===1&&ctx.who.includes(w0[0])){let k=0;for(const p of ps){const w=winners(p);if(w.length===1&&w[0]===w0[0])k++;else break}if(k>=2){score+=1.5;why.push(`${w0[0]==='me'?'Tu l’as':pName(w0[0])+' l’a'} gagné ${k} fois de suite : revanche ?`)}}}
  out.push({g,score,why});
 }
 return out.sort((a,b)=>b.score-a.score||byName(a.g,b.g));
}
const wchips=(k,opts,isOn)=>opts.map(([v,t])=>`<button type="button" class="chip" data-${k}="${esc(v)}" aria-pressed="${isOn(v)}">${esc(t)}</button>`).join('');
function renderWiz(){
 const st=dlg.open?dlg.scrollTop:0;
 if(ctx.step===1){
  const n=suggest().length,np=ctx.who.length;
  openDlg('À quoi on joue ?',`<div class="db"><p class="hint" style="margin-top:-8px">Étape 1 sur 2 · la soirée</p>
  ${card('Nombre de joueurs','',`<div class="stp wnp"><button type="button" data-wnp="-1" aria-label="Un joueur de moins">−</button><b>${ctx.np}</b><button type="button" data-wnp="1" aria-label="Un joueur de plus">+</button></div>`)}
  ${card('Qui joue ?',ctx.np>np?`${np} sur ${ctx.np} choisis : les autres comptent comme personnes invitées.`:`${plural(np,'joueur')} choisi${np>1?'s':''}.`,`<div class="chips">${peopleIds().map(id=>{const on=ctx.who.includes(id),full=!on&&np>=ctx.np;return `<button type="button" class="chip pick" data-wwho="${esc(id)}" aria-pressed="${on}"${full?' style="opacity:.45"':''}>${av(id,'sm')}${esc(id==='me'?'Toi':pName(id))}</button>`}).join('')}</div><form id="wizAdd" class="srow" style="margin-top:4px"><label class="search">${ICON('plus')}<input id="wzn" maxlength="40" placeholder="${SHR()?'Prénom ou @pseudo':'Ajouter un joueur'}" aria-label="Ajouter un joueur"></label><button class="btn sec" type="submit">Ajouter</button></form>`)}
  ${card('Où jouez-vous ?','On ne propose que les jeux disponibles sur place.',`<div class="chips">${wchips('wplace',placeOpts(),v=>ctx.place===v)}</div>`)}
  ${card('Combien de temps avez-vous ?','',`<div class="wgrid">${wchips('wtime',WTIMES,v=>ctx.time===v)}</div>`)}
  ${card('Envie de quoi ?','Facultatif, plusieurs choix possibles.',`<div class="chips">${wchips('wmood',wizMoods().map(m=>[m,m]),v=>ctx.moods.includes(v))}</div>${seg('wweight',[['any','Tous'],['light','Léger'],['mid','Moyen'],['heavy','Costaud']],ctx.weight)}`)}
  <section class="card">${switchRow('fresh',ctx.fresh,'Mettre en avant les jeux peu joués')}</section>
  </div>`,`<button class="btn" data-act="wizNext">${n?`Voir ${n>1?'les '+n+' jeux possibles':'le jeu possible'}`:'Aucun jeu ne correspond'}</button>`);
 }else{
  const res=suggest(),n=res.length;
  if(ctx.pickIdx>=n)ctx.pickIdx=0;
  const summary=[joinFr(ctx.who.map(i=>i==='me'?'Toi':pName(i))),(placeOpts().find(o=>o[0]===ctx.place)||['',''])[1],ctx.time!=='any'?(WTIMES.find(o=>o[0]===ctx.time)||['',''])[1]+' max':''].filter(Boolean);
  const top=res[ctx.pickIdx];
  const hero=top?(()=>{const g=top.g,ph=okPhoto(g.photo),m=MONO[hsh(g.name)%MONO.length];return `<article class="shero"><div class="sph" ${ph?'':`style="background:${m[0]};color:${m[1]}"`}>${ph?`<img src="${esc(ph)}" alt="">`:`<span>${esc(initials(g.name))}</span>`}<em>${ctx.random?'Le hasard a choisi':'Notre conseil'}</em></div><div class="sbody"><div><h3>${esc(g.name)}</h3><p class="hint">${esc(playersTxt(g))} joueurs${num(g.duration)?' · '+durTxt(g.duration):''}${arr(g.types).length?' · '+esc(arr(g.types).slice(0,2).join(', ')):''}</p></div>${top.why.length?`<div class="tags">${top.why.slice(0,4).map(w=>`<span class="why">${esc(w)}</span>`).join('')}</div>`:''}<div class="hpa"><button class="btn" data-wplay="${esc(g.id)}"><svg class="ico" aria-hidden="true"><use href="#i-play"/></svg>Lancer la partie</button><button class="btn sec" data-g="${esc(g.id)}">Fiche</button></div></div></article>`})():'';
  const others=res.filter((_,i)=>i!==ctx.pickIdx).slice(0,6);
  openDlg(n?`${n>1?n+' jeux':'1 jeu'} pour ${new Date().getHours()>=17?'ce soir':'jouer'}`:'Aucun jeu ne correspond',`<div class="db">
  <div class="row" style="gap:6px">${summary.map(s=>`<span class="tag">${esc(s)}</span>`).join('')}<button class="link" data-act="wizBack" style="font-size:14px">Modifier</button></div>
  ${n?hero:empty('Rien pour ces critères','Ajoute un joueur de moins, plus de temps ou un autre lieu.','<button class="btn sec" data-act="wizBack">Modifier les options</button>')}
  ${others.length?`<h3 style="font-size:16px;font-weight:800;color:var(--sub);margin:4px 0 0">Aussi possible</h3><div class="list">${others.map(r=>`<div class="li" style="cursor:default">${thumb(r.g)}<span class="lt"><b class="t1">${esc(r.g.name)}</b><span class="meta"><span>${esc(playersTxt(r.g))} joueurs${num(r.g.duration)?' · '+durTxt(r.g.duration):''}</span></span>${r.why.length?`<span class="t3" style="color:var(--acc)">${esc(r.why.slice(0,2).join(' · '))}</span>`:''}</span><button class="iconbtn" data-wplay="${esc(r.g.id)}" aria-label="Lancer ${esc(r.g.name)}" style="background:var(--soft);color:var(--ink)"><svg class="ico" aria-hidden="true"><use href="#i-play"/></svg></button></div>`).join('')}</div>`:''}
  </div>`,n>1?`<button class="btn sec" data-act="wizRandom"><svg class="ico" aria-hidden="true"><use href="#i-dice"/></svg>Laisser le hasard choisir</button>`:'',`<button class="iconbtn" data-act="wizBack" aria-label="Retour aux options">${ICON('left')}</button>`);
 }
 dlg.scrollTop=st;
}
function playWizard(){if(!S.games.length){location.hash='jeux';return toast('Ajoute d’abord un jeu')}ctx={kind:'wiz',step:1,np:2,who:['me'],place:'me',time:'any',moods:[],weight:'any',fresh:true,pickIdx:0,random:false};renderWiz();dlg.scrollTop=0}
let RET=null;
function launchGame(id){if(SH||draft()){closeDlg();toast('Une feuille est déjà en cours : termine-la d’abord');location.hash='feuille';return}UI.sg=id;UI.sp=[...ctx.who];{const g=gById(id),n=Math.max(ctx.np||0,ctx.who.length);UI.sx=g&&!okN(g,n)?(extFor(g,n)||[]):[]}closeDlg();if(startSheet())location.hash='feuille'}

