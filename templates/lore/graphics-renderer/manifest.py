"""Every on-screen graphic the 7 lore scripts call for.
python3 manifest.py -> jobs.json (for render.js) + cues.json (for the script tables)."""
import json, re

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower().replace("'", ''))[:40].strip('-')

V = {}  # video -> list of (cue, type, spec)

def ch(num, title, sub, cue): return (cue, 'chapter', dict(num=num, title=title, sub=sub))
def lt(title, sub, cue): return (cue, 'lower', dict(title=title, sub=sub))
def q(text, cue, kicker=None, by=None): return (cue, 'quote', dict(text=text, kicker=kicker, by=by))
def wd(name, word, cue): return (cue, 'word', dict(kicker=name, word=word))
def sp(title, sub, cue): return (cue, 'spoiler', dict(title=title, sub=sub))
def ti(title, sub, cue): return (cue, 'title', dict(title=title, sub=sub))
def trio(items, cue, kicker=None, sub=None, sep=None): return (cue, 'trio', dict(items=items, kicker=kicker, sub=sub, **({'sep': sep} if sep else {})))
def grid(items, cue, title=None, kicker=None): return (cue, 'grid', dict(items=items, title=title, kicker=kicker))

V['ff9'] = [
    q('Why live, when everything ends?', 'Hook · "It\'s a question"', kicker='The last question'),
    sp('Full spoilers ahead', 'Final Fantasy IX, ending included', 'Intro sting · spoiler line'),
    ch('I', 'Two Worlds, One Mist', 'Gaia and Terra', 'Chapter I title card'),
    lt('Gaia', 'The living world', 'Chapter I'), lt('Terra', 'The older, dying world', 'Chapter I'),
    lt('Garland', 'Terran', 'Chapter I'), lt('The Iifa Tree', 'Root of the Mist', 'Chapter I'),
    lt('The Mist', "Souls that couldn't return", 'Chapter I'), lt('Genomes', 'Vessels made on Terra', 'Chapter I'),
    ch('II', 'Zidane', 'Virtue', 'Chapter II title card'),
    lt('Zidane Tribal', 'Thief of Tantalus', 'Chapter II'), lt('Tantalus', 'Theatre troupe of thieves', 'Chapter II'),
    lt('Baku', 'Boss of Tantalus', 'Chapter II'),
    q("You don't need a reason to help people.", 'Chapter II · "Text on screen in gold"', kicker='Zidane'),
    wd('Zidane', 'Virtue', 'Chapter II · "His word is virtue"'),
    lt('Genome', 'Made by Garland', 'Chapter II'), lt('Mikoto', "Zidane's sister", 'Chapter II'),
    ch('III', 'Vivi & Quina', 'Sorrow · Indulgence', 'Chapter III title card'),
    lt('Vivi Ornitier', 'Black mage', 'Chapter III'), lt('Black Mages', 'Made to fight, made to stop', 'Chapter III'),
    lt('Black Mage Village', 'A home they built themselves', 'Chapter III'), lt('Quan', "Vivi's grandpa", 'Chapter III'),
    wd('Vivi', 'Sorrow', 'Chapter III · "Vivi\'s word is sorrow"'),
    q("How do you prove that you exist...? Maybe we don't exist...", 'Chapter III · "Text on screen in gold"', kicker='Vivi'),
    lt('Quina Quen', 'Of the Qu', 'Chapter III'), lt('The Qu', 'Gourmands of the marshes', 'Chapter III'),
    wd('Quina', 'Indulgence', 'Chapter III · "Quina\'s word is indulgence"'),
    q('I do what I want! You have problem!?', 'Chapter III · "Text on screen in gold"', kicker='Quina'),
    ch('IV', 'Garnet & Eiko', 'Devotion · Solitude', 'Chapter IV title card'),
    lt('Garnet til Alexandros XVII', 'Princess of Alexandria', 'Chapter IV'), lt('Madain Sari', 'Village of the summoners', 'Chapter IV'),
    lt('Summoners', 'Callers of eidolons', 'Chapter IV'),
    trio(['Sarah', 'Garnet', 'Dagger'], 'Chapter IV · "Text on screen: Sarah · Garnet · Dagger"', kicker='Three names'),
    wd('Garnet', 'Devotion', 'Chapter IV · "Her word is devotion"'),
    q('Someday I will be Queen, but I will always be myself.', 'Chapter IV · "Her line"', kicker='Garnet'),
    lt('Eiko Carol', 'Last of the summoners', 'Chapter IV'),
    wd('Eiko', 'Solitude', 'Chapter IV · "Her word is solitude"'),
    q("I don't wanna be alone anymore...", 'Chapter IV · "Text on screen in gold"', kicker='Eiko'),
    lt('Mog / Madeen', 'Moogle and eidolon', 'Chapter IV'), lt('Regent Cid', 'Ruler of Lindblum', 'Chapter IV'),
    ch('V', 'Steiner · Beatrix · Freya · Amarant', 'Dilemma · Conscience · Despair · Arrogance', 'Chapter V title card'),
    lt('Adelbert Steiner', 'Captain, Knights of Pluto', 'Chapter V'), lt('Knights of Pluto', "Alexandria's royal guard", 'Chapter V'),
    wd('Steiner', 'Dilemma', 'Chapter V · "His word is dilemma"'),
    q('Having sworn fealty, must I spend my life in servitude?', 'Chapter V · "Text on screen in gold"', kicker='Steiner'),
    lt('General Beatrix', "Alexandria's general", 'Chapter V'),
    wd('Beatrix', 'Conscience', 'Chapter V · "here\'s ours: conscience"'),
    lt('Freya Crescent', 'Dragon knight of Burmecia', 'Chapter V'),
    lt('Burmecia', 'Kingdom of rain', 'Chapter V'), lt('Cleyra', 'City in the sandstorm', 'Chapter V'),
    lt('Sir Fratley', "Freya's lost love", 'Chapter V'),
    wd('Freya', 'Despair', 'Chapter V · "Her word is despair"'),
    q('To be forgotten is worse than death.', 'Chapter V · "Text on screen in gold"', kicker='Freya'),
    lt('Amarant Coral', 'The Flaming Amarant', 'Chapter V'),
    wd('Amarant', 'Arrogance', 'Chapter V · "His word is arrogance"'),
    q('The only dependable thing about the future is uncertainty.', 'Chapter V · "Text on screen in gold"', kicker='Amarant'),
    ch('VI', 'The Mirrors', 'Kuja · Garland · Brahne · Necron', 'Chapter VI title card'),
    lt('Queen Brahne', 'Queen of Alexandria', 'Chapter VI'), wd('Brahne', 'Greed', 'Chapter VI · Brahne'),
    lt('Garland', 'Keeper of Terra', 'Chapter VI'), wd('Garland', 'Purpose', 'Chapter VI · Garland'),
    lt('Kuja', 'Angel of Death', 'Chapter VI'),
    wd('Kuja', 'Mortality', 'Chapter VI · "Kuja\'s word is mortality"'),
    lt('The Crystal World', 'Where all life began', 'Chapter VI'),
    lt('Necron', 'The wish for oblivion', 'Chapter VI'),
    wd('Necron', 'Oblivion', 'Chapter VI · "wishes for oblivion"'),
    q('Everything that lives fears death. Wouldn\'t it be kinder if nothing existed at all?', 'Chapter VI · "Necron\'s speech, text on screen"', kicker="Necron's argument"),
    grid([{'word': w} for w in ['Virtue', 'Sorrow', 'Indulgence', 'Devotion', 'Solitude', 'Dilemma', 'Despair', 'Arrogance']],
         'Outro · "Text on screen: the eight words"', title='Which word is yours?'),
]

