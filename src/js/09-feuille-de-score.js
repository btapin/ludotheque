/* ---------- feuille de score ---------- */
// Jeu de la feuille, avec les extensions choisies.
const sgG=()=>{const g=gById(UI.sg);UI.sx=arr(UI.sx).filter(i=>extsOf(g).some(e=>e.id===i));return effG(g,UI.sx)};
const gone=new Set();
let chronoIv=0;
const elapsed=()=>SH?num(SH.elapsed)+(SH.run?Date.now()-num(SH.run):0):0;
const clock=ms=>{const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):String(m))+':'+String(x).padStart(2,'0')};
function tickChrono(){const e=$('#chrono');if(!e||!SH){clearInterval(chronoIv);chronoIv=0;return}e.textContent=clock(elapsed())}
function pauseChrono(){if(SH&&SH.run){SH.elapsed=elapsed();SH.run=0;clearTimeout(dT);save('config','sheet',SH)}}
function dropDraft(){if(SH)gone.add(SH.id);const d=S.config.find(c=>c.id==='sheet');if(d)gone.add(String(d.id));S.config=S.config.filter(c=>c.id!=='sheet');clearTimeout(dT);SH=null;clearInterval(chronoIv);chronoIv=0}
function limitTxt(g){const pc=pcOf(g);if(isRun(pc))return `${pc[0]} à ${pc[pc.length-1]} joueurs`;if(pc.length)return joinOu(pc.map(String))+' joueurs';const a=num(g.minPlayers,1),b=num(g.maxPlayers,99);return a===b?`${a} joueur${a>1?'s':''}`:`${a} à ${b} joueurs`}
function renderSheet(){
 if(!SH){const d=draft();if(d)SH=adopt(d)}
 const back=`<a class="back" href="#parties" aria-label="Retour aux parties">${ICON('left')}</a>`;
 if(!SH){
  const g=sgG(),s=g?sheetOf(g):null,n=UI.sp.length;
  const ok=g&&okN(g,n)&&!(sheetOf(g).mode==='teams'&&n>=2&&stBad().length);
  main.innerHTML=appbar('Feuille de score','',back)+`<div class="stack">
   ${card('Jeu','La feuille reprend les lignes de score définies dans la fiche du jeu.',`<button class="pickbtn" data-act="pickSheetGame">${g?thumb(g,'xs')+`<span>${esc(g.name)}</span>`:'<span class="ph">Choisir un jeu…</span>'}<span class="sp"></span>${ICON('down')}</button>${g?`<p class="hint">${esc(SHM[s.mode])}${s.mode==='categories'&&s.rows.length?' : '+esc(s.rows.join(', ')):''}${s.lowerWins?' · le score le plus bas gagne':''}. <button class="link" data-act="editGame" data-id="${esc(g.id)}">Modifier la feuille</button></p>`:''}`)}
   ${g&&extsOf(g).length?card('Extensions','Coche celles que vous utilisez.',extChips(extsOf(g),UI.sx,'sx')):''}
   ${card('Joueurs',g?`${esc(g.name)} se joue ${pcOf(g).length&&!isRun(pcOf(g))?'à':'de'} ${esc(limitTxt(g)).replace(/^(\d+) à/,'$1 à')} · ${plural(n,'joueur')} choisi${n>1?'s':''}.`:'Touche les joueurs autour de la table.',`${g&&n&&!okN(g,n)&&n>=num(g.minPlayers,1)&&n<=num(g.maxPlayers,99)?`<p class="twarn">${ICON('spark')}<span>Pas de partie à ${n} : ${esc(g.name)} se joue à ${esc(limitTxt(g))}.</span></p>`:''}<div class="chips">${peopleIds().map(id=>{const on=UI.sp.includes(id),full=g&&!on&&(n>=num(g.maxPlayers,99)||(sheetOf(g).mode==='teams'&&modesOf(g).length>1&&stMode(g)==='duel'&&n>=2));return `<button type="button" class="chip pick" data-spick="${esc(id)}" aria-pressed="${on}"${full?' style="opacity:.45"':''}>${av(id,'sm')}${esc(pName(id))}</button>`}).join('')}</div>`)}
   ${g&&n>=2?firstCard(g):''}
   ${g&&s.mode==='teams'?stSetup():''}
   <button class="btn wide" data-act="startSheet"${ok?'':' style="opacity:.5"'}>${ICON('play')}Commencer la partie</button></div>`;
  return;
 }
 const g=gById(SH.gameId),lbl=SH.mode==='rounds'?'manche':'ligne',run=!!SH.run;
 main.dataset.sheet=SH.id;
 if(SH.mode==='teams'){main.innerHTML=appbar(esc(gName(SH.gameId)),SH.coop?'En coopération':SH.solo?(SH.players.length===2?'Un contre un':'Chacun pour soi'):'Équipes',back)+`<div class="sbar${run?'':' paused'}"><span class="tm" title="${run?'Chronomètre':'Chronomètre en pause'}">${ICON('clock')}<b id="chrono">${clock(elapsed())}</b></span><button class="btn ${run?'sec':''}" data-act="chrono">${run?'Pause':'Reprendre'}</button><button class="btn" data-act="finishSheet">Terminer</button></div>${turnBar()}${shDesc()}${teamsBoard()}<div style="text-align:center;margin-top:14px"><button class="btn ghost" data-act="abandonSheet" style="color:var(--danger)">Abandonner la feuille</button></div>`;if(!chronoIv)chronoIv=setInterval(tickChrono,1000);return}
 main.innerHTML=appbar(esc(gName(SH.gameId)),`${esc(SHM[SH.mode])} · ${SH.lowerWins?'le plus bas gagne':'le plus haut gagne'}`,back)+`
 <div class="sbar${run?'':' paused'}"><span class="tm" title="${run?'Chronomètre':'Chronomètre en pause'}">${ICON('clock')}<b id="chrono">${clock(elapsed())}</b></span><button class="btn ${run?'sec':''}" data-act="chrono">${run?'Pause':'Reprendre'}</button><button class="btn" data-act="finishSheet">Terminer</button></div>
 ${turnBar()}${shDesc()}<div class="sheetbox"><table class="sheet"><thead><tr data-dragbox="x" data-dragk="players"><th></th>${SH.players.map((id,j)=>`<th data-di="${j}" data-pid="${esc(id)}" data-drag title="Faire glisser pour changer l’ordre">${av(id,'sm')}${esc(pName(id))}<small class="rk" id="r-${esc(id)}"></small></th>`).join('')}</tr></thead>
 <tbody>${SH.rows.map((r,i)=>{const cf=SH.cfg||{},k=cf.cats&&cf.cats[i],meta=k?catMeta(k):'',box=k&&(k.kind==='check'||k.kind==='win');return `<tr${rowTint(k||{},i,cf)}><th><button type="button" class="rh rbtn" data-act="rowMenu" data-i="${i}" aria-label="Options de ${esc(r)}">${k?rowHead(k):''}<span class="rn">${esc(r)}</span>${k&&k.desc?'<span class="rinfo" aria-label="Explication disponible">i</span>':''}<span class="rdots">${ICON('more')}</span></button><small class="rm" id="rem-${i}">${esc(meta)}</small></th>${SH.players.map(id=>{const v=(SH.values[id]||[])[i];return `<td>${box?`<button type="button" class="ck" id="c-${esc(id)}-${i}" data-ck="${esc(id)}" data-i="${i}" aria-pressed="${isOn(v)}" aria-label="${esc(pName(id))}, ${esc(r)}"></button>`:`<input id="c-${esc(id)}-${i}" data-cell="${esc(id)}" data-i="${i}" ${kbdPref()?'inputmode="decimal"':'readonly inputmode="none"'} autocomplete="off" value="${esc(v??'')}" aria-label="${esc(pName(id))}, ${esc(r)}">`}</td>`}).join('')}</tr>`}).join('')}</tbody>
 <tfoot><tr><th>${SH.mode==='counter'?'Score':'Total'}</th>${SH.players.map(id=>`<td id="t-${esc(id)}">0</td>`).join('')}</tr></tfoot></table></div>
 <p class="hint shint" style="margin:8px 2px 0">Fais glisser un joueur pour changer l’ordre des colonnes.${kbdPref()?' <button class="link" data-act="usePad">Revenir au pavé de l’appli</button>':''}</p><p class="note" id="endb" hidden style="margin:12px 0 0"></p>
 <div class="actions" style="margin-top:14px">${SH.cfg&&SH.cfg.fixed||SH.mode==='counter'||SH.mode==='categories'&&SH.cfg&&SH.cfg.cats&&SH.cfg.cats.length?'':`<button class="btn sec" data-act="addRow">${ICON('plus')}${SH.mode==='rounds'?esc((SH.cfg&&SH.cfg.roundLabel)||'Manche')+' '+(SH.rows.length+1):'Ajouter une ligne'}</button>`}<button class="btn" data-act="finishSheet"${SH.cfg&&SH.cfg.fixed||SH.mode==='counter'?' style="grid-column:1/-1;width:100%"':''}>Terminer la partie</button></div>
 <div style="text-align:center;margin-top:10px"><button class="btn ghost" data-act="abandonSheet" style="color:var(--danger)">Abandonner la feuille</button></div>
 ${g?'':'<p class="hint">Le jeu de cette feuille a été supprimé.</p>'}`;
 updTotals();if(PAD)padPaint();
 if(!chronoIv)chronoIv=setInterval(tickChrono,1000);
}
function startSheet(){
 const g=sgG();if(!g){toast('Choisis un jeu');return false}
 const n=UI.sp.length,a=num(g.minPlayers,1),b=num(g.maxPlayers,99);
 if(!n){toast('Choisis les joueurs');return false}
 if(n<a){toast(`${g.name} se joue à ${a} minimum : ajoute ${a-n} joueur${a-n>1?'s':''}`);return false}
 if(n>b){toast(`${g.name} se joue à ${b} maximum : retire ${n-b} joueur${n-b>1?'s':''}`);return false}
 if(!okN(g,n)){toast(`${g.name} se joue à ${limitTxt(g)}`);return false}
 const s=sheetOf(g),lab=s.roundLabel;
 if(s.mode==='teams'){stFix();if(stBad().length){const m=stMode(g);toast(m==='team'?(stBad()[0]==='eq'?'Avec un nombre pair de joueurs, les équipes doivent être égales':`Équipes à revoir : ${tLimTxt(tLim(g))}`):`${MODEL[m]} se joue à ${joinOu(mNof(g,m).map(String))} joueurs`);return false}const used=new Set(UI.sp.map(id=>UI.stm[id]));if(used.size<2){toast('Il faut au moins deux équipes avec des joueurs');return false}
  SH={id:uid(),lid:uid(),gameId:g.id,exts:[...arr(UI.sx)],players:rotFirst([...UI.sp],UI.first),first:UI.sp.includes(UI.first)?UI.first:'',turn:0,rows:[],values:{},mode:'teams',solo:stSolo(g),coop:stMode(g)==='coop',lowerWins:false,teams:{...UI.stm},tN:UI.stN,cfg:{cats:[],turnSec:sheetOf(g).turnSec},startedAt:Date.now(),elapsed:0,run:Date.now()};save('config','sheet',SH);render(true);return true}
 const nR=s.perPlayer?s.perPlayer*UI.sp.length:s.maxRounds,rows=s.mode==='categories'&&s.cats.length?s.cats.map(c=>c.name):s.mode==='total'?['Score']:s.mode==='counter'?[s.start?lab+' 1':'Départ']:range(1,Math.max(1,nR||1)).map(i=>lab+' '+i);
 SH={id:uid(),lid:uid(),gameId:g.id,exts:[...arr(UI.sx)],players:rotFirst([...UI.sp],UI.first),first:UI.sp.includes(UI.first)?UI.first:'',turn:0,rows,values:{},mode:s.mode==='categories'&&!s.cats.length?'rounds':s.mode,lowerWins:s.lowerWins,cfg:{turnSec:s.turnSec,cats:s.mode==='categories'?s.cats:[],roundTotal:s.mode==='rounds'?s.roundTotal:0,endScore:s.endScore,autoLast:s.autoLast,roundLabel:lab,fixed:s.mode==='rounds'&&!!nR,start:s.mode==='counter'?s.start:0,elim:s.elim,lastOne:s.lastOne,color:s.color,stripes:s.stripes,tie:s.tie,tieDir:s.tieDir,desc:s.desc},startedAt:Date.now(),elapsed:0,run:Date.now()};
 save('config','sheet',SH);render(true);return true;
}
function finishSheet(skip){
 if(SH&&SH.mode==='teams'){recapRun=!!SH.run;return teamsFinish()}
 if(PAD){if(!padCommit())return;closePad()}
 if(!skip)recapRun=!!SH.run;
 pauseChrono();
 const t=totals(),any=SH.players.some(id=>(SH.values[id]||[]).some(v=>String(v).trim()!==''));
 if(any&&!skip){render(true);return showRecap()}
 const mins=Math.max(1,Math.round(elapsed()/60000));
 render(true);
 playForm({gameId:SH.gameId,date:today(),duration:mins<600?mins:'',timed:true,players:SH.players,winners:any?leaders(t):[],scores:any?t:{},mode:'comp',sheet:{rows:SH.rows,values:SH.values}},null,true);
}
let dT=0;
const saveDraft=()=>{clearTimeout(dT);dT=setTimeout(()=>{if(SH)save('config','sheet',SH)},700)};
function adopt(d){return{first:str(d.first,60),turn:num(d.turn),exts:arr(d.exts),lid:str(d.lid,60)||'s'+num(d.startedAt,Date.now()).toString(36),solo:!!d.solo,coop:!!d.coop,teams:Object.fromEntries(Object.entries(obj(d.teams)).map(([k,v])=>[k,String(v)])),tN:Math.min(d.solo?20:6,Math.max(2,num(d.tN,2))),id:str(d.id||uid(),60)||uid(),gameId:str(d.gameId,100),players:arr(d.players),rows:arr(d.rows).slice(0,60),values:Object.fromEntries(Object.entries(obj(d.values)).map(([k,v])=>[k,Array.isArray(v)?v.map(x=>str(x,12)):[]])),mode:SHM[d.mode]?d.mode:'rounds',lowerWins:!!d.lowerWins,cfg:(c=>({cats:Array.isArray(c.cats)?c.cats.filter(x=>x&&typeof x.name==='string').map(normCat):[],roundTotal:num(c.roundTotal),endScore:num(c.endScore),autoLast:c.autoLast!==false,roundLabel:str(c.roundLabel,20)||'Manche',fixed:!!c.fixed,start:num(c.start),elim:c.elim!==false,lastOne:c.lastOne!==false,color:str(c.color,10),stripes:!!c.stripes,tie:str(c.tie,24),tieDir:c.tieDir==='less'?'less':'more',desc:str(c.desc,300),turnSec:num(c.turnSec)}))(obj(d.cfg)),keep:Object.fromEntries(Object.entries(obj(d.keep)).filter(([,v])=>v===true)),startedAt:num(d.startedAt,Date.now()),elapsed:num(d.elapsed,0),run:d.run===undefined&&d.elapsed===undefined?num(d.startedAt,Date.now()):num(d.run,0)}}
const cellN=v=>{const n=Number(String(v??'').replace(',','.'));return Number.isFinite(n)?n:0};
const isOn=v=>{v=String(v??'').trim();return v!==''&&v!=='0'};
function catVal(k,v){if(!k)return cellN(v);if(k.kind==='check')return isOn(v)?k.pts:0;if(k.kind==='win'||!k.count)return 0;let x=cellN(v)*k.mul/k.div;if(k.div!==1||k.mul%1)x=k.rnd==='floor'?Math.floor(x+1e-9):k.rnd==='round'?Math.round(x):Math.round(x*100)/100;return (k.sign===0?1:k.sign)*x}
const totals=()=>Object.fromEntries(SH.players.map(id=>[id,(SH.mode==='counter'?num(SH.cfg&&SH.cfg.start):0)+(SH.values[id]||[]).reduce((s,v,i)=>s+catVal(SH.cfg&&SH.cfg.cats&&SH.cfg.cats[i],v),0)]));
const winBox=()=>{const cats=(SH.cfg&&SH.cfg.cats)||[];return SH.players.filter(id=>cats.some((k,i)=>k.kind==='win'&&isOn((SH.values[id]||[])[i])))};
function leaders(t){const ids=Object.keys(t);if(!ids.length)return[];const w=winBox();if(w.length)return w;const v=ids.map(k=>t[k]),b=SH.lowerWins?Math.min(...v):Math.max(...v);let l=ids.filter(k=>t[k]===b);const cf=SH.cfg||{},ti=(cf.cats||[]).findIndex(k=>cf.tie&&k.id===cf.tie);if(l.length>1&&ti>=0){const r=id=>cellN((SH.values[id]||[])[ti]),m=(cf.tieDir==='less'?Math.min:Math.max)(...l.map(r));l=l.filter(id=>r(id)===m)}return l}
const aAvoir=ids=>{const o=ids.filter(x=>x!=='me').map(pName),me=ids.includes('me');return me?(o.length?`${joinFr(o)} et toi avez`:'Tu as'):`${joinFr(o)} ${o.length>1?'ont':'a'}`};
const ctrOut=(id,t)=>{const cf=SH.cfg||{};return SH.mode==='counter'&&cf.elim!==false&&(SH.values[id]||[]).some(v=>String(v??'').trim()!=='')&&(t||totals())[id]<=0&&!(SH.keep||{})[id]};
function updTotals(){updTotals0();if(SH&&SH.mode==='counter')ctrUpd()}
function ctrUpd(){const t=totals(),cf=SH.cfg||{},out=SH.players.filter(id=>ctrOut(id,t));
 for(const id of SH.players){const o=out.includes(id),kept=t[id]<=0&&(SH.keep||{})[id]&&cf.elim!==false;document.querySelectorAll('[data-cell]').forEach(x=>{if(x.dataset.cell===id)x.closest('td').classList.toggle('out',o)});const th=document.querySelector(`th[data-pid="${CSS.escape(id)}"]`);if(th)th.classList.toggle('out',o);const e=document.getElementById('r-'+id);if(e&&(o||kept))e.innerHTML=`<b>${fmtN(t[id])}</b> · ${o?agr(id,'éliminé','éliminée','hors jeu'):'de retour'}${o?`<button type="button" class="rvb" data-act="revive" data-id="${esc(id)}">Réactiver</button>`:''}`}
 const eb=document.getElementById('endb');if(eb&&cf.elim!==false&&cf.lastOne!==false&&SH.players.length>1){const alive=SH.players.filter(id=>!out.includes(id));if(alive.length<=1){eb.hidden=false;eb.innerHTML=`<b>${alive.length?(alive[0]==='me'?agr('me','Tu es le dernier en jeu.','Tu es la dernière en jeu.','Il ne reste que toi en jeu.'):(n=>agr(alive[0],`${esc(n)} est le dernier en jeu.`,`${esc(n)} est la dernière en jeu.`,`Il ne reste ${/^[aeiouyàâäéèêëîïôöùûüœæh]/i.test(n)?'qu’':'que '}${esc(n)} en jeu.`))(pName(alive[0]))):'Plus personne n’est en jeu.'}</b> <button class="link" data-act="finishSheet">Voir le résultat</button>`}}}
