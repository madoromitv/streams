# 🌙 MadoromiTV Lore · Script Template

> 微睡み — *the drowsy half-state between sleep and waking.*
> Copy this file for each video as `scripts/lore/<game>-<topic>.md` (or into a doc), then fill the `{{ }}` slots.
> Claude writes the script. You read, record and edit.

## Contents
- [0. Video card](#0-video-card)
- [1. Reading marks](#1-reading-marks)
- [2. Hook](#2-hook-1530-s)
- [3. Intro sting](#3-intro-sting-510-s)
- [4. Chapters](#4-chapters)
  - [Chapter 1](#chapter-1)
  - [Chapter 2](#chapter-2)
  - [Chapter 3](#chapter-3)
- [5. Outro](#5-outro-4560-s)
- [6. Recording notes](#6-recording-notes)
- [7. Editing notes](#7-editing-notes)
- [8. Publishing checklist](#8-publishing-checklist)
- [9. Sources](#9-sources)

---

## 0. Video card
- **Game:** {{ e.g. Final Fantasy IX }}
- **Topic:** {{ e.g. The truth about Terra and Gaia }}
- **Working title:** {{ }}
- **Target length:** {{ 10–20 min }} · about 140 spoken words per minute
- **Spoilers:** {{ none / light / full — say which games }}
- **The one question this video answers:** {{ }}
- **Status:**
  - [ ] Script drafted (Claude)
  - [ ] Script approved (you)
  - [ ] Voice recorded
  - [ ] Edit locked
  - [ ] Published

---

## 1. Reading marks
- **`/`** — short breath
- **`//`** — long pause, let the music breathe
- **`~slow~`** — slow down, softer voice
- **Bold** — lean on this word
- **⟨Name · say-it-like-this⟩** — pronunciation note
- **`[RE-READ]`** — line you want a second take of (add while recording)

---

## 2. Hook (15–30 s)
- **Goal:** one question or mystery, no answer yet
- **Music:** {{ Mist Rising }} at low volume, or silence then a swell

| Voice | Visuals |
|---|---|
| {{ Opening question. One or two sentences. }} // | {{ Strongest shot of the video, slow push-in }} |
| {{ Why it matters / the twist. }} / | {{ Supporting clip or art }} |
| {{ "Let's drift into it…" }} // | Fade to night `#0B0812` |

---

## 3. Intro sting (5–10 s)
- **Graphic:** MadoromiTV intro (lore kit)
- **Music:** sting from the intro file

| Voice | Visuals |
|---|---|
| ~slow~ {{ "Welcome back, dreamers. Get cosy." }} // | Intro animation · sleepy-moon mascot |

---

## 4. Chapters
- **How many:** 3 to 6
- **Each chapter:** title card → 2 to 4 minutes → soft transition
- **Duplicate a chapter block** to add more

### Chapter 1
- **Chapter title:** {{ }}
- **Title card:** "{{ I · Title }}" — chapter card from the lore kit
- **Music:** {{ Drift / Lumen / Fading Memory / Mist Rising / Old Runes }}
- **Key point:** {{ the one thing viewers should remember }}

| Voice | Visuals |
|---|---|
| {{ }} | {{ footage / art / text on screen }} |
| {{ }} | {{ }} |
| {{ }} // | {{ }} |

- **Lower thirds:** {{ names, places or terms to label on screen }}

### Chapter 2
- **Chapter title:** {{ }}
- **Title card:** "{{ II · Title }}"
- **Music:** {{ }}
- **Key point:** {{ }}

| Voice | Visuals |
|---|---|
| {{ }} | {{ }} |
| {{ }} | {{ }} |
| {{ }} // | {{ }} |

- **Lower thirds:** {{ }}

### Chapter 3
- **Chapter title:** {{ }}
- **Title card:** "{{ III · Title }}"
- **Music:** {{ }}
- **Key point:** {{ }}

| Voice | Visuals |
|---|---|
| {{ }} | {{ }} |
| {{ }} | {{ }} |
| {{ }} // | {{ }} |

- **Lower thirds:** {{ }}

---

## 5. Outro (45–60 s)
- **Graphic:** subscribe card, then outro (lore kit)
- **Music:** {{ Fading Memory }}

| Voice | Visuals |
|---|---|
| {{ Recap in 2–3 lines: the answer to the hook question. }} / | {{ Montage of chapter highlights }} |
| {{ Open question for the comments. }} / | Text on screen: the question |
| {{ Next lore video tease. }} / | {{ Teaser shot }} |
| ~slow~ "If you'd like to drift with us live, I stream chill but chaotic JRPGs on YouTube and Twitch. // Sleep well, dreamers." | Subscribe card → outro · links to Discord, Twitch, YouTube |

---

## 6. Recording notes
- **Setup:**
  - Same mic, room and distance every video
  - Water nearby, phone silent
- **Pace:** calm and sleepy, never rushed; follow the reading marks
- **Takes:** read each chapter in one go; mark slips with `[RE-READ]` and re-read the whole line
- **File names:** `{{game}}-{{topic}}_ch01_vo.wav`, `_ch02_vo.wav`…
- **Pickups:** list re-recorded lines here
  - {{ }}

---

## 7. Editing notes
- **Project:** After Effects lore kit (`MadoromiLore_Build.jsx`, `MadoromiLore_Graphics.jsx`)
- **Look:**
  - Background night `#0B0812`
  - Gradient `#BE0078` → `#8205B3` → `#36D6E7`
  - Gold accent `#E9C98B` for chapter numerals and key terms
  - Fonts: GFS Baskerville (titles), Inter (body) — in `assets/lore/fonts/`
  - Mist, fog and crystal motifs (`assets/lore/`)
- **Music files:** the five Lore loops are in `B:\MADOROMI\Lore\Music` (Drift, Lumen, Fading Memory, Mist Rising, Old Runes). They are MadoromiTV originals, so no Content ID claims. Rebuild them with `516_lore_library.py` if lost.
- **Game theme:** each video also gets one original theme loop in `B:\MADOROMI\Lore\Music\Themes`, played in the hook and the final chapter. Ask Claude to compose one for a new game.
- **Audio:**
  - Voice on top, music ducked under it
  - Music fades on every `//` pause
- **Chapter timestamps:** fill after the edit, for the description

| Time | Chapter |
|---|---|
| 0:00 | Hook |
| {{ }} | I · {{ }} |
| {{ }} | II · {{ }} |
| {{ }} | III · {{ }} |
| {{ }} | Outro |

- **Shorts to cut from this video:** 1 to 3 moments, made with the [Shorts frame maker](https://madoromitv.github.io/streams/tools/short-frame.html)
  - {{ timestamp · hook text }}

---

## 8. Publishing checklist
- **Title:** {{ question or reveal, under 60 characters }}
- **Thumbnail:** made with the [thumbnail maker](https://madoromitv.github.io/streams/tools/thumbnail.html), 2 short lines
- **Description:**
  - [ ] One-line summary
  - [ ] Spoiler warning
  - [ ] Chapter timestamps (from section 7)
  - [ ] Sources (from section 9)
  - [ ] Music credit: original music by MadoromiTV
  - [ ] Links: Twitch, YouTube, Discord (The Luminous Nexus)
- **Tags:** {{ game, series, lore, theory, explained }}
- **Playlist:** MadoromiTV Lore · {{ series }}
- **End screen:** subscribe + latest lore video
- **After publishing:**
  - [ ] Post in Discord 📜 lore-and-theories (tag the game, plus Lore or Theory)
  - [ ] Post the Shorts (YouTube Shorts, TikTok)

---

## 9. Sources
- **In-game:** {{ scene, item, Ultimania or other text }}
- **Official:** {{ interviews, guides }}
- **Fan theories credited:** {{ creator, link }}
- **Confidence notes:** mark anything that is theory, not canon
  - {{ }}
