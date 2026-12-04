# 🌙 Lore graphics renderer

> Renders every on-screen graphic for the lore scripts (chapter cards, lower thirds, quote cards, word cards, spoiler and title cards) in the Lore kit look.

## Contents
- [What it makes](#what-it-makes)
- [Set up](#set-up)
- [Render](#render)
- [Add a new video](#add-a-new-video)

## What it makes
- **Format:** QuickTime `.mov`, PNG codec with alpha, 1920×1080, 30 fps
- **Types:**
  - **chapter:** 3.5 s, matches `after-effects/MadoromiLore_Graphics.jsx`
  - **lower:** 6 s lower third
  - **quote:** 5 to 6 s gold italic line over a flat dark scrim (flat on purpose: gradients make PNG frames much bigger)
  - **word:** 2.5 s dedicated word
  - **trio / grid / duo:** name sequences, word grids, kanji pairs
  - **spoiler:** 4 s, opaque
  - **title:** 8 s title card overlay (the alpha `.mov` skips the rune ring to stay small; the `.mp4` over fog has it)
- **Output home:** `B:\MADOROMI\Lore\Graphics\<video>\`

## Set up
- **Node** with `playwright` (Chromium) and **ffmpeg** on the PATH
- **`kit/` folder** next to `page.html`, holding:
  - From `MadoromiLore_AE\assets\images`: `crystal-still.png`, `rune-ring.png`, `title-rule.png`, `glow-violet.png`, `vignette.png`, `chapter-shade.png`
  - Fonts: `GFSBaskerville.otf` (in `assets/lore/fonts`) and `Inter-Medium.otf` (in `MadoromiLore_AE\fonts`)
  - `NotoSerifJP-subset.woff2`: only needed for the Persona 5 kanji card (Noto Serif JP, Google Fonts, OFL)

## Render
- **Build the job list:** `python3 manifest.py` writes `jobs.json` and `cues.json`
- **Check stills first:** `node render.js jobs.json --stills`
- **Render, 4 workers:** `node render.js jobs.json 0 4` … `node render.js jobs.json 3 4`. Keep each file under 25 MB so it can be copied to PLUTO.
- **Title card over fog (.mp4):** overlay the title `.mov` on `fog-loop.mp4` with `vignette.png` in ffmpeg

## Add a new video
- Add a list to `V` in `manifest.py` using the helpers `ch`, `lt`, `q`, `wd`, `sp`, `ti`, `trio`, `grid`
- File names follow `<video>-NN-<type>-<slug>.mov`, numbered in script order
