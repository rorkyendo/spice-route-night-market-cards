// Spice Route main: screens, input (mouse + keyboard), turn flow with
// animation beats, deterministic screenshot states and the campaign loop.
// Five nights, one draft after each won night, a boss who taxes your
// favourite suit. Read the rival's intent, counter it, chain your suits.
"use strict";
window.SR = window.SR || {};

(function main() {
  const R = SR.Render;
  const E = SR.Engine;
  const params = new URLSearchParams(location.search);
  const seed = parseInt(params.get("seed") || "7", 10) || 7;
  let state = E.newCampaign(seed);
  let busy = false;
  const ui = { selected: -1, onPlay: (i) => playFromHand(i) };

  // Fit the 1280x720 market table into any desktop window.
  function fitBoard() {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    R.$("board").style.transform = "scale(" + scale + ")";
  }
  window.addEventListener("resize", fitBoard);
  fitBoard();

  // Hanging market bulbs under the awning.
  const bulbs = R.$("bulbs");
  for (let i = 0; i < 16; i++) {
    const bulb = document.createElement("div");
    bulb.className = "bulb";
    bulb.style.left = 44 + i * 78 + "px";
    bulbs.appendChild(bulb);
  }

  function log(line) {
    state.log.push(line);
    if (state.log.length > 6) state.log = state.log.slice(-6);
  }

  function render() { R.renderDuel(state, ui); }

  function showEvents(events) {
    for (const ev of events) {
      const rivalSide = ev.side === "rival";
      const x = rivalSide ? 150 : 150;
      const y = rivalSide ? 150 : 500;
      if (ev.type === "hit" && ev.amount > 0) {
        R.floatNumber("-" + ev.amount, "hurt", x + Math.random() * 90, y);
        R.$(rivalSide ? "rivalBox" : "playerBox").classList.add("shake");
        setTimeout(() => R.$(rivalSide ? "rivalBox" : "playerBox").classList.remove("shake"), 420);
        SR.Audio.hit();
      } else if (ev.type === "block") { R.floatNumber("🛡 +" + ev.amount, "block", x + 40, y + 30); SR.Audio.block(); }
      else if (ev.type === "heal") { R.floatNumber("♥ +" + ev.amount, "heal", x + 40, y + 30); SR.Audio.heal(); }
      else if (ev.type === "coins") { R.floatNumber("🪙 +" + ev.amount, "", 560, 90); SR.Audio.coin(); }
      else if (ev.type === "chain") { R.floatNumber("CHAIN +" + ev.amount, "", 560, 300); SR.Audio.combo(); }
      else if (ev.type === "set") { R.floatNumber("✦ MARKET SET -6", "", 520, 260); SR.Audio.combo(); }
      else if (ev.type === "burnTick") { R.floatNumber("🔥 -" + ev.amount, "hurt", x + 30, y + 10); SR.Audio.hit(); }
      else if (ev.type === "tax") { R.floatNumber("Toll -" + ev.amount + " 🪙", "hurt", 540, 90); SR.Audio.coin(); }
    }
  }

  function playFromHand(index) {
    if (busy || state.phase !== "duel") return;
    SR.Audio.unlock();
    const result = E.playCard(state, index);
    if (!result.ok) {
      log("<b>" + result.reason + "</b>");
      render();
      return;
    }
    ui.selected = -1;
    SR.Audio.playCard();
    log("You play <b>" + result.card.name + "</b> — " + SR.effectText(result.card.fx) + ".");
    for (const ev of result.events) {
      if (ev.type === "set") log("<b>Market Set!</b> Three suits: bonus strike 6 and draw 1.");
      if (ev.type === "chain") log("<b>Chain ×" + ev.count + "</b> adds +" + ev.amount + ".");
    }
    showEvents(result.events);
    render();
    if (result.end) finishDuel(result.end);
  }

  function endTurn() {
    if (busy || state.phase !== "duel") return;
    SR.Audio.unlock();
    busy = true;
    const intent = state.duel.intent;
    log(state.duel.rival.name + " acts: <b>" + SR.INTENTS[intent.kind].label +
      (intent.amount ? " " + intent.amount : "") + "</b>.");
    render();
    setTimeout(() => {
      const result = E.endTurn(state);
      if (result.rivalCards && result.rivalCards.length) {
        log("Rival plays " + result.rivalCards.map((c) => "<b>" + c.name + "</b>").join(", ") + ".");
      }
      showEvents(result.events);
      busy = false;
      render();
      if (result.end) finishDuel(result.end);
      else SR.Audio.deal();
    }, 620);
  }

  function finishDuel(end) {
    busy = true;
    setTimeout(() => {
      busy = false;
      if (end.winner === "player" && state.phase === "draft") showDraft(end.reward);
      else if (state.phase === "victory") showVictory(end.reward);
      else if (state.phase === "defeat") showDefeat();
      render();
    }, 900);
    if (end.winner === "player") { SR.Audio.gong(); log("<b>" + state.duel.rival.name + " yields!</b> +" + end.reward + " coins."); }
    else { SR.Audio.lose(); log("<b>Your stall goes dark…</b>"); }
    render();
  }

  function statStrip(items) {
    return '<div class="stat-strip">' + items.map((t) => '<span class="pill">' + t + "</span>").join("") + "</div>";
  }

  function showTitle() {
    state.phase = "title";
    const overlay = R.showOverlay(
      "<h1>SPICE ROUTE<span class=\"thin\">FIVE NIGHTS AT THE NIGHT MARKET</span></h1>" +
      '<p class="pitch">Out-haggle <b>5 rival merchants</b> with <b>48 illustrated cards</b> in four suits — ' +
      "<b>▲ Spice · ◆ Cloth · ● Tea · ■ Brass</b>. Read each rival's telegraphed intent and visible hand, " +
      "chain one suit for bonus power or play three suits for a <b>Market Set</b>, then <b>draft</b> a new card after every night. " +
      "The Sultan of Scales taxes your favourite suit on the final night.</p>" +
      '<div id="titleFan"></div>' +
      statStrip(["48 cards", "5 nights · 5 rivals", "Draft after every win", "Intent you can counter"]) +
      '<div class="btnrow"><button class="bigbtn" id="startBtn">▶ OPEN YOUR STALL</button>' +
      '<button class="bigbtn alt" id="helpBtn">HOW TO PLAY</button></div>' +
      '<p class="keys"><b>1–7</b> play card · <b>← →</b> select · <b>Enter</b> play selected · <b>Space</b> end turn · <b>H</b> help · <b>M</b> mute</p>'
    );
    overlay.querySelector("#titleFan").appendChild(
      R.fanCards(["sambal-surprise", "batik-shield", "dragon-well", "gong-strike"]));
    overlay.querySelector("#startBtn").addEventListener("click", startCampaign);
    overlay.querySelector("#helpBtn").addEventListener("click", showHelp);
  }

  function showHelp() {
    const overlay = R.showOverlay(
      '<h1 style="font-size:52px">HOW TO HAGGLE</h1>' +
      '<p class="pitch" style="text-align:left;max-width:920px">' +
      "<b>Goal:</b> drop each rival merchant to 0 ♥ before they empty yours. Your ♥ carries across all five nights.<br>" +
      "<b>Your turn:</b> spend ⚡ Energy on cards (keys 1–7 or click). Draw 2 each turn; Energy grows to 5.<br>" +
      "<b>Chain:</b> same suit back-to-back adds +2 damage/block per step. <b>Market Set:</b> three different suits in one turn = bonus strike 6 + draw 1.<br>" +
      "<b>Counter:</b> the rival's intent and hand are face-up. Block a Heavy Swing, burst a Mend, race a Burner.<br>" +
      "<b>Draft:</b> win a night, pick 1 of 3 new cards (or rest +10 ♥). The boss taxes your most-played suit +1 ⚡.<br>" +
      "<b>Suits:</b> ▲ Spice burns · ◆ Cloth blocks &amp; weakens · ● Tea heals &amp; draws · ■ Brass earns coins &amp; hits hard.</p>" +
      '<div class="rival-strip">' + SR.RIVALS.map((r) =>
        '<div class="rival-card"><div class="avatar" style="background:' + r.color + '">' + r.initials + "</div>" +
        "<h3>" + r.name + "</h3><p>" + r.blurb + "</p></div>").join("") + "</div>" +
      '<div class="btnrow"><button class="bigbtn" id="backBtn">BACK</button></div>'
    );
    overlay.querySelector("#backBtn").addEventListener("click", () => {
      if (state.phase === "duel") { R.hideOverlay(); render(); } else showTitle();
    });
  }

  function startCampaign() {
    SR.Audio.unlock();
    SR.Audio.gong();
    state = E.newCampaign(seed);
    E.startNight(state);
    R.hideOverlay();
    render();
  }

  function showDraft(reward) {
    SR.Audio.win();
    const offers = E.draftOffers(state);
    const overlay = R.showOverlay(
      '<h1 style="font-size:54px">NIGHT ' + (state.night + 1) + ' WON! +' + reward + ' 🪙</h1>' +
      '<p class="pitch">' + state.duel.rival.name + " yields the lane. <b>Draft 1 card</b> for your deck (" +
      state.deck.length + " cards), or rest and heal. Tomorrow: <b>" + SR.RIVALS[state.night + 1].name +
      "</b> — " + SR.RIVALS[state.night + 1].blurb + "</p>" +
      '<div class="draft-row" id="draftRow"></div>' +
      '<div class="btnrow"><button class="bigbtn alt" id="restBtn">REST · HEAL 10 ♥ (now ' +
      Math.max(0, state.playerHp) + "/" + state.playerMaxHp + ")</button></div>"
    );
    const row = overlay.querySelector("#draftRow");
    offers.forEach((def, i) => {
      row.appendChild(R.cardEl(def, {
        key: i + 1,
        onClick: () => { SR.Audio.coin(); E.takeDraft(state, def.id); R.hideOverlay(); render(); },
      }));
    });
    overlay.querySelector("#restBtn").addEventListener("click", () => {
      SR.Audio.heal(); E.takeDraft(state, null); R.hideOverlay(); render();
    });
    overlay.dataset.offers = offers.map((d) => d.id).join(",");
  }

  function showVictory(reward) {
    SR.Audio.win();
    const overlay = R.showOverlay(
      "<h1>👑 SULTAN OF SCALES<span class=\"thin\">THE MARKET IS YOURS</span></h1>" +
      '<p class="pitch">Five nights, five rivals out-haggled. Final purse <b>' + state.coins + " coins</b>, " +
      "deck of <b>" + state.deck.length + " cards</b>, " + Math.max(0, state.playerHp) + " ♥ to spare. " +
      "Every scale in the night market now tips your way.</p>" +
      '<div id="winFan"></div>' +
      statStrip(["🏆 Campaign complete", "🪙 " + state.coins + " coins", "Deck " + state.deck.length + " cards", "♥ " + Math.max(0, state.playerHp) + "/" + state.playerMaxHp]) +
      '<div class="btnrow"><button class="bigbtn" id="againBtn">▶ PLAY AGAIN</button></div>'
    );
    overlay.querySelector("#winFan").appendChild(
      R.fanCards(["firework-bargain", "royal-tapestry", "ancient-tree-tea", "sultans-vault"]));
    overlay.querySelector("#againBtn").addEventListener("click", startCampaign);
  }

  function showDefeat() {
    const overlay = R.showOverlay(
      "<h1>🌙 STALL CLOSED<span class=\"thin\">OUT-HAGGLED ON NIGHT " + (state.night + 1) + "</span></h1>" +
      '<p class="pitch"><b>' + state.duel.rival.name + "</b> takes your lane and your lantern oil. " +
      "You kept <b>" + state.coins + " coins</b> and a deck of " + state.deck.length + " cards. " +
      "Read the intent, block the heavy swings, and chain your suits — the market reopens tomorrow.</p>" +
      '<div id="loseFan"></div>' +
      statStrip(["Night " + (state.night + 1) + " of 5", "🪙 " + state.coins + " coins", "Deck " + state.deck.length + " cards"]) +
      '<div class="btnrow"><button class="bigbtn" id="retryBtn">▶ TRY THE FIVE NIGHTS AGAIN</button></div>'
    );
    overlay.querySelector("#loseFan").appendChild(
      R.fanCards(["turmeric-veil", "velvet-curtain", "lotus-bloom", "market-gate"]));
    overlay.querySelector("#retryBtn").addEventListener("click", startCampaign);
  }

  R.$("endTurn").addEventListener("click", endTurn);

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "m") { log(SR.Audio.toggleMute() ? "Sound off." : "Sound on."); render(); return; }
    if (key === "h") { showHelp(); return; }
    if (state.phase === "title" && (key === "enter" || key === " ")) { event.preventDefault(); startCampaign(); return; }
    if (state.phase !== "duel" || busy) return;
    if (key >= "1" && key <= "7") playFromHand(parseInt(key, 10) - 1);
    else if (key === " " || key === "e") { event.preventDefault(); endTurn(); }
    else if (key === "arrowright" || key === "arrowleft") {
      const n = state.duel.hand.length;
      if (!n) return;
      ui.selected = ui.selected < 0 ? 0 : (ui.selected + (key === "arrowright" ? 1 : n - 1)) % n;
      render();
    } else if (key === "enter" && ui.selected >= 0) playFromHand(ui.selected);
  });

  // Deterministic screenshot states: real game states, posed mid-action.
  function shotState(kind) {
    state = E.newCampaign(7);
    if (kind === "title") { E.startNight(state); render(); showTitle(); return; }
    if (kind === "win") {
      state.night = 4; state.coins = 186; state.playerHp = 21;
      state.deck = state.deck.concat(["sambal-surprise", "velvet-curtain", "dragon-well", "gong-strike"]);
      E.startNight(state); state.phase = "victory"; render(); showVictory(50); return;
    }
    if (kind === "loss") {
      state.night = 3; state.coins = 74; state.playerHp = 0;
      state.deck = state.deck.concat(["pepper-storm", "ikat-banner", "hibiscus-splash"]);
      E.startNight(state); state.phase = "defeat"; render(); showDefeat(); return;
    }
    if (kind === "draft") {
      state.night = 1; state.coins = 63; state.playerHp = 24;
      E.startNight(state); state.duel.rivalHp = 0; state.phase = "draft"; render(); showDraft(26); return;
    }
    // Default "table": night 3 mid-duel, chain live, heavy swing incoming.
    state.night = 2;
    state.coins = 47;
    state.playerHp = 26;
    state.deck = state.deck.concat(["sambal-surprise", "ikat-banner", "dragon-well"]);
    E.startNight(state);
    const duel = state.duel;
    duel.rivalHp = 17;
    duel.rivalBlock = 6;
    duel.rivalBurn = 3;
    duel.playerBlock = 8;
    duel.energy = 3;
    duel.maxEnergy = 4;
    duel.turn = 4;
    duel.hand = ["sambal-surprise", "batik-shield", "oolong-flow", "gong-strike", "jasmine-cup"];
    duel.rivalHand = ["ancient-tree-tea", "lotus-bloom", "hibiscus-splash", "velvet-curtain"];
    duel.playedThisTurn = ["chili-slap", "clove-dagger", "coin-toss"];
    duel.suitsThisTurn = ["spice", "brass"];
    duel.chainSuit = "brass";
    duel.chainCount = 1;
    duel.intent = { kind: "heavy", amount: 15 };
    state.log = [
      "Mei-Lin sips, smiles, and refills her pot.",
      "You play <b>Clove Dagger</b> — Deal 4 · Burn 2. <b>Chain ×2</b> adds +2.",
      "<b>Heavy Swing 15</b> telegraphed: block it or burst her down.",
    ];
    R.hideOverlay();
    render();
  }

  const shot = params.get("shot");
  if (shot) shotState(shot);
  else { E.startNight(state); render(); showTitle(); }

  // Hooks for automated headless tests (same actions a player can take).
  window.__SPICE_ROUTE__ = {
    get state() { return state; },
    startCampaign, playFromHand, endTurn, showTitle,
    cards: SR.CARDS.length, rivals: SR.RIVALS.length,
  };
})();
