# Balloon Brigade — Roguelike Deckbuilder of the Sugar Sky

![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ayangg88/roguelike-deckbuilder-20261213-v8/reward.svg)

You are the goggled Captain of a red-and-white striped balloon, climbing
**12 floors of floating islands** at sunrise to pop **THE STORM KING** —
a crowned storm cloud who has been raining on the Sugar Sky's parade for a
thousand years. Every foe is huge, cute, and honest: a giant white pill over
its head says exactly what it will do next ("Attacks for 11", "Applies 3
Soak", "Gains 12 Block"), so every turn is a puzzle you can read.

## The three synergies

- **GUST** — bank wind on the gauge under the battlefield. Each GUST adds
  **+1 damage** to your next Attack (Gust Rider deals **6 + GUST**), then the
  gauge empties. Skyward Guard instead blocks for **6 + GUST** and keeps it.
- **POP** — stick balloon marks on foes, then burst them for **6 damage
  each**. Balloon Barrage deals 4 three times, **+2 per POP** on its target
  on every hit, so POP stacked first pays off three times over.
- **LIFT** — rising air: gain Block *and* draw a card. Chain LIFT cards to
  cycle your whole deck in one glorious thermal.

## What's inside

- Branching 12-floor sky-map: Battle, Elite, Rest, Shop, Event, Treasure,
  and the Boss crowned at the top. Every path reaches him; you choose how
  battered you arrive.
- **46 cards** across Attack / Skill / Power and common / uncommon / rare,
  all with upgraded `+` versions: 0-cost cantrips, multi-hit, AoE, exhaust,
  draw, energy, Vulnerable / Weak / Soak, and build-around Powers.
- **14 foe kinds, 3 elites** (Sky Whale Matriarch, Confetti Cannon Golem,
  Puff the Sky Dragon) and a **two-phase Storm King** who enrages at half HP
  and starts attacking 14 x 3.
- **16 relics, 6 potions, 6 story events**, gold, a floating bazaar with card
  removal, rest sites that heal or upgrade, and a 1-of-3 draft after fights.
- Floating damage numbers, hit flash, screen shake, phase banners, and a
  WebAudio synth (pops, gusts, thunder) with a mute toggle. No audio files.
- Deterministic seeded runs — the seed is always in the top bar. Same seed,
  same sky.
- Keyboard and mouse: `1-9` play cards, arrows + `Enter` aim, `Tab` cycles,
  `E`/`Space` ends the turn, `D` opens the deck, `Esc` closes, `M` mutes.

## Structure

Plain static files, no build step, no network requests, no external assets —
every character, card panel and island is hand-built inline SVG.

- `game/index.html` — the 1280x800 storybook stage and all CSS
- `game/src/art.js` — captain, foes, card motifs, icons, sky scenery (SVG)
- `game/src/cards.js` — the 46-card pool and GUST / POP / LIFT definitions
- `game/src/enemies.js` — bestiary, elites, two-phase boss, intent wording
- `game/src/relics.js` — 16 relics, 6 potions, 6 events
- `game/src/map.js` — seeded RNG and the branching 12-floor map generator
- `game/src/combat.js` — the turn engine (pure rules, no DOM)
- `game/src/render.js` — HTML builders for every screen
- `game/src/audio.js` — WebAudio synth SFX
- `game/src/main.js` — run state, screen flow, input, `?shot=` scenes

Run it with `node serve.ts` and open http://localhost:8080 — or add
`?seed=7` for a fixed sky, `?shot=combat|map|reward|boss&seed=7` for the
deterministic screenshot scenes.

Made for make.fun by @ayangg88. Referral code: **ye9vf8mj**
