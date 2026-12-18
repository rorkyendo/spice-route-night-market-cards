# Spice Route — Five Nights at the Night Market

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/rorkyendo/spice-route-night-market-cards/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/rorkyendo/spice-route-night-market-cards/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete, original card game for the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000):
out-haggle **5 rival merchants** across **5 campaign nights** with **48 illustrated cards**
in four suits told apart by colour and shape — ▲ Spice (burn), ◆ Cloth (block and weaken),
● Tea (heal and draw), ■ Brass (coins and heavy hits).

Every rival telegraphs its intent and plays from a visible hand, so each turn is a readable
decision: block the Heavy Swing, burst the Mend, race the Burner. Chain one suit back-to-back
for +2 power per step, or play three different suits in a turn to fire a Market Set bonus
strike. Win a night and draft 1 of 3 new cards into your deck (or rest and heal); on the final
night the Sultan of Scales taxes your most-played suit +1 Energy, so a one-suit deck pays his toll.

## Play

Open `game/index.html` in a desktop browser (works offline, including from `file://`), or:

```sh
node serve.ts          # then open http://localhost:8080
```

No build step, no dependencies, no network requests, no image or audio files:
card art is procedural SVG and sound is synthesized WebAudio. Node 22.18+ is only
needed for the local server and the make.fun entrypoint (`main.ts`).

## Controls

- Click a card, or press `1`–`7`, to play it. `←`/`→` select, `Enter` plays the selected card.
- `Space` or the END TURN button ends your turn; the rival then acts on its telegraphed intent.
- `H` help (rules + all five rivals), `M` mute. Title, table, draft, victory and defeat screens included.

## Layout

```
main.ts              make.fun entrypoint: copies game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts  kit library, copied unchanged
game/index.html      page shell + market-table styling (classic scripts, file:// safe)
game/src/cards.js    48 illustrated cards, four suits, starter deck, effect text
game/src/rivals.js   five rival merchants, styles, telegraphed intent kinds
game/src/engine.js   campaign state, chain/Market Set rules, rival AI, draft
game/src/render.js   procedural SVG card art, table, HUD, intent, overlays
game/src/audio.js    synthesized WebAudio effects (no audio files)
game/src/main.js     screens, mouse + keyboard input, turn flow, screenshot states
screenshots/         4 real renders (?shot=table|title|win|loss)
```

MIT licensed. Original idea, names, art and sounds; no commercial game assets.
