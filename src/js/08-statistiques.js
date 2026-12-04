/* ---------- statistiques ---------- */
const STABS=[['over','Résumé'],['games','Jeux'],['rivals','Rivalités'],['records','Records']];
const whoName=id=>id==='me'?'toi':pName(id);
const deWho=id=>{const n=whoName(id);return (/^[aeiouyàâäéèêëîïôöùûüœæh]/i.test(n)?'d’':'de ')+n};
const whoCap=id=>id==='me'?'Toi':pName(id);
// Styles de jeux gagnés : taux de victoire par style, en liste ou en radar
function typeWins(P,who){const m={};P.forEach(p=>{if(p.mode==='coop'||!players(p).includes(who))return;const g=gById(p.gameId),w=winners(p).includes(who);arr(g&&g.types).forEach(t=>{if(t==='Coopératif')return;const x=m[t]||(m[t]={n:0,w:0,ps:[]});x.n++;if(w)x.w++;x.ps.push(p)})});return Object.entries(m).sort((a,b)=>b[1].n-a[1].n)}
function radarSVG(rows){const n=rows.length,W=320,H=280,cx=W/2,cy=H/2+4,R=92,ang=i=>-Math.PI/2+i*2*Math.PI/n,pt=(i,r)=>[cx+Math.cos(ang(i))*r,cy+Math.sin(ang(i))*r];
 const ring=f=>`<polygon points="${rows.map((_,i)=>pt(i,R*f).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--line)" stroke-width="1"/>`;
 const poly=rows.map(([,x],i)=>pt(i,R*Math.max(.02,x.w/x.n)).map(v=>v.toFixed(1)).join(',')).join(' ');
 return `<svg viewBox="0 0 ${W} ${H}" class="radar" role="img" aria-label="Taux de victoire par style de jeu">${[.25,.5,.75,1].map(ring).join('')}${rows.map((_,i)=>{const[x,y]=pt(i,R);return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`}).join('')}
 <text x="${cx+4}" y="${(cy-R/2+4).toFixed(1)}" class="rtick">50 %</text><text x="${cx+4}" y="${(cy-R+4).toFixed(1)}" class="rtick">100 %</text>
 <polygon points="${poly}" fill="color-mix(in srgb,var(--acc) 22%,transparent)" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round"/>
 ${rows.map(([t,x],i)=>{const[px,py]=pt(i,R*Math.max(.02,x.w/x.n)),[lx,ly]=pt(i,R+16),a=Math.cos(ang(i));return `<g class="rpt"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="var(--acc)" stroke="var(--card)" stroke-width="2"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="14" fill="transparent"><title>${esc(t)} : ${pct(x.w,x.n)} (${x.tip||`${x.w} sur ${x.n}`})</title></circle><text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" text-anchor="${a>.3?'start':a<-.3?'end':'middle'}" class="rlab">${esc(t.length>14?t.slice(0,13)+'…':t)}</text></g>`}).join('')}</svg>`}
// Caractéristiques des jeux gagnés : chaque partie compte selon le niveau du critère dans le jeu
// (niveau 1 = ne compte pas, niveau 5 = compte entièrement). Un axe « Chance » élevé veut dire qu'on gagne souvent aux jeux de hasard.
function critWins(P,who){const m={};P.forEach(p=>{if(p.mode==='coop'||!players(p).includes(who))return;const g=gById(p.gameId);if(!g)return;const won=winners(p).includes(who);
 critOf(g).forEach(k=>{const v=Math.round(gzVal(g,k));if(!v)return;const f=(v-1)/4,x=m[k]||(m[k]={n:0,w:0,cnt:0,ps:[]});x.n+=f;if(won)x.w+=f;if(v>=4){x.cnt++;x.ps.push(p)}})});
 return GZ.filter(([k])=>m[k]&&m[k].n>=1.5).map(([k,lab])=>{const x=m[k];return[lab,{...x,tip:`${plural(x.cnt,'partie')} à un jeu très marqué`}]})}
function critCard(P,who){const rows=critWins(P,who);if(!rows.length)return '';const view=UI.cview==='list'||rows.length<3?'list':'radar';
 const srt=rows.slice().sort((a,b)=>b[1].w/b[1].n-a[1].w/a[1].n),top=srt[0],low=srt[srt.length-1];
 const sub=`Taux de victoire selon les caractéristiques des jeux : plus un jeu est marqué par un critère (stratégie, chance…), plus la partie compte.${top&&srt.length>1?` Point fort : ${top[0].toLowerCase()} (${pct(top[1].w,top[1].n)}). Point faible : ${low[0].toLowerCase()} (${pct(low[1].w,low[1].n)}).`:''}`;
 const list=`<div class="list tlist">${rows.map(([t,x])=>`<button type="button" class="li" data-det="${det(t+' · jeux très marqués',dPlays(x.ps,'Aucune partie à un jeu très marqué par ce critère.'))}"><span class="lt"><b class="t1">${esc(t)}</b><span class="t3">${esc(x.tip)}</span></span><span class="tbar"><i style="width:${(x.w/x.n*100).toFixed(0)}%"></i></span><b class="tpct">${pct(x.w,x.n)}</b></button>`).join('')}</div>`;
 return card(who==='me'?'Là où tu es le plus à l’aise':'Là où '+esc(whoName(who))+' est le plus à l’aise',sub,`${rows.length>=3?seg('cview',[['radar','Radar'],['list','Liste']],view):''}${view==='radar'?`<div class="rwrap">${radarSVG(rows)}</div>`:list}`)}
function typeCard(P,who){const rows=typeWins(P,who);if(!rows.length)return '';const view=UI.tview==='list'||rows.length<3?'list':'radar',top=rows.filter(([,x])=>x.n>=2).sort((a,b)=>b[1].w/b[1].n-a[1].w/a[1].n||b[1].n-a[1].n)[0];
 const sub=`Taux de victoire par style de jeu, sur les parties compétitives.${top?` Point fort : ${top[0]} (${pct(top[1].w,top[1].n)}).`:''}`;
 const list=`<div class="list tlist">${rows.map(([t,x])=>`<button type="button" class="li" data-det="${det(t+' · '+(who==='me'?'tes':'ses')+' parties',dPlays(x.ps))}"><span class="lt"><b class="t1">${esc(t)}</b><span class="t3">${plural(x.w,'victoire')} sur ${plural(x.n,'partie')}</span></span><span class="tbar"><i style="width:${(x.w/x.n*100).toFixed(0)}%"></i></span><b class="tpct">${pct(x.w,x.n)}</b></button>`).join('')}</div>`;
 return card(who==='me'?'Les styles qui te réussissent':'Les styles qui '+agr(who,'lui','lui','lui')+' réussissent',sub,`${rows.length>=3?seg('tview',[['radar','Radar'],['list','Liste']],view):''}${view==='radar'?`<div class="rwrap">${radarSVG(rows.slice(0,8))}</div>${rows.length>8?'<p class="hint">Le radar montre les 8 styles les plus joués ; la liste les montre tous.</p>':''}`:list}`)}
function streaks(list,who){const comp=list.filter(p=>p.mode!=='coop'&&players(p).includes(who)).sort((a,b)=>-byDate(a,b));let best=0,cur=0,run=[],bestRun=[];for(const p of comp){if(winners(p).includes(who)){cur++;run.push(p);if(cur>best){best=cur;bestRun=run.slice()}}else{cur=0;run=[]}}return{best,cur,curRun:run,bestRun}}
function versus(list,who){const m={};list.forEach(p=>{if(p.mode==='coop'||!players(p).includes(who))return;const ws=winners(p);players(p).forEach(o=>{if(o===who)return;const x=m[o]||(m[o]={n:0,me:0,them:0});x.n++;const wm=ws.includes(who),wo=ws.includes(o);if(wm&&!wo)x.me++;else if(wo&&!wm)x.them++})});return m}
// Classement Elo : chaque partie compétitive compare les joueurs deux à deux.
// Un gagnant bat un perdant ; entre perdants, le meilleur score l'emporte s'il est noté. Départ à 1000 points.
function elo(list){const R={},N={},hist={};const get=id=>R[id]??1000;
 list.filter(p=>p.mode!=='coop'&&players(p).length>1).sort((a,b)=>-byDate(a,b)).forEach(p=>{
  const pl=players(p),ws=winners(p),sc=obj(p.scores),lw=sheetOf(gById(p.gameId)).lowerWins,K=32/(pl.length-1),d={};
  for(let i=0;i<pl.length;i++)for(let j=i+1;j<pl.length;j++){const a=pl[i],b=pl[j],wa=ws.includes(a),wb=ws.includes(b);let s;
   if(wa!==wb)s=wa?1:0;else if(wa)s=.5;else{const x=num(sc[a],NaN),y=num(sc[b],NaN);if(!Number.isFinite(x)||!Number.isFinite(y))continue;s=x===y?.5:(lw?x<y:x>y)?1:0}
   const e=1/(1+10**((get(b)-get(a))/400));d[a]=(d[a]||0)+K*(s-e);d[b]=(d[b]||0)-K*(s-e)}
  Object.entries(d).forEach(([id,v])=>{R[id]=get(id)+v;N[id]=(N[id]||0)+1;(hist[id]=hist[id]||[]).push(Math.round(R[id]))})});
 return Object.keys(R).map(id=>({id,r:Math.round(R[id]),n:N[id],h:hist[id]})).sort((a,b)=>b.r-a.r||b.n-a.n)}
const eloTrend=h=>{if(h.length<2)return '';const d=h[h.length-1]-h[Math.max(0,h.length-6)];return d?`<span class="t3" style="color:${d>0?'var(--ok,#23895f)':'var(--danger)'}">${d>0?'▲ +':'▼ '}${d}</span>`:''};
function eloList(rows,sub){return rows.length?`<div>${rows.map((x,i)=>`<button class="li" data-f="${esc(x.id)}" style="padding:10px 0;border-top:${i?'1px solid var(--line)':'0'}"><span class="rank${i===0?' r1':''}">${i+1}</span>${av(x.id,'md')}<span class="lt"><b class="t1" style="font-size:16px">${esc(whoCap(x.id))}</b><span class="t3">${sub(x)}</span></span><span style="display:flex;flex-direction:column;align-items:flex-end"><b class="pctv">${x.r}</b>${eloTrend(x.h)}</span></button>`).join('')}</div>`:'<p class="hint">Aucune partie compétitive sur la période.</p>'}
function durStats(gid){const ps=S.plays.filter(p=>p.gameId===gid&&num(p.duration)>0);const by={};ps.forEach(p=>{const n=players(p).length;(by[n]=by[n]||[]).push(num(p.duration))});const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;return{n:ps.length,avg:ps.length?avg(ps.map(p=>num(p.duration))):0,by:Object.fromEntries(Object.entries(by).map(([k,a])=>[k,{n:a.length,avg:avg(a)}]))}}
function estDur(g,n){const d=durStats(g.id);if(d.by[n])return Math.round(d.by[n].avg);if(num(g.durPer)&&num(g.duration))return boxDur(g,n);if(d.n)return Math.round(d.avg);return boxDur(g,n)}
/* ---------- période unique : mois, année ou tout ---------- */
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const deMois=m=>(/^[ao]/.test(m)?'d’':'de ')+m;
const cap1=t=>t[0].toUpperCase()+t.slice(1);
// Mois par défaut : le mois dernier pendant la première semaine, sinon le mois en cours.
function bilanDef(){const n=new Date(),d=n.getDate()<=7?new Date(n.getFullYear(),n.getMonth()-1,1):n;return iso(d).slice(0,7)}
const bilanLab=k=>k.length===4?k:cap1(MOIS[+k.slice(5)-1])+' '+k.slice(0,4);
const bilanShift=(k,s)=>{if(k.length===4)return String(+k+s);const d=new Date(+k.slice(0,4),+k.slice(5)-1+s,1);return iso(d).slice(0,7)};
function stPeriod(){let k=['m','y','all'].includes(UI.pk)?UI.pk:'m',v=String(UI.pv||'');
 if(k==='m'&&!/^\d{4}-\d{2}$/.test(v))v=bilanDef();if(k==='y'&&!/^\d{4}$/.test(v))v=String(new Date().getFullYear());UI.pk=k;UI.pv=v;
 const prev=k==='all'?'':bilanShift(v,-1);
 return{k,v,lab:k==='all'?'Depuis le début':bilanLab(v),prev,prevLab:k==='m'?MOIS[+prev.slice(5)-1]:prev,has:p=>k==='all'||String(p.date).startsWith(v),last:k!=='all'&&v>=iso(new Date()).slice(0,v.length)}}
const inSpl=p=>!UI.spl||players(p).includes(UI.spl);
// Une partie est une découverte si c'est la toute première à ce jeu.
const first_=p=>!S.plays.some(q=>q.gameId===p.gameId&&(String(q.date)<String(p.date)||(q.date===p.date&&num(q.createdAt)<num(p.createdAt))));
// Rappel sur l'accueil : bilan du mois dernier (1re semaine) et de l'année passée (en janvier).
function bilanCard(){const n=new Date();let k='';
 if(n.getMonth()===0&&n.getDate()<=15)k=String(n.getFullYear()-1);else if(n.getDate()<=7)k=iso(new Date(n.getFullYear(),n.getMonth()-1,1)).slice(0,7);
 if(!k)return '';let seen='';try{seen=localStorage.getItem('ludo-bilan')||''}catch(e){}if(seen===k)return '';
 const P=S.plays.filter(p=>String(p.date).startsWith(k));if(P.length<2)return '';
 const g=new Set(P.map(p=>p.gameId)).size;
 return `<div class="banner bcard"><span class="ri">${ICON('chart')}</span><button class="lt" data-act="bilanGo" data-k="${k}" style="all:unset;cursor:pointer;flex:1;display:flex;flex-direction:column"><b class="t1">${k.length===4?'Ton année '+k+' en jeux':'Ton bilan '+deMois(MOIS[+k.slice(5)-1])+' est prêt'}</b><span class="t3" style="color:var(--sub)">${plural(P.length,'partie')} · ${plural(g,'jeu','jeux')} · touche pour le voir</span></button><button class="iconbtn" data-act="bilanHide" data-k="${k}" aria-label="Masquer">${ICON('x')}</button></div>`}

function renderStats(){
 const head=appbar('Statistiques');
 if(!S.plays.length){main.innerHTML=head+empty('Pas encore de statistiques','Note quelques parties : tu verras ici tes jeux préférés, le classement de tes amis, vos duels et vos records.',S.games.length?'<button class="btn" data-act="play">Jouer</button>':'');return}
 if(UI.spl&&UI.spl!=='me'&&!fr(UI.spl))UI.spl='';
 if(!STABS.some(([k])=>k===UI.stab))UI.stab=UI.stab==='people'?'rivals':UI.stab==='time'?'games':'over';
 const per=stPeriod(),P=S.plays.filter(p=>per.has(p)&&inSpl(p)),who=UI.spl||'me';
 const top=`<div class="stop">
 <button class="pill" data-act="pickStatsPlayer">${UI.spl?av(UI.spl,'sm'):ICON('users')}<b>${esc(UI.spl?whoCap(UI.spl):'Tout le monde')}</b>${ICON('down')}</button>
 <div class="sper">${seg('pk',[['m','Mois'],['y','Année'],['all','Tout']],per.k)}${per.k==='all'?`<b class="splab">Depuis le début</b>`:`<div class="sstep"><button class="iconbtn" data-act="perStep" data-k="-1" aria-label="Période précédente">${ICON('left')}</button><b>${esc(per.lab)}</b><button class="iconbtn" data-act="perStep" data-k="1" aria-label="Période suivante"${per.last?' disabled':''}>${ICON('chev')}</button></div>`}</div>
 <nav class="stabs" aria-label="Sections">${STABS.map(([k,t])=>`<button type="button" data-stab="${k}" aria-pressed="${UI.stab===k}">${t}</button>`).join('')}</nav></div>`;
 if(!P.length){main.innerHTML=head+top+empty('Aucune partie',`Rien ${per.k==='all'?'pour l’instant':per.k==='y'?'en '+per.v:'en '+esc(per.lab.toLowerCase())}${UI.spl?' pour '+esc(whoName(UI.spl)):''}. Change de période ou de joueur.`);return}
 const F={over:statsOver,games:statsGames,rivals:statsPeople,records:statsRecords};
 main.innerHTML=head+top+`<div class="stack" style="margin-top:14px">${F[UI.stab](P,who,per)}</div>`;
}
const stLine=(ic,label,val,sub,dk)=>`<${dk?`button type="button" data-det="${dk}"`:'div'} class="rec">${`<span class="ri">${ic}</span>`}<span class="lt"><span class="t3">${label}</span><b class="t1" style="font-size:16px">${val}</b></span>${sub?`<span class="t3" style="text-align:right">${sub}</span>`:''}</${dk?'button':'div'}>`;
const modeOf=p=>p.mode==='coop'?'coop':p.mode==='team'||Object.keys(obj(p.teams)).length?'team':players(p).length===2?'duel':'solo';

/* ---------- Résumé ---------- */
function statsOver(P,who,per){
 const ps=pStats(P),me=ps[who];
 const prev=per.prev?S.plays.filter(p=>String(p.date).startsWith(per.prev)&&inSpl(p)):null,diff=prev?P.length-prev.length:0;
 const mins=P.reduce((s,p)=>s+num(p.duration),0),timed=P.filter(p=>num(p.duration)>0).length;
 const games=new Set(P.map(p=>p.gameId)).size,fresh=P.filter(first_),days=new Set(P.map(p=>p.date)).size;
 const tiles=`<div class="tiles tt">${tile('Parties',P.length,prev?(diff?`${diff>0?'+':''}${diff} par rapport à ${esc(per.prevLab)}`:'autant qu’en '+esc(per.prevLab)):plural(days,'jour')+' de jeu','',det('Parties',dPlays(P)))}${tile(who==='me'?'Tes victoires':'Victoires',me?me.wc:0,me&&me.nc?pct(me.wc,me.nc)+' des parties':'','',det('Victoires '+deWho(who),dPlays(wonBy(P,who),'Aucune victoire sur la période.')))}${tile('Temps de jeu',mins?durTxt(mins):'–',timed?durTxt(mins/timed)+' en moyenne':'')}${tile('Jeux sortis',games,fresh.length?'dont '+plural(fresh.length,'découverte'):'','',fresh.length?det('Découvertes',dPlays(fresh)):'')}</div>`;
 // activité : par semaine (mois), par mois (année), 12 derniers mois (tout)
 let cols=[];
 if(per.k==='m'){const nd=new Date(+per.v.slice(0,4),+per.v.slice(5),0).getDate(),nb=Math.ceil(nd/7);cols=range(1,nb).map(w=>[`Sem. ${w}`,P.filter(p=>Math.ceil(+String(p.date).slice(8,10)/7)===w).length])}
 else if(per.k==='y')cols=MOIS.map((m,i)=>[m.slice(0,3).replace('é','é'),P.filter(p=>+String(p.date).slice(5,7)===i+1).length]);
 else{const now=new Date();cols=range(0,11).reverse().map(i=>{const k=iso(new Date(now.getFullYear(),now.getMonth()-i,1)).slice(0,7);return[MOIS[+k.slice(5)-1].slice(0,3),P.filter(p=>String(p.date).startsWith(k)).length]})}
 const mx=Math.max(1,...cols.map(c=>c[1]));
 const act=card('Activité',per.k==='m'?'Parties par semaine.':per.k==='y'?'Parties par mois.':'Parties par mois, sur les 12 derniers mois.',`<div class="cols" style="grid-template-columns:repeat(${cols.length},minmax(0,1fr))">${cols.map(([l,n])=>`<div class="${n===mx&&n?'now':n?'has':''}"><em>${n||''}</em><i style="height:${(n/mx*100).toFixed(1)}%"></i><small>${esc(l)}</small></div>`).join('')}</div>`);
 // temps forts
 const gc={};P.forEach(p=>gc[p.gameId]=(gc[p.gameId]||0)+1);const fav=topKey(gc);
 const champ=Object.entries(ps).filter(([,s])=>s.wc).sort((a,b)=>b[1].wc-a[1].wc||a[1].nc-b[1].nc)[0];
 const mate=Object.entries(P.filter(p=>players(p).includes(who)).reduce((m,p)=>{players(p).forEach(o=>{if(o!==who)m[o]=(m[o]||0)+1});return m},{})).sort((a,b)=>b[1]-a[1])[0];
 const vs=versus(P,who),nem=Object.entries(vs).filter(([,x])=>x.them>0).sort((a,b)=>b[1].them-a[1].them||a[1].me-b[1].me)[0],vic=Object.entries(vs).filter(([,x])=>x.me>0).sort((a,b)=>b[1].me-a[1].me||a[1].them-b[1].them)[0];
 const long=P.filter(p=>num(p.duration)>0).sort((a,b)=>num(b.duration)-num(a.duration))[0];
 const hl=card('Les temps forts','',`<div class="bl">
  ${fav?stLine(thumb(gById(fav[0])||{name:'?'},'xs'),'Jeu le plus joué',esc(gName(fav[0])),plural(fav[1],'partie'),det(gName(fav[0]),dPlays(P.filter(p=>p.gameId===fav[0])))):''}
  ${champ?stLine(av(champ[0],'md'),'Le plus de victoires',esc(whoCap(champ[0])),plural(champ[1].wc,'victoire'),det('Victoires '+deWho(champ[0]),dPlays(wonBy(P,champ[0])))):''}
  ${mate?stLine(av(mate[0],'md'),'Partenaire de jeu n° 1',esc(whoCap(mate[0])),plural(mate[1],'partie')):''}
  ${nem?stLine(av(nem[0],'md'),(who==='me'?'Némésis : te bat le plus':'Némésis : gagne le plus souvent contre '+esc(pName(who))),esc(whoCap(nem[0])),plural(nem[1].them,'défaite')):''}
  ${vic?stLine(av(vic[0],'md'),'Victime préférée',esc(whoCap(vic[0])),plural(vic[1].me,'victoire')):''}
  ${long?stLine(thumb(gById(long.gameId)||{name:'?'},'xs'),'Plus longue partie',esc(gName(long.gameId)),durTxt(num(long.duration)),det('Plus longue partie',dPlays([long]))):''}
 </div>`);
 const st=streaks(P,who);
 const ser=me&&me.nc?`<div class="tiles">${tile('Série en cours',st.cur,st.cur>1?'victoires d’affilée':st.cur===1?'victoire':'','',det('Série en cours',dPlays(st.curRun,'Pas de série en cours.')))}${tile('Meilleure série',st.best,'victoires d’affilée','',det('Meilleure série',dPlays(st.bestRun,'Aucune série.')))}</div>`:'';
 const wd=[0,0,0,0,0,0,0];P.forEach(p=>{const t=dt(p.date);if(!isNaN(t))wd[(t.getDay()+6)%7]++});const wdn=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'],wmx=wd.indexOf(Math.max(...wd));
 const when=card('Quand on joue',P.length>2?`Surtout le ${wdn[wmx].toLowerCase()}, avec ${plural(wd[wmx],'partie')}.`:'',bars(wdn.map((d,i)=>[d,wd[i],i===wmx?'var(--gold)':'var(--pan)'])));
 const tb={};P.forEach(p=>{const n=players(p).length;tb[n]=(tb[n]||0)+1});
 const md={solo:0,duel:0,team:0,coop:0};P.forEach(p=>md[modeOf(p)]++);
 const avgP=(P.reduce((s,p)=>s+players(p).length,0)/P.length).toFixed(1).replace('.',',');
 const how=card('Comment on joue',`En moyenne ${avgP} joueurs par partie.`,`<b style="font-size:15px">Taille des tablées</b>${bars(Object.entries(tb).sort((a,b)=>a[0]-b[0]).map(([n,c])=>[n==='1'?'En solo':`${n} joueurs`,c]))}<b style="font-size:15px">Types de parties</b>${bars([['Chacun pour soi',md.solo],['Un contre un',md.duel],['En équipes',md.team],['Coopération',md.coop]].filter(x=>x[1]))}`);
 return tiles+act+hl+ser+when+how;
}

/* ---------- Jeux ---------- */
function statsGames(P,who){
 const gc={},gt={};P.forEach(p=>{gc[p.gameId]=(gc[p.gameId]||0)+1;gt[p.gameId]=(gt[p.gameId]||0)+num(p.duration)});
 const row=(id,val,mx,label,c)=>`<button type="button" class="li" data-g="${esc(id)}" style="padding:8px 0;border-top:1px solid var(--line)">${thumb(gById(id)||{name:'?'},'xs')}<span class="lt"><b class="t1" style="font-size:15px">${esc(gName(id))}</b><div class="track"><i style="width:${(val/mx*100).toFixed(1)}%${c?';--c:'+c:''}"></i></div></span><b style="font-size:17px;min-width:3.4em;text-align:right;font-family:var(--hf)">${label}</b></button>`;
 const topG=Object.entries(gc).sort((a,b)=>b[1]-a[1]).slice(0,8),mx=Math.max(1,...topG.map(t=>t[1]));
 const topT=Object.entries(gt).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6),mt=Math.max(1,...topT.map(t=>t[1]));
 const disc=P.filter(first_).sort(byDate);
 const tc={};P.forEach(p=>arr(gById(p.gameId)?.types).forEach(t=>tc[t]=(tc[t]||0)+1));
 const oc={};P.forEach(p=>{const g=gById(p.gameId);if(g){const k=ownTxt(owners(g));oc[k]=(oc[k]||0)+1}});
 const gs=gStats(),cut6=iso(new Date(Date.now()-182*864e5)),mine=S.games.filter(g=>owners(g).includes('me'));
 const dusty=[...mine.filter(g=>!gs[g.id]).sort(byName),...mine.filter(g=>gs[g.id]&&gs[g.id].last<cut6).sort((a,b)=>gs[a.id].last.localeCompare(gs[b.id].last))];
 const gl=(g,sub)=>`<button class="li" data-g="${esc(g.id)}" style="padding:10px 0;border-top:1px solid var(--line)">${thumb(g,'xs')}<span class="lt"><b class="t1" style="font-size:15px">${esc(g.name)}</b><span class="t3">${esc(sub)}</span></span>${ICON('chev')}</button>`;
 const ids=[...new Set(P.map(p=>p.gameId))].filter(id=>gById(id)&&P.some(p=>p.gameId===id&&num(p.duration)>0));
 const dr=ids.map(id=>{const g=gById(id),d=durStats(id);return{g,d}}).sort((a,b)=>b.d.n-a.d.n).slice(0,8);
 return card('Les plus joués','Touche un jeu pour ouvrir sa fiche.',`<div class="rows">${topG.map(([id,n],i)=>row(id,n,mx,String(n),i===0?'var(--gold)':'var(--ink)')).join('')}</div>`)
 +(disc.length?card('Découvertes','Les jeux joués pour la première fois sur la période.',`<div class="hs dsc">${disc.slice(0,12).map(p=>{const g=gById(p.gameId);return g?`<button type="button" data-g="${esc(g.id)}">${thumb(g,'lg')}<b>${esc(g.name)}</b><span class="t3">le ${esc(fmtDate(p.date))}</span></button>`:''}).join('')}</div>`):'')
 +(topT.length?card('Temps passé par jeu','Total des durées notées.',`<div class="rows">${topT.map(([id,m])=>row(id,m,mt,durTxt(m),'var(--acc)')).join('')}</div>`):'')
 +(dr.length?card('Durée réelle','La durée moyenne mesurée, comparée à celle de la boîte.',`<div>${dr.map(({g,d},i)=>{const b=num(g.duration),a=Math.round(d.avg),df=b?a-b:0;return `<button type="button" class="li" data-g="${esc(g.id)}" style="padding:10px 0;align-items:flex-start;border-top:${i?'1px solid var(--line)':'0'}">${thumb(g,'xs')}<span class="lt"><b class="t1" style="font-size:15px">${esc(g.name)}</b><span class="t3">${plural(d.n,'partie')} mesurée${d.n>1?'s':''}${Object.keys(d.by).length>1?' · '+Object.entries(d.by).sort((x,y)=>x[0]-y[0]).map(([n,x])=>`à ${n} : ${durTxt(Math.round(x.avg))}`).join(' · '):''}</span></span><span style="display:flex;flex-direction:column;align-items:flex-end"><b style="font-size:17px;white-space:nowrap">${durTxt(a)}</b>${b?`<span class="t3" style="font-weight:700;color:${df>0?'var(--label)':'var(--acc)'}">${df>0?'+':df<0?'−':''}${df?durTxt(Math.abs(df)):'pile'} vs boîte</span>`:''}</span></button>`}).join('')}</div>`):'')
 +(!UI.spl||UI.spl==='me'?card('À ressortir de l’étagère','Tes jeux jamais joués, puis ceux qui n’ont pas servi depuis 6 mois.',dusty.length?`<div class="rows">${dusty.slice(0,8).map(g=>gl(g,gs[g.id]?'Dernière partie '+fmtRel(gs[g.id].last):'Jamais joué')).join('')}</div>`:'<p class="hint">Tous tes jeux ont servi ces 6 derniers mois.</p>'):'')
 +(Object.keys(oc).length>1?card('À qui sont les jeux joués','Parties selon le propriétaire du jeu.',bars(Object.entries(oc).sort((a,b)=>b[1]-a[1]))):'')
 +typeCard(P,who)
 +critCard(P,who)
 +(Object.keys(tc).length?card('Styles joués','Une partie compte pour chacun des styles du jeu.',bars(Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,8))):'');
}

/* ---------- Rivalités ---------- */
function podium(rows,val,sub){if(!rows.length)return '<p class="hint">Aucune partie compétitive sur la période.</p>';
 const p3=[rows[1],rows[0],rows[2]].map((r,i)=>r?`<button type="button" class="pd pd${[2,1,3][i]}" data-f="${esc(r.id)}">${i===1?`<svg class="crown" aria-hidden="true" width="26" height="18" viewBox="0 0 26 20"><path d="M2 6l5 5 6-9 6 9 5-5-2 14H4z"/></svg>`:''}${av(r.id,i===1?'lg':'md')}<b class="pn">${esc(whoCap(r.id))}</b><span class="pb"><b>${[2,1,3][i]}</b><small>${val(r)}</small></span></button>`:'<span></span>').join('');
 const rest=rows.slice(3).map((r,i)=>`<button class="li" data-f="${esc(r.id)}" style="padding:10px 0;border-top:1px solid var(--line)"><span class="rank">${i+4}</span>${av(r.id,'sm')}<span class="lt"><b class="t1">${esc(whoCap(r.id))}</b><span class="t3">${sub(r)}</span></span><b class="pctv" style="font-size:17px">${val(r)}</b></button>`).join('');
 return `<div class="podium">${p3}</div>${rest}`}
function rivalCards(P,A,B){
 if(!B)return card('Duel','',`<p class="hint">Il faut au moins deux joueurs pour comparer.</p>`);
 const x=versus(P,A)[B]||{n:0,me:0,them:0},gm={};
 P.forEach(p=>{if(p.mode==='coop'||!players(p).includes(A)||!players(p).includes(B))return;const ws=winners(p),y=gm[p.gameId]||(gm[p.gameId]={n:0,a:0,b:0,ps:[]});y.n++;y.ps.push(p);const wa=ws.includes(A),wb=ws.includes(B);if(wa&&!wb)y.a++;else if(wb&&!wa)y.b++});
 const gr=Object.entries(gm).sort((a,b)=>b[1].n-a[1].n),tot=x.me+x.them;
 const head=`<div class="duel"><button class="pickbtn" data-act="pickDuel" data-side="A">${av(A,'lg')}<span>${esc(whoCap(A))} ${ICON('down')}</span></button><b class="dsc2">${x.me} – ${x.them}</b><button class="pickbtn" data-act="pickDuel" data-side="B">${av(B,'lg')}<span>${esc(whoCap(B))} ${ICON('down')}</span></button></div>
 ${tot?`<div class="dbar"><i style="width:${(x.me/tot*100).toFixed(1)}%"></i><i style="width:${(x.them/tot*100).toFixed(1)}%"></i></div>`:''}
 <p class="hint" style="text-align:center;margin:0">${x.n?`${plural(x.n,'partie')} l’un contre l’autre${x.n-tot?` · ${plural(x.n-tot,'partie')} sans vainqueur entre eux`:''}`:'Pas encore d’affrontement sur cette période.'}</p>`;
 const per=gr.length?`<span class="lbl">Jeu par jeu</span><div>${gr.map(([gid,y],i)=>`<button type="button" class="li rvg" data-det="${det(gName(gid)+' · '+whoCap(A)+' contre '+whoCap(B),dPlays(y.ps))}" style="padding:10px 0;border-top:${i?'1px solid var(--line)':'0'}">${thumb(gById(gid)||{name:'?'},'xs')}<span class="lt"><b class="t1">${esc(gName(gid))}</b><span class="t3">${plural(y.n,'partie')}</span></span><span class="rvsc"><b${y.a>y.b?' class="lead"':''}>${y.a}</b> – <b${y.b>y.a?' class="lead"':''}>${y.b}</b></span></button>`).join('')}</div>`:'';
 const vs=Object.entries(versus(P,A)).filter(([o])=>o!==B).sort((a,b)=>b[1].n-a[1].n);
 return card('Duel','Choisis deux personnes : leurs victoires l’une contre l’autre, au total et jeu par jeu.',head+per)
 +(vs.length?card(A==='me'?'Tes autres adversaires':'Les autres adversaires '+esc(deWho(A)),'Touche quelqu’un pour l’afficher dans le duel.',`<div>${vs.map(([o,y],i)=>`<button type="button" class="li" data-act="duelSet" data-id="${esc(o)}" style="padding:10px 0;border-top:${i?'1px solid var(--line)':'0'}">${av(o,'sm')}<span class="lt"><b class="t1">${esc(whoCap(o))}</b><span class="t3">${plural(y.n,'partie')}</span></span><span class="rvsc"><b${y.me>y.them?' class="lead"':''}>${y.me}</b> – <b${y.them>y.me?' class="lead"':''}>${y.them}</b></span></button>`).join('')}</div>`):'')}
function statsPeople(P,who){
 const ps=pStats(P),ids=Object.keys(ps);
 const rk=UI.rkv==='elo'?'elo':'pct';
 const rows=rk==='elo'?elo(P).map(x=>({...x})):Object.entries(ps).filter(([,s])=>s.nc).sort((a,b)=>b[1].wc/b[1].nc-a[1].wc/a[1].nc||b[1].wc-a[1].wc||b[1].nc-a[1].nc).map(([id,s])=>({id,...s}));
 const A=ids.includes(UI.duelA)?UI.duelA:(ids.includes(who)?who:ids[0]);const B=ids.includes(UI.duelB)&&UI.duelB!==A?UI.duelB:ids.find(i=>i!==A);
 const st=ids.map(i=>[i,streaks(P,i)]).filter(x=>x[1].best>1).sort((a,b)=>b[1].best-a[1].best).slice(0,6);
 return card('Classement',rk==='elo'?'Points Elo : battre un joueur bien classé rapporte plus. Tout le monde part de 1000.':'Taux de victoire sur les parties compétitives (hors coopération).',seg('rkv',[['pct','Victoires'],['elo','Elo']],rk)+(rk==='elo'?podium(rows,r=>String(r.r),r=>plural(r.n,'partie')):podium(rows,r=>pct(r.wc,r.nc),r=>`${plural(r.wc,'victoire')} sur ${plural(r.nc,'partie')}`)))
 +rivalCards(P,A,B)
 +(st.length?card('Séries de victoires','Victoires d’affilée sur les parties compétitives.',`<div>${st.map(([i,s],k)=>`<button type="button" class="li" data-det="${det('Meilleure série '+deWho(i),dPlays(s.bestRun))}" style="padding:10px 0;border-top:${k?'1px solid var(--line)':'0'}">${av(i,'sm')}<span class="lt"><b class="t1">${esc(whoCap(i))}</b><span class="t3">${s.cur>1?'en cours : '+s.cur:s.bestRun.length?'jusqu’au '+fmtDate(s.bestRun[s.bestRun.length-1].date):''}</span></span><b style="font-family:var(--hf);font-size:21px">${s.best}</b></button>`).join('')}</div>`):'');
}

/* ---------- Records ---------- */
function statsRecords(P,who){
 const longest=P.reduce((m,p)=>num(p.duration)>num(m?.duration)?p:m,null);
 const shortest=P.filter(p=>num(p.duration)>0).reduce((m,p)=>!m||num(p.duration)<num(m.duration)?p:m,null);
 const biggest=P.reduce((m,p)=>players(p).length>(m?players(m).length:0)?p:m,null);
 const byDay={};P.forEach(p=>byDay[p.date]=(byDay[p.date]||0)+1);const bd=Object.entries(byDay).sort((a,b)=>b[1]-a[1])[0];
 const co=P.filter(p=>p.mode==='coop'),cow=co.filter(p=>p.result==='win').length;
 let big=null,tight=null,hi=null;P.forEach(p=>{if(p.mode==='coop')return;const lw=sheetOf(gById(p.gameId)).lowerWins;const s=Object.entries(obj(p.scores)).map(([i,v])=>[i,num(v,NaN)]).filter(x=>Number.isFinite(x[1]));if(!lw)s.forEach(([i,v])=>{if(!hi||v>hi.v)hi={p,v,i}});if(s.length<2)return;s.sort((a,b)=>lw?a[1]-b[1]:b[1]-a[1]);const gap=Math.abs(s[0][1]-s[1][1]);if(!big||gap>big.gap)big={p,gap,w:s[0][0]};if(gap>0&&(!tight||gap<tight.gap))tight={p,gap,w:s[0][0]}});
 const rec={};P.forEach(p=>{const lw=sheetOf(gById(p.gameId)).lowerWins;Object.entries(obj(p.scores)).forEach(([pid,v])=>{v=num(v,NaN);if(Number.isFinite(v)&&(!rec[p.gameId]||(lw?v<rec[p.gameId].v:v>rec[p.gameId].v)))rec[p.gameId]={v,pid,date:p.date,p}})});
 const ex=(label,big2,l1,l2,dk)=>`<button type="button" class="tile tap"${dk?` data-det="${dk}"`:''}><span>${label}</span><b>${big2}</b><small><b style="font-size:14px;color:var(--ink)">${l1}</b><br>${l2}</small></button>`;
 const four=[hi?ex('Plus gros score',esc(fmtN(hi.v)),esc(gName(hi.p.gameId)),esc(whoCap(hi.i))+' · '+esc(fmtDate(hi.p.date)),det('Plus gros score',dPlays([hi.p]))):'',big&&big.gap>0?ex('Plus large victoire','+'+esc(fmtN(big.gap)),esc(gName(big.p.gameId)),esc(whoCap(big.w))+' · '+esc(fmtDate(big.p.date)),det('Plus large victoire',dPlays([big.p]))):'',longest&&num(longest.duration)?ex('Plus longue partie',durTxt(longest.duration),esc(gName(longest.gameId)),plural(players(longest).length,'joueur')+' · '+esc(fmtDate(longest.date)),det('Plus longue partie',dPlays([longest]))):'',biggest?ex('Plus grande tablée',players(biggest).length,esc(gName(biggest.gameId)),'joueurs · '+esc(fmtDate(biggest.date)),det('Plus grande tablée',dPlays([biggest]))):''].filter(Boolean);
 const r=(ic,label,val,sub)=>`<div class="rec"><span class="ri">${ICON(ic)}</span><span class="lt"><span class="t3">${label}</span><b class="t1" style="font-size:15px">${sub}</b></span><span class="rv">${val}</span></div>`;
 const more=[shortest&&shortest!==longest?r('clock','Partie la plus rapide',durTxt(shortest.duration),esc(gName(shortest.gameId))+' · '+esc(fmtDate(shortest.date))):'',bd&&bd[1]>1?r('calendar','Plus de parties en un jour',bd[1],esc(fmtDate(bd[0]))):'',tight?r('hand','Victoire la plus serrée',`+${fmtN(tight.gap)}`,esc(whoCap(tight.w))+' à '+esc(gName(tight.p.gameId))):'',co.length?r('team','Coopérations gagnées',pct(cow,co.length),`${cow} victoire${cow>1?'s':''} sur ${co.length}`):''].join('');
 const recRows=Object.entries(rec).sort((a,b)=>gName(a[0]).localeCompare(gName(b[0]),'fr'));
 // records personnels
 const mineP=P.filter(p=>players(p).includes(who));let myHi=null;mineP.forEach(p=>{if(sheetOf(gById(p.gameId)).lowerWins)return;const v=num(obj(p.scores)[who],NaN);if(Number.isFinite(v)&&(!myHi||v>myHi.v))myHi={v,p}});
 const gw={};mineP.forEach(p=>{if(p.mode==='coop')return;const x=gw[p.gameId]||(gw[p.gameId]={n:0,w:0});x.n++;if(winners(p).includes(who))x.w++});
 const fet=Object.entries(gw).filter(([,x])=>x.n>=2).sort((a,b)=>b[1].w/b[1].n-a[1].w/a[1].n||b[1].n-a[1].n)[0];
 const myDay={};mineP.forEach(p=>myDay[p.date]=(myDay[p.date]||0)+1);const md=Object.entries(myDay).sort((a,b)=>b[1]-a[1])[0];
 const stw=streaks(P,who).best,T=who==='me';
 const mine=[myHi?stLine(ICON('trophy'),T?'Ton meilleur score':'Son meilleur score',`${esc(fmtN(myHi.v))} à ${esc(gName(myHi.p.gameId))}`,esc(fmtDate(myHi.p.date)),det('Meilleur score',dPlays([myHi.p]))):'',stw>1?stLine(ICON('spark'),T?'Ta plus belle série':'Sa plus belle série',plural(stw,'victoire')+' d’affilée',''):'',fet?stLine(thumb(gById(fet[0])||{name:'?'},'xs'),T?'Ton jeu fétiche':'Son jeu fétiche',esc(gName(fet[0])),`${pct(fet[1].w,fet[1].n)} de victoires`):'',md&&md[1]>1?stLine(ICON('calendar'),T?'Ta plus grosse journée':'Sa plus grosse journée',plural(md[1],'partie'),esc(fmtDate(md[0]))):''].join('');
 return (four.length?`<div class="tiles tt ex">${four.join('')}</div>`:'')
 +(more?card('Autres exploits','',`<div>${more}</div>`):'')
 +card('Meilleur score par jeu','Le meilleur score noté pour chaque jeu (le plus bas pour les jeux où le plus bas gagne).',recRows.length?`<div>${recRows.map(([gid,x],i)=>`<button type="button" class="li" data-det="${det(gName(gid),dPlays([x.p]))}" style="padding:10px 0;border-top:${i?'1px solid var(--line)':'0'}">${thumb(gById(gid)||{name:'?'},'xs')}<span class="lt"><b class="t1" style="font-size:15px">${esc(gName(gid))}</b><span class="t3">${esc(whoCap(x.pid))} · ${esc(fmtDate(x.date))}</span></span><b style="font-size:21px;font-family:var(--hf)">${esc(fmtN(x.v))}</b>${av(x.pid,'sm')}</button>`).join('')}</div>`:'<p class="hint">Note des scores dans tes parties pour voir apparaître les records.</p>')
 +(mine?card(T?'Tes records':'Les records '+esc(deWho(who)),'',`<div class="bl">${mine}</div>`):'');
}
