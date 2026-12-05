# Lore edit builder

Turns a recorded lore voiceover into a Premiere timeline: voice, graphics, music, sound effects and placeholder image slots, plus a preview render. First used for FF IX (5 Dec 2026).

## Contents
- [What it makes](#what-it-makes)
- [Inputs](#inputs)
- [Steps](#steps)
- [Per-video settings](#per-video-settings)
- [Rules learned](#rules-learned)

## What it makes
- **Premiere XML (xmeml v4):** 1920×1080, 30 fps, with chapter markers
  - V1 image slots, fog, intro and outro · V2 chapter cards · V3 lower thirds · V4 centre cards · V5 transitions and subscribe
  - A1 voice · A2–A3 ducked music (keyframed) · A4 sfx · A5 intro and outro audio
- **Voice:** one cleaned 16-bit mono WAV per section, each under 25 MB (the PLUTO copy limit)
- **Image slots:** one brand-style PNG per script Visuals row (`slate.html` + `slates.js`)
- **Edit notes:** a Markdown cue sheet with slot and graphic timecodes
- **Preview:** a 720p MP4 render of the whole edit

## Inputs
- **Audition session (.sesx) and recordings:** the arrangement is rebuilt from the clip positions
- **Script:** `scripts/lore/<video>.md` with 🎴 graphic markers
- **Graphics:** rendered by `../graphics-renderer/` (`cues.json` gives each type and duration)
- **Kit on PLUTO:** `B:\MADOROMI\Lore\` (Music, Graphics, AE renders, Extras overlays)

## Steps
- **`mix.py`:** rebuild the VO from the .sesx → `ff9-vo-full.wav`, `clips.json`
- **`stt.py`:** faster-whisper small.en with word timestamps → `transcript.json`
- **`rows.py`:** script table rows → `rows.json` (voice text, visuals, graphic numbers)
- **`align.py`:** difflib alignment of script words to transcript words → `align.json`
- **Voice clean-up (ffmpeg):** highpass 70 Hz → +22 dB → compressor (-20 dB, 3:1) → limiter → gentle gate → +10.6 dB → limiter, which gives about -16.5 LUFS mono (-14 in a stereo mix)
- **`plan.py`:** sections, gaps, row times, graphic anchors, music cues and the duck envelope → `plan.json`
- **`audio.py`:** per-section voice WAVs plus the full preview mix
- **`slates.js`:** image-slot PNGs
- **`mkxml.py`:** the Premiere XML
- **`preview.py`:** the preview MP4
- **`notes.py`:** the edit notes

## Per-video settings
- **In `plan.py`:**
  - `firsts`: the first script row of each section
  - `AN`: the anchor phrase for each graphic
  - the music list
  - the chapter-card graphic numbers
- **In `audio.py` and `mkxml.py`:** music file names
- **Paths:** the scripts use the FF IX working folders in `/tmp/claude-0/`. Change them per video.

## Rules learned
- **Gaps:** add 4 s before each chapter for its card, and put the 10 s intro animation after the hook.
- **Lower thirds:** never overlap. A later one waits until 0.3 s after the previous one clears.
- **Centre cards** (word, quote and others) are trimmed to end when the next one starts.
- **Music:** the loops are -26 LUFS. Gain is -7 dB under the voice and 0 dB in gaps, with 1.5 s crossfades.
- **Audio clips in the XML** start at `in=0`, so keyframe frames are unambiguous.
