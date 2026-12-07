# Play & Learn

Voice-led learning games for a kindergartner. Static site, no build step — same setup as the exam simulator.
Live at https://play-and-learn-pi.vercel.app (every push to `main` deploys).

## Layout
- `index.html`, `css/styles.css`, `js/app.js` — home screen, difficulty picker, sound on/off (🔔), grown-ups panel (press and hold),
  router: `#/` home, `#/play/<game>`, `#/stickers`, `#/sound-check`
- `js/core/` — shared pieces:
  - `choice-game.js` the game engine (prompt, 🔊 repeat, retries, hints, Next button, stars, level-ups, finish screen)
  - `voice.js` spoken prompts, voice choice, sound toggle · `sfx.js` sound effects · `confetti.js`
  - `store.js` everything saved on the device (localStorage): stars, stickers, difficulty, per-difficulty levels, voice, Sound Check picks
  - `stickers.js` sticker book · `sound-check.js` grown-ups Sound Check page
- `js/data/words.js` — picture words (one per letter) and the choice-count rule · `js/data/reading.js` — 3/4/5-letter picture words
- `js/games/` — one file per game, listed in `js/games/index.js`
- `sw.js` + `manifest.webmanifest` + `icons/` — add to home screen, works offline

## Games
Pitched at a kindergartner who is already sounding out, blending and building words, and whose class is starting
greater/less than and measuring weight.
- **Build a Word** — hear a word, see its picture, tap the letters in order (multi-step rounds via `advance` in the engine)
- **Read the Word** — a word is shown (not spoken); sound it out and tap the matching picture
- **Sight Words** — hear a word and find it; later, pick the word that fits a sentence
- **Story Time** — a short story is read aloud, then a question about it
- **Add & Take Away** — adding and subtracting, alternating: pictures to count first (within 5, then 10), then numbers only (up to 20 on Super Star); pictures appear as a hint after a miss. Every question and answer is a whole recorded sentence ("What is 3 plus 2?"), ~800 clips (`tools/addsub-lines.json`)
- **Greater or Less** — which number is greater/less, then the `>` `<` `=` signs with numbers and groups of pictures
- **Heavy or Light** — which weighs more/less, then heaviest/lightest of three
- **Letter Sounds** — paused for now (`paused: true` in `js/games/sounds.js`); phone voices read made-up sounds like "buh" as letters
  Sound Check (Grown-ups) picks the voice and per-letter spellings per device

Word lists live in `js/data/reading.js`; each game keeps its question bank and difficulty table at the top of its file.
Spoken lines can be a list (`say: ['Which rhymes?', 'cat.', 'hat.']`) — each line is spoken with a short pause.
The voice picker prefers Premium / Enhanced / Natural voices when the device has them.

## Screens
Home has four big picture tiles (Reading World, Math World, Print & Color, My World) and **Pip**, the guide (`js/core/guide.js`,
drawn in code, five poses). Worlds list their games (`worlds` in `js/games/index.js`). Pip pops up in games (cheers on a right
answer, "oops" on a miss) and on the finish screen. **My World** is a scene that fills with the stickers she earns. On tablets in
landscape the games show the picture on the left and the answers on the right. Screens: `js/ui/home.js`, `js/ui/grownups.js`.
Everything that isn't for her (name, challenge level, look, Sound Check, My Worksheets, progress) is in the **Grown-ups** corner:
press and hold the button at the bottom of the home screen.

