# Vertical clip template (TikTok and Shorts)

1080 × 1920 layout for stream clips: logo on top, title box, gameplay window in the middle, @madoromitv pill below.

## Contents
- [Files](#files)
- [Route 1: instant clips from Aitum](#route-1-instant-clips-from-aitum)
- [Route 2: Premiere template](#route-2-premiere-template)
- [Title](#title)
- [Safe zones](#safe-zones)
- [Export preset](#export-preset)

## Files
Kept in `B:\MADOROMI\clips-vertical\vertical-clip-template` on the streaming PC, not in this repo:
- **clip-bg-v.png:** mist background, full frame
- **clip-frame-v.png:** transparent overlay with the logo, the two gradient lines and the socials pill
- **clip-GUIDE-v.png:** safe-zone guide (red = covered by app buttons and captions)
- **clip-example-v.png:** a filled example

## Route 1: instant clips from Aitum
- **Where:** Aitum dock › ⚙ › Settings › Replay Buffer
  - **Enable Replay Buffer:** on
  - **Maximum replay time:** 60 s
  - **Folder:** e.g. `Videos/MADOROMI/clips-vertical`
- **Hotkey:** Aitum › Hotkeys › Save Replay, e.g. `Ctrl+Shift+S`
- **Use:** start the buffer when you go live, press the hotkey after a good moment

## Route 2: Premiere template
- **Sequence:** File › New › Sequence › Settings
  - **Editing mode:** Custom
  - **Frame size:** 1080 × 1920
  - **Pixel aspect ratio:** Square Pixels (1.0)
  - **Timebase:** 60 fps (30 if the recording is 30)
  - **Name:** `MADOROMI Vertical`
- **Tracks:**

| Track | Content | Position | Scale |
|---|---|---|---|
| V1 | `clip-bg-v.png` | 540, 960 | 100 |
| V2 | gameplay clip (1920 × 1080) | 540, 944 | 56.25 |
| V3 | `clip-frame-v.png` | 540, 960 | 100 |
| V4 | title PNG | 540, 960 | 100 |

- **Gameplay window:** y 640 to 1248 (1080 × 608)
- **Reuse:** keep a placeholder title PNG on V4, duplicate the sequence per clip, then Replace With Clip › From Bin

## Title
- **Make it:** [tools/title.html](https://madoromitv.github.io/streams/tools/title.html)
  - Open it on the streaming PC so it uses Segoe UI
  - Type line 1 and optional line 2, pick which line gets the gradient, download the PNG
  - The PNG is a full 1080 × 1920 transparent frame: drop it on V4 at 540, 960, scale 100
- **Title box:** x 60 to 1020, y 360 to 580
- **Type style:** Segoe UI Bold 62 (54 if a line is too long), centred, max 2 lines, about 22 characters a line
- **Colours:** #F2EEF8, gradient line #BE0078 → #8205B3 → #36D6E7
- **Why a PNG:** Premiere's text gradient blends differently from the overlays and never quite matches

## Safe zones
- **Top 150 px:** covered by app UI
- **Bottom 480 px (from y 1440):** covered by captions and buttons
- **Right 130 px, y 700 to 1440:** like and share buttons. Gameplay can sit behind them, text can't.

## Export preset
- **Create once:** Media Encoder › Preset Browser › + › Create Encoding Preset
  - **Name:** `MADOROMI Vertical 1080x1920`
  - **Format:** H.264, Profile High, Level 4.2
  - **Video:** 1080 × 1920, frame rate matches source, progressive
  - **Bitrate:** VBR 2 pass, target 16 Mbps, max 20 Mbps
  - **Keyframe distance:** 60 (30 at 30 fps)
  - **Audio:** AAC, 48 kHz, stereo, 320 kbps
  - **Use Maximum Render Quality:** on
- **Limits:** fine for TikTok and Shorts. Keep Shorts under 3 minutes.
