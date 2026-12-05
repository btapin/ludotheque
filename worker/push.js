// Relais de notifications de « Ma ludothèque » (Cloudflare Worker, gratuit).
// L'appli crée d'abord la notification dans Firestore (notifs/{id}), puis appelle ce relais avec l'identifiant.
// Le relais vérifie que l'appel vient bien de l'auteur de la notification, puis l'envoie sur les téléphones
// du destinataire avec Firebase Cloud Messaging.
//
// Réglages du Worker (Cloudflare › Workers › ludo-push › Paramètres › Variables et secrets) :
//   GCP_SA   (secret) : le contenu complet du fichier JSON de la clé de compte de service Firebase
//   PROJECT  (texte)  : ludotheque-b8329
//   ORIGINS  (texte)  : https://maludotheque.web.app,https://ludotheque-b8329.web.app,https://ludotheque-b8329.firebaseapp.com

const TITLES = {
  f7_inv: 'Invitation à jouer à Flip 7', f7_go: 'La partie de Flip 7 commence', f7_turn: 'C’est ton tour', f7_end: 'Partie de Flip 7 terminée',
  comment: 'Nouveau commentaire', fb_reply: 'Réponse de l’administrateur', fb_done: 'Message traité', fb_new: 'Nouveau message',
  game_ok: 'Jeu validé', game_refused: 'Jeu refusé', game_new: 'Nouveau jeu à valider', sugg_new: 'Modification suggérée',
  sugg_ok: 'Modification acceptée', sugg_ko: 'Modification refusée',
};
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uStr = s => b64u(new TextEncoder().encode(s));
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));

// ---- jeton d'accès Google à partir du compte de service ----
let gTok = null;
async function googleToken(env) {
  if (gTok && gTok.exp > Date.now() + 60000) return gTok.v;
  const sa = JSON.parse(env.GCP_SA), now = Math.floor(Date.now() / 1000);
  const head = b64uStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64uStr(JSON.stringify({ iss: sa.client_email, sub: sa.client_email, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore' }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + body));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + head + '.' + body + '.' + b64u(sig) });
  const j = await r.json(); if (!j.access_token) throw new Error('google token');
  gTok = { v: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
  return gTok.v;
}

// ---- vérification du jeton de connexion Firebase de l'appelant ----
let jwks = null;
async function verifyIdToken(tok, project) {
  const [h, p, s] = String(tok || '').split('.'); if (!s) throw new Error('jeton');
  const head = JSON.parse(new TextDecoder().decode(unb64u(h))), pay = JSON.parse(new TextDecoder().decode(unb64u(p)));
  const now = Date.now() / 1000;
  if (head.alg !== 'RS256' || pay.aud !== project || pay.iss !== 'https://securetoken.google.com/' + project || !pay.sub || pay.exp < now || pay.iat > now + 300) throw new Error('jeton');
  if (!jwks || jwks.exp < Date.now()) jwks = { keys: (await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json()).keys, exp: Date.now() + 3600000 };
  const jwk = jwks.keys.find(k => k.kid === head.kid); if (!jwk) throw new Error('jeton');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64u(s), new TextEncoder().encode(h + '.' + p))) throw new Error('jeton');
  return pay.sub;
}

const fsUrl = (env, path) => `https://firestore.googleapis.com/v1/projects/${env.PROJECT}/databases/(default)/documents/${path}`;
const str = f => f && f.stringValue || '';

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '', allowed = String(env.ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = { 'access-control-allow-origin': allowed.includes(origin) ? origin : allowed[0] || '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST, OPTIONS', vary: 'origin' };
    const out = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, 'content-type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return out({ ok: true, service: 'ludo-push' });
    try {
      const uid = await verifyIdToken((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''), env.PROJECT).catch(() => null);
      if (!uid) return out({ error: 'unauthenticated' }, 401);
      const { id } = await req.json().catch(() => ({}));
      if (!/^[\w-]{4,80}$/.test(String(id || ''))) return out({ error: 'bad id' }, 400);
      const tok = await googleToken(env), auth = { authorization: 'Bearer ' + tok };
      const nr = await fetch(fsUrl(env, 'notifs/' + id), { headers: auth });
      if (!nr.ok) return out({ error: 'notif not found' }, 404);
      const n = (await nr.json()).fields || {};
      if (str(n.from) !== uid) return out({ error: 'forbidden' }, 403);
      if (n.pushed && n.pushed.booleanValue) return out({ ok: true, already: true });
      const to = str(n.to); if (!to || to === 'admin') return out({ ok: true, skipped: 'admin' });
      const tr = await fetch(fsUrl(env, 'pushTokens/' + to), { headers: auth });
      const t = tr.ok ? (((await tr.json()).fields || {}).t || {}).mapValue : null;
      const tokens = Object.keys((t && t.fields) || {});
      const type = str(n.type), title = TITLES[type] || 'Ma ludothèque', body = str(n.text).slice(0, 180);
      const link = type.startsWith('f7_') ? '#accueil' : type === 'comment' ? '#parties' : '#accueil';
      let sent = 0; const bad = [], errs = [];
      for (const token of tokens) {
        const r = await fetch(`https://fcm.googleapis.com/v1/projects/${env.PROJECT}/messages:send`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' },
          body: JSON.stringify({ message: { token, data: { title, body, hash: link, tag: type + ':' + str(n.ref) }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } } }) });
        if (r.ok) sent++; else { const t2 = await r.text(); errs.push(r.status + ' ' + t2.slice(0, 160)); if (r.status === 404 || (r.status === 400 && /INVALID_ARGUMENT|UNREGISTERED|registration/i.test(t2))) bad.push(token); }
      }
      // Jetons périmés retirés ; notification marquée comme envoyée (pas de double envoi).
      if (bad.length) {
        const keep = Object.fromEntries(Object.entries((t && t.fields) || {}).filter(([k]) => !bad.includes(k)));
        await fetch(fsUrl(env, 'pushTokens/' + to) + '?updateMask.fieldPaths=t', { method: 'PATCH', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ fields: { t: { mapValue: { fields: keep } } } }) });
      }
      await fetch(fsUrl(env, 'notifs/' + id) + '?updateMask.fieldPaths=pushed', { method: 'PATCH', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ fields: { pushed: { booleanValue: true } } }) });
      return out({ ok: true, sent, tokens: tokens.length, readTokens: tr.status, errors: errs.slice(0, 3) });
    } catch (e) {
      return out({ error: 'server', detail: String(e && e.message || e).slice(0, 120) }, 500);
    }
  },
};
