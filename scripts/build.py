#!/usr/bin/env python3
"""Assemble index.html à partir des sources de src/.

  src/page.html      la page (HTML, icônes) avec les emplacements {{STYLE}} et {{SCRIPT}}
  src/styles.css     les styles
  src/js/NN-*.js     le code, découpé par thème et assemblé dans l'ordre des numéros

Les morceaux sont collés bout à bout dans un seul bloc : le code garde exactement le même
fonctionnement qu'un fichier unique (mêmes variables partagées, même ordre d'exécution).

Usage : python3 scripts/build.py            (réécrit index.html)
        python3 scripts/build.py --verifier (échoue si index.html n'est pas à jour)
"""
import os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def build():
    page = open(os.path.join(SRC, 'page.html'), encoding='utf8').read()
    css = open(os.path.join(SRC, 'styles.css'), encoding='utf8').read()
    parts = sorted(f for f in os.listdir(os.path.join(SRC, 'js')) if f.endswith('.js'))
    js = ''.join(open(os.path.join(SRC, 'js', f), encoding='utf8').read() for f in parts)
    for k in ('{{STYLE}}', '{{SCRIPT}}'):
        if page.count(k) != 1:
            raise SystemExit(f'src/page.html doit contenir {k} une seule fois')
    return page.replace('{{STYLE}}', css).replace('{{SCRIPT}}', js)


def main():
    out = build()
    target = os.path.join(ROOT, 'index.html')
    current = open(target, encoding='utf8').read() if os.path.exists(target) else ''
    if '--verifier' in sys.argv:
        if out != current:
            print('index.html n’est pas à jour : lance python3 scripts/build.py')
            return 1
        print('index.html est à jour')
        return 0
    if out != current:
        open(target, 'w', encoding='utf8').write(out)
        print('index.html reconstruit')
    else:
        print('index.html déjà à jour')
    return 0


if __name__ == '__main__':
    sys.exit(main())
