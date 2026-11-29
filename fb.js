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

  let model = null;
  async function getModel() {
    if (model) return model;
    const AI = await import(B + 'firebase-ai.js');
    const ai = AI.getAI(app, { backend: new AI.GoogleAIBackend() });
    model = AI.getGenerativeModel(ai, {
      model: CFG.aiModel || 'gemini-3.8-flash',
      generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
    });
    return model;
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
      let res;
      try {
        const m = await getModel();
        res = await m.generateContent(prompt, opts.signal ? { signal: opts.signal } : undefined);
      } catch (e) {
        if (opts.signal && opts.signal.aborted) throw { code: 'cancelled' };
        const msg = String((e && (e.message || e.code)) || e);
        console.warn('AI', e);
        if (/429|quota|exhausted|rate/i.test(msg)) throw { code: 'rate_limited', message: msg };
        if (/app.?check|attestation/i.test(msg)) throw { code: 'app_check', message: msg };
        if (/403|not been used|disabled|PERMISSION|api-not-enabled|SERVICE_DISABLED|not.?enabled/i.test(msg)) throw { code: 'not_enabled', message: msg };
        if (/404|not found|model/i.test(msg)) throw { code: 'model', message: msg };
        throw { code: 'upstream_error', message: msg };
      }
      if (opts.signal && opts.signal.aborted) throw { code: 'cancelled' };
      const t = res.response.text();
      try { return JSON.parse(t); } catch (_) {}
      const a = t.indexOf('['), b = t.lastIndexOf(']');
      if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (_) {} }
      throw { code: 'invalid_json', text: t };
    },
  };
}

boot()
  .then(fb => { window.LUDO_FB = fb; })
  .catch(e => { console.error('Firebase', e); window.LUDO_FB = null; window.LUDO_FB_ERR = String(e && e.message || e); })
  .finally(() => dispatchEvent(new Event('ludo-fb')));
