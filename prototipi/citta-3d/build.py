"""Assembla index.html (un solo file, senza dipendenze esterne)."""
import glob, os
here = os.path.dirname(os.path.abspath(__file__))
tpl = open(os.path.join(here, 'src', 'template.html'), encoding='utf-8').read()
three = open(os.path.join(here, 'vendor', 'three.min.js'), encoding='utf-8').read()
parts = sorted(glob.glob(os.path.join(here, 'src', '[0-9][0-9]_*.js')))
game = '\n'.join(open(p, encoding='utf-8').read() for p in parts)
assert '</script' not in three.lower() and '</script' not in game.lower()
import time as _t
out = tpl.replace('/*THREE*/', three).replace('/*GAME*/', game).replace('__BUILD__', _t.strftime('%d/%m %H:%M'))
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html scritto,', len(out) // 1024, 'KB')

# cartella pronta da pubblicare con GitHub Pages: docs/ nella radice del repository
import shutil, time
root = os.path.abspath(os.path.join(here, '..', '..'))
for dist in [os.path.join(root, 'docs')]:
    os.makedirs(dist, exist_ok=True)
    shutil.copy(os.path.join(here, 'index.html'), os.path.join(dist, 'index.html'))
    for f in ['manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']:
        shutil.copy(os.path.join(here, 'src', 'pwa', f), os.path.join(dist, f))
    sw = open(os.path.join(here, 'src', 'pwa', 'sw.js'), encoding='utf-8').read()
    sw = sw.replace("'asfalto-rovente-v1'", "'asfalto-rovente-" + time.strftime('%Y%m%d%H%M%S') + "'")
    open(os.path.join(dist, 'sw.js'), 'w', encoding='utf-8').write(sw)
print('docs/ pronta (per GitHub Pages)')
