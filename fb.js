// Connexion à Firebase (comptes, base de données, recherche IA).
// Chargé par index.html ; n'a pas besoin d'être modifié.
const V = '12.19.0';
const B = `https://www.gstatic.com/firebasejs/${V}/`;
const CFG = window.LUDO_FIREBASE || {};

async function boot() {
  if (!CFG.apiKey || /A_REMPLIR/.test(String(CFG.apiKey))) return null;
  const [A, AU, FS] = await Promise.all([
    import(B + 'firebase-app.js'),
    import(B + 'firebase-auth.js'),
    import(B + 'firebase-firestore.js'),
  ]);
  const app = A.initializeApp(CFG);

  // App Check (facultatif) : seulement si une clé reCAPTCHA v3 est renseignée dans config.js.
  if (CFG.appCheckKey) {
    try {
      const AC = await import(B + 'firebase-app-check.js');
      AC.initializeAppCheck(app, { provider: new AC.ReCaptchaV3Provider(CFG.appCheckKey), isTokenAutoRefreshEnabled: true });
    } catch (e) { console.warn('App Check', e); }
  }

  const auth = AU.getAuth(app);
  let db;
  try {
    db = FS.initializeFirestore(app, { localCache: FS.persistentLocalCache({ tabManager: FS.persistentMultipleTabManager() }) });
  } catch (e) {
    db = FS.getFirestore(app);
  }

  const models = {};
  async function getModel(name) {
    if (models[name]) return models[name];
    const AI = await import(B + 'firebase-ai.js');
    const ai = AI.getAI(app, { backend: new AI.GoogleAIBackend() });
    return (models[name] = AI.getGenerativeModel(ai, {
      model: name,
      generationConfig: { responseMimeType: 'application/json', temperature: 0, maxOutputTokens: 1500 },
    }, { timeout: 25000 }));
  }
  // Modèles essayés dans l'ordre si le précédent est indisponible ou sans quota gratuit.
  // Le dernier modèle qui a fonctionné est essayé en premier, puis les plus rapides.
  let okModel = '';
  try { okModel = localStorage.getItem('ludo-ai-model') || ''; } catch (_) {}
  const MODELS = [...new Set([okModel, CFG.aiModelForce, 'gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-2.5-flash-lite', CFG.aiModel].filter(Boolean))];
  function classify(e) {
    const msg = String((e && (e.message || e.code)) || e);
    const st = Number(e && e.customErrorData && e.customErrorData.status) || Number((msg.match(/\[(\d{3})\b/) || [])[1]) || 0;
    if (/app.?check|attestation/i.test(msg)) return 'app_check';
    if (st === 404 || /not found|is not supported|unknown model|no longer available/i.test(msg)) return 'model';
    if (st === 429 || /RESOURCE_EXHAUSTED|quota|too many requests/i.test(msg)) return /limit:\s*0\b|limit of 0/i.test(msg) ? 'model' : 'rate_limited';
    if (st === 403 || /has not been used|is disabled|SERVICE_DISABLED|api-not-enabled|PERMISSION_DENIED/i.test(msg)) return 'not_enabled';
    if (/network|failed to fetch|timeout|timed out|aborted/i.test(msg)) return navigator.onLine ? 'model' : 'offline';
    return 'upstream_error';
  }

  return {
    onAuth: cb => AU.onAuthStateChanged(auth, cb),
    signIn: (e, p) => AU.signInWithEmailAndPassword(auth, e, p),
    signUp: (e, p) => AU.createUserWithEmailAndPassword(auth, e, p),
    reset: e => AU.sendPasswordResetEmail(auth, e),
    signOut: () => AU.signOut(auth),
    store(uid) {
      const col = c => FS.collection(db, 'users', uid, c);
      // Les écritures sont appliquées tout de suite en local, puis envoyées dès que le réseau le permet.
      const bg = (p, onErr) => { p.catch(onErr); return Promise.resolve(); };
      return {
        sub: (c, f, err) => FS.onSnapshot(col(c), s => f(s.docs.map(d => ({ ...d.data(), id: d.id })), s.metadata), err),
        set: (c, id, d, onErr) => bg(FS.setDoc(FS.doc(col(c), id), JSON.parse(JSON.stringify(d))), onErr),
        del: (c, id, onErr) => bg(FS.deleteDoc(FS.doc(col(c), id)), onErr),
      };
    },
    aiEnabled: CFG.ai !== false,
    async askJSON(prompt, opts = {}) {
      if (!navigator.onLine) throw { code: 'offline' };
      let last = null;
      for (const name of MODELS) {
        let res;
        try {
          const m = await getModel(name);
          res = await m.generateContent(prompt, opts.signal ? { signal: opts.signal } : undefined);
        } catch (e) {
          if (opts.signal && opts.signal.aborted) throw { code: 'cancelled' };
          console.warn('AI', name, e);
          const code = classify(e);
          last = { code, message: String((e && e.message) || e).slice(0, 300), model: name };
          if (code === 'model') continue; // modèle indisponible : on essaie le suivant
          throw last;
        }
        if (opts.signal && opts.signal.aborted) throw { code: 'cancelled' };
        try { localStorage.setItem('ludo-ai-model', name); } catch (_) {}
        const t = res.response.text();
        try { return JSON.parse(t); } catch (_) {}
        const a = t.indexOf('{'), b = t.lastIndexOf('}');
        if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (_) {} }
        throw { code: 'invalid_json', text: t };
      }
      if (last && /fetch|timeout|abort/i.test(last.message || '')) last.code = 'network';
      throw last || { code: 'upstream_error' };
    },
  };
}

boot()
  .then(fb => { window.LUDO_FB = fb; })
  .catch(e => { console.error('Firebase', e); window.LUDO_FB = null; window.LUDO_FB_ERR = String(e && e.message || e); })
  .finally(() => dispatchEvent(new Event('ludo-fb')));