V['danganronpa'] = [
    ti('Danganronpa', 'Killing Hope: the savage philosophy of Danganronpa', 'Clips 1 and 1_1 · title card'),
    sp('Full spoilers ahead', 'Danganronpa, including the mastermind', 'Before clip 1_5'),
    q('What is the ultimate expression of hope?', 'Clip 1_2'),
    ch('I', 'The Ultimate Paradox', 'Talent versus humanity', 'Clip 1_5'),
    lt("Hope's Peak Academy", 'School of the Ultimates', 'Clip 1_6'),
    q('Who are you, when everything you are is stripped away?', 'Clip 1_8'),
    ch('II', 'The Class Trial', 'The battle for truth', 'Clip 1_9'),
    lt('Truth Bullets', 'Evidence as ammunition', 'Clip 1_11'),
    lt('Monokuma', 'Headmaster of the killing game', 'Clip 1_12'),
    q('Is finding the truth a righteous act, or just another form of violence?', 'Clip 1_12'),
    ch('III', 'The Aesthetics of Despair', 'Killed by your own talent', 'Clip 1_13'),
    lt('Junko Enoshima', 'The Ultimate Despair', 'Clip 1_15'),
    ch('IV', 'The Battle of Ideologies', 'Hope versus despair', 'Clip 1_16'),
    lt('Makoto Naegi', 'The Ultimate Lucky Student', 'Clip 1_18'),
    trio(['Hope', 'Despair'], 'Clips 1_17 and 1_18', kicker='The final argument', sep='  ·  '),
    ch('V', 'The Ugly Truth of Hope', 'A weapon we forge ourselves', 'Clip 1_20'),
    q("Hope isn't a gift. It's a weapon, and one we have to forge ourselves.", 'Clip 1_23 · last line'),
]

