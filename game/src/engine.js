// Spice Route engine: campaign state, card play, combo rules and rival AI.
// Pure game logic with no DOM access, so headless tests can drive whole
// duels. Rendering and animation live in render.js and main.js.
//
// Core loop, one decision per card:
//   - Chain: playing the same suit back-to-back adds +2 damage/block each step.
//   - Market Set: playing three different suits in one turn fires a bonus
//     strike and a draw. Chains reward focus, sets reward variety.
//   - The rival telegraphs its intent and shows its hand, so the player
//     reads the incoming move and counters it instead of guessing.
"use strict";
window.SR = window.SR || {};

SR.Engine = (function makeEngine() {
  // Small deterministic RNG so screenshot states and tests are stable.
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rand) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function newCampaign(seed) {
    return {
      seed: seed || 1,
      rand: mulberry32(seed || 1),
      night: 0,               // index into SR.RIVALS
      coins: 0,
      playerMaxHp: 38,
      playerHp: 38,
      deck: SR.STARTER_DECK.slice(),
      suitPlays: { spice: 0, cloth: 0, tea: 0, brass: 0 },
      phase: "title",         // title | duel | draft | victory | defeat
      duel: null,
      log: [],
    };
  }

  function rivalDeckFor(rival, rand) {
    const pool = SR.CARDS.filter((c) => rival.suits.indexOf(c.suit) >= 0 && c.cost <= 2);
    const deck = [];
    for (let i = 0; i < 16; i++) deck.push(pool[Math.floor(rand() * pool.length)].id);
    return shuffle(deck, rand);
  }

  function drawCards(duel, who, count) {
    const pile = who === "player" ? duel.drawPile : duel.rivalDraw;
    const hand = who === "player" ? duel.hand : duel.rivalHand;
    const discard = who === "player" ? duel.discard : duel.rivalDiscard;
    for (let i = 0; i < count; i++) {
      if (pile.length === 0) {
        if (discard.length === 0) return;
        const reshuffled = shuffle(discard.splice(0), duel.rand);
        for (const id of reshuffled) pile.push(id);
      }
      if (hand.length >= 7) return;
      hand.push(pile.pop());
    }
  }

  // The Sultan taxes whichever suit the player has leaned on most.
  function taxedSuit(state) {
    if (state.night !== SR.RIVALS.length - 1) return null;
    let best = null, bestCount = 2;
    for (const suit of Object.keys(state.suitPlays)) {
      if (state.suitPlays[suit] > bestCount) { best = suit; bestCount = state.suitPlays[suit]; }
    }
    return best;
  }

  function cardCost(state, cardDef) {
    return cardDef.cost + (taxedSuit(state) === cardDef.suit ? 1 : 0);
  }

  function chooseIntent(state, duel) {
    const rival = duel.rival;
    const roll = duel.rand();
    const hurt = duel.rivalHp <= duel.rivalMaxHp * 0.45;
    let kind = "strike";
    if (rival.style === "guard") kind = roll < 0.45 ? "guard" : roll < 0.8 ? "strike" : "tax";
    else if (rival.style === "brawler") kind = roll < 0.4 ? "heavy" : roll < 0.85 ? "strike" : "guard";
    else if (rival.style === "flow") kind = hurt && roll < 0.5 ? "mend" : roll < 0.55 ? "strike" : roll < 0.8 ? "mend" : "guard";
    else if (rival.style === "burner") kind = roll < 0.55 ? "strike" : roll < 0.8 ? "heavy" : "tax";
    else kind = hurt && roll < 0.35 ? "mend" : roll < 0.45 ? "heavy" : roll < 0.75 ? "strike" : roll < 0.9 ? "guard" : "tax";
    const base = { strike: 6, heavy: 11, guard: 0, mend: 0, tax: 4 }[kind];
    const amount = kind === "strike" || kind === "heavy" || kind === "tax"
      ? base + state.night + Math.floor(duel.rand() * 3)
      : kind === "guard" ? 9 + state.night * 2 : 8 + state.night;
    return { kind, amount };
  }

  function startNight(state) {
    const rival = SR.RIVALS[state.night];
    const rand = mulberry32(state.seed * 1000 + state.night * 77 + 13);
    const duel = {
      rival, rand,
      rivalMaxHp: rival.hp, rivalHp: rival.hp, rivalBlock: 0, rivalBurn: 0, rivalWeaken: 0,
      playerBlock: 0, playerBurn: 0,
      energy: 3, maxEnergy: 3, turn: 1,
      drawPile: shuffle(state.deck, rand), hand: [], discard: [],
      rivalDraw: rivalDeckFor(rival, rand), rivalHand: [], rivalDiscard: [],
      playedThisTurn: [], suitsThisTurn: [], chainSuit: null, chainCount: 0,
      setFired: false, intent: null, over: false,
    };
    state.duel = duel;
    state.phase = "duel";
    drawCards(duel, "player", 5);
    drawCards(duel, "rival", 4);
    duel.intent = chooseIntent(state, duel);
    state.log = ["Night " + (state.night + 1) + ": " + rival.name + " — “" + rival.taunt + "”"];
    return duel;
  }

  // Apply one card's effects. `side` is "player" or "rival"; returns events
  // ({type, amount, side}) the renderer turns into numbers, shakes, sounds.
  function applyFx(state, duel, side, fx, bonus) {
    const events = [];
    const foeIsRival = side === "player";
    const dmg = (fx.dmg || 0) + (bonus || 0);
    if (dmg > 0) {
      if (foeIsRival) {
        const blocked = Math.min(duel.rivalBlock, dmg);
        duel.rivalBlock -= blocked;
        duel.rivalHp -= dmg - blocked;
        events.push({ type: "hit", side: "rival", amount: dmg - blocked, blocked });
      } else {
        const blocked = Math.min(duel.playerBlock, dmg);
        duel.playerBlock -= blocked;
        state.playerHp -= dmg - blocked;
        events.push({ type: "hit", side: "player", amount: dmg - blocked, blocked });
      }
    }
    if (fx.block) {
      const amount = fx.block + (bonus || 0);
      if (side === "player") duel.playerBlock += amount; else duel.rivalBlock += amount;
      events.push({ type: "block", side, amount });
    }
    if (fx.heal) {
      if (side === "player") state.playerHp = Math.min(state.playerMaxHp, state.playerHp + fx.heal);
      else duel.rivalHp = Math.min(duel.rivalMaxHp, duel.rivalHp + fx.heal);
      events.push({ type: "heal", side, amount: fx.heal });
    }
    if (fx.burn) {
      if (foeIsRival) duel.rivalBurn += fx.burn; else duel.playerBurn += fx.burn;
      events.push({ type: "burn", side: foeIsRival ? "rival" : "player", amount: fx.burn });
    }
    if (fx.weaken && foeIsRival) {
      duel.rivalWeaken += fx.weaken;
      events.push({ type: "weaken", side: "rival", amount: fx.weaken });
    }
    if (fx.draw && side === "player") {
      drawCards(duel, "player", fx.draw);
      events.push({ type: "draw", side, amount: fx.draw });
    }
    if (fx.energy && side === "player") {
      duel.energy += fx.energy;
      events.push({ type: "energy", side, amount: fx.energy });
    }
    if (fx.coins && side === "player") {
      state.coins += fx.coins;
      events.push({ type: "coins", side, amount: fx.coins });
    }
    return events;
  }

  function checkDuelEnd(state, duel) {
    if (duel.rivalHp <= 0) {
      duel.over = true;
      const reward = 18 + state.night * 8;
      state.coins += reward;
      state.phase = state.night >= SR.RIVALS.length - 1 ? "victory" : "draft";
      return { winner: "player", reward };
    }
    if (state.playerHp <= 0) {
      duel.over = true;
      state.phase = "defeat";
      return { winner: "rival", reward: 0 };
    }
    return null;
  }

  // Play hand[index]. Returns {ok, events, end} or {ok:false, reason}.
  function playCard(state, index) {
    const duel = state.duel;
    if (!duel || duel.over || state.phase !== "duel") return { ok: false, reason: "No duel." };
    const id = duel.hand[index];
    if (!id) return { ok: false, reason: "No card there." };
    const def = SR.CARD_BY_ID[id];
    const cost = cardCost(state, def);
    if (cost > duel.energy) return { ok: false, reason: "Not enough Energy for " + def.name + "." };
    duel.energy -= cost;
    duel.hand.splice(index, 1);
    duel.discard.push(id);
    duel.playedThisTurn.push(id);
    state.suitPlays[def.suit] += 1;

    // Chain: same suit as the previous card this turn grows the bonus.
    if (duel.chainSuit === def.suit) duel.chainCount += 1;
    else { duel.chainSuit = def.suit; duel.chainCount = 1; }
    const chainBonus = (def.fx.dmg || def.fx.block) ? (duel.chainCount - 1) * 2 : 0;
    const events = applyFx(state, duel, "player", def.fx, chainBonus);
    if (chainBonus > 0) events.push({ type: "chain", side: "player", amount: chainBonus, count: duel.chainCount });

    // Market Set: three different suits in one turn.
    if (duel.suitsThisTurn.indexOf(def.suit) < 0) duel.suitsThisTurn.push(def.suit);
    if (!duel.setFired && duel.suitsThisTurn.length >= 3) {
      duel.setFired = true;
      events.push({ type: "set", side: "player", amount: 6 });
      events.push.apply(events, applyFx(state, duel, "player", { dmg: 6, draw: 1 }, 0));
    }
    return { ok: true, card: def, events, end: checkDuelEnd(state, duel) };
  }

  // Rival picks visible-hand cards that match its telegraphed intent, so
  // the hand the player read is the hand that actually gets played.
  function rivalPlays(state, duel) {
    const intent = duel.intent;
    const plays = [];
    const hand = duel.rivalHand.slice();
    const pick = (test) => {
      const i = hand.findIndex((id) => test(SR.CARD_BY_ID[id]));
      if (i < 0) return null;
      return hand.splice(i, 1)[0];
    };
    if (intent.kind === "guard") {
      plays.push(pick((c) => c.fx.block) || pick(() => true));
      plays.push(pick((c) => c.fx.block || c.fx.coins));
    } else if (intent.kind === "mend") {
      plays.push(pick((c) => c.fx.heal) || pick((c) => c.fx.block) || pick(() => true));
      plays.push(pick((c) => c.fx.draw || c.fx.heal));
    } else if (intent.kind === "heavy") {
      plays.push(pick((c) => (c.fx.dmg || 0) >= 7) || pick((c) => c.fx.dmg) || pick(() => true));
    } else {
      plays.push(pick((c) => c.fx.dmg) || pick(() => true));
      if (duel.rival.style === "burner") plays.push(pick((c) => c.fx.burn));
      if (duel.rival.style === "flow") plays.push(pick((c) => c.fx.draw || c.fx.heal));
    }
    return plays.filter(Boolean);
  }

  // End the player's turn: burn ticks, the rival acts on its intent,
  // then a fresh player turn begins with a new telegraphed intent.
  function endTurn(state) {
    const duel = state.duel;
    if (!duel || duel.over) return { events: [], end: null };
    const events = [];
    if (duel.rivalBurn > 0) {
      duel.rivalHp -= duel.rivalBurn;
      events.push({ type: "burnTick", side: "rival", amount: duel.rivalBurn });
      duel.rivalBurn = Math.max(0, duel.rivalBurn - 1);
      const end = checkDuelEnd(state, duel);
      if (end) return { events, end, rivalCards: [] };
    }
    const intent = duel.intent;
    const rivalCards = rivalPlays(state, duel).map((id) => SR.CARD_BY_ID[id]);
    for (const def of rivalCards) {
      const i = duel.rivalHand.indexOf(def.id);
      if (i >= 0) duel.rivalHand.splice(i, 1);
      duel.rivalDiscard.push(def.id);
      // Rival cards show their flavour; the intent amount is the real hit,
      // so rival damage cards do not double-dip beyond the telegraph.
      const fx = Object.assign({}, def.fx);
      delete fx.dmg; delete fx.coins; delete fx.energy;
      events.push.apply(events, applyFx(state, duel, "rival", fx, 0));
    }
    if (intent.kind === "guard") {
      duel.rivalBlock += intent.amount;
      events.push({ type: "block", side: "rival", amount: intent.amount });
    } else if (intent.kind === "mend") {
      duel.rivalHp = Math.min(duel.rivalMaxHp, duel.rivalHp + intent.amount);
      events.push({ type: "heal", side: "rival", amount: intent.amount });
    } else {
      let hit = Math.max(0, intent.amount - duel.rivalWeaken);
      if (intent.kind === "tax") {
        const stolen = Math.min(state.coins, 6);
        state.coins -= stolen;
        duel.rivalBlock += 5;
        events.push({ type: "tax", side: "player", amount: stolen });
      }
      const blocked = Math.min(duel.playerBlock, hit);
      duel.playerBlock -= blocked;
      state.playerHp -= hit - blocked;
      events.push({ type: "hit", side: "player", amount: hit - blocked, blocked, intent: intent.kind });
      if (duel.rival.style === "burner" && intent.kind !== "tax") duel.playerBurn += 2;
    }
    duel.rivalWeaken = 0;
    const end = checkDuelEnd(state, duel);
    if (end) return { events, end, rivalCards };

    // New player turn.
    duel.turn += 1;
    duel.maxEnergy = Math.min(5, 3 + Math.floor((duel.turn - 1) / 3));
    duel.energy = duel.maxEnergy;
    duel.playerBlock = 0;
    duel.playedThisTurn = [];
    duel.suitsThisTurn = [];
    duel.chainSuit = null;
    duel.chainCount = 0;
    duel.setFired = false;
    if (duel.playerBurn > 0) {
      state.playerHp -= duel.playerBurn;
      events.push({ type: "burnTick", side: "player", amount: duel.playerBurn });
      duel.playerBurn = Math.max(0, duel.playerBurn - 1);
      const burnEnd = checkDuelEnd(state, duel);
      if (burnEnd) return { events, end: burnEnd, rivalCards };
    }
    drawCards(duel, "player", 2);
    drawCards(duel, "rival", 2);
    duel.intent = chooseIntent(state, duel);
    return { events, end: null, rivalCards };
  }

  // After a won night: draft 1 of 3 cards (rarer as nights deepen),
  // or rest to heal. Returns the three offered card definitions.
  function draftOffers(state) {
    const rand = mulberry32(state.seed * 31 + state.night * 101 + 7);
    const offers = [];
    const seen = {};
    while (offers.length < 3) {
      const def = SR.CARDS[Math.floor(rand() * SR.CARDS.length)];
      if (seen[def.id]) continue;
      if (state.night === 0 && def.cost === 3 && rand() < 0.6) continue;
      seen[def.id] = true;
      offers.push(def);
    }
    return offers;
  }

  function takeDraft(state, cardId) {
    state.playerHp = Math.min(state.playerMaxHp, state.playerHp + 6); // market supper between nights
    if (cardId) state.deck.push(cardId);
    else state.playerHp = Math.min(state.playerMaxHp, state.playerHp + 10);
    state.night += 1;
    return startNight(state);
  }

  return {
    mulberry32, shuffle, newCampaign, startNight, playCard, endTurn,
    draftOffers, takeDraft, cardCost, taxedSuit, drawCards,
  };
})();
