#!/usr/bin/env python3
"""Build every MoneyVerse game into one self-contained index.html each.
   Usage: python3 build.py [game ...]   -> dist/<game>/index.html
   No CDNs, no network at runtime: runs on a school Chromebook."""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
core = lambda n: open(os.path.join(HERE, 'core', n), encoding='utf8').read()
ven  = lambda n: open(os.path.join(HERE, 'vendor', n), encoding='utf8').read()
ORDER = ['base.js', 'icons.js', 'icons2.js', 'icons3.js', 'engine.js', 'audio.js', 'sim.js', 'world.js',
         'polish.js', 'econkit.js', 'shell.js', 'kit.js', 'main.js']
STUB = "global.mat=global.bx=global.cy=global.sp=()=>{};"
def meta(cfgsrc):
    js = STUB + cfgsrc + ";process.stdout.write(JSON.stringify(CFG,(k,v)=>typeof v==='function'?undefined:v))"
    return json.loads(subprocess.check_output(['node', '-e', js]))
def rgb(h): h = h.lstrip('#'); return ','.join(str(int(h[i:i+2], 16)) for i in (0, 2, 4))
def build(gid):
    cfgsrc = open(os.path.join(HERE, 'games', gid, 'cfg.js'), encoding='utf8').read()
    C = meta(cfgsrc)
    # optional per-game 3D scene + Blender-made models (games/<id>/scene.js, games/<id>/assets.glb)
    gdir = os.path.join(HERE, 'games', gid)
    scene_js = open(os.path.join(gdir, 'scene.js'), encoding='utf8').read() if os.path.exists(os.path.join(gdir, 'scene.js')) else ''
    glb = os.path.join(gdir, 'assets.glb')
    if os.path.exists(glb):
        import base64
        scene_js = 'window.MB_GAME_GLB="%s";\n' % base64.b64encode(open(glb, 'rb').read()).decode() + scene_js
    game = '/* ---- cfg ---- */\n' + cfgsrc + '\n' + ('/* ---- scene ---- */\n' + scene_js + '\n' if scene_js else '') + ''.join('/* ---- %s ---- */\n%s\n' % (n, core(n)) for n in ORDER)
    theme = core('theme.css').replace('#FF3B5C', C['accent']).replace('255,59,92', rgb(C['accent']))
    head = core('head.html')
    head = re.sub(r'<title>.*?</title>', '<title>%s · A MoneyBot Game</title>' % C['title'], head)
    head = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="%s">' % C['search'], head)
    head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % C['search'], head)
    body = core('body.html')
    brand = '%s<span>%s</span>' % (C['A'], C['B'])
    rep = {'Bot<span>Tube</span> Tycoon': brand, 'Bot<span>Tube</span>': brand,
           'Charging the camera battery…': C['bootMsg'][0][1], 'Creator tip': C['tipWord'],
           'A MoneyBot Original · Creator Tycoon': 'A MoneyBot Original · ' + C['kind'],
           'Channel name (e.g. BoltTV)': C['namePh'], 'What is your channel about?': C['styleQ'],
           'Loading the studio…': 'Loading…', "$300, a phone and Mom's spare bedroom": C['startLine']}
    for a, b in rep.items(): body = body.replace(a, b)
    body = re.sub(r'<div class="tag2">.*?</div>', '<div class="tag2">%s</div>' % C['tag'], body)
    body = re.sub(r'<div class="chips">.*?</div>', '<div class="chips">%s</div>' % ''.join('<span>%s</span>' % c for c in C['chips']), body)
    html = head + body.replace('/*GEN*/', core('gen.css') + '\n' + theme)
    html = (html.replace('/*FONT*/', ven('fredoka.css').split('</style>')[0] + '\n' + ven('barlow.css'))
        .replace('/*LIBS*/', ven('three.bundle.js').replace('</script>', '<\\/script>'))
        .replace('/*ASSETS*/', 'window.MB_ASSETS=' + json.dumps(json.load(open(os.path.join(HERE, 'vendor', 'assets.json'))), separators=(',', ':')))
        .replace('/*GAME*/', game.replace('</script>', '<\\/script>')))
    html = html.replace('bottube-', gid + '-')
    out = os.path.join(HERE, 'dist', gid); os.makedirs(out, exist_ok=True)
    open(os.path.join(out, 'index.html'), 'w', encoding='utf8').write(html)
    print('built', C['title'], '->', 'dist/%s/index.html' % gid, round(len(html) / 1e6, 2), 'MB')
games = sys.argv[1:] or sorted(d for d in os.listdir(os.path.join(HERE, 'games')) if os.path.isdir(os.path.join(HERE, 'games', d)))
for g in games: build(g)
