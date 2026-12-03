# Lore After Effects scripts

ExtendScript files that build the MadoromiTV Lore graphics as editable After Effects comps.

## Contents
- [Scripts](#scripts)
- [Folder layout](#folder-layout)
- [Run a script](#run-a-script)
- [What you can change](#what-you-can-change)
- [Use in Premiere (.mogrt)](#use-in-premiere-mogrt)
- [YouTube end screen](#youtube-end-screen)
- [Timing](#timing)

## Scripts
- **MadoromiLore_Build.jsx:**
  - **MDR Lore Intro:** 1920 × 1080, 60 fps, 10 s
  - **MDR Lore Outro:** 1920 × 1080, 60 fps, 20 s, YouTube end screen
- **MadoromiLore_Graphics.jsx:**
  - **MDR Chapter Card:** 3.5 s, e.g. "CHAPTER I · The Mist"
  - **MDR Lower Third:** 6 s, the box resizes with the text

## Folder layout
The scripts import their layers from an `assets` folder next to them. The full kit, with these scripts already beside `assets`, is in `B:\MADOROMI\Lore\MadoromiLore_AE` on the streaming PC, not in this repo. Run the scripts from there.
- **assets/images/:**
  - crystal-still, rune-ring, rune-ring-bold, light-rays, glow-violet, flash, vignette
  - title-rule, chapter-shade, endscreen-frame, subscribe-disc
  - `crystal-still.png` and `rune-ring.png` are also in this repo under [assets/lore/](../../../assets/lore/)
- **assets/video/:** crystal-loop-6s-alpha.mov, embers-20s-alpha.mov, fog-loop.mp4
- **assets/audio/:** intro-music.wav, outro-music.wav
- **fonts/:** Inter and GFS Baskerville, also in [assets/lore/fonts/](../../../assets/lore/fonts/) (SIL OFL 1.1)

## Run a script
1. Install the fonts (right-click › Install for all users), then restart After Effects.
2. Put the `.jsx` next to the `assets` folder.
3. File › Scripts › Run Script File… › pick the script.
4. A "MadoromiTV Lore" folder appears with the comps. A pop-up lists anything it couldn't find.
- **If it can't run:** Edit › Preferences › Scripting & Expressions › tick "Allow Scripts to Write Files and Access Network"

## What you can change
- **Text:** every title is a live text layer. Double-click to retype, e.g. another game's name.
- **Title reveal:** move the Range Start keys of the "Reveal (characters)" animator
- **Gold title look (optional):** Layer Styles › Gradient Overlay, #FFF6E6 › #E9C98B › #B98A4E, angle 90
- **Rotation and bobbing:** small expressions such as `time * 9`. Change the number for speed.
- **Hit timing:** flash, crystal pulse and music hit at 4.2 s (comp marker "Hit (flash)")

## Use in Premiere (.mogrt)
1. Open "MDR Chapter Card" in After Effects.
2. Window › Essential Graphics. The text fields are already listed.
3. Export Motion Graphics Template…, save to Local Templates Folder.
4. Repeat for "MDR Lower Third".
5. In Premiere: Essential Graphics › Browse › drag onto the timeline › type in the Edit tab.

## YouTube end screen
- **Placement:** the outro is the last 20 s of the video
- **YouTube Studio › Editor › End screen:**
  - two "Video" elements over the WATCH NEXT and MORE LORE frames
  - one "Subscribe" element over the circle inside the rune ring

## Timing
- **Chapter card:** in 0 to 1.5 s, out 2.85 to 3.45 s. Put it over a cut or a dark moment.
- **Lower third:** in 0 to 1.2 s, out 5.3 to 5.9 s. Trim the middle to make it longer.
