/* ---------- démarrage ---------- */
let user=null,unsubs=[],FB=null;
const AUTHERR={'auth/invalid-credential':'E-mail ou mot de passe incorrect.','auth/wrong-password':'E-mail ou mot de passe incorrect.','auth/user-not-found':'Aucun compte avec cet e-mail.','auth/email-already-in-use':'Un compte existe déjà avec cet e-mail : connecte-toi.','auth/weak-password':'Mot de passe trop court (6 caractères minimum).','auth/invalid-email':'Adresse e-mail invalide.','auth/missing-password':'Indique un mot de passe.','auth/network-request-failed':'Pas de connexion internet.','auth/too-many-requests':'Trop d’essais, patiente quelques minutes.','auth/operation-not-allowed':'La connexion par e-mail n’est pas activée dans Firebase (voir le guide).'};
function renderAuth(msg){
 main.innerHTML=`<div class="auth"><div><h2>Connexion</h2><p class="hint" style="margin-top:6px">Tes jeux, joueurs et parties sont enregistrés sur ton compte et synchronisés entre tes appareils.</p></div>
 <form id="authForm"><label class="f">E-mail<input name="email" type="email" autocomplete="email" required></label><label class="f">Mot de passe<input name="pw" type="password" autocomplete="current-password"></label>
 <div class="row"><button class="btn" type="submit">Se connecter</button><button class="btn sec" type="button" data-act="signup">Créer mon compte</button></div>
 <div><button class="link" type="button" data-act="resetpw">Mot de passe oublié</button></div><p id="authMsg" class="hint" role="alert"></p></form></div>`;
 if(msg)$('#authMsg').textContent=msg;
 {let c='';try{c=localStorage.getItem('ludo-invite')||''}catch(e){}if(c)$('#authForm').insertAdjacentHTML('beforebegin','<p class="note" style="margin:0">Tu as reçu une invitation. Crée ton compte (ou connecte-toi) pour rejoindre la ludothèque de ton ami.</p>')}
}
async function authAct(kind){
 const f=$('#authForm');if(!f||!FB)return;const email=f.elements.email.value.trim(),pw=f.elements.pw.value,m=$('#authMsg');
 if(!email){m.textContent='Indique ton e-mail.';return}
 m.textContent='Un instant…';
 try{
  if(kind==='reset'){await FB.reset(email);m.textContent='E-mail de réinitialisation envoyé (regarde aussi dans les spams).';return}
  if(kind==='signup')await FB.signUp(email,pw);else await FB.signIn(email,pw);
 }catch(e){m.textContent=AUTHERR[e&&e.code]||'Connexion impossible ('+String(e&&e.code||'erreur')+').'}
}
function subscribeAll(remote){
 const ready=new Set();let timedOut=false;
 const tm=remote?setTimeout(()=>{timedOut=true;note(navigator.onLine?'Chargement de tes données… si rien n’apparaît, vérifie ta connexion.':'Hors ligne : tu peux continuer, tout sera synchronisé au retour du réseau.')},15000):0;
 const cols=['games','plays','friends','config',...(store.shared?['ext','gref','pend','reqs','cat','notifs','sugg','rates','live','fb','tables']:[])];
 for(const c of cols){
  const u=store.sub(c,(rows,meta)=>{S[c]=rows.filter(r=>r&&typeof r.id==='string');if(c==='notifs')notifHook(S.notifs);if(c==='live')liveHook();if(c==='tables'){try{F7.onTables()}catch(e){console.warn(e)}if(UI.tab==='accueil')render(true)}if(c==='fb'){const v=pkd.open&&pkd.querySelector('[data-act=fbReply]');if(v&&!(pkd.querySelector('#fbre')||{}).value)fbView(v.dataset.id)}if(c==='games'||c==='gref'){RAWG[c]=S[c]}if(['games','gref','cat'].includes(c))catSync();if(remote){ready.add(c);if(ready.size===cols.length){clearTimeout(tm);if(timedOut)note('')}}render()},
   e=>{clearTimeout(tm);note(String(e&&e.code).includes('permission')?'Accès refusé par la base : vérifie les règles Firestore (voir le guide).':'La connexion aux données a été interrompue. Recharge l’application.')});
  if(typeof u==='function')unsubs.push(u);
 }
}
const fbReady=()=>new Promise(r=>{if(window.LUDO_FB!==undefined)return r(window.LUDO_FB);let done=false;const fin=()=>{if(!done){done=true;r(window.LUDO_FB||null)}};addEventListener('ludo-fb',fin,{once:true});setTimeout(fin,15000)});
async function init(){applyPal(curPal());
 {const q=new URLSearchParams(location.search).get('invite');if(q){try{localStorage.setItem('ludo-invite',q.toUpperCase())}catch(e){}history.replaceState(null,'',location.pathname+location.hash)}}
 const configured=!!((window.LUDO_FIREBASE||{}).apiKey&&!/A_REMPLIR/.test(String(window.LUDO_FIREBASE.apiKey)));
 if(configured){document.body.classList.add('locked');main.innerHTML=LOADER('Chargement…')}
 FB=configured?await fbReady():null;
 if(!FB){
  document.body.classList.remove('locked');route();store=localStore();
  note(configured?'Mode local : impossible de joindre Firebase (pas de réseau ?). Les données restent sur cet appareil.':'Mode local : Firebase n’est pas encore configuré (fichier config.js). Les données restent sur cet appareil.');
  subscribeAll(false);return;
 }
 if(FB.aiEnabled)ask={json:(p,o)=>FB.askJSON(p,o)};
 FB.onAuth(async u=>{
  user=u;unsubs.forEach(f=>{try{f()}catch(_){}});unsubs=[];
  if(store&&store.api)try{store.api.stop()}catch(_){}
  S.games=[];S.plays=[];S.friends=[];S.config=[];S.ext=[];S.gref=[];S.pend=[];S.reqs=[];S.cat=[];S.notifs=[];S.sugg=[];S.rates=[];NSEEN=null;SUGG=null;SH=null;closeDlg();note('');
  if(!u){store=null;document.body.classList.add('locked');renderAuth();return}
  const onErr=e=>toast(errMsg(e));
  const legacyStore=()=>{const raw=FB.store(u.uid);store={sub:raw.sub,set:(c,id,d)=>raw.set(c,id,d,onErr),del:(c,id)=>raw.del(c,id,onErr)};document.body.classList.remove('locked');route();subscribeAll(true)};
  if(!FB.shared)return legacyStore();
  const sh=FB.shared(u.uid,u.email);store=null;document.body.classList.add('locked');main.innerHTML=LOADER('Chargement de ta ludothèque…');
  let st;
  try{st=await sh.start()}catch(e){
   console.warn('partage',e);const c=String(e&&e.code||'');
   if(c==='blocked'){main.innerHTML=`<div class="auth"><h2>Compte bloqué</h2><p class="hint">Ton compte a été bloqué par l’administrateur de l’application.</p><button class="btn sec" data-act="logout">Se déconnecter</button></div>`;return}
   if(c.includes('permission')){legacyStore();note(`Le partage entre amis attend la mise à jour des règles Firestore (voir le guide). En attendant, ta ludothèque fonctionne comme avant. Détail : ${String(e.step||'démarrage').replace(/[<>&]/g,'')} · ${c} · ${String(u.email||'?').replace(/[<>&]/g,'')} · ${u.uid.slice(0,6)}`);return}
   main.innerHTML=`<div class="auth"><h2>Connexion nécessaire</h2><p class="hint">${c.includes('unavailable')?'Le premier chargement de ta ludothèque demande une connexion internet.':'Impossible de charger ta ludothèque.'} Vérifie ta connexion puis réessaie.</p><button class="btn" onclick="location.reload()">Réessayer</button></div>`;return}
  if(user!==u)return;
  if(st==='onboard'){OB={inv:null,pick:'',err:''};store={shared:true,api:sh,sub(){},set:async()=>{},del:async()=>{}};return renderOnboard(sh)}
  startShared(sh);
  // Notifications sur ce téléphone même appli fermée (si déjà autorisées) : on enregistre ou rafraîchit son jeton.
  setTimeout(()=>{try{if(FB.push)FB.push.register()}catch(e){}},3000);
 });
 addEventListener('offline',()=>note('Hors ligne : tu peux continuer, tout sera synchronisé au retour du réseau.'));
 addEventListener('online',()=>note(''));
}
init();
}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* ---------- versions : détection d'une mise à jour et nouveautés ---------- */
{
 const APPV=document.documentElement.dataset.appv;
 const vcmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
 let shown='';
 const check=()=>fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.version||vcmp(j.version,APPV)<=0||shown===j.version)return;shown=j.version;
  let b=document.getElementById('updb');if(!b){b=document.createElement('div');b.id='updb';b.setAttribute('role','region');b.setAttribute('aria-label','Mise à jour');document.body.appendChild(b)}
  b.innerHTML=`<img src="icon-192.png?v=1.7.1" alt=""><span class="lt"><b>Nouvelle version ${String(j.version).replace(/[<>&"]/g,'')}</b><span>Des nouveautés et corrections sont prêtes.</span></span><button class="btn" id="updgo">Mettre à jour</button><button class="x" id="updx" aria-label="Plus tard">✕</button>`;
  b.querySelector('#updgo').onclick=async()=>{b.querySelector('#updgo').textContent='…';try{const r=await navigator.serviceWorker.getRegistration();if(r)await r.update()}catch(e){}location.reload()};
  b.querySelector('#updx').onclick=()=>b.remove()}).catch(()=>{});
 addEventListener('load',()=>setTimeout(check,4000));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 setInterval(check,30*60*1000);
}
