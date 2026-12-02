/* ---------- statistiques ---------- */
const STABS=[['all','Tout'],['over','Résumé'],['activity','Activité'],['games','Jeux'],['people','Joueurs'],['records','Records'],['time','Durées'],['bilan','Bilan']];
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
 ${rows.map(([t,x],i)=>{const[px,py]=pt(i,R*Math.max(.02,x.w/x.n)),[lx,ly]=pt(i,R+16),a=Math.cos(ang(i));return `<g class="rpt"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="var(--acc)" stroke="var(--card)" stroke-width="2"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="14" fill="transparent"><title>${esc(t)} : ${pct(x.w,x.n)} (${x.w} sur ${x.n})</title></circle><text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" text-anchor="${a>.3?'start':a<-.3?'end':'middle'}" class="rlab">${esc(t.length>14?t.slice(0,13)+'…':t)}</text></g>`}).join('')}</svg>`}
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
function renderStats(){
 const head=appbar('Statistiques');
 if(!S.plays.length){main.innerHTML=head+empty('Pas encore de statistiques','Note quelques parties : tu verras ici tes jeux préférés, le classement de tes amis, vos duels et vos records.',S.games.length?'<button class="btn" data-act="play">Jouer</button>':'');return}
 const now=new Date(),y=String(now.getFullYear()),cut=iso(new Date(now-365*864e5));
 if(UI.spl&&UI.spl!=='me'&&!fr(UI.spl))UI.spl='';
 let P=S.plays.filter(p=>UI.period==='year'?String(p.date).startsWith(y):UI.period==='12m'?String(p.date)>=cut:true);
 if(UI.spl)P=P.filter(p=>players(p).includes(UI.spl));
 const who=UI.spl||'me';
 const top=`<div class="sticky"><div class="row" style="gap:8px;flex-wrap:nowrap"><button class="pill" data-act="pickStatsPlayer" style="flex:none">${UI.spl?av(UI.spl,'sm'):ICON('users')}<b>${esc(UI.spl?whoCap(UI.spl):'Tout le monde')}</b>${ICON('down')}</button><div class="hs" style="margin:0;padding:0;flex:1">${[['all','Depuis le début'],['12m','12 derniers mois'],['year','Année '+y]].map(([k,t])=>`<button class="chip" data-period="${k}" aria-pressed="${UI.period===k}" style="min-height:40px;font-size:14px">${t}</button>`).join('')}</div></div><div class="hs" style="margin-top:10px">${STABS.map(([k,t])=>`<button class="chip" data-stab="${k}" aria-pressed="${UI.stab===k}" style="min-height:38px;font-size:14px">${t}</button>`).join('')}</div></div>`;
 if(UI.stab==='bilan'){main.innerHTML=head+top.replace(/<div class="hs" style="margin:0;padding:0;flex:1">[\s\S]*?<\/div><\/div>/,'</div>')+`<div class="stack" style="margin-top:8px">${statsBilan(who)}</div>`;return}
 if(!P.length){main.innerHTML=head+top+empty('Aucune partie','Rien sur cette période'+(UI.spl?' pour '+esc(whoName(UI.spl)):'')+'. Change de période ou de joueur.');return}
 const F={over:statsOver,activity:statsActivity,games:statsGames,people:statsPeople,records:statsRecords,time:statsTime};
 const body=UI.stab==='all'?STABS.slice(1).filter(([k])=>k!=='bilan').map(([k,t])=>`<h2 class="sect">${t}</h2>${F[k](P,who)}`).join(''):(F[UI.stab]||statsOver)(P,who);
 main.innerHTML=head+top+`<div class="stack" style="margin-top:8px">${body}</div>`;
}
/* ---------- bilan du mois ou de l'année ---------- */
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const deMois=m=>(/^[ao]/.test(m)?'d’':'de ')+m;
// Période par défaut : le mois dernier pendant la première semaine, sinon le mois en cours.
function bilanDef(){const n=new Date(),d=n.getDate()<=7?new Date(n.getFullYear(),n.getMonth()-1,1):n;return iso(d).slice(0,7)}
const bilanLab=k=>k.length===4?'Année '+k:(m=>m[0].toUpperCase()+m.slice(1))(MOIS[+k.slice(5)-1])+' '+k.slice(0,4);
const bilanShift=(k,s)=>{if(k.length===4)return String(+k+s);const d=new Date(+k.slice(0,4),+k.slice(5)-1+s,1);return iso(d).slice(0,7)};
function bilanData(k,who){const inP=p=>String(p.date).startsWith(k)&&(!UI.spl||players(p).includes(UI.spl));
 const P=S.plays.filter(inP),prev=S.plays.filter(p=>String(p.date).startsWith(bilanShift(k,-1))&&(!UI.spl||players(p).includes(UI.spl)));
 const first={};S.plays.slice().sort((a,b)=>-byDate(a,b)).forEach(p=>{if(!first[p.gameId])first[p.gameId]=p.date});
 const fresh=[...new Set(P.map(p=>p.gameId))].filter(g=>String(first[g]).startsWith(k));
 return{P,prev,fresh}}
function statsBilan(who){
 if(!/^\d{4}(-\d{2})?$/.test(UI.bp||''))UI.bp=bilanDef();
 const k=UI.bp,isY=k.length===4,cur=iso(new Date()).slice(0,isY?4:7);
 const nav=`<div class="bnav"><div class="seg">${[['m','Mois'],['y','Année']].map(([v,t])=>`<button type="button" data-act="bilanKind" data-k="${v}" aria-pressed="${(v==='y')===isY}">${t}</button>`).join('')}</div><div class="bstep"><button class="iconbtn" data-act="bilanStep" data-k="-1" aria-label="Période précédente">${ICON('left')}</button><b>${esc(bilanLab(k))}</b><button class="iconbtn" data-act="bilanStep" data-k="1" aria-label="Période suivante"${k>=cur?' disabled style="opacity:.3"':''}>${ICON('chev')}</button></div></div>`;
 const {P,prev,fresh}=bilanData(k,who);
 if(!P.length)return nav+`<p class="hint" style="text-align:center;margin:30px 0">Aucune partie ${isY?'en '+k:'en '+bilanLab(k).toLowerCase()}${UI.spl?' pour '+esc(whoName(UI.spl)):''}.</p>`;
 const mins=P.reduce((s,p)=>s+num(p.duration),0),days=new Set(P.map(p=>p.date)).size,games=new Set(P.map(p=>p.gameId)).size;
 const diff=P.length-prev.length,prevLab=isY?String(+k-1):MOIS[+bilanShift(k,-1).slice(5)-1];
 const ps=pStats(P),me=ps[who];
 const gc={};P.forEach(p=>gc[p.gameId]=(gc[p.gameId]||0)+1);const fav=topKey(gc);
 const champ=Object.entries(ps).filter(([,s])=>s.wc).sort((a,b)=>b[1].wc-a[1].wc||a[1].nc-b[1].nc)[0];
 const mate=Object.entries(P.filter(p=>players(p).includes(who)).reduce((m,p)=>{players(p).forEach(o=>{if(o!==who)m[o]=(m[o]||0)+1});return m},{})).sort((a,b)=>b[1]-a[1])[0];
 const long=P.filter(p=>num(p.duration)>0).sort((a,b)=>num(b.duration)-num(a.duration))[0];
 let rec=null;P.forEach(p=>{if(p.mode==='coop')return;Object.entries(obj(p.scores)).forEach(([i,v])=>{v=num(v,NaN);if(Number.isFinite(v)&&!sheetOf(gById(p.gameId)).lowerWins&&(!rec||v>rec.v))rec={v,i,p}})});
 const wd=[0,0,0,0,0,0,0];P.forEach(p=>{const t=dt(p.date);if(!isNaN(t))wd[(t.getDay()+6)%7]++});const wdi=wd.indexOf(Math.max(...wd));
 const bm={};P.forEach(p=>{const m=String(p.date).slice(5,7);bm[m]=(bm[m]||0)+1});const bmx=topKey(bm);
 const line=(ic,label,val,sub,dk)=>`<${dk?`button type="button" data-det="${dk}"`:'div'} class="rec">${`<span class="ri">${ic}</span>`}<span class="lt"><span class="t3">${label}</span><b class="t1" style="font-size:16px">${val}</b></span>${sub?`<span class="t3" style="text-align:right">${sub}</span>`:''}</${dk?'button':'div'}>`;
 const title=isY?`Ton année ${k}`:`Ton mois ${deMois(MOIS[+k.slice(5)-1])}`;
 return nav+`<div class="bhero"><span class="t3">${UI.spl&&UI.spl!=='me'?esc(whoCap(UI.spl))+' · ':''}${esc(bilanLab(k))}</span><h2>${esc(UI.spl&&UI.spl!=='me'?'Le bilan '+deWho(UI.spl):title)}</h2><p>${plural(P.length,'partie')}${diff?` · <b style="color:${diff>0?'var(--acc)':'var(--sub)'}">${diff>0?'+':''}${diff}</b> par rapport ${isY?'à':'à'} ${esc(prevLab)}`:prev.length?' · autant qu’en '+esc(prevLab):''}</p></div>`
 +`<div class="tiles">${tile('Parties',P.length,'','',det('Parties · '+bilanLab(k),dPlays(P)))}${tile('Temps de jeu',mins?durTxt(mins):'–')}${tile('Jeux différents',games)}${tile('Jours de jeu',days)}</div>`
 +card('Les temps forts','',`<div class="bl">
  ${fav?line(thumb(gById(fav[0])||{name:'?'},'xs'),'Jeu le plus joué',esc(gName(fav[0])),plural(fav[1],'partie'),det(gName(fav[0]),dPlays(P.filter(p=>p.gameId===fav[0])))):''}
  ${fresh.length?line(ICON('spark'),plural(fresh.length,'découverte','découvertes'),esc(joinFr(fresh.slice(0,4).map(gName)))+(fresh.length>4?'…':''),'',det('Découvertes',dPlays(P.filter(p=>fresh.includes(p.gameId)&&first_(p))))):''}
  ${champ?line(av(champ[0],'md'),'Le plus de victoires',esc(whoCap(champ[0])),plural(champ[1].wc,'victoire'),det('Victoires '+deWho(champ[0]),dPlays(wonBy(P,champ[0])))):''}
  ${me&&me.nc?line(ICON('trophy'),who==='me'?'Tes victoires':'Ses victoires',`${me.wc} sur ${me.nc}`,pct(me.wc,me.nc),det('Victoires '+deWho(who),dPlays(wonBy(P,who),'Aucune victoire.'))):''}
  ${mate?line(av(mate[0],'md'),'Partenaire de jeu n° 1',esc(whoCap(mate[0])),plural(mate[1],'partie')):''}
  ${long?line(ICON('hour'),'Plus longue partie',esc(gName(long.gameId)),durTxt(num(long.duration)),det('Plus longue partie',dPlays([long]))):''}
  ${rec?line(ICON('crown'),'Plus gros score',`${esc(fmtN(rec.v))} à ${esc(gName(rec.p.gameId))}`,esc(whoCap(rec.i)),det('Plus gros score',dPlays([rec.p]))):''}
  ${days>1?line(ICON('calendar'),'Jour préféré',['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'][wdi],plural(wd[wdi],'partie')):''}
  ${isY&&bmx?line(ICON('chart'),'Mois le plus joué',(m=>m[0].toUpperCase()+m.slice(1))(MOIS[+bmx[0]-1]),plural(bmx[1],'partie')):''}
 </div>`)}
// Une partie est une découverte si c'est la toute première à ce jeu.
const first_=p=>!S.plays.some(q=>q.gameId===p.gameId&&(String(q.date)<String(p.date)||(q.date===p.date&&num(q.createdAt)<num(p.createdAt))));
// Rappel sur l'accueil : bilan du mois dernier (1re semaine) et de l'année passée (en janvier).
function bilanCard(){const n=new Date();let k='';
 if(n.getMonth()===0&&n.getDate()<=15)k=String(n.getFullYear()-1);else if(n.getDate()<=7)k=iso(new Date(n.getFullYear(),n.getMonth()-1,1)).slice(0,7);
 if(!k)return '';let seen='';try{seen=localStorage.getItem('ludo-bilan')||''}catch(e){}if(seen===k)return '';
 const P=S.plays.filter(p=>String(p.date).startsWith(k));if(P.length<2)return '';
 const g=new Set(P.map(p=>p.gameId)).size;
 return `<div class="banner bcard"><span class="ri">${ICON('chart')}</span><button class="lt" data-act="bilanGo" data-k="${k}" style="all:unset;cursor:pointer;flex:1;display:flex;flex-direction:column"><b class="t1">${k.length===4?'Ton année '+k+' en jeux':'Ton bilan '+deMois(MOIS[+k.slice(5)-1])+' est prêt'}</b><span class="t3" style="color:var(--sub)">${plural(P.length,'partie')} · ${plural(g,'jeu','jeux')} · touche pour le voir</span></button><button class="iconbtn" data-act="bilanHide" data-k="${k}" aria-label="Masquer">${ICON('x')}</button></div>`}
function statsOver(P,who){
 const mins=P.reduce((s,p)=>s+num(p.duration),0),timed=P.filter(p=>num(p.duration)>0).length;
 const games=new Set(P.map(p=>p.gameId)).size,days=new Set(P.map(p=>p.date)).size;
 const ps=pStats(P),me=ps[who],people=Object.keys(ps).filter(i=>i!==who).length;
 const st=streaks(P,who),vs=versus(P,who);
 const fav=me&&topKey(me.g);
 const gw={};P.forEach(p=>{if(p.mode==='coop'||!players(p).includes(who))return;const x=gw[p.gameId]||(gw[p.gameId]={n:0,w:0});x.n++;if(winners(p).includes(who))x.w++});
 const best=Object.entries(gw).filter(([,x])=>x.n>=2).sort((a,b)=>b[1].w/b[1].n-a[1].w/a[1].n||b[1].n-a[1].n)[0];
 const nem=Object.entries(vs).filter(([,x])=>x.them>0).sort((a,b)=>b[1].them-a[1].them||a[1].me-b[1].me)[0];
 const vic=Object.entries(vs).filter(([,x])=>x.me>0).sort((a,b)=>b[1].me-a[1].me||a[1].them-b[1].them)[0];
 const mate=me&&Object.entries(P.filter(p=>players(p).includes(who)).reduce((m,p)=>{players(p).forEach(o=>{if(o!==who)m[o]=(m[o]||0)+1});return m},{})).sort((a,b)=>b[1]-a[1])[0];
 const line=(ic,label,val,sub)=>`<div class="rec"><span class="ri">${ic}</span><span class="lt"><span class="t3">${label}</span><b class="t1" style="font-size:16px">${val}</b></span>${sub?`<span class="t3" style="text-align:right">${sub}</span>`:''}</div>`;
 return `<div class="tiles">${tile('Parties',P.length)}${tile('Temps de jeu',mins?durTxt(mins):'–',timed?`${durTxt(mins/timed)} en moyenne`:'')}${tile('Jeux différents',games)}${tile('Jours de jeu',days,`${(P.length/Math.max(1,days)).toFixed(1).replace('.',',')} parties par jour joué`)}</div>`
 +typeCard(P,who)
 +(me?card(`Bilan ${esc(deWho(who))}`,'Sur les parties compétitives de la période.',`<div class="tiles">${tile('Victoires',me.wc,me.nc?`${pct(me.wc,me.nc)} des parties`:'','',det('Victoires '+deWho(who),dPlays(wonBy(P,who),'Aucune victoire sur la période.')))}${tile('Série en cours',st.cur,st.cur>1?'victoires d’affilée':st.cur===1?'victoire':'','',det('Série en cours',dPlays(st.curRun,'Pas de série en cours.')))}${tile('Meilleure série',st.best,'victoires d’affilée','',det('Meilleure série',dPlays(st.bestRun,'Aucune série.')))}${tile('Adversaires',people,'joueurs différents','',det('Adversaires',dPeople(vs)))}</div><div>
  ${fav?line(thumb(gById(fav[0])||{name:'?'},'xs'),'Jeu le plus joué',esc(gName(fav[0])),plural(fav[1],'partie')):''}
  ${best?line(thumb(gById(best[0])||{name:'?'},'xs'),'Jeu où '+(who==='me'?'tu gagnes':agr(who,'il gagne','elle gagne','il ou elle gagne'))+' le plus',esc(gName(best[0])),`${pct(best[1].w,best[1].n)} sur ${best[1].n}`):''}
  ${nem?line(av(nem[0],'md'),'Némésis : la personne qui '+(who==='me'?'te':agr(who,'le','la','le ou la'))+' bat le plus',esc(whoCap(nem[0])),`${plural(nem[1].them,'défaite')}`):''}
  ${vic?line(av(vic[0],'md'),'Victime préférée',esc(whoCap(vic[0])),`${plural(vic[1].me,'victoire')}`):''}
  ${mate?line(av(mate[0],'md'),agr(mate[0],'Partenaire de jeu le plus fréquent','Partenaire de jeu la plus fréquente','Partenaire de jeu n° 1'),esc(whoCap(mate[0])),`${plural(mate[1],'partie')}`):''}
 </div>`):'');
}
function statsActivity(P,who){
 const now=new Date();
 const months=range(0,11).reverse().map(i=>{const d=new Date(now.getFullYear(),now.getMonth()-i,1);const k=iso(d).slice(0,7);return[d.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''),S.plays.filter(p=>String(p.date).startsWith(k)&&(!UI.spl||players(p).includes(UI.spl))).length,i===0]});
 const mm=Math.max(1,...months.map(m=>m[1]));
 const wd=[0,0,0,0,0,0,0];P.forEach(p=>{const t=dt(p.date);if(!isNaN(t))wd[(t.getDay()+6)%7]++});
 const bm={};P.forEach(p=>{const k=String(p.date).slice(0,7);bm[k]=(bm[k]||0)+1});const bmx=Object.entries(bm).sort((a,b)=>b[1]-a[1])[0];
 const tb={};P.forEach(p=>{const n=players(p).length;tb[n]=(tb[n]||0)+1});
 const avgP=(P.reduce((s,p)=>s+players(p).length,0)/P.length).toFixed(1).replace('.',',');
 return card('Parties par mois','Les 12 derniers mois. Le mois en cours est en bleu.',`<div class="cols">${months.map(([l,n,c])=>`<div class="${c?'now':n?'has':''}" title="${esc(l)} : ${n}"><em>${n||''}</em><i style="height:${(n/mm*100).toFixed(1)}%"></i><small>${esc(l)}</small></div>`).join('')}</div>${bmx?`<p class="hint">Mois le plus actif : <b>${esc(dt(bmx[0]+'-01').toLocaleDateString('fr-FR',{month:'long',year:'numeric'}))}</b> avec ${plural(bmx[1],'partie')}.</p>`:''}`)
 +card('Jours de la semaine','Le nombre de parties selon le jour.',bars(['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'].map((d,i)=>[d,wd[i],i>4?'var(--acc)':'var(--sub)'])))
 +card('Taille des tablées',`En moyenne ${avgP} joueurs par partie.`,bars(Object.entries(tb).sort((a,b)=>a[0]-b[0]).map(([n,c])=>[n==='1'?'En solo':`${n} joueurs`,c])));
}
function statsGames(P,who){
 const gc={},gt={};P.forEach(p=>{gc[p.gameId]=(gc[p.gameId]||0)+1;gt[p.gameId]=(gt[p.gameId]||0)+num(p.duration)});
 const row=(id,val,mx,label)=>`<div class="li" style="padding:8px 0;cursor:default;border-top:1px solid var(--line)">${thumb(gById(id)||{name:'?'},'xs')}<span class="lt"><b class="t1" style="font-size:15px">${esc(gName(id))}</b><div class="track"><i style="width:${(val/mx*100).toFixed(1)}%"></i></div></span><b style="font-size:16px;min-width:3.4em;text-align:right">${label}</b></div>`;
 const topG=Object.entries(gc).sort((a,b)=>b[1]-a[1]).slice(0,8),mx=Math.max(1,...topG.map(t=>t[1]));
 const topT=Object.entries(gt).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6),mt=Math.max(1,...topT.map(t=>t[1]));
 const counts=Object.values(gc).sort((a,b)=>b-a);let h=0;while(h<counts.length&&counts[h]>=h+1)h++;
 const first={};S.plays.slice().sort((a,b)=>-byDate(a,b)).forEach(p=>{if(UI.spl&&!players(p).includes(UI.spl))return;if(!first[p.gameId])first[p.gameId]=p.date});
 const discovered=Object.entries(first).filter(([id])=>P.some(p=>p.gameId===id&&p.date===first[id])).sort((a,b)=>String(b[1]).localeCompare(String(a[1])));
 const tc={};P.forEach(p=>arr(gById(p.gameId)?.types).forEach(t=>tc[t]=(tc[t]||0)+1));
 const oc={};P.forEach(p=>{const g=gById(p.gameId);if(g){const k=ownTxt(owners(g));oc[k]=(oc[k]||0)+1}});
 const gs=gStats(),cut6=iso(new Date(Date.now()-182*864e5)),mine=S.games.filter(g=>owners(g).includes('me'));
 const dusty=[...mine.filter(g=>!gs[g.id]).sort(byName),...mine.filter(g=>gs[g.id]&&gs[g.id].last<cut6).sort((a,b)=>gs[a.id].last.localeCompare(gs[b.id].last))];
 const gl=(g,sub)=>`<button class="li" data-g="${esc(g.id)}" style="padding:10px 0;border-top:1px solid var(--line)">${thumb(g,'xs')}<span class="lt"><b class="t1" style="font-size:15px">${esc(g.name)}</b><span class="t3">${esc(sub)}</span></span>${ICON('chev')}</button>`;
 return card('Les plus joués','Nombre de parties par jeu.',`<div class="rows">${topG.map(([id,n])=>row(id,n,mx,String(n))).join('')}</div>`)
 +(topT.length?card('Temps passé par jeu','Total des durées notées.',`<div class="rows">${topT.map(([id,m])=>row(id,m,mt,durTxt(m))).join('')}</div>`):'')

 +(discovered.length?card('Découvertes','Les jeux joués pour la première fois sur la période.',`<div class="rows">${discovered.slice(0,8).map(([id,d])=>gById(id)?gl(gById(id),'Première partie le '+fmtDate(d)):'').join('')}</div>`):'')
 +(Object.keys(tc).length?card('Styles joués','Une partie compte pour chacun des styles du jeu.',bars(Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,8))):'')
 +(Object.keys(oc).length>1?card('À qui sont les jeux joués','Parties selon le propriétaire du jeu.',bars(Object.entries(oc).sort((a,b)=>b[1]-a[1]))):'')
 +(!UI.spl||UI.spl==='me'?card('À ressortir de l’étagère','Tes jeux jamais joués, puis ceux qui n’ont pas servi depuis 6 mois.',dusty.length?`<div class="rows">${dusty.slice(0,10).map(g=>gl(g,gs[g.id]?'Dernière partie '+fmtRel(gs[g.id].last):'Jamais joué')).join('')}</div>`:'<p class="hint">Tous tes jeux ont servi ces 6 derniers mois.</p>'):'');
}
// Rivalités : A contre B au total et jeu par jeu, puis tous les adversaires de A.
function rivalCard(P,A,B){
 if(!B)return card('Rivalités','',`<p class="hint">Il faut au moins deux joueurs pour comparer.</p>`);
 const x=versus(P,A)[B]||{n:0,me:0,them:0},gm={};
 P.forEach(p=>{if(p.mode==='coop'||!players(p).includes(A)||!players(p).includes(B))return;const ws=winners(p),y=gm[p.gameId]||(gm[p.gameId]={n:0,a:0,b:0,ps:[]});y.n++;y.ps.push(p);const wa=ws.includes(A),wb=ws.includes(B);if(wa&&!wb)y.a++;else if(wb&&!wa)y.b++});
 const gr=Object.entries(gm).sort((a,b)=>b[1].n-a[1].n);
 const lead=x.me>x.them?A:x.them>x.me?B:'';
 const head=`<div class="duel"><button class="pickbtn" data-act="pickDuel" data-side="A">${av(A,'md')}<span>${esc(whoCap(A))}</span></button><span class="t3">contre</span><button class="pickbtn" data-act="pickDuel" data-side="B">${av(B,'md')}<span>${esc(whoCap(B))}</span></button></div>
 <div class="rvs"><b${lead===A?' class="lead"':''}>${x.me}</b><span>à</span><b${lead===B?' class="lead"':''}>${x.them}</b></div>
 <p class="hint" style="text-align:center;margin-top:0">${x.n?`${plural(x.n,'partie')} l’un contre l’autre${x.n-x.me-x.them?` · ${plural(x.n-x.me-x.them,'partie')} sans vainqueur entre eux`:''}`:'Pas encore d’affrontement sur cette période.'}</p>`;
 const per=gr.length?`<h3 class="rvh">Jeu par jeu</h3><div class="list">${gr.map(([gid,y])=>`<button type="button" class="li rvg" data-det="${det(gName(gid)+' · '+whoCap(A)+' contre '+whoCap(B),dPlays(y.ps))}">${thumb(gById(gid)||{name:'?'},'xs')}<span class="lt"><b class="t1">${esc(gName(gid))}</b><span class="t3">${plural(y.n,'partie')}</span></span><span class="rvsc"><b${y.a>y.b?' class="lead"':''}>${y.a}</b> – <b${y.b>y.a?' class="lead"':''}>${y.b}</b></span></button>`).join('')}</div>`:'';
 const vs=Object.entries(versus(P,A)).filter(([o])=>o!==B).sort((a,b)=>b[1].n-a[1].n);
 const others=vs.length?`<h3 class="rvh">${A==='me'?'Tes autres adversaires':'Les autres adversaires '+esc(deWho(A))}</h3><div class="list">${vs.map(([o,y])=>`<button type="button" class="li" data-act="duelSet" data-id="${esc(o)}">${av(o,'sm')}<span class="lt"><b class="t1">${esc(whoCap(o))}</b><span class="t3">${plural(y.n,'partie')}</span></span><span class="rvsc"><b${y.me>y.them?' class="lead"':''}>${y.me}</b> – <b${y.them>y.me?' class="lead"':''}>${y.them}</b></span></button>`).join('')}</div><p class="hint">Touche un adversaire pour voir le détail.</p>`:'';
 return card('Rivalités','Choisis deux personnes : leurs victoires l’une contre l’autre, au total et jeu par jeu.',head+per+others)}
function statsPeople(P,who){
 const ps=pStats(P),ids=Object.keys(ps);
 const lead=Object.entries(ps).filter(([,s])=>s.nc).sort((a,b)=>b[1].wc/b[1].nc-a[1].wc/a[1].nc||b[1].wc-a[1].wc||b[1].nc-a[1].nc);
 const A=ids.includes(UI.duelA)?UI.duelA:(ids.includes(who)?who:ids[0]);const B=ids.includes(UI.duelB)&&UI.duelB!==A?UI.duelB:ids.find(i=>i!==A);
 const riv=rivalCard(P,A,B);
 const vs=versus(P,who),vrows=Object.entries(vs).sort((a,b)=>b[1].n-a[1].n);
 const st=ids.map(i=>[i,streaks(P,i).best]).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const sc={};P.forEach(p=>{const s=obj(p.scores);Object.entries(s).forEach(([i,v])=>{v=num(v,NaN);if(!Number.isFinite(v))return;const g=gById(p.gameId);(sc[i]=sc[i]||[]).push(v)})});
 const rk=UI.rkv==='elo'?'elo':'pct';
 return card('Classement',rk==='elo'?'Points Elo : battre un joueur bien classé rapporte plus que battre un débutant. Tout le monde part de 1000. La flèche montre l’évolution sur les 5 dernières parties.':'Taux de victoire sur les parties compétitives (hors coopératif).',seg('rkv',[['pct','Victoires'],['elo','Elo']],rk)+(rk==='elo'?eloList(elo(P),x=>plural(x.n,'partie')):`<div>${lead.map(([id,s],i)=>`<button class="li" data-f="${esc(id)}" style="padding:10px 0;border-top:${i?'1px solid var(--line)':'0'}"><span class="rank${i===0?' r1':''}">${i+1}</span>${av(id,'md')}<span class="lt"><b class="t1" style="font-size:16px">${esc(whoCap(id))}</b><span class="t3">${plural(s.wc,'victoire')} sur ${plural(s.nc,'partie')}</span></span><span class="pctv">${pct(s.wc,s.nc)}</span></button>`).join('')||'<p class="hint">Aucune partie compétitive sur la période.</p>'}</div>`))
 +riv
 +(st.length?card('Plus longues séries de victoires','Victoires d’affilée sur les parties compétitives.',bars(st.map(([i,n])=>[whoCap(i),n,pCol(i),av(i,'sm')]))):'');
}
function statsRecords(P,who){
 const longest=P.reduce((m,p)=>num(p.duration)>num(m?.duration)?p:m,null);
 const shortest=P.filter(p=>num(p.duration)>0).reduce((m,p)=>!m||num(p.duration)<num(m.duration)?p:m,null);
 const biggest=P.reduce((m,p)=>players(p).length>(m?players(m).length:0)?p:m,null);
 const byDay={};P.forEach(p=>byDay[p.date]=(byDay[p.date]||0)+1);const bd=Object.entries(byDay).sort((a,b)=>b[1]-a[1])[0];
 const co=P.filter(p=>p.mode==='coop'),cow=co.filter(p=>p.result==='win').length;
 let big=null,tight=null;P.forEach(p=>{if(p.mode==='coop')return;const s=Object.entries(obj(p.scores)).map(([i,v])=>[i,num(v,NaN)]).filter(x=>Number.isFinite(x[1]));if(s.length<2)return;const lw=sheetOf(gById(p.gameId)).lowerWins;s.sort((a,b)=>lw?a[1]-b[1]:b[1]-a[1]);const gap=Math.abs(s[0][1]-s[1][1]);if(!big||gap>big.gap)big={p,gap,w:s[0][0]};if(gap>0&&(!tight||gap<tight.gap))tight={p,gap,w:s[0][0]}});
 const rec={};P.forEach(p=>{const lw=sheetOf(gById(p.gameId)).lowerWins;Object.entries(obj(p.scores)).forEach(([pid,v])=>{v=num(v,NaN);if(Number.isFinite(v)&&(!rec[p.gameId]||(lw?v<rec[p.gameId].v:v>rec[p.gameId].v)))rec[p.gameId]={v,pid,date:p.date}})});
 const r=(ic,label,val,sub)=>`<div class="rec"><span class="ri">${ICON(ic)}</span><span class="lt"><span class="t3">${label}</span><b class="t1" style="font-size:15px">${sub}</b></span><span class="rv">${val}</span></div>`;
 const rows=[longest&&num(longest.duration)?r('hour','Plus longue partie',durTxt(longest.duration),esc(gName(longest.gameId))+' · '+esc(fmtDate(longest.date))):'',shortest&&shortest!==longest?r('clock','Partie la plus rapide',durTxt(shortest.duration),esc(gName(shortest.gameId))+' · '+esc(fmtDate(shortest.date))):'',biggest?r('team','Plus grande tablée',players(biggest).length,esc(gName(biggest.gameId))+' · '+esc(fmtDate(biggest.date))):'',bd&&bd[1]>1?r('calendar','Plus de parties en un jour',bd[1],esc(fmtDate(bd[0]))):'',big&&big.gap>0?r('trophy','Victoire la plus écrasante',`+${fmtN(big.gap)}`,esc(whoCap(big.w))+' à '+esc(gName(big.p.gameId))):'',tight?r('hand','Victoire la plus serrée',`+${fmtN(tight.gap)}`,esc(whoCap(tight.w))+' à '+esc(gName(tight.p.gameId))):'',co.length?r('team','Coopératifs gagnés',pct(cow,co.length),`${cow} victoire${cow>1?'s':''} sur ${co.length}`):''].join('');
 const recRows=Object.entries(rec).sort((a,b)=>gName(a[0]).localeCompare(gName(b[0]),'fr'));
 return (rows?card('Les exploits','Les records de la période choisie.',`<div>${rows}</div>`):'')
 +card('Meilleur score par jeu','Le meilleur score noté pour chaque jeu (le plus bas pour les jeux où le plus bas gagne).',recRows.length?`<div>${recRows.map(([gid,x],i)=>`<div class="li" style="padding:10px 0;cursor:default;border-top:${i?'1px solid var(--line)':'0'}">${thumb(gById(gid)||{name:'?'},'xs')}<span class="lt"><b class="t1" style="font-size:15px">${esc(gName(gid))}</b><span class="t3">${esc(whoCap(x.pid))} · ${esc(fmtDate(x.date))}</span></span><b style="font-size:20px">${esc(fmtN(x.v))}</b></div>`).join('')}</div>`:'<p class="hint">Note des scores dans tes parties pour voir apparaître les records.</p>');
}
function statsTime(P){
 const ids=[...new Set(P.map(p=>p.gameId))].filter(id=>gById(id)&&P.some(p=>p.gameId===id&&num(p.duration)>0));
 if(!ids.length)return card('Durées réelles','Note la durée de tes parties, ou utilise le chronomètre de la feuille de score, pour connaître la vraie durée de chaque jeu.','');
 const rows=ids.map(id=>{const g=gById(id),d=durStats(id);return{g,d}}).sort((a,b)=>b.d.n-a.d.n);
 return card('Durées réelles','La durée moyenne mesurée de chaque jeu, comparée à celle de la boîte, et selon le nombre de joueurs.',`<div>${rows.map(({g,d},i)=>`<div class="li" style="padding:10px 0;cursor:default;align-items:flex-start;border-top:${i?'1px solid var(--line)':'0'}">${thumb(g,'xs')}<span class="lt"><b class="t1" style="font-size:15px">${esc(g.name)}</b><span class="t3">${num(g.duration)?'Boîte : '+durTxt(g.duration)+' · ':''}${plural(d.n,'partie')} mesurée${d.n>1?'s':''}</span><span class="t3" style="color:var(--sub)">${Object.entries(d.by).sort((a,b)=>a[0]-b[0]).map(([n,x])=>`à ${n} : ${durTxt(Math.round(x.avg))}`).join(' · ')}</span></span><b style="font-size:18px;white-space:nowrap">${durTxt(Math.round(d.avg))}</b></div>`).join('')}</div>`);
}

