#!/usr/bin/env python3
"""Monta os quatro projetos hyperframes das telas (index.html + lib.js partilhado).
Uso: python telas/montar.py   (a partir da pasta do projeto)"""
import json, os, shutil

DUR = {"tela-0": 7.0, "tela-1": 9.7, "tela-2": 13.6, "tela-3": 15.5}
HTML = '''<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=960" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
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
    <div id="root" data-composition-id="main" data-start="0" data-duration="{d}" data-width="1080" data-height="960" data-fps="60">
      <canvas id="c" class="clip" width="1080" height="960" data-start="0" data-duration="{d}" data-track-index="0"></canvas>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      tl.to({{}}, {{ duration: {d} }}, 0);
      window.__timelines["main"] = tl;
    </script>
    <script type="module" src="scene.js"></script>
  </body>
</html>
'''
here = os.path.dirname(os.path.abspath(__file__))
for name, d in DUR.items():
    p = os.path.join(here, name)
    os.makedirs(p, exist_ok=True)
    open(os.path.join(p, "index.html"), "w", encoding="utf-8").write(HTML.format(d=d))
    shutil.copy(os.path.join(here, "lib.js"), os.path.join(p, "lib.js"))
    shutil.copy(os.path.join(here, "..", "hyperframes.json"), os.path.join(p, "hyperframes.json"))
    json.dump({"id": name, "name": name}, open(os.path.join(p, "meta.json"), "w"))
print("telas montadas")
