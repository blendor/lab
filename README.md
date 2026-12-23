# lab

Small code experiments by Blendor Sefaj: shaders, visualizations, simulations. Each one runs in the browser.

- Write-ups: [blendorsefaj.com/lab](https://blendorsefaj.com/lab)
- Demos: `lab.blendorsefaj.com/<slug>/`

## Layout

```
<slug>/
├─ index.html   the demo
├─ main.ts      code (plus shaders, helpers)
├─ meta.json    title, summary, date, tags, status (draft · published · archived)
└─ README.md    the write-up shown on blendorsefaj.com/lab/<slug>
shared/         site colors, WebGL2 setup, demo CSS
```

One Vite build makes every folder with a `meta.json` a page and writes `dist/manifest.json`, which the site reads.

## Stack

Lowest first: browser built-ins (Canvas 2D, SVG, CSS) and raw WebGL2; Zig → WebAssembly for heavy compute; WebGPU for experiments only. Libraries only when the demo is about the idea, not the engine.

## Run

```sh
bun install
bun run dev        # all demos
bun test           # tests next to a demo (e.g. bar-stock/calc.test.ts)
bun run build      # dist/ + dist/manifest.json
```
