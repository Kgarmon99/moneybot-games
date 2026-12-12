#!/usr/bin/env python3
"""Assemble BotHotel into one self-contained index.html (no CDNs; runs on school Chromebooks).  python3 build.py"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = lambda n: open(os.path.join(HERE, 'src', n), encoding='utf8').read()
ORDER = ['data.js', 'icons.js', 'icons2.js', 'icons3.js', 'engine.js', 'biz.js', 'audio.js', 'world.js', 'ui.js', 'polish.js', 'econkit.js', 'shell.js', 'main.js']
assets = json.load(open(os.path.join(HERE, 'vendor', 'assets.json')))
game = ''.join('/* ---- %s ---- */\n%s\n' % (n, src(n)) for n in ORDER)
libs = open(os.path.join(HERE, 'vendor', 'three.bundle.js'), encoding='utf8').read().replace('</script>', '<\\/script>')
html = src('head.html') + src('body.html').replace('/*GEN*/', src('gen.css') + '\n' + src('theme.css'))
html = (html.replace('/*FONT*/', open(os.path.join(HERE, 'vendor', 'fredoka.css')).read().split('</style>')[0] + '\n' + open(os.path.join(HERE, 'vendor', 'barlow.css')).read())
            .replace('/*LIBS*/', libs).replace('/*ASSETS*/', 'window.MB_ASSETS=' + json.dumps(assets, separators=(',', ':')))
            .replace('/*GAME*/', game.replace('</script>', '<\\/script>')))
open(os.path.join(HERE, 'index.html'), 'w', encoding='utf8').write(html)
print('built index.html', round(len(html) / 1e6, 2), 'MB')
