/* ---------- événements ---------- */
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-act],[data-g],[data-p],[data-f],[data-np],[data-fk],[data-ft],[data-fnever],[data-rmf],[data-tg],[data-cx],[data-sm],[data-own],[data-ownc],[data-stp],[data-sw],[data-pick],[data-spick],[data-win],[data-mode],[data-res],[data-col],[data-avm],[data-avs],[data-avk],[data-ph],[data-other],[data-period],[data-stab],[data-opt],[data-cand],[data-gtab],[data-wwho],[data-wplace],[data-wtime],[data-wmood],[data-wweight],[data-wplay],[data-thm],[data-gview],[data-sem],[data-cset],[data-seopen],[data-setie],[data-setd],[data-pc],[data-mn],[data-crit],[data-gz],[data-gzq],[data-rate],[data-adcf],[data-stmode],[data-icol],[data-icv],[data-icg],[data-icpt],[data-adina],[data-secol],[data-serm],[data-adtab],[data-adfp],[data-wnp],[data-stm],[data-tview],[data-cview],[data-rkv],[data-sx],[data-px],[data-adfbf],[data-fbt],[data-fbs],[data-fp],[data-pal],[data-pk],[data-gnd],[data-obp],[data-tm],[data-wt],[data-det],[data-crm],[data-ck]');
 if(!t)return;const d=t.dataset;
 if(d.opt!==undefined){const o=pkOpts[+d.opt];closePk();if(o&&pkCb)pkCb(o.v);return}
 if(d.g){closePk();const fromWiz=dlg.open&&ctx.kind==='wiz';RET=fromWiz?{...ctx}:null;gameDetail(d.g);if(fromWiz){const h=dlg.querySelector('.dh');if(h)h.insertAdjacentHTML('afterbegin',`<button class="iconbtn" data-act="retWiz" aria-label="Retour aux jeux proposés">${ICON('left')}</button>`)}return}
 if(d.det)return openDet(d.det);
 if(d.p){const p=S.plays.find(x=>x.id===d.p);return p&&playView(p)}
 if(d.f){if(pkd.open)closePk();return friendForm(d.f)}
 if(d.np!==undefined){UI.np=UI.np===d.np?'':d.np;return render()}
 if(d.fk){UI[d.fk]=UI[d.fk]===d.fv&&d.fk!=='sort'?'':d.fv;if(d.fk==='sort')keepUI();return render()}
 if(d.ft){UI.types=UI.types.includes(d.ft)?UI.types.filter(x=>x!==d.ft):[...UI.types,d.ft];return render()}
 if(d.fnever){UI.never=!UI.never;return render()}
 if(d.rmf){const k=d.rmf;if(k.startsWith('t:'))UI.types=UI.types.filter(x=>x!==k.slice(2));else if(k==='never')UI.never=false;else UI[k]='';return render()}
 if(d.adtab){AD.tab=d.adtab;return render(true)}
 if(d.adfbf){AD.fbf=d.adfbf;return render(true)}
 if(d.fbt){const i=pkd.querySelector('#fbtx');if(i)FBN.text=i.value;FBN.type=d.fbt;return fbForm()}
 if(d.fbs){const id=(pkd.querySelector('[data-act=fbReply]')||{}).dataset.id;if(id){await SHR().admin.fbStatus(id,d.fbs);fbView(id);if(UI.tab==='admin')render(true)}return}
 if(d.adfp){AD.fp=+d.adfp;return render(true)}
 if(d.tview){UI.tview=d.tview;return render()}
 if(d.rkv){UI.rkv=d.rkv;return render()}
 if(d.cview){UI.cview=d.cview;return render()}
 if(d.fp){UI.first=UI.first===d.fp?'':d.fp;return render(true)}
 if(d.sx){const l=arr(UI.sx);UI.sx=l.includes(d.sx)?l.filter(x=>x!==d.sx):[...l,d.sx];return render(true)}
 if(d.px){ctx.exts=ctx.exts.includes(d.px)?ctx.exts.filter(x=>x!==d.px):[...ctx.exts,d.px];const z=$('#xz');if(z)z.innerHTML=playExtZone();return}
 if(d.pk){const P=stPeriod();UI.pk=d.pk;UI.pv=d.pk==='y'?P.v.slice(0,4):d.pk==='m'?(P.k==='y'?(P.v===String(new Date().getFullYear())?bilanDef():P.v+'-12'):bilanDef()):'';keepUI();return render()}
 if(d.stab){UI.stab=d.stab;keepUI();render();return window.scrollTo(0,0)}
 if(d.tg){t.setAttribute('aria-pressed',t.getAttribute('aria-pressed')!=='true');return}
 if(d.mn){const [m,v]=d.mn.split('|'),n=+v,l=ctx.mN[m]||(ctx.mN[m]=[]);ctx.mN[m]=l.includes(n)?l.filter(x=>x!==n):[...l,n];t.setAttribute('aria-pressed',ctx.mN[m].includes(n));return}
 if(d.crit){const k=d.crit;ctx.crit=ctx.crit.includes(k)?ctx.crit.filter(x=>x!==k):[...ctx.crit,k];const z=$('#gzbox');if(z)z.innerHTML=gzEdit();return}
 if(d.pc){const n=+d.pc;ctx.pc=ctx.pc.includes(n)?ctx.pc.filter(x=>x!==n):[...ctx.pc,n].sort((a,b)=>a-b);t.setAttribute('aria-pressed',ctx.pc.includes(n));return}
 if(d.gz){const [k,v]=d.gz.split('|'),cur=gzCur(k),nv=cur===+v?0:+v;if(k==='cx')ctx.cx=nv;else if(GZB.includes(k))ctx.gz[k]=nv;else ctx.gzx[k]=nv;const r=t.closest('.gz2');if(r){const op=!r.querySelector('.gzhelp').hidden;r.outerHTML=gzRow(k,'',nv);if(op){const n=dlg.querySelector(`[data-gzq="${k}"]`);if(n)n.closest('.gz2').querySelector('.gzhelp').hidden=false}}return}
 if(d.gzq){const h=t.closest('.gz2').querySelector('.gzhelp');h.hidden=!h.hidden;return}
 if(d.rate){const [gid,v]=d.rate.split('|');return rateGame(gid,+v)}
 if(d.adcf){AD.cf=d.adcf;return render(true)}
 if(d.stmode){UI.stmode=d.stmode;UI.stmodeSet=true;return render(true)}
 if(d.cx){ctx.cx=ctx.cx===+d.cx?0:+d.cx;t.parentNode.querySelectorAll('[data-cx]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cx===ctx.cx));return}
 if(d.sm)return setMode(d.sm);
 if(d.own){ctx.owners=ctx.owners.includes(d.own)?ctx.owners.filter(x=>x!==d.own):[...ctx.owners,d.own];return refreshOwners()}
 if(d.ownc){const [a,b]=d.ownc.split('|');const on=ctx.owners.includes(a)&&ctx.owners.includes(b);ctx.owners=on?ctx.owners.filter(x=>x!==a&&x!==b):[...new Set([...ctx.owners,a,b])];return refreshOwners()}
 if(d.stp){const box=t.closest('.stp'),inp=box.querySelector('input'),st=num(box.dataset.step,1);inp.value=Math.max(0,num(inp.value)+Number(d.stp)*st)||'';inp.dispatchEvent(new Event('input',{bubbles:true}));return}
 if(['se_auto','se_low','se_str','se_elim','se_last'].includes(d.sw)){const k={se_auto:'autoLast',se_low:'lowerWins',se_str:'stripes',se_elim:'elim',se_last:'lastOne'}[d.sw];if(k==='elim'){ctx.sheet.elim=!ctx.sheet.elim;return renderSE()}ctx.sheet[k]=!ctx.sheet[k];t.setAttribute('aria-checked',ctx.sheet[k]);return refreshSP()}
 if(d.sem){ctx.sheet.mode=d.sem;if(d.sem==='categories'&&!ctx.sheet.cats.length)ctx.sheet.cats=[normCat({name:''})];if(d.sem==='counter'&&ctx.sheet.roundLabel==='Manche')ctx.sheet.roundLabel='Tour';if(d.sem==='rounds'&&ctx.sheet.roundLabel==='Tour')ctx.sheet.roundLabel='Manche';return renderSE()}
 if(d.cset){const a=d.cset.indexOf('|'),b=d.cset.indexOf('|',a+1),x=ctx.sheet.cats[+d.cset.slice(0,a)],f=d.cset.slice(a+1,b),v=d.cset.slice(b+1);if(!x)return;if(f==='eff'){x.count=v!=='none';x.sign=v==='sub'?-1:v==='both'?0:1}else if(f==='icon')x.icon=x.icon===v?'':v;else x[f]=v;return renderSE()}
 if(d.seopen!==undefined){ctx.seOpen=ctx.seOpen===d.seopen?'':d.seopen;return renderSE()}
 if(d.setie!==undefined){ctx.sheet.tie=d.setie;return renderSE()}
 if(d.setd){ctx.sheet.tieDir=d.setd;return renderSE()}
 if(d.icv!==undefined){const v=okIcon(d.icv),cb=ICP&&ICP.cb;icPush(v);icpClose();if(cb)cb(v);return}
 if(d.icg!==undefined&&ICP){ICP.grp=+d.icg;return icpRender()}
 if(d.icpt&&ICP){ICP.tab=d.icpt;const w=$('#icpt');if(w)w.innerHTML=seg('icpt',[['emo','Emojis'],['gi','Dessins de jeux']],ICP.tab);return icpRender()}
 if(d.adina!==undefined){AD.ina=+d.adina;return render(true)}
 if(d.obp!==undefined&&OB.inv){OB.pick=d.obp;document.querySelectorAll('[data-obp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.obp===d.obp));const z=$('#obname');if(z)z.hidden=!!d.obp;return}
 if(d.gnd!==undefined&&ctx.kind==='friend'){ctx.gender=d.gnd;dlg.querySelectorAll('[data-gnd]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gnd===d.gnd));return}
 if(d.serm){const c=ctx.sheet;if(d.serm==='free'){c.maxRounds=0;c.perPlayer=0}else if(d.serm==='fixed'){c.perPlayer=0;c.maxRounds=c.maxRounds||5}else{c.maxRounds=0;c.perPlayer=c.perPlayer||1}return renderSE()}
 if(d.secol!==undefined){ctx.sheet.color=d.secol;return renderSE()}
 if(d.ck&&SH){const a=SH.values[d.ck]=SH.values[d.ck]||[],i=+d.i,on=!isOn(a[i]);a[i]=on?'1':'';for(let k=0;k<a.length;k++)if(a[k]===undefined)a[k]='';t.setAttribute('aria-pressed',on);updTotals();saveDraft();return}
 if(d.crm!==undefined){ctx.sheet.cats.splice(+d.crm,1);return renderSE()}
 if(d.sw){setSwitch(d.sw,!ctx[d.sw]);if(d.sw==='teams'){const z=$('#tlim');if(z)z.hidden=!ctx.teams}if(['mSolo','mCoop','teams'].includes(d.sw)){const k=d.sw==='teams'?'team':d.sw==='mSolo'?'solo':'coop',z=$('#mn-'+k);if(z)z.hidden=!ctx[d.sw]}if(ctx.kind==='game'&&!ctx.mDuel&&!ctx.mSolo&&!ctx.mCoop&&!ctx.teams){setSwitch('mSolo',true);const z=$('#mn-solo');if(z)z.hidden=false}if(d.sw==='pcOn'){['#pcchips','#pchint'].forEach(q=>{const z=$(q);if(z)z.hidden=!ctx.pcOn})}if(ctx.kind==='wiz')renderWiz();return}
 if(d.pal){try{localStorage.setItem('ludo-pal',d.pal)}catch(e){}applyPal(d.pal);t.parentNode.querySelectorAll('[data-pal]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pal===d.pal));return}
 if(d.thm){try{localStorage.setItem('ludo-theme',d.thm)}catch(e){}if(d.thm==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=d.thm;t.parentNode.querySelectorAll('[data-thm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.thm===d.thm));applyPal(curPal());return}
 if(d.gview){UI.gview=d.gview;keepUI();return render()}
 if(d.gtab){UI.gtab=d.gtab;UI.q='';keepUI();return render()}
 if(d.wwho){if(!ctx.who.includes(d.wwho)&&ctx.who.length>=ctx.np)return toast(`Déjà ${ctx.np} joueurs : augmente le nombre de joueurs`);ctx.who=ctx.who.includes(d.wwho)?ctx.who.filter(x=>x!==d.wwho):[...ctx.who,d.wwho];return renderWiz()}
 if(d.wnp){ctx.np=Math.min(20,Math.max(1,ctx.np+Number(d.wnp)));if(ctx.who.length>ctx.np)ctx.who=ctx.who.slice(0,ctx.np);return renderWiz()}
 if(d.stm){const [id,k]=d.stm.split('|');UI.stm[id]=k;return render(true)}
 if(d.wplace){ctx.place=d.wplace;return renderWiz()}
 if(d.wtime){ctx.time=d.wtime;return renderWiz()}
 if(d.wmood){ctx.moods=ctx.moods.includes(d.wmood)?ctx.moods.filter(x=>x!==d.wmood):[...ctx.moods,d.wmood];return renderWiz()}
 if(d.wweight){ctx.weight=d.wweight;return renderWiz()}
 if(d.wplay)return launchGame(d.wplay);
 if(d.cand){const c=(ctx.cands||[])[+d.cand];return c&&applyCand(c)}
 if(d.ph!==undefined){const x=(ctx.phc||[])[+d.ph];if(!x)return;t.parentNode.querySelectorAll('.phpick').forEach(b=>b.style.borderColor='');t.style.borderColor='var(--acc)';ctx.photo=x.src;refreshGPhoto();const v=await urlToData(x.src,640);if(ctx.photo===x.src){ctx.photo=okPhoto(v)||x.src;refreshGPhoto()}return}
 if(d.other!==undefined){const o=(ctx.others||[])[+d.other];if(o){const n=str(o.name,80)+(num(o.year)?' ('+num(o.year)+')':'');$('#gname').value=str(o.name,80);ctx.photo='';ctx.phc=[];ctx.wiki='';refreshGPhoto();findPhoto();aiFill(null,n)}return}
 if(d.pick){ctx.players=ctx.players.includes(d.pick)?ctx.players.filter(x=>x!==d.pick):[...ctx.players,d.pick];return refreshPzone()}
 if(d.spick){const g=sgG();if(!UI.sp.includes(d.spick)&&g&&UI.sp.length>=num(g.maxPlayers,99))return toast(`${g.name} se joue à ${num(g.maxPlayers)} maximum`);UI.sp=UI.sp.includes(d.spick)?UI.sp.filter(x=>x!==d.spick):[...UI.sp,d.spick];return render(true)}
 if(d.win){ctx.winners=ctx.winners.includes(d.win)?ctx.winners.filter(x=>x!==d.win):[...ctx.winners,d.win];t.setAttribute('aria-pressed',ctx.winners.includes(d.win));return}
 if(d.mode){ctx.mode=d.mode;return refreshPzone()}
 if(d.res){ctx.result=d.res;return refreshPzone()}
 if(d.tm){const [id,k]=d.tm.split('|');ctx.tms[id]=k;return refreshPzone()}
 if(d.wt){ctx.wt=ctx.wt===d.wt?'':d.wt;t.closest('.prows').querySelectorAll('[data-wt]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wt===ctx.wt));return}
 if(d.avm){ctx.mode=d.avm;t.parentNode.querySelectorAll('[data-avm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.avm===ctx.mode));return refreshAv()}
 if(d.avs!==undefined){const x=ctx.sugg[+d.avs];if(x){ctx.avatar=avNorm(x);refreshAv()}return}
 if(d.avk){const k=d.avk,L=AVO[k][1];ctx.avatar=avNorm(ctx.avatar);ctx.avatar[k]=(ctx.avatar[k]+Number(d.d)+L)%L;return refreshAv()}
 if(d.col){ctx.color=d.col;t.parentNode.querySelectorAll('[data-col]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.col===ctx.color));return}
 switch(d.act){
  case 'close':return closeDlg();
  case 'pkClose':if(ctx.kind==='game'&&ctx.sheetBak){ctx.sheet=JSON.parse(ctx.sheetBak);ctx.sheetBak=null}return closePk();
  case 'settings':return settings();
  case 'delAccount':{closeDlg();closePk();pkOpts=[];pkCb=null;pkd.innerHTML=`<div class="dh"><h2>Supprimer mon compte</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db"><p style="margin:0">Ton compte, ton pseudo et ton adresse e-mail seront supprimés. Tu ne pourras plus te connecter.</p><p style="margin:0">${SHR()?'Pour tes amis, tu restes présent dans vos parties et leurs statistiques, sous ton prénom, comme un joueur sans compte.':'Toutes tes données seront effacées.'}</p><p class="note" style="margin:0">Cette action est définitive.</p><label class="f">Ton mot de passe, pour confirmer<input id="delpw" type="password" autocomplete="current-password"></label><p id="delmsg" class="hint" role="alert" style="color:var(--danger)"></p></div><div class="df"><button class="btn sec" data-act="pkClose">Annuler</button><button class="btn danger" data-act="delAccountGo">Supprimer définitivement</button></div>`;show(pkd);return}
  case 'delAccountGo':{const pw=($('#delpw')||{}).value||'',m=$('#delmsg');if(!pw){m.textContent='Indique ton mot de passe.';return}if(!arm(t,'Touche encore pour confirmer la suppression'))return;t.disabled=true;m.textContent='Suppression en cours…';
   try{logEv('account_delete','a supprimé son compte','');await FB.deleteAccount(pw,SHR());closePk();toast('Ton compte a été supprimé')}catch(e){t.disabled=false;const c=String(e&&e.code||'');m.textContent=/wrong-password|invalid-credential/.test(c)?'Mot de passe incorrect.':c.includes('too-many')?'Trop d’essais, réessaie dans quelques minutes.':'La suppression a échoué ('+(c||'erreur')+').'}return}
  case 'instGo':return instGo();
  case 'instOff':{try{localStorage.setItem('ludo-install-off','1')}catch(e){}const b=document.getElementById('instb');if(b)b.remove();return}
  case 'instShow':{try{localStorage.removeItem('ludo-install-off')}catch(e){}closeDlg();return instGo()}
  case 'invite':return inviteFlow(d.id||'');
  case 'invMake':return invMake(t);
  case 'invShare':return invShare(t);
  case 'invCopy':return invShare(t,true);
  case 'invAccept':{const inv=pkd._inv;closePk();if(inv&&SHR()){await SHR().acceptAsFriend(inv);toast(`${inv.byName} fait partie de tes joueurs`);loadSugg(true)}return}
  case 'addSugg':return addSugg(d.id);
  case 'reqOk':case 'reqNo':{try{await SHR().answerRequest(d.id,d.act==='reqOk');toast(d.act==='reqOk'?'Ajouté à tes joueurs':'Demande refusée')}catch(e){toast(errMsg(e))}return}
  case 'reqCancel':{try{await SHR().cancelRequest(d.id);toast('Demande annulée')}catch(e){toast(errMsg(e))}return}
  case 'dupAdd':case 'dupNew':case 'dupNo':{const r=dupRes;dupRes=null;closePk();if(r)r(d.act==='dupAdd'?'add':d.act==='dupNew'?'new':null);return}
  case 'obJoin':{const sh=store&&store.api;if(!sh||!OB.inv)return;const n=($('#obn')||{}).value||'';if(!OB.pick&&!n.trim()){$('#obMsg').textContent='Indique ton prénom.';return}return obFinish(sh,OB.inv,OB.pick,n.trim())}
  case 'obFresh':{const sh=store&&store.api;if(!sh)return;const n=($('#obn')||{}).value||'';if(!n.trim()){$('#obMsg').textContent='Indique ton prénom.';return}return obFinish(sh,null,'',n.trim())}
  case 'obNoInv':{OB={inv:null,pick:'',err:''};try{localStorage.removeItem('ludo-invite')}catch(e){}return renderOnboard(store.api,'-')}
  case 'filters':return filtersSheet();
  case 'newGame':return SHR()?addGameFlow():gameForm();
  case 'haveIt':return haveIt(d.id);
  case 'whatsNew':return whatsNew();
  case 'notifs':return notifPanel();
  case 'notifGo':return notifGo(d.id);
  case 'pushTest':{const st=$('#pushst');if(st)st.textContent='Inscription du téléphone…';const ok=await FB.push.register(true);if(st)st.textContent=ok?'Envoi d’une notification de test…':'Inactives : '+FB.push.state.why;if(!ok)return;const r=await FB.push.test();if(st)st.textContent=/^200 .*"sent":[1-9]/.test(r)?'Test envoyé : la notification doit arriver dans quelques secondes':'Réponse du relais : '+r;return}
  case 'notifPerm':{try{await Notification.requestPermission()}catch(e){}try{if(FB&&FB.push&&await FB.push.register())toast('Ce téléphone recevra les notifications, même appli fermée')}catch(e){}return notifPanel()}
  case 'icoPick':{const i=+d.i;return iconPicker((ctx.sheet.cats[i]||{}).icon,v=>{const x=ctx.sheet.cats[i];if(x){x.icon=v;renderSE()}})}
  case 'icpClose':return icpClose();
  case 'noRate':{const g=gById(d.id);try{if(g)localStorage.setItem('ludo-norate-'+rKey(g),'1')}catch(e){}return closePk()}
  case 'icpNone':{const cb=ICP&&ICP.cb;icpClose();if(cb)cb('');return}
  case 'sgOk':case 'sgNo':{const x=S.sugg.find(y=>y.id===d.id);if(!x)return;if(d.act==='sgNo'&&!arm(t,'Touche encore pour refuser'))return;const ok=d.act==='sgOk',nm=(S.cat.find(c=>c.id===x.cid)||x).name;try{await SHR().admin.answerSuggestion(x.id,ok);notify(x.by,ok?'sugg_ok':'sugg_ko',ok?`Ta modification de ${nm} a été acceptée, merci !`:`Ta modification de ${nm} n’a pas été retenue`,x.cid);toast(ok?'Modification acceptée':'Modification refusée')}catch(e){toast(errMsg(e))}return}
  case 'catCreate':{const q=ctx.q||'';gameForm();const n=$('#gname');if(n){n.value=q;n.dispatchEvent(new Event('input',{bubbles:true}))}return}
  case 'pickSort':return openPicker('Trier les jeux',SORTS.map(([v,l])=>({v,label:l})),UI.sort,v=>{UI.sort=v;keepUI();render()});
  case 'pickStatsPlayer':return openPicker('Statistiques de…',personOpts(peopleIds(),[{v:'',label:'Tout le monde',sub:'Toutes les parties'}]),UI.spl,v=>{UI.spl=v;render()});
  case 'editAvatar':if(ctx.kind==='friend'&&!canEditPerson(ctx.id))return toast('Ce profil est géré par son propriétaire');return avatarEditor();
  case 'avDone':closePk();return refreshAvBtn();
  case 'chrono':{if(!SH)return;if(SH.run)pauseChrono();else{SH.run=Date.now();save('config','sheet',SH)}return render(true)}
  case 'addCat':{const c=$('#cats');c.insertAdjacentHTML('beforeend',catRow(''));numberCats();const i=c.querySelectorAll('input');i[i.length-1].focus();return}
  case 'rmCat':{t.closest('.catrow').remove();if(!dlg.querySelector('#cats .catrow'))setCats([]);return numberCats()}
  case 'aiSheet':return aiSheet(t);
  case 'sheetEditor':return sheetEditor();
  case 'adValid':{const c=S.cat.find(x=>x.id===d.id);if(!c)return;try{await SHR().admin.saveCatalog(c.id,c,true);toast(c.name+' validé');if(!c.fromBox)notify(c.createdBy,'game_ok',`${c.name} est validé et rejoint le catalogue`,c.id)}catch(e){toast(errMsg(e))}return}
  case 'adRefuse':{if(!arm(t,'Touche encore pour refuser'))return;try{await SHR().admin.setStatus(d.id,'refused');toast('Jeu refusé');const c=S.cat.find(x=>x.id===d.id);if(c&&!c.fromBox)notify(c.createdBy,'game_refused',`${c.name} n’a pas été retenu pour le catalogue`,c.id)}catch(e){toast(errMsg(e))}return}
  case 'adMerge':{const a=S.cat.find(x=>x.id===d.id),b=S.cat.find(x=>x.id===d.to);if(!a||!b)return;if(!arm(t,`Fusionner avec ${b.name} ?`))return;try{await SHR().admin.merge(a.id,b.id);toast(`${a.name} fusionné avec ${b.name}`);if(!a.fromBox)notify(a.createdBy,'game_merged',`${a.name} a été rattaché à la fiche ${b.name}`,b.id)}catch(e){toast(errMsg(e))}return}
  case 'adEdit':{const c=S.cat.find(x=>x.id===d.id);if(!c)return;gameForm({...c,owners:[]});ctx.catId=c.id;ctx.validate=false;ctx.sug=null;const h=dlg.querySelector('.dh h2');if(h)h.textContent=c.status==='ok'?'Fiche du catalogue':'Vérifier le jeu';const z=$('#ownz');if(z)z.closest('.card').remove();const f=dlg.querySelector('.df');if(f)f.innerHTML=c.status==='ok'?`<button class="btn sec" data-act="close">Annuler</button><button class="btn" data-act="adSave" data-v="0">Enregistrer</button>`:`<button class="btn sec" data-act="adSave" data-v="0">Enregistrer</button><button class="btn" data-act="adSave" data-v="1">Valider</button>`;return}
  case 'adSave':{ctx.validate=d.v==='1';const f=$('#gf');if(f)f.requestSubmit();return}
  case 'adBlock':{if(!arm(t,d.on?'Touche encore pour bloquer':'Touche encore pour débloquer'))return;try{await SHR().admin.block(d.id,!!d.on);AD.acc=null;toast(d.on?'Compte bloqué':'Compte débloqué');render(true)}catch(e){toast(errMsg(e))}return}
  case 'adFu':return openPicker('Compte',[{v:'',label:'Tous les comptes'},...(AD.acc||[]).map(a=>({v:a.uid,label:a.name||a.email||'?',sub:a.handle?'@'+a.handle:a.email}))],AD.fu,v=>{AD.fu=v;render(true)});
  case 'adFt':return openPicker('Type d’événement',[{v:'',label:'Tous les types'},...Object.entries(EVT).map(([k,[l]])=>({v:k,label:l}))],AD.ft,v=>{AD.ft=v;render(true)});
  case 'editPlay':{const p=S.plays.find(x=>x.id===d.id);closePk();return p&&playForm(p)}
  case 'pkBack':{const h=PKS.pop();if(h!==undefined){pkd.innerHTML=h;pkd.scrollTop=0}return}
  case 'coopEnd':{closePk();const mins=Math.max(1,Math.round(elapsed()/60000));render(true);playForm({gameId:SH.gameId,date:today(),duration:mins<600?mins:'',timed:true,players:SH.players,mode:'coop',result:d.r==='loss'?'loss':'win',teams:{},winners:[],scores:{}},null,true);return}
  case 'teamWin':{closePk();const k=d.k,mins=Math.max(1,Math.round(elapsed()/60000));render(true);playForm({gameId:SH.gameId,date:today(),duration:mins<600?mins:'',timed:true,players:SH.players,mode:SH.solo?'comp':'team',teams:SH.solo?{}:{...SH.teams},winTeam:SH.solo?'':k,winners:k?SH.players.filter(id=>String(SH.teams[id])===k):[],scores:{}},null,true);return}
  case 'stAdd':UI.stN=Math.min(tLim(sgG()).b,(UI.stN||2)+1);return render(true);
  case 'stDel':{UI.stN=Math.max(tLim(sgG()).a,(UI.stN||2)-1);for(const k of Object.keys(UI.stm||{}))if(+UI.stm[k]>UI.stN)UI.stm[k]=String(UI.stN);return render(true)}
  case 'retWiz':{if(RET){ctx=RET;RET=null;renderWiz()}return}
  case 'tAdd':ctx.tN=Math.min(tLim(gById(ctx.gameId)).b,(ctx.tN||2)+1);return refreshPzone();
  case 'tDel':{ctx.tN=Math.max(tLim(gById(ctx.gameId)).a,(ctx.tN||2)-1);for(const k of Object.keys(ctx.tms))if(+ctx.tms[k]>ctx.tN)ctx.tms[k]=String(ctx.tN);if(+ctx.wt>ctx.tN)ctx.wt='';return refreshPzone()}
  case 'revive':{SH.keep=SH.keep||{};SH.keep[d.id]=true;saveDraft();updTotals();toast(d.id==='me'?'Tu es de nouveau en jeu':`${pName(d.id)} est de nouveau en jeu`);return}
  case 'rowMenu':return rowMenu(+d.i);
  case 'rowEnter':{closePk();const i=+d.i,id=SH.players.find(p=>String((SH.values[p]||[])[i]??'').trim()==='')||SH.players[0];if(kbdPref()){const c=document.getElementById(`c-${id}-${i}`);if(c)c.focus()}else openPad(id,i);return}
  case 'rowRename':return rowRename(+d.i);
  case 'rowRenameOk':{const v=($('#rowname').value||'').trim().slice(0,40);if(v){SH.rows[+d.i]=v;saveDraft()}closePk();return render(true)}
  case 'rowClear':{const i=+d.i;for(const p of SH.players){const a=SH.values[p];if(Array.isArray(a)&&a.length>i)a[i]=''}saveDraft();closePk();toast('Scores effacés');return render(true)}
  case 'rowDel':{if(!arm(t,'Touche encore pour supprimer'))return;rowDelete(+d.i);saveDraft();closePk();toast('Manche supprimée');return render(true)}
  case 'recapBack':{closePk();if(recapRun&&SH&&!SH.run){SH.run=Date.now();save('config','sheet',SH)}return render(true)}
  case 'recapSave':{closePk();return finishSheet(true)}
  case 'leaveGo':{leaveOK=true;closePk();location.hash=d.h||'accueil';return}
  case 'usePad':{try{localStorage.removeItem('ludo-kbd')}catch(e){}return render(true)}
  case 'tieNew':{ctx.tieNew=!ctx.tieNew;renderSE();const i=$('#tieName');if(i)i.focus();return}
  case 'tieAdd':{const i=$('#tieName'),nm=String(i&&i.value||'').trim();if(!nm)return toast('Donne un nom à l’élément');const n=normCat({name:nm,count:false,desc:'Sert à départager en cas d’égalité.'});ctx.sheet.cats.push(n);ctx.sheet.tie=n.id;ctx.tieNew=false;renderSE();toast(`${nm} ajouté pour le départage`);return}
  case 'cadd':{const n=normCat({name:''});ctx.sheet.cats.push(n);ctx.seOpen=n.id;renderSE();const i=pkd.querySelectorAll('[data-cf$="|name"]');i[i.length-1].focus();return}
  case 'seAI':return seAI(t);
  case 'seDone':{ctx.sheetBak=null;closePk();const z=$('#shsum');if(z)z.innerHTML=sheetSummary(ctx.sheet);return}
  case 'newFriendGame':return gameForm(null,{owners:[]});
  case 'play':return playWizard();
  case 'wizNext':ctx.step=2;ctx.pickIdx=0;ctx.random=false;renderWiz();dlg.scrollTop=0;return;
  case 'wizBack':ctx.step=1;renderWiz();dlg.scrollTop=0;return;
  case 'wizRandom':{const n=suggest().length;if(n>1){let i;do{i=Math.floor(Math.random()*n)}while(i===ctx.pickIdx);ctx.pickIdx=i;ctx.random=true;renderWiz();dlg.scrollTop=0}return}
  case 'editGame':{const g=gById(d.id||ctx.id);if(g&&!canEditGame(g))return toast('Ce jeu est géré par son propriétaire');return gameForm(g)}
  case 'aiFill':return aiFill(t);
  case 'newPlay':if(!S.games.length){closeDlg();location.hash='jeux';return toast('Ajoute d’abord un jeu')}return playForm(null,d.game);
  case 'pickGame':return openPicker('Quel jeu ?',gameOpts(false),ctx.gameId,v=>{if(v!==ctx.gameId)ctx.exts=[];ctx.gameId=v;const z=$('#gbtn');if(z)z.innerHTML=gameBtn();const xz=$('#xz');if(xz)xz.innerHTML=playExtZone();const g=gById(v),di=dlg.querySelector('[name=duration]');if(g&&di&&!di.value&&num(g.duration))di.value=boxDur(g,ctx.players.length);if(g&&arr(g.types).includes('Coopératif')&&ctx.mode!=='coop'&&!ctx.id){ctx.mode='coop';refreshPzone()}});
  case 'pickPG':return openPicker('Filtrer par jeu',gameOpts(true),UI.pg,v=>{UI.pg=v;render()});
  case 'pickPP':return openPicker('Filtrer par joueur',personOpts(peopleIds(),[{v:'',label:'Tout le monde'}]),UI.pp,v=>{UI.pp=v;render()});
  case 'duelSet':{UI.duelB=d.id;render();const c=[...document.querySelectorAll('.duel')][0];if(c)c.scrollIntoView({block:'center'});return}
  case 'pickDuel':{const side=d.side==='B'?'duelB':'duelA';return openPicker('Choisir un joueur',personOpts(peopleIds()),UI[side],v=>{UI[side]=v;render()})}
  case 'pickSheetGame':return openPicker('Quel jeu ?',gameOpts(false),UI.sg,v=>{if(v!==UI.sg)UI.sx=[];UI.sg=v;render(true)});
  case 'pickPartner':return openPicker('En couple avec',personOpts(peopleIds().filter(i=>i!==ctx.id),[{v:'',label:'Personne'}]),ctx.partner,v=>{ctx.partner=v;const z=$('#pbtn');if(z)z.innerHTML=partnerBtn()});
  case 'perStep':{const P=stPeriod();if(P.k==='all')return;const n=bilanShift(P.v,num(d.k)),cur=iso(new Date()).slice(0,P.v.length);if(n>cur)return;UI.pv=n;return render()}
  case 'bilanGo':{try{localStorage.setItem('ludo-bilan',d.k)}catch(e){}UI.stab='over';UI.pk=d.k.length===4?'y':'m';UI.pv=d.k;UI.spl='';keepUI();if(location.hash==='#stats')render(true);else location.hash='stats';return}
  case 'bilanHide':{try{localStorage.setItem('ludo-bilan',d.k)}catch(e){}return render(true)}
  case 'extEdit':return extEdit(num(d.i,-1));
  case 'exOwn':{extRead();const l=arr(EX.owners);EX.owners=l.includes(d.id)?l.filter(x=>x!==d.id):[...l,d.id];return renderExt()}
  case 'exNoPh':{extRead();EX.photo='';return renderExt()}
  case 'exMod':{extRead();EX.mod=!EX.mod;return renderExt()}
  case 'exModeT':{extRead();const l=arr(EX.modes);EX.modes=l.includes(d.id)?l.filter(x=>x!==d.id):[...l,d.id];return renderExt()}
  case 'exCatAdd':{const v=((pkd.querySelector('#exc')||{}).value||'').trim().slice(0,40);extRead();if(v&&!arr(EX.cats).includes(v))EX.cats=[...arr(EX.cats),v].slice(0,12);renderExt();const i=pkd.querySelector('#exc');if(i)i.focus();return}
  case 'exCatDel':{extRead();EX.cats=arr(EX.cats).filter((_,i)=>i!==num(d.i));return renderExt()}
  case 'exDel':{if(!arm(t,'Touche encore pour supprimer'))return;ctx.exts.splice(EXi,1);closePk();extRefresh();return toast('Extension retirée · enregistre le jeu pour valider')}
  case 'exSave':{extRead();if(!EX.name){const m=pkd.querySelector('#exmsg');if(m)m.textContent='Donne un nom à l’extension.';return}
   const e={id:EX.id,name:EX.name,photo:okPhoto(EX.photo),owners:arr(EX.owners),mod:!!EX.mod,...(EX.mod?{minPlayers:EX.minPlayers,maxPlayers:EX.maxPlayers,duration:EX.duration,modes:arr(EX.modes),cats:arr(EX.cats)}:{})};
   if(EXi>=0)ctx.exts[EXi]=e;else ctx.exts.push(e);closePk();extRefresh();return toast(EXi>=0?'Extension modifiée · enregistre le jeu pour valider':'Extension ajoutée · enregistre le jeu pour valider')}
  case 'fbNew':return fbNew();
  case 'fbView':return fbView(d.id);
  case 'fbNoPh':{const i=pkd.querySelector('#fbtx');if(i)FBN.text=i.value;FBN.photo='';return fbForm()}
  case 'fbSend':{const sh=SHR(),i=pkd.querySelector('#fbtx'),v=i?i.value.trim():'';if(!sh)return;if(v.length<5){const m=pkd.querySelector('#fbmsg');if(m)m.textContent='Écris quelques mots.';return}
   t.disabled=true;try{await sh.feedback(FBN.type,v,okPhoto(FBN.photo),{appv:APPV,ua:navigator.userAgent.slice(0,200)});closePk();toast('Message envoyé, merci !');if(dlg.open&&ctx.kind==='settings')settings()}catch(e){t.disabled=false;const m=pkd.querySelector('#fbmsg');if(m)m.textContent=errMsg(e)+(String(e&&e.code).includes('permission')?' (règles à republier ?)':'');toast(errMsg(e))}return}
  case 'fbReply':{const sh=SHR(),i=pkd.querySelector('#fbre'),v=i?i.value.trim():'';if(!sh||!v)return;i.value='';try{await sh.fbReply(d.id,v)}catch(e){toast(errMsg(e))}return setTimeout(()=>fbView(d.id),60)}
  case 'drawFirst':return drawFirst(t);
  case 'ttGo':{const sec=ttSync();if(!sec)return;if(TT.run){TT.left=ttLeft();TT.run=false;clearInterval(TT.iv);TT.iv=0}else{if(TT.over||TT.left<=0)TT.left=sec*1000;TT.over=false;TT.run=true;TT.end=Date.now()+TT.left}return render(true)}
  case 'ttNext':{const sec=ttSync();if(!sec)return;SH.turn=(num(SH.turn)+1)%SH.players.length;saveDraft();clearInterval(TT.iv);TT.iv=0;TT.over=false;TT.run=true;TT.left=sec*1000;TT.end=Date.now()+TT.left;return render(true)}
  case 'cmtSend':{const sh=SHR(),i=$('#cmtIn'),v=i?i.value.trim():'';if(!sh||!v)return;i.value='';sh.comment(d.id,v).catch(()=>toast('Commentaire non envoyé'));return cmtRefresh(d.id)}
  case 'cmtDel':{const sh=SHR();if(!sh)return;if(!arm(t,'Supprimer ?'))return;sh.uncomment(d.id,num(d.at)).catch(()=>{});return cmtRefresh(d.id)}
  case 'takeSheet':{const sh=SHR();if(!sh)return;if((SH||draft())&&!arm(t,'Touche encore : ta feuille en cours sera remplacée'))return;const x=S.live.find(l=>l.id===d.id);const n=sh.takeSheet(d.id);if(!n)return toast('Cette feuille n’est plus disponible');const had=SH||draft();if(PAD)closePad();dropDraft();if(had)del('config','sheet');gone.delete('sheet');SH=adopt(n);save('config','sheet',SH);toast(`Feuille reprise${x?' de '+pName(x.holder):''}`);if(location.hash==='#feuille')render(true);else location.hash='feuille';return}
  case 'openSheet':if(!S.games.length){location.hash='jeux';return toast('Ajoute d’abord un jeu')}location.hash='feuille';return;
  case 'sheetFor':closeDlg();if(!SH&&!draft()){if(UI.sg!==d.game)UI.sx=[];UI.sg=d.game}else toast('Une feuille est déjà en cours');if(location.hash==='#feuille')render(true);else location.hash='feuille';return;
  case 'startSheet':return startSheet();
  case 'addRow':{if(PAD&&!padCommit())return;if(t.hidden)return;const n=SH.rows.length+1;SH.rows.push(SH.mode==='rounds'?((SH.cfg&&SH.cfg.roundLabel)||'Manche')+' '+n:'Ligne '+n);saveDraft();render(true);sheetEnd();if(!kbdPref())openPad(SH.players[0],n-1);else{const c=document.getElementById(`c-${SH.players[0]}-${n-1}`);if(c)c.focus()}return}
  case 'finishSheet':return finishSheet();
  case 'abandonSheet':{if(!arm(t,'Touche encore pour abandonner'))return;if(PAD)closePad();dropDraft();del('config','sheet');toast('Feuille abandonnée');return render(true)}
  case 'reset':Object.assign(UI,{q:'',np:'',dur:'',age:'',cx:'',own:'',types:[],never:false});return render();
  case 'nmine':UI.nmine=!UI.nmine;keepUI();return render();
  case 'f7Open':closeDlg();return F7.open(false);
  case 'f7Online':closeDlg();return F7.open(true);
  case 'f7Table':closeDlg();return F7.openTable(d.id);
  case 'resetPlays':UI.pg='';UI.pp='';return render();
  case 'addType':{const i=$('#newType'),v=i.value.trim().slice(0,30);if(!v)return;let b=[...dlg.querySelectorAll('#gtypes [data-tg]')].find(x=>x.dataset.tg.toLowerCase()===v.toLowerCase());if(!b){b=document.createElement('button');b.type='button';b.className='chip';b.dataset.tg=v;b.textContent=v;$('#gtypes').append(b)}b.setAttribute('aria-pressed','true');i.value='';return}
  case 'addFriendInline':{const i=$('#nfp');const id=await newFriend(i.value);if(id){if(!ctx.players.includes(id))ctx.players.push(id);refreshPzone();toast(pName(id)+' joue à cette partie')}return}
  case 'delGame':{if(!arm(t))return;const id=ctx.id;for(const p of S.plays.filter(p=>p.gameId===id))if(!await del('plays',p.id))return;if(await del('games',id)){closeDlg();toast('Jeu supprimé')}return}
  case 'delPlay':{if(!arm(t))return;if(await del('plays',ctx.id)){closeDlg();toast('Partie supprimée')}return}
  case 'delFriend':{if(!arm(t))return;const id=ctx.id,p=partnerOf(id);if(p)await savePerson(p,{partner:''});if(await del('friends',id)){closeDlg();toast(SHR()?'Retiré de tes joueurs':'Joueur supprimé')}return}
  case 'copy':{const x=$('#exp');try{await navigator.clipboard.writeText(x.value);toast('Sauvegarde copiée')}catch(err){x.focus();x.select();toast('Texte sélectionné : copie-le avec ton appareil')}return}
  case 'advanced':return advanced();
  case 'expFile':return expFile();
  case 'logout':closeDlg();return FB&&FB.signOut();
  case 'signup':return authAct('signup');
  case 'resetpw':return authAct('reset');
  case 'findPhoto':return findPhoto();
  case 'noPhoto':ctx.photo='';return refreshGPhoto();
  case 'noFPhoto':ctx.photo='';return refreshAv();
  case 'avMore':ctx.sugg=avSugg();return refreshAv();
 }
});
document.addEventListener('change',e=>{
 const id=e.target.id;
 if(id==='impfile'&&e.target.files&&e.target.files[0]){const fl=e.target.files[0];fl.text().then(doImport).catch(()=>toast('Lecture du fichier impossible'));e.target.value='';return}
 if(SH&&SH.mode==='counter'&&e.target.dataset&&e.target.dataset.cell!==undefined&&rowFilled(SH.rows.length-1)){SH.rows.push(((SH.cfg&&SH.cfg.roundLabel)||'Tour')+' '+(SH.rows.length+(SH.rows[0]==='Départ'?0:1)));saveDraft();setTimeout(()=>{render(true);sheetEnd()},0)}
 {const t=e.target;if(SH&&t.dataset&&t.dataset.cell!==undefined){const bad=roundCap(t.dataset.cell,+t.dataset.i,t.value);if(bad){toast(bad);t.value='';t.dispatchEvent(new Event('input',{bubbles:true}));return}}}
 {const t=e.target,cf=SH&&SH.cfg;if(t.dataset&&t.dataset.cell!==undefined&&cf&&cf.roundTotal&&cf.autoLast&&SH.mode==='rounds'){const i=+t.dataset.i,empty=SH.players.filter(p=>String((SH.values[p]||[])[i]??'').trim()==='');if(empty.length&&SH.players.reduce((s,p)=>s+cellN((SH.values[p]||[])[i]),0)===cf.roundTotal){for(const p of empty){const a=SH.values[p]=SH.values[p]||[];a[i]='0';for(let k=0;k<a.length;k++)if(a[k]===undefined)a[k]='';const el=document.getElementById(`c-${p}-${i}`);if(el)el.value='0'}updTotals();saveDraft()}else if(empty.length===1){const sum=SH.players.reduce((s,p)=>s+cellN((SH.values[p]||[])[i]),0),v=String(Math.round((cf.roundTotal-sum)*100)/100),p=empty[0],a=SH.values[p]=SH.values[p]||[];a[i]=v;for(let k=0;k<a.length;k++)if(a[k]===undefined)a[k]='';const el=document.getElementById(`c-${p}-${i}`);if(el)el.value=v;updTotals();saveDraft()}}}
 if(id==='fbfile'&&e.target.files&&e.target.files[0]&&FBN){const i=pkd.querySelector('#fbtx');if(i)FBN.text=i.value;blobToData(e.target.files[0],1000).then(v=>{FBN.photo=okPhoto(v)&&v.length<700000?v:'';if(!FBN.photo)toast('Capture trop lourde');fbForm()}).catch(()=>toast('Impossible de lire cette image'))}
 if(id==='xfile'&&e.target.files&&e.target.files[0]&&EX){blobToData(e.target.files[0],360).then(v=>{extRead();EX.photo=okPhoto(v).length<160000?okPhoto(v):'';if(!EX.photo)toast('Photo trop lourde');renderExt()}).catch(()=>toast('Impossible de lire cette image'))}
 if((id==='gfile'||id==='ffile')&&e.target.files&&e.target.files[0]){const file=e.target.files[0],sq=id==='ffile';blobToData(file,sq?320:800,sq).then(v=>{ctx.photo=v;sq?refreshAv():refreshGPhoto()}).catch(()=>toast('Impossible de lire cette image'))}
});
document.addEventListener('input',e=>{
 const t=e.target,d=t.dataset||{};
 if(t.id==='q'){UI.q=t.value;render()}
 else if(t.id==='nf')UI.nf=t.value;
 else if(t.id==='pks'){const q=normTxt(t.value.trim());pkd.querySelectorAll('[data-opt]').forEach(b=>b.hidden=!!q&&!b.dataset.lbl.includes(q))}
 else if(d.score!==undefined)ctx.scores[d.score]=t.value;
 else if(d.se){const k=d.se;ctx.sheet[k]=k==='roundLabel'?t.value.slice(0,20):k==='desc'?t.value.slice(0,300):k==='first'?t.value.slice(0,80):Math.max(0,num(t.value.replace(',','.')));refreshSP()}
 else if(d.tsc!==undefined&&ctx.kind==='play'){ctx.tsc[d.tsc]=t.value}
 else if(t.id==='icpq'&&ICP){ICP.q=t.value;icpRender()}
 else if(t.id==='cq'&&ctx.kind==='addg'){ctx.q=t.value;catResults()}
 else if(t.id==='adcq'){AD.cq=t.value;clearTimeout(window._adq);window._adq=setTimeout(()=>{render(true);const i=$('#adcq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)}
 else if(d.cf){const [i,f]=d.cf.split('|'),x=ctx.sheet.cats[+i];if(x){const v=t.value;if(f==='name')x.name=v.slice(0,40);else if(f==='desc')x.desc=v.slice(0,300);else if(f==='icon'){x.icon=v.slice(0,8);const s=t.closest('.sehd,.sebody')&&t.closest('.secard').querySelector('.seic');if(s)s.innerHTML=x.icon?esc(x.icon):'<span class="dot"></span>'}else{const n=num(v.replace(',','.'),f==='pts'?0:1);x[f]=f==='pts'?n:n>0?n:1}refreshSP()}}
 else if(d.cell!==undefined&&SH){if(SH.keep)delete SH.keep[d.cell];const v=SH.values[d.cell]=SH.values[d.cell]||[];v[+d.i]=t.value.slice(0,12);for(let i=0;i<v.length;i++)if(v[i]===undefined)v[i]='';updTotals();saveDraft()}
 else if(d.rl!==undefined&&SH){SH.rows[+d.rl]=t.value.slice(0,40);saveDraft()}
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter')return;const t=e.target;
 if(t.id==='newType'){e.preventDefault();dlg.querySelector('[data-act=addType]').click()}
 else if(t.id==='nfp'){e.preventDefault();dlg.querySelector('[data-act=addFriendInline]').click()}
 else if(t.id==='gname'&&ask){e.preventDefault();const b=dlg.querySelector('[data-act=aiFill]');b&&b.click()}
 else if(t.dataset&&t.dataset.cell!==undefined){e.preventDefault();const n=document.getElementById(`c-${t.dataset.cell}-${+t.dataset.i+1}`);if(n)n.focus();else t.blur()}
});
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target;
 if(f.id==='authForm')return authAct('login');
 if(f.id==='gf')saveGame(f);else if(f.id==='pf')savePlay(f);else if(f.id==='ff')saveFriend(f);
 else if(f.id==='obCode'){const v=($('#obc').value||'').trim().toUpperCase();if(v){try{localStorage.setItem('ludo-invite',v)}catch(e){}OB={inv:null,pick:'',err:''};renderOnboard(store.api,v)}}
 else if(f.id==='wizAdd'&&ctx.kind==='wiz'){const v=$('#wzn').value.trim();if(!v)return;let id=null;if(SHR()&&v.startsWith('@')){const p=await SHR().findHandle(v);if(!p)return toast('Aucun joueur avec ce pseudo');if(!S.friends.some(f=>f.id===p.id)){await addPerson(p.id);if(!S.friends.some(f=>f.id===p.id))return renderWiz()}id=p.id}else id=await newFriend(v);if(id){if(!ctx.who.includes(id)){ctx.who.push(id);if(ctx.who.length>ctx.np)ctx.np=ctx.who.length}renderWiz()}}
 else if(f.id==='hdForm'){if(await setHandleUI($('#hdin').value,$('#hdmsg')))render(true)}
 else if(f.id==='nfForm'&&SHR()&&/^\s*@/.test(UI.nf)){const p=await SHR().findHandle(UI.nf);if(!p)return toast('Aucun joueur avec ce pseudo');if(p.id===SHR().pid)return toast('C’est toi !');if(S.friends.some(f=>f.id===p.id))return toast(p.name+' fait déjà partie de tes joueurs');if(S.pend.some(f=>f.id===p.id))return toast('Demande déjà envoyée');UI.nf='';await addPerson(p.id);render(true)}
 else if(f.id==='nfForm'){const id=await newFriend(UI.nf);if(id){UI.nf='';render();toast(pName(id)+' fait partie de tes joueurs')}}
});
// Un formulaire en cours de saisie ne se ferme pas par erreur : un appui à côté ne fait rien,
// et le bouton retour demande une confirmation (deuxième appui dans les 3 secondes).
const hasForm=d=>!!d.querySelector(d===pkd?'#exn,#fbtx':'form');
let leaveAt=0;
dlg.addEventListener('click',e=>{if(e.target!==dlg)return;if(hasForm(dlg))return toast('Touche × ou Annuler pour fermer');closeDlg()});
pkd.addEventListener('click',e=>{if(e.target!==pkd)return;if(hasForm(pkd))return;closePk()});
[dlg,pkd].forEach(d=>d.addEventListener('cancel',e=>{if(!hasForm(d))return;if(Date.now()-leaveAt<3000){leaveAt=0;return}e.preventDefault();leaveAt=Date.now();toast('Encore une fois pour quitter sans enregistrer')}));
pkd.addEventListener('close',()=>{if(ctx.kind==='friend')refreshAvBtn()});
dlg.addEventListener('close',()=>{if(aiCtl){aiCtl.abort();aiCtl=null}if(ctx.kind==='filters')ctx={}});
let leaveOK=false;
function askLeave(h){pkOpts=[];pkCb=null;pkd.innerHTML=`<div class="dh"><h2>Quitter la partie ?</h2><button class="x" data-act="pkClose" aria-label="Rester">${ICON('x')}</button></div><div class="db"><p style="margin:0">La feuille reste enregistrée et le chronomètre se met en pause. Tu pourras la reprendre depuis l’accueil ou l’onglet Parties.</p></div><div class="df"><button class="btn sec" data-act="pkClose">Rester</button><button class="btn" data-act="leaveGo" data-h="${esc(h)}">Quitter</button></div>`;show(pkd)}
const route=()=>{const h=location.hash.slice(1);if(UI.tab==='feuille'&&h!=='feuille'&&SH&&!leaveOK){history.replaceState(null,'','#feuille');return askLeave(h||'accueil')}leaveOK=false;if(UI.tab==='feuille'&&h!=='feuille')pauseChrono();UI.tab=['accueil','jeux','parties','amis','stats','feuille','admin'].includes(h)?h:'accueil';closePk();if(dlg.open&&ctx.kind!=='play')closeDlg();render(true)};
let tx=0,ty=0,tOk=false;const TABS=['accueil','jeux','parties','amis','stats'];
document.addEventListener('touchstart',e=>{const t=e.target;tOk=TABS.includes(UI.tab)&&!dlg.open&&!pkd.open&&!document.body.classList.contains('locked')&&!t.closest('.hs,.scroll,input,textarea,.seg');if(tOk){tx=e.touches[0].clientX;ty=e.touches[0].clientY}},{passive:true});
document.addEventListener('touchend',e=>{if(!tOk)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.abs(dx)>80&&Math.abs(dy)<Math.abs(dx)*.5){const i=TABS.indexOf(UI.tab)+(dx<0?1:-1);if(i>=0&&i<TABS.length)location.hash=TABS[i]}},{passive:true});
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});

/* ---------- bandeau « Installer l'application » ---------- */
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
const isMobileDev=()=>/Android|iPhone|iPad|iPod|Mobi|Tablet/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isIOS=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let BIP=null,INSTALLED=false;
const instOff=()=>{try{return localStorage.getItem('ludo-install-off')==='1'}catch(e){return false}};
function instBanner(){
 let b=document.getElementById('instb');
 const show=isMobileDev()&&!isStandalone()&&!instOff();
 if(!show){if(b)b.remove();return}
 if(!b){b=document.createElement('div');b.id='instb';b.setAttribute('role','region');b.setAttribute('aria-label','Installer l’application');document.body.appendChild(b)}
 b.innerHTML=INSTALLED
  ?`<img src="icon-192.png?v=1.7.1" alt=""><span class="lt"><b>L’application est installée</b><span>Ouvre-la depuis ton écran d’accueil pour une utilisation plein écran.</span></span><button class="x" data-act="instOff" aria-label="Fermer">${ICON('x')}</button>`
  :`<img src="icon-192.png?v=1.7.1" alt=""><span class="lt"><b>Installer l’application ?</b><span>Ludothèque sur ton écran d’accueil, comme une vraie appli.</span></span><button class="btn" data-act="instGo">Installer</button><button class="x" data-act="instOff" aria-label="Ne plus proposer">${ICON('x')}</button>`;
}
async function instGo(){
 if(BIP){BIP.prompt();try{const r=await BIP.userChoice;if(r&&r.outcome==='accepted'){BIP=null;instBanner()}}catch(e){}return}
 pkOpts=[];pkCb=null;
 pkd.innerHTML=`<div class="dh"><h2>Installer l’application</h2><button class="x" data-act="pkClose" aria-label="Fermer">${ICON('x')}</button></div><div class="db"><ol class="steps">${isIOS()
  ?'<li>Ouvre ce site dans <b>Safari</b>.</li><li>Touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut).</li><li>Choisis <b>Sur l’écran d’accueil</b>, puis <b>Ajouter</b>.</li>'
  :'<li>Ouvre ce site dans <b>Chrome</b>.</li><li>Touche le menu <b>⋮</b> en haut à droite.</li><li>Choisis <b>Installer l’application</b> (ou <b>Ajouter à l’écran d’accueil</b>).</li>'}</ol><p class="hint">L’application s’ouvre ensuite depuis son icône, en plein écran, et fonctionne même hors ligne.</p></div><div class="df"><button class="btn" data-act="pkClose">Compris</button></div>`;show(pkd)}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;INSTALLED=false;instBanner()});
addEventListener('appinstalled',()=>{BIP=null;INSTALLED=true;instBanner()});
(async()=>{try{if(navigator.getInstalledRelatedApps){const a=await navigator.getInstalledRelatedApps();if(a&&a.length){INSTALLED=true}}}catch(e){}instBanner()})();

