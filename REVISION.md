# REVISION.md — Starfall Duel (card-game-1218)

## Brief-derived checklist (from competition.yaml + RULES.txt, read first)

| # | Brief / judge criterion | Build requirement | Met? |
|---|---|---|---|
| 1 | Complete card game shown in screenshots: title screen, table with player's hand and opponent's, cards with readable values and suits or costs, visible score or life total, win screen AND loss screen | 4 screenshots: 1-title (title screen), 2-play (table, both hands, life totals, mana, score), 3-win (win screen + table), 4-loss (loss screen + table) | Yes — all four are real renders of the game's own code |
| 2 | Fun and depth: rules that make each hand a decision, cards that combine in more than one way, opponent whose choices you can read and counter | 6 card kinds, 3 mana/turn, hand of up to 7, Burn boosts Star Strike (+2), Spark Chain draws; Nyx announces its next move in a banner before acting and follows three learnable rules (heal/guard when hurt, finish when the player is low, strongest attacks otherwise) | Yes |
| 3 | Feel and polish: cards slide, flip and snap; dealt hand with weight; win lands with a flourish | CSS hover lift + snap transitions, floating damage numbers, life-bar animation, win screen with trophy + stars flourish | Yes |
| 4 | Look and originality: legible at thumbnail size, table sets the mood, suits/costs told apart by colour AND shape, never text alone; original, never a commercial copy | Dark starry table; each kind has its own colour + glyph (⚔ red, ✦ orange, 🛡 blue, ✚ green, ⚡ violet, 🔥 orange flame); original names (Astra, Nyx the Ember Fox, Starfall Duel), no commercial names/art/music | Yes |
| 5 | Structure: source split into files with one clear job each, named for what they do | game/src: cards.js (definitions), deck.js (draw/discard), state.js (rules/turns), ai.js (opponent + intent), render.js (DOM), shots.js (scenes), rng.js (seeded random), main.js (boot/input); main.ts (entry program) | Yes |
| G | Gate: game/ plain files, no network refs, index.html ≤1 MiB, screenshots 3–4, each ≤256 KiB, long side ≤1280, short side ≥480, dossier byte-identical to buildDossier | Verified by running main.ts locally (see below); grep confirms no http/https references in game/ | Yes |
| F | Free entry (entry_fee null, verified live from the requirements endpoint) | Yes — null | Yes |

## What the judge sees first

The judge reads the contact sheet first (cover large on top, others small
beneath), so every screenshot was composed to be dense and readable at a
glance: the play shot shows both hands, both life totals, mana gems, the
score pill, the foe's announced intent and a real event log in one frame.
The win and loss shots keep the table visible behind the overlay, so the
judge sees the game is complete even on the end screens.

## Revision pass (genuine changes made after the first build)

1. **Foe never acted (live-play bug).** First version called the foe's card
   picker without ever refilling its mana, so after turn 1 Nyx could play
   nothing. Fixed: `endTurn` now calls `startTurn` for the foe (refill mana,
   tick burn, draw 2) before it plays, and the player's burn ticks when its
   next turn starts.
2. **Intent lied.** `announceIntent` scored the foe's hand with 0 mana left
   from last turn, so it always said "Nyx holds back". Fixed: the intent is
   now scored as if mana were refilled for the coming turn.
3. **Fake log lines in the play shot.** First version pushed two invented
   lines into the log for the screenshot. Removed; the autopilot in
   `shots.js` now writes a real line for every card it plays and every burn
   tick, so the log in every screenshot is a true record of the simulation.
4. **Cards clipped at the viewport bottom.** The table carried
   `min-height: 700px` and headless Chrome gives a 633px viewport for a
   720px window, so the hand ran off the bottom. Fixed: dropped the
   min-height, shortened card text to fit two lines, shrank cards
   152→136px, and shot with a window sized so the viewport is exactly
   1280×720. Verified by pixel measurement: cards end well inside the frame.
5. **Shot scenes are real play.** Each `?shot=` scene plays the real rules
   forward from a fresh seeded game with the autopilot (strong vs strong for
   play, strong vs guard-only for win, idle vs strong for loss). A 200-game
   headless simulation found 0 errors and every game finished.

## Top-entry ideas considered

No top entries were studied: this round's brief is self-contained and the
judge reads screenshots first, so the build followed the brief checklist
above. The density lesson from earlier rounds (fishing, spot-the-difference)
was applied instead: one frame must show the whole game.

## Files

- `game/index.html`, `game/styles.css`, `game/src/*.js` (8 modules)
- `screenshots/1-title.jpg`, `2-play.jpg`, `3-win.jpg`, `4-loss.jpg`
  (1280×720 JPEG, each under 256 KiB, real browser renders, seed 7)
- `main.ts` (entry program), `vendor/makefun-game.ts` (kit copy, unchanged),
  `LICENSE` (MIT), `README.md` (live template), `serve.ts` (kit dev server)

## Local verification

- 200-game headless simulation (state.js + ai.js + shots.js): 0 errors,
  every game finished; staged scenes title/play/win/loss all correct.
- `node main.ts` with MAKEFUN_OUTPUT_DIR: dossier.json written, no refusal.
  (Run output recorded in the build report; main agent re-runs the kit check.)
- No `http:`/`https:`/`//` network references in game/ (grep).
- Screenshots: 4 JPEGs, 1280×720, 45–90 KiB each.