## Looks
Pick a look in the Grown-ups corner. Pip can be one of 11 friends (bunny, fox, panda, dino, owl, kitty, puppy, unicorn, penguin, bear, koala), picked in Grown-ups or by her in My World. It switches the whole site's look (7 themes in `js/core/themes.js`: colors, a soft background pattern, Pip's color; default Rainbow Party). Saved per device. Add a theme by adding an entry to `THEMES`. New spoken lines (Pip's greetings, sticker names) are in `tools/ui-lines.json`; make their clips with `tools/tts.py` like the others.

## Print & Color
Home → **Print & Color**: color by number / word / sum, mazes, word searches and dot-to-dots. Every page is random and sized for
one Letter or A4 sheet (Print button → phone's print menu). The color-by pages can also be colored on screen. Difficulty follows
the home-screen setting. Code: `js/print/sheets.js` (page makers, pure functions) and `js/print/shop.js` (screens).
First Steps uses the small 12×12 pictures in `PICTURES`. Growing Strong and up use the detailed pictures in `js/print/art.js`
(drawn from shapes, every square colored including the background, 5–9 colors): 16×16, and 20×20 for Super Star color by number;
Super Star color by word uses harder words. **Coloring pages**: 12 drawn pictures (`js/print/coloring-pages.js`, using the outline kit in `draw.js`: princess, unicorn, castle,
mermaid, fairy, butterflies, sweets, puppy and kitty, dinosaur, under the sea, teddy picnic, hot air balloon), plus (`js/print/pip-pages.js`) each Pip friend as an outline in a meadow,
beach, space or snow scene ("New one" changes the scene); color on screen with crayons, or print.


**Adult coloring** (`#/adult`, no title or Name line so the page is all artwork, linked only from the Grown-ups dialog and blocked by the play lock): seven **ornate animals** plus a **Surprise Ornate Animal** generator (`js/print/ornate.js`: elephant, lion, peacock, owl, butterfly, sea turtle and koi in a henna style; ornament follows each shape's own contour in rows of petals, scallops and beads, with medallions; the generator picks an animal and swaps motifs, medallions and flowers), four **floral collages** (`js/print/collage.js`: the page is packed with overlapping mini-mandala flowers, leaves and paisleys, new every time), seven mandala / zentangle pages plus two **random mandala generators** (rich and ultra-detailed; `mandalaSvg` in `js/print/mandalas.js` builds rings of repeated shapes from a seeded random recipe, so **New one** draws a brand new page; a kid version, Magic Mandala, is in the kids' coloring pages) and eight funny, sweary lettering sheets (`js/print/adult-pages.js`). They use the same viewer as the kids' pages, so they can be colored on screen or printed.

## My Worksheets (grown-ups)
Parents add photos, scans or PDFs of her school sheets and see them on any device. Home → **My Worksheets** (🔒) →
the first time, choose a parent passcode; after that each phone or tablet asks for it once (stays signed in 30 days).
- `js/worksheets/` — the screens (`hub.js`: sign-in, add, list, view, rename, notes, delete) and `api.js` (talks to the service,
  shrinks photos to 2200 px JPEG before upload)
- `supabase/functions/worksheets/` — the private service (Supabase edge function `worksheets`, project `play-and-learn`):
  `core.js` is all the logic (passcode hash, lock-out after 8 wrong tries, 30-day sign-in tokens, file-type checks, limits),
  `index.ts` connects it to the database and a **private** storage bucket. The database tables have row-level security with
  no public access, so nothing is readable without going through the passcode.
- `js/config.js` holds the service address (not secret). Tests: `node tests/worksheets-core.test.mjs`
- Planned next: read the words on each scan (OCR) into `worksheet_pages.text`, edit them in the hub, and turn them into games.
  Changing the service code means re-deploying the function (Supabase → Edge Functions → worksheets).

## Sound
Sound always starts **off** when the page loads (never saved); the bell turns it on for that visit. The 🔊 buttons in games and Sound Check still speak when pressed on purpose.

## Voice
Every line the games say has a recorded clip made with the open-source Kokoro voice (`af_heart`, a warm female voice),
stored in `audio/` and listed in `audio/manifest.json` (text → clip). `js/core/voice.js` plays the clip for a line and
falls back to the device's built-in voice for any line without one (or if a phone blocks playback).
Names aren't spoken (the clips are the same for everyone).

When you add or change anything the voice says (including `PRAISE`/`RETRY` in `choice-game.js`), make the new clips:
1. `python3 -m http.server 8090`, then `node tools/collect-lines.mjs` (rewrites `tools/lines.json`)
2. `python3 tools/tts.py --models <dir> --espeak <dir> --lines tools/lines.json --out audio` (see the top of `tools/tts.py`
   for where the free model files come from; only new lines are generated)
3. Commit `audio/`

### Her name
Pip greets her by name on the home screen ("Hi, <name>!", name set in Grown-ups). For it to be in Pip's own voice, record it once:
`sh tools/name-clip.sh <name> <models-dir> <espeak-dir> [say-as]` (say-as steers pronunciation, e.g. `Eelayna` for EE-lay-na) (makes `audio/names/<hash>-heart.mp3` and `-bella.mp3`; the hash is of the greeting, so the name isn't written in the site's files). Without a recording, the phone's own voice says the name.

## Sticker book
Every finished game awards one new everyday sticker (40 in `js/core/stickers.js`) until all are found; then just a star.
Stars earned before the sticker book existed were turned into stickers once.

**Rare and legendary stickers** (17 in `js/core/rare.js`: 12 rare, 5 legendary) are earned by doing something specific, so repeating one
game never finds them: a game with no wrong answers (the same game again doesn't count twice), perfect games in different games or worlds,
trying every game in a world, Super Star wins, playing on 3 / 7 different days, a weekend, an early morning, a top level, and so on.
They show as ❓ in My World with a hint when tapped (the hints are the rules, for grown-ups). Rules are plain functions in `RARE`
(tested by `node tests/rare.test.mjs`); each game tells the finish screen whether it was `perfect`. Add one by adding an entry to `RARE`,
then make its voice clips (name + "Wow! A rare sticker! You got …" line; see `tools/ui-lines.json`).

**One reward per finished game.** A finish gives one sticker (a rare one takes the everyday sticker's place) and at most one gift box. If she earns several rare stickers at once (say a perfect Balloon Pop stage unlocks both 💎 and 🎯), the extras wait in `rareQueue` and arrive one per game after, so nothing is lost (`node tests/onereward.test.mjs`).

## My World
`#/stickers` has four tabs along the bottom (`js/ui/myworld.js`): 🌈 **World** (the living scene, places and magic), 🐾 **Pets** (the egg, her pets, Pip's closet; `js/ui/world-pets.js`), 📖 **Book** (the Wonder Book: stickers, rare, secrets; `js/ui/world-book.js`) and 🎁 **Today** (gift boxes, daily hunt, goal, trail; `js/ui/world-today.js`). A red dot marks a tab with something waiting; a ready egg opens the Pets tab. Scene in `js/world/scene.js`, styles in `css/world.css`, data in `js/world/data.js`, rules in `js/world/progress.js`; `node tests/world.test.mjs`, `node tests/pets.test.mjs`.
- **Opening a sticker:** the finish screen shows a glowing pack she taps; a perfect game on Growing Strong+ has a 40% chance of a ✨ shiny version; the sticker then flies to the My World button and lands in her world with a spotlight.
- **Living scene:** each friend idles and reacts (and makes a synthesized sound) when tapped (`BEHAVIOR` in data.js, `SOUNDS` in sfx.js); day/night follows the device clock; light rain then a rainbow; Pip wanders and can be tapped. Reduced motion turns the motion off.
- **Moving friends:** no mode needed: drag any friend to move it, tap it to pick it (then bigger, smaller, flip, or put it away in the tray; 🧹 tidies everything). The layout is saved. **Places** unlock by sticker count: meadow 0, beach 6, space 12 (always night), snow 20, candy land 30.
- **Travel map:** the World tab starts with a map (`js/ui/world-map.js`): each place is an island joined by a dotted path, with a count of the friends who live there, and Pip hops to the one she taps. Locked islands say how many stickers they need. **Who lives where** is `js/world/habitats.js` (sea friends at the beach, sweets and fairy friends in candy land…); a place shows only its residents, while pets, rare stickers and treasures follow her everywhere. A brand-new friend takes her straight to its home. Friends start spread out (`spreadSpots` in scene.js) and a friend she moved keeps her spot. Under the scene, **🎨 Decorate** (tidy up, the put-away tray), **🪄 Magic**, 🎁 and 🖨️ sit in one row; the size/flip/put-away bar appears only while a friend is picked.
- **Collections:** 8 sets of 5 everyday stickers; finishing one gives a bonus decoration. **Gift boxes** come every 3 finished games and from the daily hunt (2 different games in a day); they hold a decoration, a new sticker or a shiny upgrade.
- **Secrets** (`js/world/secrets.js`, 14): found by poking around the world (tickle the sun or the moon, tap a cloud or the night stars, dig in the grass, catch the rainbow, tap Pip 5 times, put 3 friends together, visit in the morning or at night, visit every place, open 5 gifts, hatch an egg; finding all of them gives the golden crown). A ❓ tapped speaks a clue, and Pip sometimes whispers one. Each secret gives a **hat for Pip** (worn everywhere Pip appears), a **magic power**, or a **treasure** for the world.
- **Magic** (🪄 panel): bubbles, snowfall, love hearts, fireworks from secrets; dragon flight, star shower, float away, magic wish and rainbow party from the 5 legendary stickers.
- **Magic egg** (`js/world/egg.js`): warms by one per finished game and shows a new crack each time; after 4 it is ready, and a hatching ceremony asks her to tap it 5 times (more cracks, wobble, glow) before it bursts and a baby creature pops out. Every 4th egg is golden with a legendary creature (baby dragon, long neck dinosaur, mermaid, fairy). Creatures still to hatch show as silhouettes.
- **Pets that grow** (`js/world/pets.js`): every hatched creature is a pet. Finished games earn 🍎 treats (2 for a perfect game); feeding a treat gives 2 hearts, playing gives 1 (once every 5 minutes per pet). 5 hearts: baby → young, 12: grown-up. Pets stand bigger in her world as they grow, and a grown-up pet finds a gift box once a day. Nothing is ever sad: pets never get hungry or sick. Creatures hatched before pets existed start out young.
- **Wonder Book** (`js/world/wonders.js`): one count of everything she can find (stickers, rare, pets, secrets, hats, magic, treasure, decorations).
- **Grown-ups:** a reward goal ("20 new stickers = ice cream", shown as a bar in My World) and a progress summary. **Print & Color** has a My World poster and a sticker sheet.
- Saved fields (`shinies, decor, world, gifts, giftTick, daily, goal, secrets, hat, hatched, eggN, giftsOpened, visited, treats, pets`) are repaired in `store.load` and cleared by Reset progress. Every spoken line needs clips in both voices (`tools/ui-lines.json`).

## First-try scoring (no reward for guessing)
In the learning games (`js/core/choice-game.js`) only an answer right on the **first try** earns a gold star; a round that
took more tries gets a hollow practice dot. A wrong tap very soon after the question or the last tap pauses the answers
("Slow down. Listen, then pick!"); a second miss shows the answer and turns the other choices off, so she sees it instead
of guessing. Two hard rounds in a row step the level down. At the end, the sticker, star, egg warmth, treats and gift
progress need **60% right on the first try** (`PASS` in `js/core/finish.js`: 5 of 8); below that she gets a cheerful
"Good practice!" screen with her stars and how many she needs. The fun games (tic-tac-toe, memory, pop) are not scored.
Grown-ups → Progress shows each game's last first-try score. `node tests/guess-e2e.mjs` checks it in a browser.

## Sync across devices
Her progress (stickers, stars, levels, My World, pets, secrets, name, Pip) stays the same on every device she uses.
A grown-up links each device once: Grown-ups → **🔄 Sync across devices** → the My Worksheets passcode. The device gets a
**sync-only token** (`s1`): it can read and save her progress and nothing else, so her tablet is never signed in to
My Worksheets. Tokens last 30 days and renew themselves while the device keeps syncing.

- `js/core/sync.js` syncs when the app opens, ~4 s after she earns something, when the app is hidden or shown, and when
  the internet comes back. Offline she just keeps playing; the next sync catches up.
- `js/core/merge.js` merges three ways (last synced copy, this device, the server): finds are combined, counts add up
  (stars earned on two devices both count), settings and layout go with whichever device changed them, and "Reset
  progress" wins everywhere. Sound, the play-lock PIN and the device voice never leave the device.
- Server: `progressGet` / `progressPut` in the worksheets function; one row in `public.progress` saved through
  `put_progress`, which only saves if nobody saved since the device last looked (otherwise the device merges and
  retries), so two devices can't overwrite each other (`supabase/migrations/20261204190000_progress_sync.sql`).
- Tests: `node tests/merge.test.mjs`, `node tests/worksheets-core.test.mjs`, and `tests/sync-e2e.mjs` (two browser
  profiles against the real server code).
- The free Supabase project pauses after about a week with no requests; daily syncing keeps it awake. If it ever pauses,
  restore it in the Supabase dashboard; nothing is lost, and every device catches up on its next sync.

## Balloon Pop stages
Balloon Pop (`js/games/pop.js`) has **12 stages** that get harder every time (faster, more often, smaller, more balloons,
more wobble; `node tests/pop.test.mjs` checks none ever gets easier and every goal is reachable). New things arrive along
the way: ⭐ golden balloons worth 3 (stage 4), wobbly balloons (5), a giant balloon to tap 6 times (6), 💪 tough balloons
that need two pops (7), 🌧️ rain clouds that cost 2 points if popped (8), then speedy, tiny, a balloon storm, and a grand
finale with a 12-tap giant balloon. Each stage has a points goal; clearing it gives 1–3 stars (3 = everything popped and
no rain clouds), the usual sticker reward and a "Next stage" button, and unlocks the next stage. Falling short says
"So close! Try again" with no reward. Progress is saved in `games.pop.stage` / `games.pop.stars` and syncs (the furthest
stage and best stars from any device). `tests/pop-e2e.mjs` plays through it in a browser.

## Difficulty
Three modes chosen on the home screen: First Steps, Growing Strong (default), Super Star.
Each game keeps a separate level for each mode, and goes up a level after 3 first-try right answers in a row,
up to that game's `maxLevels[mode]`.

## Adding a game
Create `js/games/<name>.js` exporting
`{ id, title, emoji, color, blurb, rounds, maxLevels: [firstSteps, growingStrong, superStar], makeRound(level, history, difficulty) }`
and add it to `js/games/index.js`. `makeRound` returns a round object (see the comment at the top of `js/core/choice-game.js`).
A game that needs its own screen can export `run(root, game, { onHome, onRestart, onStickers })` instead; return a cleanup function.

## Run locally
`python3 -m http.server 8080` then open http://localhost:8080

## Play lock
Grown-ups corner → **Play lock** sets a 4-number PIN and locks the app: only home, the worlds, games, My World and Print & Color are reachable
(no Grown-ups corner, worksheets or Sound Check), the back button/swipe stays inside the app, and Android Chrome goes full screen.
To unlock, press and hold **🔒 Grown-ups (hold)** on the home screen (or the 🔒 badge in the bottom-left corner of any
screen) and enter the PIN. Three wrong PINs pause the pad for a minute. The PIN is stored only as a salted hash on that
device. **Forgot it?** Tap "Forgot PIN?" on the pad and answer a times-table question (6–9 × 6–9); that unlocks the app
and clears the old PIN, so you choose a new one next time you lock. `tests/lock-e2e.mjs` checks all of this in a browser.
It guards against wandering inside the app; for a hard lock on the whole phone use iPhone Guided Access or Android app pinning.
Code: `js/core/lock.js`.

## Look and feel
- **Pictures** (`js/ui/art.js`): every sticker, pet, decoration, game tile and place is hand-drawn inline SVG in one style (soft flat colors, thick plum outline), keyed by the emoji or game id it replaces. `art(id)` returns the picture or `null`, and callers fall back to the emoji. Rare stickers get violet or gold foil frames; undiscovered ones show as silhouettes.
- **Night mode** (`js/core/night.js`): 7:30 pm to 6 am the app dims and Pip yawns. Grown-ups can set Auto, Always or Off (a device setting, not synced).
- **Motion**: screens slide in from the right going deeper and from the left coming back (`app.js` sets `going-back`); worlds have their own sky; an opening screen fades after about 0.7 s. All of it is off under reduced motion.
- **Fonts**: Fredoka is self-hosted in `fonts/`.
