# watercolor-svg

Programmatic watercolor paintings as pure SVG — paper grain, wet edges, pigment granulation, broken dry edges, radiating brush strokes. Deterministic: the same seed always yields the same painting.

[简体中文](README.zh-CN.md)

![Six forms and six palettes](examples/overview.jpg)

Packaged as a [Claude Code](https://claude.com/claude-code) Agent Skill, but the generator is a **zero-dependency Node script** — use it standalone, no AI tooling required.

<img src="examples/indigo-hibiscus.jpg" width="420" align="right">

## Quick start

```bash
node scripts/watercolor.js --list
node scripts/watercolor.js --form hibiscus --palette indigo --seed 20863 --out flower.svg
scripts/render.sh flower.svg flower.png 1200      # optional PNG export
```

Not sure which seed? Batch a few and pick:

```bash
node scripts/watercolor.js --seeds 7,41,4174,20863 --out f.svg
```

<br clear="right">

## Install as a Claude Code skill

```bash
git clone https://github.com/ABYR1206/watercolor-svg.git ~/.claude/skills/watercolor-svg
```

Then just ask for a watercolor illustration — the skill triggers on its own.

## Why it looks like watercolor

Nine layers, each reproducing one physical behaviour of paint on wet paper.

| # | Step | What it solves |
|---|------|----------------|
| 1 | Tapered-ellipse petal outline | Petal silhouette, pointed at the base |
| 2 | **Fractal edge deformation** | Recursive midpoint + normal-displaced jitter, halving each pass → self-similar edges. Smooth béziers never look wet. |
| 3 | Scalloped lobes | Integer-frequency sine along the perimeter → rounded notches |
| 4 | **15–20 stacked low-alpha layers** | `alpha ≈ 0.03` under `mix-blend-mode: multiply` — pigment settling coat by coat |
| 5 | In-petal puddles | Contract the outline around a random point on the petal axis, biased toward the flower centre → dense middle, pale rim |
| 6 | **Arc-segment edge deposition** | The one that matters most — see below |
| 7 | Radiating strokes + paper reserves | Cone strokes faded by a radial mask; unpainted paper between them |
| 8 | Staminal column | Bézier spine extruded to a cone, grains scattered along it |
| 9 | Paper & granulation | `feTurbulence` + `feDiffuseLighting` for tooth, `feDisplacementMap` for fibre-level edge wobble |

### Step 6, the make-or-break one

Real dry edges are **segmented** — deposited in stretches, fading at both ends, uneven in depth. A uniform inset ring stacked a few times reads as a pen outline and kills the illusion instantly.

The fix: a window function drives how far the inner contour is inset. Outside the window the inner and outer contours coincide, so `fill-rule="evenodd"` cancels them out and the line simply stops.

```js
function arcWin(t, start, span){
  let u = t - start; u -= Math.floor(u);
  if (u > span) return 0;
  return Math.pow(Math.sin(Math.PI * u / span), 1.15);
}
```

## The acceptance checklist

Every parameter here was tuned by looking at renders, not by theory. When you change something, check the output against this list — it is what keeps results consistent.

| Must see | Failure mode |
|---|---|
| Edges **broken**, fading at both ends, uneven depth | An even "pen outline" all the way round |
| A deep centre that still reads as **translucent** | A dead black blob |
| Strokes stopping at ~70% of petal length | Strokes to the tip → looks like a shuttlecock |
| Paper reserves **restrained** | Glaring white spokes |
| At least **two distinguishable colour layers** | One flat tone everywhere |
| Visible paper tooth and granulation | Smooth like a filled shape |
| Flower covering 60–75% of the canvas | Bleeding off the edge, or a tiny dot |

Symptom → knob:

| Symptom | Fix |
|---|---|
| Flower too big / small | `--scale 0.85` / `1.1` |
| Too dark, muddy | Drop that ring's `wash.alpha` and `center.alpha` ~20% |
| Black hole at the centre | `center.count`↓ `center.alpha`↓ `veinN`↓ |
| Starburst too long / dense | `veinLen:[0.25,0.5]`, `veinN:[4,6]` |
| Edges look like pen strokes | More `rim`, lower `rimAlpha` — build it up, don't darken it |
| Want it wetter | `wash.bleed`↑ `spread`↑ |

Full parameter reference: [references/tuning.md](references/tuning.md).

## Forms and palettes

**Forms** — `hibiscus` (5 petals + long staminal column) · `poppy` (4 crinkled petals) · `peony` (three dense rings) · `cosmos` (8 narrow petals) · `magnolia` (9 long petals) · `abstract` (free washes, for backgrounds)

**Palettes** — `indigo` · `rose` · `celadon` · `ink` · `plum` · `amber`

Custom colours need no new palette — pass one inline:

```bash
node scripts/watercolor.js --config my.json --out x.svg
```

```json
{ "palette": {
    "paper":"#f8f5ef", "halo":"#b6c6d8", "ink":"#3d4d68",
    "back":["#9cc2ca","#aec6de"],
    "main":["#93a9d0","#7b93c4","#5d76ac"],
    "core":"#2d4574", "stem":"#1f3350", "grain":"#132238", "vein":"#4d689a",
    "gran":[0.16,0.22,0.36] } }
```

Everything composites through `multiply`, so it renders far lighter than the hex values suggest — **pick mid-tone colours, not pale ones**. `gran` (granulation) must stay in the same family or greys drift olive.

## Requirements

- **Node.js** — the generator itself, no dependencies
- **A Chromium-based browser** — only for PNG export. `render.sh` finds Chrome / Chromium / Edge / Brave / Vivaldi automatically, or set `CHROME_BIN`. Without one it exits 3 and tells you; the SVG is still there, just open it in any browser.
- Annotation text uses `Bradley Hand` (bundled with macOS) and is **not converted to outlines** — it falls back to another handwriting face elsewhere. Use `--font` to change it or `--no-anno` to drop it.

Output SVGs run 2–5 MB (700–1200 paths). That's the cost of the layering; lowering `layers` and `rim` shrinks it at the expense of texture.

## License

MIT — see [LICENSE](LICENSE).