V['fma'] = [
    ti('The Law of Equivalent Exchange', "Fullmetal Alchemist: Brotherhood's lesson on humanity", 'Clip 1 · title card'),
    sp('Full spoilers ahead', 'Fullmetal Alchemist: Brotherhood, including the finale', 'Before clip 1_1'),
    q('To obtain, something of equal value must be lost.', 'Clip 1_1', kicker='The first law'),
    lt('Edward Elric', 'The Fullmetal Alchemist', 'Clip 1_2'), lt('Alphonse Elric', 'A soul bound to armour', 'Clip 1_2'),
    ch('I', 'The Price of Hubris', 'There are no shortcuts', 'Clip 1_4'),
    lt('Amestris', 'A nation-sized transmutation circle', 'Clip 1_7'), lt('Father', 'Would-be god', 'Clip 1_7'),
    ch('II', 'What Is a Human Soul?', 'A body is not a self', 'Clip 1_8'),
    lt('The Homunculi', 'Seven sins given bodies', 'Clip 1_10'),
    ch('III', 'The Many Faces of Sacrifice', 'More than a limb for a limb', 'Clip 1_11'),
    lt('Izumi Curtis', "The Elrics' teacher", 'Clip 1_12'), lt('Van Hohenheim', "The brothers' father", 'Clip 1_12'),
    lt('Scar', 'From vengeance to atonement', 'Clip 1_12'), lt('Roy Mustang', 'The Flame Alchemist', 'Clip 1_12'),
    ch('IV', 'The Pursuit of Truth', 'The law made flesh', 'Clip 1_13'),
    lt('Truth', 'Keeper of the Gate', 'Clip 1_14'),
    q('Understand the value of what you have before you ask for more.', 'Clip 1_14', kicker="Truth's lesson"),
    ch('V', 'The Whole Exceeds the Sum of Its Parts', "The human heart's own economy", 'Clip 1_15'),
]

V['kh'] = [
    ti('The Light in the Darkness', "The heart's true strength: the philosophy of Kingdom Hearts", 'Clips 1 and 1_1 · title card'),
    sp('Series-wide spoilers', 'Roxas, Xion and Kingdom Hearts itself', 'Before clip 1_4'),
    q('What is the one thing that connects us all?', 'Clip 1_2'),
    ch('I', 'The Three Forces', 'Light, darkness and the in-between', 'Clip 1_4'),
    trio(['Light', 'Darkness', 'The In-Between'], 'Clips 1_5 to 1_7', kicker='The triad'),
    lt('Sora', 'Keyblade wielder', 'Clip 1_5'), lt('Riku', 'Walker of the dark', 'Clip 1_6'),
    lt('Nobodies', 'Those left when a heart is lost', 'Clip 1_7'),
    ch('II', 'The Power of Waking', 'The real power', 'Clip 1_8'),
    lt('Organization XIII', 'Nobodies seeking hearts', 'Clip 1_11'),
    ch('III', 'The Pain of Being a Nobody', 'If you can feel, do you not have a heart?', 'Clip 1_12'),
    lt('Roxas', 'The Nobody of Sora', 'Clip 1_14'), lt('Xion', 'The replica', 'Clip 1_15'),
    lt('Axel', 'Got it memorised?', 'Clip 1_17'),
    ch('IV', 'The True Kingdom Hearts', 'Not a prize, a mirror', 'Clip 1_18'),
    lt('Kingdom Hearts', 'The heart of all worlds', 'Clip 1_19'),
    ch('V', 'My Friends Are My Power', "The heart's true strength", 'Clip 1_20'),
    q('My friends are my power!', 'Clip 1_21', kicker='Sora'),
    q('Our hearts are not locked doors.', 'Clip 1_23'),
]

