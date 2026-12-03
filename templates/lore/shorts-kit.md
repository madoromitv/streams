# Lore Shorts kit

How to cut a 1080 × 1920 Short from a Lore video.

## Contents
- [Layout](#layout)
- [Kit files](#kit-files)
- [Make the frame](#make-the-frame)
- [Premiere setup](#premiere-setup)
- [Caption style](#caption-style)
- [Music](#music)
- [Upload](#upload)

## Layout
- **Top:** hook text, MADOROMI · LORE and the game tag (from the frame maker)
- **Middle:** the 16:9 clip, full width, y 656 to 1264
- **Under it:** progress bar and @madoromitv
- **Lower:** captions, about y 1380 to 1540, clear of the Shorts buttons
- **End:** "Watch the full video, linked below" card

## Kit files
Kept in `B:\MADOROMI\Lore\MadoromiLore_Shorts` on the streaming PC, not in this repo:
- **progress-bar-30s / 45s / 60s.mov:** transparent, full frame. Pick the one that matches the Short, or stretch it with Speed/Duration.
- **end-card.mov:** 2.5 s, transparent, over the last 2.5 s
- **example-short.jpg:** a finished frame
- **Caption font:** Inter Black, also in [assets/lore/fonts/](../../assets/lore/fonts/)

## Make the frame
- **Open:** [tools/short-frame.html](https://madoromitv.github.io/streams/tools/short-frame.html)
- **Fill in:** two hook lines and the game, then Download PNG

## Premiere setup
1. New sequence: 1080 × 1920, 30 or 60 fps.
2. V1: the clip. Position 540, 960. Scale 56.25 for 1080p, 37.5 for 4K.
3. V2: the frame PNG, full length.
4. V3: captions.
5. V4: progress bar `.mov` from 0:00.
6. V5: `end-card.mov` over the last 2.5 s.
7. Audio: narration plus a library track at low volume.
- **Tip:** save it as a template project, then swap only the clip, frame PNG and captions.

## Caption style
- **Font:** Inter Black, 62 px, ALL CAPS
- **Colour:** #F2EEF8, one keyword per line in gold #E9C98B
- **Stroke:** 8 px outer, #140E1F
- **Shadow (optional):** black 50 %, distance 4
- **Position:** centred, first line at about Y 1400, two lines max
- **Line length:** 3 to 5 words (about 20 characters)
- **Auto captions:** Window › Text › Transcribe sequence › Create captions, then save the style as a Track Style "MDR Captions"

## Music
Five original loops, 96 s each, mixed at about −26 LUFS. WAV and MP3 are in `B:\MADOROMI\Lore\MadoromiLore_Extras\music`, not in this repo:
- **01 Drift:** calm harp, default narration bed
- **02 Lumen:** bright arpeggios for reveals and places
- **03 Fading Memory:** slow keys for sad beats
- **04 Mist Rising:** drone and pulse for villains and stakes
- **05 Old Runes:** echoing plucks for theories
- **Mix:** voice around −14 LUFS, music 12 to 16 dB under it

## Upload
- **Format:** vertical, under 3 minutes
- **Related video:** set it to the full Lore video so the link shows under the Short
- **Title:** hook + #Shorts
