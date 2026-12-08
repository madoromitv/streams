# 🌙 MadoromiTV Lore · Script Template

> 微睡み — *the drowsy half-state between sleep and waking.*
> Copy this file for each video as `scripts/lore/<game>-<topic>.md` (or into a doc), then fill the `{{ }}` slots.
> Claude writes the script. You read, record and edit.

## Contents
- [0. Video card](#0-video-card)
- [1. The questions](#1-the-questions)
- [2. Hook](#2-hook)
- [3. Intro sting](#3-intro-sting)
- [4. Chapters](#4-chapters)
  - [Chapter 1](#chapter-1)
  - [Chapter 2](#chapter-2)
  - [Chapter 3](#chapter-3)
- [5. Outro](#5-outro)
- [6. Recording notes](#6-recording-notes)
- [7. Editing notes](#7-editing-notes)
- [8. Publishing checklist](#8-publishing-checklist)
- [9. Sources](#9-sources)

---

## 0. Video card
- **Game:** {{ e.g. Final Fantasy IX }}
- **Topic:** {{ e.g. The truth about Terra and Gaia }}
- **Working title:** {{ }}
- **Target length:** {{ 30–50 min }} · about 140 spoken words per minute
- **Spoilers:** {{ none / light / full — say which games }}
- **The one question this video answers:** {{ }}
- **Status:**
  - [ ] Script drafted (Claude)
  - [ ] Script approved (you)
  - [ ] Voice recorded
  - [ ] Edit locked
  - [ ] Published

---

## 1. The questions
Every lore video is a full, philosophical look at the whole game, not one slice of it. Name the questions first; each chapter takes one and lets the game answer it.

- **Cover all of it:** how the game was made, the world and its history, the story start to finish, every main character (with their word and quote where the game or its wiki has one), the relationships between them, how the game's systems carry its ideas, the villains, and the ending.
- **The philosophical lens:** link each theme to a real idea or thinker where it genuinely fits (for example Descartes for "do I exist?", Locke for memory and identity, Camus for meaning in the face of death). Name the source in section 9, and mark the link as our reading.
- **No reading marks:** no pause, breath, emphasis or pronunciation cues. Write plain, natural sentences; the narrator decides how to read them.

| Chapter | Question | The game's answer |
|---|---|---|
| {{ I }} | {{ }} | {{ }} |

---

## 2. Hook
- **Goal:** one question or mystery, no answer yet
- **Music:** {{ Mist Rising }} at low volume, or silence then a swell

| Voice | Visuals |
|---|---|
| {{ Opening question. One or two sentences. }} | {{ Strongest shot of the video, slow push-in }} |
| {{ Why it matters, or the twist. }} | {{ Supporting clip or art }} |
| {{ "Let's drift into it." }} | Fade to night `#0B0812` |

---

## 3. Intro sting
- **Graphic:** MadoromiTV intro (lore kit)
- **Music:** sting from the intro file

| Voice | Visuals |
|---|---|
| {{ "Welcome back, dreamers. Get cosy." }} | Intro animation · sleepy-moon mascot |

---

## 4. Chapters
- **How many:** 8 to 12, roughly: the making of the game · the world · its history and lore · the story · the characters (one chapter per one to four characters) · relationships · how the game's systems tell the story · the villains · the ending and its meaning
- **Each chapter:** title card, then 3 to 7 minutes, then a soft transition
- **Duplicate a chapter block** to add more

### Chapter 1
- **Chapter title:** {{ }}
- **Title card:** "{{ I · Title }}" — chapter card from the lore kit
- **Music:** {{ Drift / Lumen / Fading Memory / Mist Rising / Old Runes }}
- **Question:** {{ the philosophical question this chapter answers }}

| Voice | Visuals |
|---|---|
| {{ }} | {{ footage / art / text on screen }} |
| {{ }} | {{ }} |
| {{ }} | {{ }} |

- **Lower thirds:** {{ names, places or terms to label on screen }}

### Chapter 2
- **Chapter title:** {{ }}
- **Title card:** "{{ II · Title }}"
- **Music:** {{ }}
- **Question:** {{ }}

| Voice | Visuals |
|---|---|
| {{ }} | {{ }} |
| {{ }} | {{ }} |
| {{ }} | {{ }} |

- **Lower thirds:** {{ }}

### Chapter 3
- **Chapter title:** {{ }}
- **Title card:** "{{ III · Title }}"
- **Music:** {{ }}
- **Question:** {{ }}

| Voice | Visuals |
|---|---|
| {{ }} | {{ }} |
| {{ }} | {{ }} |
| {{ }} | {{ }} |

- **Lower thirds:** {{ }}

---

## 5. Outro
- **Graphic:** subscribe card, then outro (lore kit)
- **Music:** {{ Fading Memory }}

| Voice | Visuals |
|---|---|
| {{ Recap in 2–3 lines: the answer to the hook question. }} | {{ Montage of chapter highlights }} |
| {{ Open question for the comments. }} | Text on screen: the question |
| {{ Next lore video tease. }} | {{ Teaser shot }} |
| "If you'd like to drift with us live, I stream chill but chaotic JRPGs on YouTube and Twitch. Sleep well, dreamers." | Subscribe card → outro · links to Discord, Twitch, YouTube |

---

## 6. Recording notes
- **Setup:**
  - Same mic, room and distance every video
  - Water nearby, phone silent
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
  - Music dips between sentences where the voice leaves room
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
- **Philosophy used:** {{ thinker, work, which chapter }}
- **Confidence notes:** mark anything that is theory, not canon
  - {{ }}
