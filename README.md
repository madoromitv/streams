# streams

Overlay pages for **MadoromiTV** (微睡み), hosted on GitHub Pages and loaded in OBS as browser sources.

Site root: `https://madoromitv.github.io/streams/`

## Contents
- [Folder map](#folder-map)
- [Live overlays (OBS)](#live-overlays-obs)
- [Browser tools](#browser-tools)
- [Templates](#templates)
- [Shared files](#shared-files)
- [Branding packs](#branding-packs)
- [Alert parameters (URL #hash)](#alert-parameters-url-hash)
- [Updating](#updating)
- [Streamer.bot setup files](#streamerbot-setup-files)

## Folder map
| Folder | Group | Safe to move? |
|---|---|---|
| `alerts/`, `chat/`, `goals/`, `now/`, `theme/`, `index.html` | Live overlays | No: OBS, Streamer.bot and SSN load these URLs |
| `tools/` | Browser tools | No: bookmarked URLs |
| `assets/` | Shared files used by the pages | No: the pages load them by path |
| `templates/` | Clip and Lore templates (docs and scripts) | Yes |
| `setup/` | Streamer.bot rebuild files (no secrets) | Yes |
| `branding/` | Images uploaded to Twitch, YouTube, Discord | Yes |

## Live overlays (OBS)
| Path | What it is | Used in OBS as |
|---|---|---|
| `index.html` | Test page with a preview link for every alert type | — |
| `theme/madoromi-theme.css` | Shared palette, glass, fonts. Every overlay imports it. | — |
| `alerts/alert.html` (+ `alert.css`, `alert.js`) | Alert card. Streamer.bot sets the `#hash`. | Browser source "Alerts Screen", 1920 × 1080, Control audio via OBS on |
| `alerts/media/burst-*.webm` | Light / medium / heavy static bursts (transparent) | played by the alert page |
| `alerts/media/sfx-*.ogg` | Light / medium / heavy alert sounds | played by the alert page |
| `chat/chat.css` | Social Stream Ninja theme (16 px glass cards) | add `&css=https://madoromitv.github.io/streams/chat/chat.css` to the SSN dock URL; 400 × 615 |
| `goals/twitch-goal-*.css` | Twitch Creator Goal widgets (subs, bits, follows) | paste into the source's Custom CSS; 380 × 96 |
| `goals/youtube-goal.html` | YouTube goal card (likes, subscribers, viewers), same look as the Twitch cards; data from Streamer.bot (port 8080) and the YouTube Data API | Browser source 380 × 96 on the YouTube canvas; options after `#`: `metric`, `target`, `step`, `label`, `key`, `channel` |
| `goals/tiktok-goal.html` | TikTok goal card (likes, new followers); data from TikFinity Desktop's WebSocket server (port 21213) | Browser source 504 × 96, no Custom CSS; options after `#`: `metric`, `target`, `step`, `label`, `demo=1` |
| `goals/tiktok-likeathon.html` | Likeathon: top likers of the current TikTok LIVE; data from TikFinity (port 21213); clears after 6 h without likes | Browser source 360 × 420, no Custom CSS; options after `#`: `count`, `demo=1` |
| `goals/legacy/` | Old CSS for TikFinity's own widgets; stopped working with TikFinity's November 2026 update | kept for reference only |
| `now/now.html` | "Now dreaming" game card; reads the live Twitch category every 60 s | Browser source 400 × 100; `#game=Name` overrides |

## Browser tools
Open these in a browser, not OBS.

| Path | What it makes |
|---|---|
| [`tools/title.html`](https://madoromitv.github.io/streams/tools/title.html) | Vertical clip title, 1080 × 1920 transparent PNG |
| [`tools/thumbnail.html`](https://madoromitv.github.io/streams/tools/thumbnail.html) | Lore YouTube thumbnail, 1280 × 720 JPG |
| [`tools/short-frame.html`](https://madoromitv.github.io/streams/tools/short-frame.html) | Lore Shorts frame, 1080 × 1920 with a 16:9 window |

## Templates
Index: [`templates/README.md`](templates/README.md)

| Path | What it is |
|---|---|
| `templates/clips/` | Vertical clip template (TikTok and Shorts) |
| `templates/lore/lore-script-template.md` | Lore video script template; copy it per video |
| `templates/lore/after-effects/` | After Effects scripts for the Lore intro, outro, chapter card and lower third |
| `templates/lore/shorts-kit.md` | Lore Shorts layout, Premiere setup and caption style |
| `scripts/lore/` | Finished lore scripts and the video roadmap ([index](scripts/lore/README.md)) |

Renders, music and kit images for these stay private on B:\MADOROMI, not in this repo.

## Shared files
| Path | What it is | Used by |
|---|---|---|
| `assets/icons/` | Twitch, YouTube, TikTok icons | alerts |
| `assets/logo-gradient.svg` | Logo | — |
| `assets/lore/` | Crystal, rune ring, vertical fog, fonts (Inter, GFS Baskerville; SIL OFL) | thumbnail and Shorts frame makers |

## Branding packs
Uploaded to each platform, not used in OBS.

| Path | What it is |
|---|---|
| `branding/general/` | Avatar, Twitch and YouTube banners, offline screen, panels, thumbnail frame, Discord server icon |
| `branding/twitch/` | Emotes, sub and Bits badges, flair, Dreams points icon (see its README.txt) |
| `branding/youtube/` | Watermark, live thumbnail, trailer thumbnail, membership badges and emoji |

## Alert parameters (URL #hash)

`alertType`, `platform`, `userName`, `nickname`, `bits`, `gifts`, `tier`, `recipient`, `reward`, `cost`, `anonymous`, `giftName`, `coins`, `repeatCount`, `subMonth`, `viewers`, `amount`, `level`, `upgrade`, `count`, `months`.

Optional: `burst=light|medium|heavy|none` and `sound=light|medium|heavy|none` override the automatic pick. Page option `alert.html?silent` mutes a second copy.

Alert types: `TwitchFollow`, `TwitchSub`, `TwitchCheer`, `TwitchGiftSub`, `TwitchGiftBomb`, `TwitchRewardRedemption`, `TwitchRaid`, `TTFollow`, `TTGift`, `TTSub`, `YTSubscribe`, `YTMember`, `YTSuperChat`, `YTSuperSticker`, `YTGiftMembers`, `YTMilestone`.

Each alert runs 10 seconds; Streamer.bot waits 10.5 s per alert in a blocking queue.

## Updating

Upload changed files through github.com → Add file → Upload files (drag a whole folder to keep its path), then wait about a minute for Pages to redeploy and refresh the OBS source.

## Streamer.bot setup files

| File | Use |
|---|---|
| `setup/streamerbot/alert-actions-export.txt` | Import string with Show Alert, the eleven Alert actions and the Alerts queue (exported from 1.0.7) |
| `setup/streamerbot/reward-static-import.txt` | Import string for Reward · Static (heavy static burst); pick the Static reward in its trigger after import |
| `setup/streamerbot/create-dreams-rewards.cs` | Execute C# Code sub-action that creates all 18 "Dreams" channel point rewards; add `System.dll` under References, run once via a Core › Test trigger, then disable |
| `setup/streamerbot/going-live-chat.cs` | Execute C# Code for "Going Live · Chat": posts a welcome message in Twitch chat (Stream Online) and YouTube chat (Broadcast Started), once per stream |
| `setup/streamerbot/youtube-alerts-import.txt` | Import string for the six YouTube alert actions (group YouTube, queue Alerts); add each action's YouTube trigger after import |

These contain action definitions only, no tokens or stream keys. Never upload Streamer.bot, OBS, TikFinity or Social Stream Ninja backups here: they hold account credentials and this repo is public.
