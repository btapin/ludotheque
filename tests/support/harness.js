import * as FS from './fakefs.js';
// Anciennes données de Benoît (comme avant la mise à jour), tirées de seed.js
const old = JSON.parse(localStorage.getItem('ludo-data-v1'));
localStorage.removeItem('ludo-data-v1');
const DB = window.FAKEDB;
if (!window.SKIPSEED) for (const c of ['games', 'plays', 'friends', 'config']) for (const [id, d] of Object.entries(old[c] || {})) DB.set(`users/U_B/${c}/${id}`, d);
let authCb = null;
window.AUTH = u => authCb && authCb(u);
window.LUDO_FB = {
  onAuth: cb => { authCb = cb; cb(window.START_USER || { uid: 'U_B', email: 'benoit@x.fr' }); },
  shared: (uid, email) => window.LUDO_MAKE_SHARED(FS, null, uid, email),
  signOut: () => authCb(null), aiEnabled: false, deleteAccount: async (pw, sh) => { if (pw !== 'ok') throw { code: 'auth/wrong-password' }; await sh.wipe(); authCb(null); },
};
dispatchEvent(new Event('ludo-fb'));
