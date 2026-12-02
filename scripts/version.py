#!/usr/bin/env python3
"""Passe l'appli à un nouveau numéro de version et ajoute ses nouveautés.

Usage : python3 scripts/version.py 1.3.0 "Première nouveauté" "Deuxième nouveauté"

Met à jour d'un coup : src/page.html (data-appv, fb.js?v=), src/js/01-socle.js (APPV, CHANGES),
sw.js (VERSION) et version.json, puis reconstruit index.html.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def sub(path, pattern, repl, count=1):
    p = os.path.join(ROOT, path)
    s = open(p, encoding='utf8').read()
    s2, n = re.subn(pattern, repl, s, count=count)
    if n != count:
        raise SystemExit(f'{path} : motif introuvable ({pattern})')
    open(p, 'w', encoding='utf8').write(s2)


def main():
    if len(sys.argv) < 3 or not re.fullmatch(r'\d+\.\d+\.\d+', sys.argv[1]):
        raise SystemExit(__doc__)
    v, notes = sys.argv[1], sys.argv[2:]
    sub('src/page.html', r'data-appv="[^"]*"', f'data-appv="{v}"')
    sub('src/page.html', r'fb\.js\?v=[^"]*"', f'fb.js?v={v}"')
    sub('src/js/01-socle.js', r"const APPV='[^']*';", f"const APPV='{v}';")
    entry = json.dumps(notes, ensure_ascii=False).replace('"', "'") if not any("'" in n for n in notes) else json.dumps(notes, ensure_ascii=False)
    sub('src/js/01-socle.js', r"const CHANGES=\{", "const CHANGES={'" + v + "':" + entry + ",")
    sub('sw.js', r"const VERSION = 'ludo-[^']*';", f"const VERSION = 'ludo-{v}';")
    open(os.path.join(ROOT, 'version.json'), 'w', encoding='utf8').write(json.dumps({'version': v}, indent=2) + '\n')
    subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'build.py')], check=True)
    print(f'Version {v} prête.')


if __name__ == '__main__':
    main()
