#!/usr/bin/env python3
"""Assemble Bot-Ade into one self-contained index.html (no CDNs; runs on school Chromebooks).  python3 build.py"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
src = lambda n: open(os.path.join(HERE, 'src', n), encoding='utf8').read()
vend = lambda n: open(os.path.join(HERE, 'vendor', n), encoding='utf8').read()
ORDER = ['data.js', 'data2.js', 'engine.js', 'look.js', 'world.js', 'world3.js', 'game.js', 'ui.js', 'ui3.js', 'classic.js', 'main.js']
game = ''.join('/* ---- %s ---- */\n%s\n' % (n, src(n)) for n in ORDER).replace('</script>', '<\\/script>')
html = src('head.html') + src('body.html')
html = (html.replace('/*FONT*/', vend('fredoka.css').split('</style>')[0])
            .replace('/*LIBS*/', vend('three.bundle.js').replace('</script>', '<\\/script>'))
            .replace('/*ASSETS*/', 'window.MB_ASSETS=' + vend('assets.json'))
            .replace('/*GAME*/', game))
open(os.path.join(HERE, 'index.html'), 'w', encoding='utf8').write(html)
print('built index.html', round(len(html) / 1e6, 2), 'MB')