function updTotals0(){if(!SH)return;const t=totals(),l=leaders(t),any=SH.players.some(id=>(SH.values[id]||[]).some(v=>String(v).trim()!==''));
 {const R=ranksOf(t);for(const id of SH.players){const e=document.getElementById('r-'+id);if(!e)continue;if(!any){e.textContent='';e.className='rk';continue}const r=R[id];e.innerHTML=`<b>${fmtN(t[id])}</b> · ${r===1?'1er':r+'e'}`;e.className='rk'+(r===1?' r1':'')}}for(const id of SH.players){const c=document.getElementById('t-'+id);if(c){c.textContent=fmtN(t[id]);c.classList.toggle('lead',any&&l.includes(id))}}
 const cf=SH.cfg||{};
 if(cf.roundTotal&&SH.mode==='rounds')SH.rows.forEach((_,i)=>{const e=document.getElementById('rem-'+i);if(!e)return;const vals=SH.players.map(id=>(SH.values[id]||[])[i]),filled=vals.filter(v=>String(v??'').trim()!=='').length,sum=vals.reduce((s,v)=>s+cellN(v),0),rem=cf.roundTotal-sum;e.className='rm'+(rem<0?' warn':filled&&rem===0?' ok':'');e.textContent=!filled?`${fmtN(cf.roundTotal)} à répartir`:rem===0?'complet':rem>0?`reste ${fmtN(rem)}`:`${fmtN(-rem)} de trop`});
 const eb=document.getElementById('endb');if(eb){const w=winBox(),hit=cf.endScore?SH.players.filter(id=>t[id]>=cf.endScore):[];eb.hidden=!hit.length&&!w.length;const allDone=cf.fixed&&SH.rows.every((_,k)=>SH.players.every(p=>String((SH.values[p]||[])[k]??'').trim()!==''));if(allDone&&!w.length&&!hit.length){eb.hidden=false;eb.innerHTML=`<b>Toutes les ${esc((cf.roundLabel||'manche').toLowerCase())}s sont jouées.</b> <button class="link" data-act="finishSheet">Voir le résultat</button>`}const ab=document.querySelector('[data-act=addRow]'),fb=document.querySelector('.actions [data-act=finishSheet]'),stop=!!(hit.length||w.length);if(ab){ab.hidden=stop;if(fb)fb.style.gridColumn=stop?'1/-1':''}if(w.length)eb.innerHTML=`<b>${esc(aAvoir(w))} coché une case de victoire.</b> Touche « Terminer la partie » pour l’enregistrer.`;else if(hit.length)eb.innerHTML=`<b>${esc(aAvoir(hit))} atteint ${fmtN(cf.endScore)} points.</b> La partie est terminée : touche « Terminer la partie ».`}}
