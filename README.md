# streams

Overlay pages for **MadoromiTV** (微睡み), hosted on GitHub Pages and loaded in OBS as browser sources.

Site root: `https://madoromitv.github.io/streams/`

## Contents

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
| `goals/tiktok-goal.html` | TikTok goal card (likes, new followers), same look as the Twitch/YouTube cards; data from TikFinity Desktop's WebSocket server (port 21213) | Browser source 504 × 96, no Custom CSS; options after `#`: `metric`, `target`, `step`, `label`, `demo=1` |
| `goals/tiktok-goal-*.css` | Legacy: styled TikFinity's old goal widgets; no longer works since TikFinity's November 2026 update (widgets now load in a cross-origin iframe) | kept for reference |
| `goals/tiktok-likeathon.html` | Likeathon: top likers of the current TikTok LIVE; data from TikFinity Desktop's WebSocket server (port 21213); clears after 6 h without likes | Browser source 360 × 420, no Custom CSS; options after `#`: `count`, `demo=1` |
| `goals/tiktok-likeathon.css` | Legacy: styled TikFinity's old Likeathon widget; no longer works since TikFinity's November 2026 update | kept for reference |
| `now/now.html` | "Now dreaming" game card; reads the live Twitch category every 60 s | Browser source 400 × 100; `#game=Name` overrides |
| `tools/title.html` | Clip title maker; downloads a 1080 × 1920 title PNG | open in a browser, not OBS |
| `tools/thumbnail.html` | YouTube thumbnail maker for long-form (MadoromiTV Lore style): drop a screenshot, type 2 lines, download a 1280 × 720 JPG | open https://madoromitv.github.io/streams/tools/thumbnail.html |
| `tools/short-frame.html` | Shorts frame maker: 1080 × 1920 frame with hook text on top and a transparent 16:9 window for the clip | open https://madoromitv.github.io/streams/tools/short-frame.html |
| `templates/lore/lore-script-template.md` | Lore video script template: hook, intro sting, chapters, outro in Voice / Visuals tables, plus recording, editing and publishing notes. Copy it per video. | not OBS |
| `templates/` (other) | Vertical clip template, Lore After Effects scripts, Lore Shorts kit; index in `templates/README.md` | not OBS |
| `assets/lore/` | Crystal, rune ring and fonts (Inter, GFS Baskerville; SIL OFL) used by the thumbnail maker | — |
| `assets/icons/`, `assets/logo-gradient.svg` | Platform icons and logo | — |
| `setup/streamerbot/` | Streamer.bot rebuild files (no secrets) | Import / paste into Streamer.bot, see below |
| `madoromi-branding/` | Avatar, banners, offline screen, panels, thumbnail frame, Discord server icon | uploaded to Twitch / YouTube / TikTok, not OBS |
| `madoromi-twitch/` | Emotes, sub and Bits badges, flair, Dreams points icon (see its README.txt) | uploaded to Twitch |
| `madoromi-youtube/` | Watermark, live thumbnail, membership badges and emoji | uploaded to YouTube |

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