TRAV = [('Olberic', 'The Warrior', 'Challenge', 'Honour'), ('Primrose', 'The Dancer', 'Allure', 'Vengeance'),
        ('Tressa', 'The Merchant', 'Purchase', 'Curiosity'), ('Alfyn', 'The Apothecary', 'Inquire', 'Compassion'),
        ('Cyrus', 'The Scholar', 'Scrutinise', 'Intellect'), ('Ophilia', 'The Cleric', 'Guide', 'Faith'),
        ('Therion', 'The Thief', 'Steal', 'Cunning'), ("H'aanit", 'The Hunter', 'Provoke', 'Loyalty')]
V['octopath'] = [
    ti('Eight Stories, One Journey', 'The lonely heart of Octopath Traveler', 'Clip 1 · title card'),
    sp('Light spoilers', "Each traveller's setup, no endings", 'Before clip 1_3'),
    q('What does it mean to journey?', 'Clip 1_2'),
    ch('I', 'The Eight Burdens', 'Eight travellers, eight weights', 'Clip 1_3'),
    *[lt(n, f'{j} · {a}', f'Clip 1_{4 + i}') for i, (n, j, a, w) in enumerate(TRAV)],
    ch('II', 'The Paths We Choose', 'Mechanics as identity', 'Clip 1_12'),
    ch('III', 'From Isolation to Connection', 'The journey between the stories', 'Clip 1_14'),
    lt('Travel Banter', 'Where the paths cross', 'Clip 1_15'),
    ch('IV', 'The Tapestry of Orsterra', 'Eight threads, one weave', 'Clip 1_18'),
    lt('Orsterra', 'The continent of eight paths', 'Clip 1_18'),
    grid([{'name': n, 'word': w} for n, j, a, w in TRAV], 'Clip 1_19 · "The eight portraits with their word underneath"', kicker='Eight threads'),
    *[wd(n, w, 'Clip 1_19 · single word, if you cut portrait by portrait') for n, j, a, w in TRAV],
    q("Our stories are our own, but we don't have to write them alone.", 'Clip 1_20'),
]

V['p5'] = [
    ti('Take Your Heart', "The mask we all wear: Persona 5's fight for the human spirit", 'Clips 1 and 1_1 · title card'),
    sp('Full spoilers ahead', 'Persona 5, including the final boss', 'Before clip 1_4'),
    q('What does it mean to be free?', 'Clip 1_3 · last line'),
    ch('I', 'The Metaverse', 'The world as a prison', 'Clip 1_4'),
    lt('The Metaverse', 'Born from distorted desire', 'Clip 1_5'), lt('Palace', "A sinner's inner world", 'Clip 1_5'),
    ch('II', 'The Persona and the Mask', 'Your true face', 'Clip 1_8'),
    (('Clip 1_11 · "Text on screen: 建前 tatemae · 本音 honne"'), 'duo', dict(items=[
        dict(jp='建前', romaji='tatemae', meaning='the public face'), dict(jp='本音', romaji='honne', meaning='the true feeling')])),
    ch('III', 'The Sins of Society', 'Not monsters, mirrors', 'Clip 1_13'),
    lt('Suguru Kamoshida', 'The abusive authority', 'Clip 1_15'), lt('Ichiryusai Madarame', 'The exploitative master', 'Clip 1_15'),
    lt('Junya Kaneshiro', 'The predatory capitalist', 'Clip 1_16'), lt('Kunikazu Okumura', 'The heartless CEO', 'Clip 1_17'),
    ch('IV', 'Rebellion and the Confidant System', 'A quiet revolution', 'Clip 1_19'),
    lt('Phantom Thieves', 'Thieves of hearts', 'Clip 1_20'),
    ch('V', 'The True Treasure', 'Steal back the future', 'Clip 1_21'),
    lt('Yaldabaoth', 'The god of control', 'Clip 1_22'),
    q('Take your heart.', 'Clip 1_22 · "So what does it mean to take your heart?"'),
]