async function aiFill(btn,exact){
 const name=(exact||$('#gname').value).trim(),box=$('#ai');if(!name){toast('Tape d’abord le nom du jeu');return}
 if(aiCtl)aiCtl.abort();aiCtl=new AbortController();const sig=aiCtl.signal;
 btn=btn||dlg.querySelector('[data-act=aiFill]');if(btn)btn.disabled=true;
 const t0=Date.now(),tick=()=>{if(!sig.aborted&&$('#ai')&&ctx.searching)box.innerHTML=`<p class="hint">Recherche de « ${esc(name)} »… ${Math.round((Date.now()-t0)/1000)} s</p>`};
 ctx.searching=true;tick();const iv=setInterval(tick,1000);
 if(!okPhoto(ctx.photo)&&!exact)findPhoto();
 const prompt=`Tu es une base de données de jeux de société. La personne cherche : "${name.slice(0,80)}".
Réponds uniquement avec un objet JSON : {"match": fiche du jeu de société publié le plus probable, ou null si aucun ne correspond, "others": jusqu'à 2 autres jeux qui pourraient correspondre, sous la forme [{"name": "...", "year": 2015}]}.
La fiche "match" a exactement ces clés : {"name": nom usuel en France, "year": année, "designer": auteur(s), "publisher": éditeur français si connu sinon éditeur d'origine, "minPlayers": entier, "maxPlayers": entier, "duration": durée typique en minutes au nombre minimum de joueurs, "durPer": minutes à ajouter par joueur supplémentaire si la boîte l'indique (sinon 0), "minAge": âge minimum indiqué sur la boîte, "complexity": entier de 1 (très simple) à 5 (expert), "types": 1 à 4 styles pris uniquement dans ${JSON.stringify(TYPES)}, "wikipedia": titre exact de l'article Wikipédia anglais du jeu s'il existe sinon null, "description": 2 phrases courtes en français, "sheet": {"mode": "categories" si la feuille de score officielle a des catégories, "rounds" si on compte manche par manche, "total" sinon, "rows": catégories de la feuille officielle en français (vide si mode n'est pas categories), "lowerWins": true seulement si le score le plus bas gagne}}.
Mets null pour toute valeur incertaine. Pas de texte hors du JSON.`;
 try{
  const r=obj(await ask.json(prompt,{signal:sig}));
  if(sig.aborted)return;
  const m=r.match&&typeof r.match==='object'&&typeof r.match.name==='string'?r.match:null;
  const others=(Array.isArray(r.others)?r.others:[]).filter(x=>x&&typeof x.name==='string').slice(0,2);
  ctx.searching=false;ctx.others=others;
  if(!m){box.innerHTML='<p class="hint">Aucun jeu trouvé avec ce nom. Vérifie l’orthographe ou remplis la fiche à la main.</p>';return}
  applyCand(m);
  box.innerHTML=`<p class="hint">Fiche remplie en ${Math.max(1,Math.round((Date.now()-t0)/1000))} s avec l’IA Gemini : vérifie les infos avant d’enregistrer.</p>${others.length?`<p class="hint">Ce n’est pas le bon jeu ?</p><div class="chips">${others.map((o,i)=>`<button type="button" class="chip" data-other="${i}">${esc(str(o.name,80))}${num(o.year)?' ('+num(o.year)+')':''}</button>`).join('')}</div>`:''}`;
 }catch(e){
  ctx.searching=false;
  if(e&&e.code==='cancelled')return;
  const M={offline:'Pas de connexion : la recherche automatique a besoin d’internet.',network:'Gemini n’a pas répondu à temps. Réessaie : la prochaine recherche utilisera un autre modèle.',rate_limited:'Limite gratuite atteinte pour le moment : réessaie dans une minute.',no_credits:'La recherche automatique est en pause : le crédit Gemini du projet est épuisé. L’administrateur doit le recharger dans Google AI Studio. En attendant, remplis la fiche à la main.',not_enabled:'La recherche automatique n’est pas encore activée dans Firebase (guide, étape 8).',app_check:'Firebase bloque la recherche à cause d’App Check (guide, étape 8).',model:'Aucun modèle Gemini gratuit n’a répondu. Vérifie l’étape 8 du guide.'};
  box.innerHTML=`<p class="hint">${M[e&&e.code]||'La recherche n’a pas abouti. Réessaie ou remplis la fiche à la main.'}</p>${e&&e.message?`<details><summary class="hint">Détail de l’erreur${e.model?' ('+esc(e.model)+')':''}</summary><code>${esc(e.message)}</code></details>`:''}`;
 }finally{clearInterval(iv);if(btn&&btn.isConnected)btn.disabled=false;if(aiCtl&&aiCtl.signal===sig)aiCtl=null}
}
function gPhotoZone(){const p=okPhoto(ctx.photo);return `<div class="phrow"><div class="phbox">${p?`<img src="${esc(p)}" alt="">`:'Pas de photo'}</div><div class="row"><label class="btn sec filebtn">Prendre ou choisir<input type="file" accept="image/*" id="gfile" aria-label="Prendre ou choisir une photo"></label><button type="button" class="btn sec" data-act="findPhoto">Chercher sur internet</button>${p?'<button type="button" class="link" data-act="noPhoto">Retirer</button>':''}</div></div>`}
const refreshGPhoto=()=>{const z=$('#gph');if(z)z.innerHTML=gPhotoZone()};
async function findPhoto(){
 const name=($('#gname')||{}).value?.trim(),box=$('#phpicks');if(!box)return;if(!name){toast('Tape d’abord le nom du jeu');return}
 if(!navigator.onLine){box.innerHTML='<p class="hint">Pas de connexion : la recherche de photo a besoin d’internet.</p>';return}
 box.innerHTML='<p class="hint">Recherche de photos…</p>';
 const list=await wikiImages(name,ctx.wiki);if(!$('#phpicks'))return;
 ctx.phc=list;
 box.innerHTML=list.length?`<p class="hint">Touche la bonne photo. Images issues de Wikipédia.</p><div class="picks">${list.map((x,i)=>`<button type="button" class="phpick" data-ph="${i}" title="${esc(x.title)}" aria-label="${esc(x.title)}"><img src="${esc(x.src)}" alt="" loading="lazy"></button>`).join('')}</div>`:`<p class="hint">Aucune photo de ce jeu sur Wikipédia. Cherche la boîte sur Google Images, enregistre l’image dans ta galerie, puis ajoute-la avec « Prendre ou choisir ». Tu peux aussi photographier ta boîte.</p><div><a class="btn sec" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(name+' jeu de société boîte')}" target="_blank" rel="noopener">Ouvrir Google Images</a></div>`;
}
function applyCand(c){
 const f=$('#gf');if(!f)return;const set=(n,v)=>{if(v!==''&&v!==null&&v!==undefined)f.elements[n].value=v};
 set('name',str(c.name,80));
 ['minPlayers','maxPlayers','duration','durPer','minAge','year'].forEach(k=>{const v=Math.round(num(c[k]));if(v>0)set(k,v)});
 set('designer',str(c.designer,120));set('publisher',str(c.publisher,120));set('description',str(c.description,800));
 const cx=Math.round(num(c.complexity));if(cx>=1&&cx<=5){ctx.cx=cx;f.querySelectorAll('[data-cx]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cx===cx))}
 const tt=arr(c.types).map(t=>t.slice(0,30)).slice(0,6);
 if(tt.length){const wrap=$('#gtypes');wrap.querySelectorAll('[data-tg]').forEach(b=>b.setAttribute('aria-pressed','false'));for(const t of tt){let b=[...wrap.querySelectorAll('[data-tg]')].find(x=>x.dataset.tg.toLowerCase()===t.toLowerCase());if(!b){b=document.createElement('button');b.type='button';b.className='chip';b.dataset.tg=t;b.textContent=t;wrap.append(b)}b.setAttribute('aria-pressed','true')}}
 const s=obj(c.sheet);if(SHM[s.mode]){ctx.sheet=sheetOf({sheet:s});const z=$('#shsum');if(z)z.innerHTML=sheetSummary(ctx.sheet)}
 const w=str(c.wikipedia,120);
 if(w&&w!==ctx.wiki){ctx.wiki=w;if(!okPhoto(ctx.photo)&&!(ctx.phc||[]).length)findPhoto()}
}
function setMode(m){ctx.sheetMode=m;dlg.querySelectorAll('[data-sm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sm===m));const w=$('#rowsWrap');if(w)w.hidden=m!=='categories'}
const avSugg=()=>Array.from({length:12},()=>avRand());
function avPreview(){return ctx.mode==='photo'&&okPhoto(ctx.photo)?`<span class="av xl"><img src="${esc(ctx.photo)}" alt=""></span>`:`<span class="av xl">${avSVG(ctx.avatar)}</span>`}
function avZone(){
 if(ctx.mode==='photo')return `<div class="row"><label class="btn sec filebtn">${okPhoto(ctx.photo)?'Changer la photo':'Prendre ou choisir une photo'}<input type="file" accept="image/*" id="ffile" aria-label="Prendre ou choisir une photo"></label>${okPhoto(ctx.photo)?'<button type="button" class="link" data-act="noFPhoto">Retirer la photo</button>':''}</div><p class="hint">La photo est recadrée en carré et enregistrée en petite taille.</p>`;
 const a=avNorm(ctx.avatar);
 return `<p class="hint">Choisis un personnage, puis ajuste les détails.</p>
 <div class="avgrid">${ctx.sugg.map((x,i)=>`<button type="button" class="avopt" data-avs="${i}" aria-label="Personnage ${i+1}">${avSVG(x)}</button>`).join('')}</div>
 <div><button type="button" class="btn sec" data-act="avMore">Autres personnages</button></div>
 <div class="steps">${Object.keys(AVO).map(k=>`<div class="step"><button type="button" data-avk="${k}" data-d="-1" aria-label="${AVO[k][0]} : précédent">‹</button><span>${AVO[k][0]}<b>${AVN[k]?AVN[k][a[k]]:`<i style="background:${{s:SKIN,hc:HAIRC,sc:SHIRT,bg:BGS}[k][a[k]]}"></i>${a[k]+1} / ${AVO[k][1]}`}</b></span><button type="button" data-avk="${k}" data-d="1" aria-label="${AVO[k][0]} : suivant">›</button></div>`).join('')}</div>`;
}
const refreshAv=(zone=true)=>{const p=$('#avprev');if(p)p.innerHTML=avPreview();const z=$('#avzone');if(z&&zone)z.innerHTML=avZone()};

/* ---------- panneaux ---------- */
const show=d=>{if(!d.open){d.showModal?d.showModal():d.setAttribute('open','')}};
function openDlg(title,body,foot,headExtra){dlg.innerHTML=`<div class="dh"><h2>${esc(title)}</h2>${headExtra||''}<button class="x" data-act="close" aria-label="Fermer">${ICON('x')}</button></div>${body}${foot?`<div class="df">${foot}</div>`:''}`;show(dlg);dlg.scrollTop=0}
const closeDlg=()=>{if(aiCtl){aiCtl.abort();aiCtl=null}if(dlg.open){dlg.close?dlg.close():dlg.removeAttribute('open')}};
const closePk=()=>{if(typeof PKS!=='undefined')PKS.length=0;if(pkd.open){pkd.close?pkd.close():pkd.removeAttribute('open')}};
function openPicker(title,opts,val,cb){
 pkCb=cb;pkOpts=opts;
 pkd.innerHTML=`<div class="dh"><h2>${esc(title)}</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div>${opts.length>7?`<div class="pks"><label class="search">${ICON('search')}<input id="pks" placeholder="Rechercher" autocomplete="off" aria-label="Rechercher"></label></div>`:''}<div class="plist list">${opts.map((o,i)=>`<button type="button" class="li opt" data-opt="${i}" data-lbl="${esc(normTxt(o.label))}">${o.icon||''}<span class="lt"><b class="t1" style="font-size:16px">${esc(o.label)}</b>${o.sub?`<span class="t3">${esc(o.sub)}</span>`:''}</span>${String(o.v)===String(val)?ICON('check'):''}</button>`).join('')}</div>`;
 show(pkd);pkd.scrollTop=0;
}
const gameOpts=(withAll)=>[...(withAll?[{v:'',label:'Tous les jeux'}]:[]),...S.games.slice().sort(byName).map(g=>({v:g.id,label:String(g.name),sub:mineOnly(owners(g))?'':ownTxt(owners(g)),icon:thumb(g,'xs')}))];
const personOpts=(ids,extra)=>[...(extra||[]),...ids.map(id=>({v:id,label:pName(id)+(id==='me'?' (toi)':''),icon:av(id,'md')}))];
const typeChips=(list,on)=>list.map(t=>`<button type="button" class="chip" data-tg="${esc(t)}" aria-pressed="${on.includes(t)}">${esc(t)}</button>`).join('');
const stepper=(name,val,step,label)=>`<label class="f">${label}<div class="stp" data-step="${step||1}"><button type="button" data-stp="-1" aria-label="${label} : moins">−</button><input name="${name}" inputmode="numeric" autocomplete="off" value="${num(val)||''}" aria-label="${label}"><button type="button" data-stp="1" aria-label="${label} : plus">+</button></div></label>`;
const switchRow=(key,on,label)=>`<div class="switchrow"><button type="button" class="switch" role="switch" data-sw="${key}" aria-checked="${!!on}" aria-label="${esc(label)}"></button><span>${esc(label)}</span></div>`;
function setSwitch(key,on){ctx[key]=!!on;const b=(pkd.open&&pkd.querySelector(`[data-sw="${key}"]`))||dlg.querySelector(`[data-sw="${key}"]`);if(b)b.setAttribute('aria-checked',!!on)}


/* ---------- premier joueur et minuteur de tour ---------- */
function firstCard(g){if(!UI.sp.includes(UI.first))UI.first='';const r=sheetOf(gById(UI.sg)).first;
 return card('Qui commence ?',r?`Règle du jeu : ${r}`:'Choisis le premier joueur, ou laisse le hasard décider.',`<div class="chips" id="fpz">${UI.sp.map(id=>`<button type="button" class="chip pick" data-fp="${esc(id)}" aria-pressed="${UI.first===id}">${av(id,'sm')}${esc(pName(id))}</button>`).join('')}</div><button type="button" class="btn sec" data-act="drawFirst">${ICON('dice')}Tirer au sort</button>`)}
function drawFirst(btn){const ch=[...document.querySelectorAll('#fpz [data-fp]')];if(ch.length<2)return;btn.disabled=true;
 const win=Math.floor(Math.random()*ch.length);let k=0,steps=ch.length*3+win,delay=60;
 const tick=()=>{ch.forEach((c,i)=>c.setAttribute('aria-pressed',i===k%ch.length));if(k>=steps){UI.first=ch[win].dataset.fp;if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){};toast(`${UI.first==='me'?'Tu commences':pName(UI.first)+' commence'} !`);return setTimeout(()=>render(true),500)}k++;delay*=1.09;setTimeout(tick,delay)};tick()}
// Ordre des colonnes : le premier joueur en tête.
const rotFirst=(pl,f)=>{const i=pl.indexOf(f);return i>0?[...pl.slice(i),...pl.slice(0,i)]:pl};
let TT={lid:'',left:0,run:false,end:0,iv:0,over:false};
function ttSync(){const sec=num(SH&&SH.cfg&&SH.cfg.turnSec);if(!SH||!sec)return 0;if(TT.lid!==SH.lid){clearInterval(TT.iv);TT={lid:SH.lid,left:sec*1000,run:false,end:0,iv:0,over:false}}return sec}
const ttLeft=()=>TT.run?Math.max(0,TT.end-Date.now()):TT.left;
function ttTick(){const e=$('#ttime');if(!e||!SH){clearInterval(TT.iv);TT.iv=0;return}const l=ttLeft();e.textContent=clock(Math.ceil(l/1000)*1000);
 const bar=$('#tbar');if(bar)bar.style.width=(l/(num(SH.cfg.turnSec)*1000)*100).toFixed(1)+'%';
 if(TT.run&&l<=0){TT.run=false;TT.left=0;TT.over=true;clearInterval(TT.iv);TT.iv=0;ttAlarm();render(true)}}
function ttAlarm(){try{if(navigator.vibrate)navigator.vibrate([400,150,400,150,400])}catch(e){}
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const a=new A();[0,.35,.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.setValueAtTime(.0001,a.currentTime+t);g.gain.exponentialRampToValueAtTime(.4,a.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t+.28);o.connect(g).connect(a.destination);o.start(a.currentTime+t);o.stop(a.currentTime+t+.3)});setTimeout(()=>a.close(),1500)}catch(e){}}
function turnBar(){const sec=ttSync(),pl=SH.players,cur=pl[num(SH.turn)%pl.length]||pl[0];
 if(!sec){const vals=Object.values(SH.values||{}).some(v=>arr(v).some(x=>String(x).trim()));return SH.first&&!vals?`<p class="note fstn">${av(SH.first,'sm')}<span><b>${esc(SH.first==='me'?'Tu commences':pName(SH.first)+' commence')}</b></span></p>`:''}
 if(!TT.iv&&TT.run)TT.iv=setInterval(ttTick,250);
 const l=ttLeft();
 return `<div class="tturn${TT.over?' over':''}${TT.run?' on':''}"><div class="tth">${av(cur,'md')}<span class="lt"><span class="t3">${TT.over?'Temps écoulé !':'À toi de jouer'}</span><b class="t1">${esc(cur==='me'?'Toi':pName(cur))}</b></span><b class="tt" id="ttime">${clock(Math.ceil(l/1000)*1000)}</b></div><div class="ttrack"><i id="tbar" style="width:${(l/(sec*1000)*100).toFixed(1)}%"></i></div><div class="row" style="gap:8px"><button class="btn ${TT.run?'sec':''}" data-act="ttGo">${TT.run?'Pause':TT.left<sec*1000&&!TT.over?'Reprendre':'Lancer le minuteur'}</button><button class="btn sec" data-act="ttNext">Joueur suivant ${ICON('chev')}</button></div></div>`}
