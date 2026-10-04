#!/usr/bin/env python3
"""Monta um projeto hyperframes por tela (telas/tela-N/) a partir de lib.js + tela-N.js.
Uso: python montar.py            (monta as quatro)
     python montar.py 0 render   (monta e renderiza a tela 0 para ../footage/tela-0.mp4)"""
import os, shutil, subprocess, sys

DUR = {0: 5.5, 1: 10.8, 2: 11.3, 3: 12.7}
HTML = '''<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=960" />
    <script type="importmap">
      {{ "imports": {{
        "three": "https://cdn.jsdelivr.net/npm/three@0.181.2/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.181.2/examples/jsm/"
      }} }}
    </script>
    <style>
      * {{ margin:0; padding:0; box-sizing:border-box; }}
      html, body {{ width:1080px; height:960px; overflow:hidden; background:#000; }}
      #c {{ position:absolute; inset:0; width:1080px; height:960px; display:block; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{dur}" data-width="1080" data-height="960" data-fps="60">
      <canvas id="c" class="clip" width="1080" height="960" data-start="0" data-duration="{dur}" data-track-index="0"></canvas>
    </div>
    <script type="module" src="scene.js"></script>
  </body>
</html>
'''
here = os.path.dirname(os.path.abspath(__file__))
which = [int(sys.argv[1])] if len(sys.argv) > 1 else list(DUR)
for n in which:
    d = os.path.join(here, f"tela-{n}")
    os.makedirs(d, exist_ok=True)
    shutil.copy(os.path.join(here, "lib.js"), d)
    shutil.copy(os.path.join(here, f"tela-{n}.js"), os.path.join(d, "scene.js"))
    shutil.copy(os.path.join(here, "..", "hyperframes.json"), d)
    open(os.path.join(d, "meta.json"), "w").write('{"id":"tela-%d","name":"tela-%d"}' % (n, n))
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(HTML.format(dur=DUR[n]))
    print("montada", d)
    if "render" in sys.argv:
        out = os.path.abspath(os.path.join(here, "..", "footage", f"tela-{n}.mp4"))
        os.makedirs(os.path.dirname(out), exist_ok=True)
        subprocess.run(f'npx --yes hyperframes@0.8.116 render -o "{out}" --quality draft --video-frame-format jpg '
                       f'--protocol-timeout 580000 --player-ready-timeout 120000', cwd=d, shell=True, check=True)