V['trails'] = [
    ti('The Weave of Destiny', 'More than a quest: the living world of The Legend of Heroes', 'Clip 1 · title card'),
    sp('Light spoilers', 'Series premise only', 'Before clip 1_3'),
    q('What defines a hero?', 'Clip 1_1'),
    ch('I', 'The Living World of Zemuria', 'The true protagonist', 'Clip 1_3'),
    lt('Zemuria', 'The continent', 'Clip 1_4'), lt('The Orbal Revolution', 'Technology that changed everything', 'Clip 1_4'),
    ch('II', 'The Butterfly Effect of Connection', 'The foundational work of a hero', 'Clip 1_5'),
    lt('The Bracer Guild', 'Protecting the peace of the people', 'Clip 1_7'), lt('Class VII', 'Thors Military Academy', 'Clip 1_7'),
    ch('III', 'The Shadows of History', 'The grand narrative', 'Clip 1_9'),
    lt('Ouroboros', 'The secret society', 'Clip 1_10'),
    trio(['Liberl', 'Crossbell', 'Erebonia'], 'Clip 1_12 · "Map highlighting Liberl → Crossbell → Erebonia"', kicker='One history', sep='  →  '),
    ch('IV', 'The Burden of Legacy and Choice', 'Never simple good versus evil', 'Clip 1_13'),
    lt('Estelle Bright', 'Bracer of Liberl', 'Clip 1_14'), lt('Lloyd Bannings', 'Detective of Crossbell', 'Clip 1_14'),
    lt('Rean Schwarzer', 'Class VII, Erebonia', 'Clip 1_14'),
    ch('V', 'The Hero Is Us', 'So what is The Legend of Heroes?', 'Clip 1_16'),
    q('The hero is us.', 'Clip 1_17 · "Title text in gold"'),
]

FOLDER = {'ff9': 'ff9-v2'}  # v2: FF IX words from the Final Fantasy Wiki (4 Dec 2026)
DUR = dict(chapter=3.5, lower=6, word=2.5, trio=5, grid=8, duo=6.5, spoiler=4, title=8)
jobs, cues = [], {}
for vid, items in V.items():
    cues[vid] = []
    for i, (cue, typ, spec) in enumerate(items, 1):
        spec = {k: v for k, v in spec.items() if v is not None}
        label = {'grid': lambda: spec.get('title') or spec.get('kicker'),
                 'duo': lambda: '建前 tatemae · 本音 honne',
                 'word': lambda: f"{spec['kicker']}: {spec['word']}",
                 'trio': lambda: ' · '.join(spec['items']),
                 'quote': lambda: spec['text']}.get(typ, lambda: spec['title'])()
        name = {'duo': 'tatemae-honne', 'spoiler': 'spoiler', 'title': 'title-card'}.get(typ, label)
        dur = DUR.get(typ) or (6 if len(spec['text']) > 48 else 5)
        if typ == 'trio': dur = 4 + 0.75 * len(spec['items'])
        spec.update(type=typ, dur=dur)
        fn = {"title": f"{vid}-{i:02d}-title-card.mov", "spoiler": f"{vid}-{i:02d}-spoiler.mov"}.get(typ, f"{vid}-{i:02d}-{typ}-{slug(name)}.mov")
        jobs.append(dict(out=f"out/{FOLDER.get(vid, vid)}/{fn}", spec=dict(spec, lite=True) if typ == 'title' else spec, stills=[round(dur * 0.6, 2)]))
        if typ == 'title':  # full version with the rune ring, only used to build the .mp4 over fog
            jobs.append(dict(out=f"full/{vid}/{fn}", spec=spec, stills=[round(dur * 0.6, 2)]))
        cues[vid].append(dict(file=fn, cue=cue, type=typ, dur=dur, label=label))
json.dump(jobs, open('jobs.json', 'w'), ensure_ascii=False, indent=1)
json.dump(cues, open('cues.json', 'w'), ensure_ascii=False, indent=1)
print(len(jobs), 'graphics,', round(sum(j['spec']['dur'] for j in jobs) * 30), 'frames')
for v, c in cues.items(): print(v, len(c))
