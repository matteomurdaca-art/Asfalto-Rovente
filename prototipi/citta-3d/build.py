"""Assembla index.html (un solo file, senza dipendenze esterne)."""
import glob, os
here = os.path.dirname(os.path.abspath(__file__))
tpl = open(os.path.join(here, 'src', 'template.html'), encoding='utf-8').read()
three = open(os.path.join(here, 'vendor', 'three.min.js'), encoding='utf-8').read()
parts = sorted(glob.glob(os.path.join(here, 'src', '0*.js')))
game = '\n'.join(open(p, encoding='utf-8').read() for p in parts)
assert '</script' not in three.lower() and '</script' not in game.lower()
out = tpl.replace('/*THREE*/', three).replace('/*GAME*/', game)
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html scritto,', len(out) // 1024, 'KB')
