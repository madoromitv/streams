import json
D='/tmp/claude-0/ff9vo/'; P=json.load(open(D+'plan.json')); S=json.load(open('/tmp/claude-0/anim/slates.json'))
def tc(t): t=max(0,t); return f'{int(t//60):02d}:{t%60:05.2f}'
L=[]
L+=['# FF IX Explained: Why Live? · Edit v1 notes','',
'## Contents','- [Open the edit](#open-the-edit)','- [Track map](#track-map)','- [Swapping in your images](#swapping-in-your-images)','- [Chapter times](#chapter-times)','- [Image slots](#image-slots)','- [Graphics times](#graphics-times)','- [What I changed](#what-i-changed)','',
'## Open the edit',
'- **File:** `FF IX Explained - Why Live (edit v1).xml`',
'- **In Premiere:** File → Import → pick the .xml. It makes a 1920×1080, 30 fps sequence.',
'- **Media it links to:**',
'  - Voice and image slots: this `Edit` folder',
'  - Graphics: `B:\\MADOROMI\\Lore\\Graphics\\ff9\\`',
'  - Music: `B:\\MADOROMI\\Lore\\Music\\`',
'  - Intro, outro and overlays: `B:\\MADOROMI\\Lore\\MadoromiLore_AE\\` and `MadoromiLore_Extras\\`',
'- **If anything shows offline:** right-click → Link Media → point at the folder above.',
f'- **Length:** {tc(P["total"])} (voice ends {tc(P["blocks"][-1]["t"]+P["blocks"][-1]["d"])}, then the 20 s lore outro)','',
'## Track map',
'- **V1:** image slots (placeholders), fog under chapter cards, intro, outro',
'- **V2:** chapter cards',
'- **V3:** lower thirds',
'- **V4:** word, quote, trio, spoiler and grid cards',
'- **V5:** transitions and the subscribe pop-up',
'- **A1:** your voice (cleaned, -14 LUFS, 9 clips, one per section)',
'- **A2–A3:** music, already ducked under the voice with keyframes',
'- **A4:** transition and subscribe sounds',
'- **A5:** intro and outro audio','',
'## Swapping in your images',
'- **Easiest:** drop each image on V1 above its slot (or Alt-drag onto the slot to replace it).',
'- **Each slot shows:** its number, the section, what to show, and the line being spoken.',
'- **Slots are cut to the voice**, so an image of the same length lands in sync.','',
'## Chapter times']
for b in P['blocks']: L.append(f'- **{b["name"]}:** {tc(b["t"])}')
L+=['','## Image slots','','| Slot | Starts | Length | Show |','|---|---|---|---|']
for v in sorted([v for v in P['events']['v1'] if v['kind']=='slate'],key=lambda v:v['t']):
    L.append(f'| {v["row"]+1:03d} | {tc(v["t"])} | {v["d"]:.1f} s | {S[v["row"]]["vis"]} |')
L+=['','## Graphics times','','| Starts | File |','|---|---|']
for g in sorted(P['events']['gfx'],key=lambda g:g['t']): L.append(f'| {tc(g["t"])} | `{g["file"]}` |')
L+=['','## What I changed',
'- **Voice:** rebuilt exactly as arranged in your Audition session, then low-cut, compressed, limited and levelled to YouTube loudness. Your originals are untouched.',
'- **Gaps:** 4 s added before each chapter for its title card, and the 10 s intro animation after the hook. Nothing inside a section was moved.',
'- **Every script line is in the recording**, so no graphic was dropped.',
'- **Lower thirds that would overlap** wait for the previous one to clear (about 1 to 4 s later).',
'- **Mikoto (#17)** sits on the first shot of Mikoto, in Chapter VI, as the script says ("first shot of that name").',
'- **Word cards in the Chapter VI montage** are trimmed to fit the pace of the read.']
open(D+'build/Edit notes.md','w').write('\n'.join(L)+'\n')
