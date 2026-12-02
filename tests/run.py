#!/usr/bin/env python3
"""Lance les tests de l'appli dans Chrome sans interface, sans réseau ni vrai Firebase.

Usage : python3 tests/run.py [nom-de-test ...]
Chaque test de tests/cases.js est joué dans une page neuve (stockage vide, données d'exemple),
avec un faux Firestore en mémoire. Le code de sortie vaut 1 si un test échoue.
"""
import functools, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
PAGE = '_test.html'
CHROME = next((c for c in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser') if shutil.which(c)), None)


def syntax_checks():
    """Vérifie la syntaxe de tous les scripts de l'appli avec Node."""
    errs = []
    html = open('index.html', encoding='utf8').read()
    scripts = re.findall(r'<script>(.*?)</script>', html, re.S)
    files = []
    for i, js in enumerate(scripts):
        p = os.path.join(tempfile.gettempdir(), f'ludo-inline-{i}.js')
        open(p, 'w', encoding='utf8').write(js)
        files.append((f'index.html (script {i + 1})', p))
    for f in sorted(os.listdir('.')):
        if f.endswith('.js') and not f.startswith('_'):
            files.append((f, f))
    for f in sorted(os.listdir('js')) if os.path.isdir('js') else []:
        if f.endswith('.js'):
            files.append(('js/' + f, os.path.join('js', f)))
    for label, p in files:
        r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
        if r.returncode:
            errs.append(f'{label} : {r.stderr.strip().splitlines()[-1] if r.stderr.strip() else "erreur"}')
    return errs


def build_page(name, cases):
    html = open('index.html', encoding='utf8').read()
    html = re.sub(r'<script type="module" src="fb\.js(\?v=[^"]*)?"></script>',
                  '<script type="module" src="fb.js"></script><script type="module" src="tests/support/harness.js"></script>', html, count=1)
    html = html.replace('<head>', '<head><script src="tests/support/seed.js"></script>', 1)
    inject = f'\nwindow.TEST_ONLY={json.dumps(name)};\n{cases}\n'
    if '\ninit();\n}' not in html:
        raise SystemExit('Point d’injection des tests introuvable dans index.html')
    html = html.replace('\ninit();\n}', inject + '\ninit();\n}', 1)
    open(PAGE, 'w', encoding='utf8').write(html)


def run_one(name, port, budget):
    prof = tempfile.mkdtemp(prefix='ludo-test-')
    try:
      for essai in (1, 2):  # Chrome sans écran se bloque parfois : on réessaie une fois
       try:
        r = subprocess.run([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
                            f'--user-data-dir={prof}', '--window-size=412,900',
                            f'--virtual-time-budget={budget}', '--dump-dom',
                            f'http://127.0.0.1:{port}/{PAGE}#accueil'], capture_output=True, text=True, timeout=90)
        break
       except subprocess.TimeoutExpired:
        if essai == 2:
            return {'name': name, 'ok': False, 'msgs': ['Chrome ne répond plus (délai dépassé)']}
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    m = re.search(r'<pre id="test-result">(.*?)</pre>', r.stdout, re.S)
    if not m:
        return {'name': name, 'ok': False, 'msgs': ['Aucun résultat (la page a peut-être planté)']}
    import html as h
    return json.loads(h.unescape(m.group(1)))


def main():
    errs = syntax_checks()
    for e in errs:
        print('✗ Syntaxe :', e)
    if not CHROME:
        print('Chrome introuvable : tests navigateur ignorés')
        return 1 if errs else 0
    cases = open('tests/cases.js', encoding='utf8').read()
    names = re.findall(r"^test\('([^']+)'", cases, re.M)
    budgets = {}
    for block in re.split(r"(?m)^(?=test\(')", cases):
        m = re.match(r"test\('([^']+)'", block)
        b = re.search(r"budget:\s*(\d+)", block)
        if m and b:
            budgets[m.group(1)] = b.group(1)
    wanted = sys.argv[1:] or names
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    port = srv.server_address[1]
    failed = len(errs)
    t0 = time.time()
    try:
        for n in wanted:
            if n not in names:
                print('? Test inconnu :', n); failed += 1; continue
            build_page(n, cases)
            res = run_one(n, port, budgets.get(n, '15000'))
            print(('✓ ' if res['ok'] else '✗ ') + n + ('' if res['ok'] else ' — ' + ' | '.join(res['msgs'])))
            failed += 0 if res['ok'] else 1
    finally:
        srv.shutdown()
        if os.path.exists(PAGE):
            os.remove(PAGE)
    print(f'\n{len(wanted) - failed if failed <= len(wanted) else 0}/{len(wanted)} tests réussis en {time.time() - t0:.0f} s' + (f', {len(errs)} erreur(s) de syntaxe' if errs else ''))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
