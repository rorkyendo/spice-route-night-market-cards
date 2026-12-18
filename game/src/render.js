// Spice Route rendering: illustrated cards (procedural SVG art, no image
// files), the market table, telegraphed rival intent and overlay screens.
// Every card shows cost, suit shape + colour, artwork and effect text so
// it stays readable shrunk to thumbnail size.
"use strict";
window.SR = window.SR || {};

SR.Render = (function makeRender() {
  const $ = (id) => document.getElementById(id);
  let artSeq = 0;

  // One simple emblem per motif, drawn from basic SVG shapes in the
  // suit's deep colour over a market-stall sky. 48 cards, 48 scenes.
  function emblem(motif, deep, accent) {
    const s = 'fill="' + deep + '"';
    const a = 'fill="' + accent + '"';
    const line = 'stroke="' + deep + '" stroke-width="5" fill="none" stroke-linecap="round"';
    const shapes = {
      chili: '<path d="M28 18 Q78 22 74 52 Q70 80 34 84 Q66 66 62 44 Q58 26 28 18Z" ' + s + '/><path d="M28 18 Q22 8 34 6" ' + line + '/>',
      storm: '<circle cx="38" cy="34" r="17" ' + s + '/><circle cx="62" cy="30" r="14" ' + s + '/><path d="M50 48 L40 72 L54 72 L44 92 L72 60 L56 60 L64 48Z" ' + a + '/>',
      nutmeg: '<ellipse cx="50" cy="52" rx="24" ry="30" ' + s + '/><path d="M50 24 Q62 52 50 80 M36 34 Q50 52 36 70 M64 34 Q50 52 64 70" stroke="#fff7e0" stroke-width="4" fill="none"/>',
      clove: '<circle cx="50" cy="26" r="13" ' + s + '/><path d="M44 36 L56 36 L52 84 L48 84Z" ' + s + '/>',
      ginger: '<path d="M30 66 Q18 48 36 42 Q30 24 50 26 Q54 10 70 20 Q88 24 78 42 Q92 56 74 66 Q76 84 56 80 Q44 92 34 78Z" ' + s + '/>',
      veil: '<path d="M22 88 Q26 30 50 14 Q74 30 78 88 Q64 76 50 88 Q36 76 22 88Z" ' + s + ' opacity=".85"/>',
      coil: '<path d="M50 14 a36 36 0 1 1 -25 61 a26 26 0 1 0 18 -44 a16 16 0 1 1 -11 27" ' + line + '/>',
      jar: '<path d="M34 30 h32 l4 52 a8 8 0 0 1 -8 8 H38 a8 8 0 0 1 -8 -8Z" ' + s + '/><rect x="30" y="18" width="40" height="12" rx="5" ' + a + '/><circle cx="50" cy="58" r="11" fill="#fff7e0"/>',
      pod: '<ellipse cx="38" cy="54" rx="13" ry="30" transform="rotate(-18 38 54)" ' + s + '/><ellipse cx="62" cy="54" rx="13" ry="30" transform="rotate(18 62 54)" ' + a + '/>',
      star: '<path d="M50 8 L58 38 L90 30 L64 50 L84 74 L54 62 L50 94 L42 62 L14 74 L36 50 L10 30 L42 38Z" ' + s + '/>',
      wager: '<circle cx="36" cy="50" r="24" ' + s + '/><circle cx="66" cy="50" r="24" ' + a + ' opacity=".9"/><text x="36" y="60" font-size="26" font-weight="900" text-anchor="middle" fill="#fff7e0">?</text>',
      volcano: '<path d="M14 90 L42 34 h16 L86 90Z" ' + s + '/><path d="M42 34 Q50 52 58 34 Q54 62 64 70 Q50 78 38 66 Q48 54 42 34Z" ' + a + '/>',
      batik: '<rect x="20" y="16" width="60" height="68" rx="8" ' + s + '/><circle cx="50" cy="50" r="17" fill="none" stroke="#fff7e0" stroke-width="5"/><circle cx="50" cy="50" r="6" fill="#fff7e0"/>',
      silk: '<path d="M18 24 Q50 4 82 24 Q64 44 82 64 Q50 84 18 64 Q36 44 18 24Z" ' + s + ' opacity=".9"/>',
      banner: '<rect x="46" y="8" width="7" height="84" ' + s + '/><path d="M53 14 h34 l-9 14 9 14 H53Z" ' + a + '/>',
      sash: '<path d="M16 78 Q50 20 84 30 L76 48 Q50 40 26 90Z" ' + s + '/><circle cx="70" cy="36" r="8" fill="#fff7e0"/>',
      sarong: '<path d="M26 16 h48 l6 68 H20Z" ' + s + '/><path d="M24 40 h52 M22 62 h56" stroke="#fff7e0" stroke-width="6"/>',
      loom: '<rect x="20" y="16" width="60" height="68" fill="none" stroke="' + deep + '" stroke-width="7"/><path d="M34 16 v68 M50 16 v68 M66 16 v68 M20 38 h60 M20 62 h60" stroke="' + accent + '" stroke-width="5"/>',
      vat: '<path d="M24 34 h52 l-6 50 a8 8 0 0 1 -8 7 H38 a8 8 0 0 1 -8 -7Z" ' + s + '/><ellipse cx="50" cy="34" rx="26" ry="8" ' + a + '/>',
      curtain: '<path d="M14 12 h72 v72 Q64 66 50 84 Q36 66 14 84Z" ' + s + '/><path d="M32 12 v62 M50 12 v66 M68 12 v62" stroke="#fff7e0" stroke-width="4" opacity=".6"/>',
      needle: '<path d="M24 82 Q60 20 80 16" ' + line + '/><ellipse cx="76" cy="20" rx="10" ry="5" transform="rotate(-38 76 20)" fill="none" stroke="' + deep + '" stroke-width="5"/><path d="M24 82 Q14 62 30 54" stroke="' + accent + '" stroke-width="5" fill="none"/>',
      heart: '<path d="M50 86 Q14 58 20 34 Q26 14 50 28 Q74 14 80 34 Q86 58 50 86Z" ' + s + '/><path d="M50 28 v50 M24 44 h52" stroke="#fff7e0" stroke-width="4" stroke-dasharray="7 6"/>',
      kite: '<path d="M50 8 L78 42 L50 78 L22 42Z" ' + s + '/><path d="M50 8 v70 M22 42 h56" stroke="#fff7e0" stroke-width="4"/><path d="M50 78 Q40 90 54 94" ' + line + '/>',
      tapestry: '<rect x="16" y="14" width="68" height="62" rx="6" ' + s + '/><path d="M50 24 l8 18 19 2 -14 13 4 19 -17 -10 -17 10 4 -19 -14 -13 19 -2Z" fill="#fff7e0"/>',
      cup: '<path d="M24 36 h46 l-5 34 a10 10 0 0 1 -10 8 H39 a10 10 0 0 1 -10 -8Z" ' + s + '/><path d="M70 42 q18 4 10 18 q-6 10 -16 6" fill="none" stroke="' + deep + '" stroke-width="6"/><path d="M40 26 q4 -8 0 -14 M56 26 q4 -8 0 -14" ' + line + '/>',
      river: '<path d="M8 34 Q30 18 50 34 T92 34 M8 58 Q30 42 50 58 T92 58 M8 82 Q30 66 50 82 T92 82" stroke="' + deep + '" stroke-width="8" fill="none" stroke-linecap="round"/>',
      whisk: '<path d="M50 92 V54" ' + line + '/><path d="M50 54 Q26 44 30 18 Q44 34 50 12 Q56 34 70 18 Q74 44 50 54Z" ' + s + '/>',
      teapot: '<ellipse cx="48" cy="58" rx="30" ry="24" ' + s + '/><path d="M76 48 q20 -8 16 8 q-3 12 -18 8 M20 50 q-16 -12 -8 -22" fill="none" stroke="' + deep + '" stroke-width="7"/><circle cx="48" cy="30" r="7" ' + a + '/>',
      fan: '<path d="M50 88 L14 34 a44 44 0 0 1 72 0Z" ' + s + '/><path d="M50 88 L26 28 M50 88 V20 M50 88 L74 28" stroke="#fff7e0" stroke-width="4"/>',
      knot: '<circle cx="38" cy="42" r="18" fill="none" stroke="' + deep + '" stroke-width="8"/><circle cx="62" cy="58" r="18" fill="none" stroke="' + accent + '" stroke-width="8"/>',
      flower: '<g ' + s + '><circle cx="50" cy="28" r="15"/><circle cx="72" cy="46" r="15"/><circle cx="63" cy="70" r="15"/><circle cx="37" cy="70" r="15"/><circle cx="28" cy="46" r="15"/></g><circle cx="50" cy="50" r="11" fill="#fff7e0"/>',
      tree: '<rect x="45" y="58" width="10" height="32" ' + s + '/><circle cx="50" cy="38" r="27" ' + s + '/><circle cx="30" cy="52" r="17" ' + a + '/><circle cx="70" cy="52" r="17" ' + a + '/>',
      bamboo: '<rect x="38" y="10" width="13" height="82" rx="6" ' + s + '/><rect x="56" y="22" width="13" height="70" rx="6" ' + a + '/><path d="M38 38 h13 M38 64 h13 M56 50 h13" stroke="#fff7e0" stroke-width="4"/>',
      mint: '<path d="M50 88 Q48 50 50 22" ' + line + '/><path d="M50 44 Q24 44 20 20 Q46 20 50 44 M50 62 Q76 62 80 38 Q54 38 50 62" ' + s + '/>',
      lotus: '<path d="M50 20 Q66 44 50 66 Q34 44 50 20Z" ' + s + '/><path d="M20 44 Q44 44 50 70 Q28 72 20 44 M80 44 Q56 44 50 70 Q72 72 80 44" ' + a + '/><path d="M14 78 Q50 92 86 78" ' + line + '/>',
      dragon: '<path d="M20 76 Q14 40 44 34 Q38 16 60 14 Q54 28 70 30 Q88 34 80 52 Q70 44 60 54 Q72 76 46 82 Q30 86 20 76Z" ' + s + '/><circle cx="64" cy="30" r="4" fill="#fff7e0"/>',
      coin: '<circle cx="50" cy="50" r="34" ' + s + '/><circle cx="50" cy="50" r="24" fill="none" stroke="#fff7e0" stroke-width="5"/><rect x="42" y="42" width="16" height="16" fill="#fff7e0"/>',
      scales: '<path d="M50 14 v62 M24 28 h52" ' + line + '/><path d="M24 28 L12 52 h24Z M76 28 L64 52 h24Z" ' + s + '/><rect x="34" y="78" width="32" height="9" rx="4" ' + s + '/><circle cx="50" cy="14" r="7" ' + a + '/>',
      gong: '<circle cx="50" cy="52" r="36" ' + s + '/><circle cx="50" cy="52" r="24" fill="none" stroke="#fff7e0" stroke-width="5"/><circle cx="50" cy="52" r="10" ' + a + '/><path d="M18 18 h64" ' + line + '/>',
      lamp: '<path d="M38 22 h24 l8 18 -8 34 H38 L30 40Z" ' + s + '/><circle cx="50" cy="56" r="11" fill="#ffe9a8"/><path d="M50 22 V8 M36 84 h28" ' + line + '/>',
      anvil: '<path d="M14 36 h58 l14 -8 q4 16 -12 20 H58 v16 h12 v14 H30 V64 h12 V48 H26 q-14 -2 -12 -12Z" ' + s + '/>',
      abacus: '<rect x="18" y="16" width="64" height="68" rx="8" fill="none" stroke="' + deep + '" stroke-width="7"/><path d="M18 38 h64 M18 62 h64" stroke="' + deep + '" stroke-width="4"/><circle cx="34" cy="38" r="8" ' + a + '/><circle cx="58" cy="38" r="8" ' + s + '/><circle cx="44" cy="62" r="8" ' + s + '/><circle cx="68" cy="62" r="8" ' + a + '/>',
      bell: '<path d="M50 14 a30 30 0 0 1 30 30 c0 20 6 26 10 30 H10 q4 -4 10 -30 a30 30 0 0 1 30 -30Z" ' + s + '/><circle cx="50" cy="84" r="8" ' + a + '/>',
      vault: '<rect x="20" y="18" width="60" height="64" rx="10" ' + s + '/><circle cx="50" cy="50" r="19" fill="none" stroke="#fff7e0" stroke-width="6"/><path d="M50 31 v38 M31 50 h38" stroke="#fff7e0" stroke-width="5"/>',
      kettle: '<path d="M28 44 h42 l4 34 a8 8 0 0 1 -8 8 H34 a8 8 0 0 1 -8 -8Z" ' + s + '/><path d="M28 50 q-18 -14 -8 -26 M70 48 q18 -4 14 12" fill="none" stroke="' + deep + '" stroke-width="7"/><path d="M38 34 q12 -14 24 0" ' + line + '/>',
      gate: '<path d="M14 30 Q50 8 86 30 L80 42 Q50 26 20 42Z" ' + s + '/><rect x="24" y="42" width="10" height="48" ' + s + '/><rect x="66" y="42" width="10" height="48" ' + s + '/><rect x="24" y="52" width="52" height="8" ' + a + '/>',
      firework: '<g stroke="' + deep + '" stroke-width="6" stroke-linecap="round"><path d="M50 50 V12 M50 50 L78 24 M50 50 h38 M50 50 L78 78 M50 50 v38 M50 50 L22 78 M50 50 H12 M50 50 L22 24"/></g><circle cx="50" cy="50" r="9" ' + a + '/>',
      jade: '<path d="M50 12 L84 38 L68 84 H32 L16 38Z" ' + s + '/><path d="M16 38 h68 M50 12 L38 38 L50 84 L62 38Z" fill="none" stroke="#fff7e0" stroke-width="4" opacity=".7"/>',
    };
    return shapes[motif] || shapes.star;
  }

  function cardArt(def) {
    const suit = SR.SUITS[def.suit];
    artSeq += 1;
    const gid = "sky" + artSeq;
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + suit.sky + '"/><stop offset="1" stop-color="#fff3d6"/></linearGradient></defs>' +
      '<rect width="100" height="100" fill="url(#' + gid + ')"/>' +
      '<circle cx="84" cy="16" r="10" fill="#ffdf7e" opacity=".9"/>' +
      '<path d="M0 100 L0 78 L22 66 L40 78 L62 64 L82 78 L100 68 L100 100Z" fill="' + suit.deep + '" opacity=".28"/>' +
      emblem(def.motif, suit.deep, suit.color) +
      '<text x="90" y="94" font-size="17" font-weight="900" text-anchor="middle" fill="' + suit.color + '">' + suit.shape + "</text></svg>";
  }

  function cardEl(def, opts) {
    opts = opts || {};
    const suit = SR.SUITS[def.suit];
    const el = document.createElement("div");
    el.className = "card" + (opts.mini ? " mini" : "") + (opts.cls ? " " + opts.cls : "");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", def.name + ", cost " + (opts.cost != null ? opts.cost : def.cost) + ", " + SR.effectText(def.fx));
    el.innerHTML =
      '<div class="head" style="background:linear-gradient(135deg,' + suit.color + "," + suit.deep + ')">' +
      '<div class="cost">' + (opts.cost != null ? opts.cost : def.cost) + "</div>" +
      '<div class="name">' + def.name + "</div></div>" +
      '<div class="art">' + cardArt(def) + "</div>" +
      '<div class="suitline" style="color:' + suit.color + '"><span>' + suit.shape + "</span>" + suit.label + "</div>" +
      '<div class="fx">' + SR.effectText(def.fx) + "</div>" +
      '<div class="flavor">“' + def.flavor + '”</div>' +
      (opts.key ? '<div class="key">' + opts.key + "</div>" : "");
    if (opts.onClick) el.addEventListener("click", opts.onClick);
    return el;
  }

  function fighterHtml(name, role, initials, color, hp, maxHp, chips) {
    const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    return '<div class="who"><div class="avatar" style="background:' + color + '">' + initials + "</div>" +
      "<div><h2>" + name + '</h2><div class="role">' + role + "</div></div></div>" +
      '<div class="hpbar"><div class="hpfill" style="width:' + pct + '%"></div>' +
      '<div class="hptext">♥ ' + Math.max(0, hp) + " / " + maxHp + "</div></div>" +
      '<div class="chips">' + chips + "</div>";
  }

  function renderDuel(state, ui) {
    const duel = state.duel;
    if (!duel) return;
    $("coins").textContent = state.coins;
    $("deckCount").textContent = state.deck.length;
    $("nights").innerHTML = SR.RIVALS.map((r, i) =>
      '<div class="night-pip' + (i < state.night ? " done" : i === state.night ? " now" : "") + '" title="' + r.name + '">' +
      (i < state.night ? "✓" : i + 1) + "</div>").join("");
    const rival = duel.rival;
    $("rivalBox").innerHTML = fighterHtml(rival.name, rival.role, rival.initials, rival.color,
      duel.rivalHp, duel.rivalMaxHp,
      '<span class="chip block">🛡 Block ' + duel.rivalBlock + "</span>" +
      (duel.rivalBurn ? '<span class="chip burn">🔥 Burn ' + duel.rivalBurn + "</span>" : "") +
      (duel.rivalWeaken ? '<span class="chip">Weaken ' + duel.rivalWeaken + "</span>" : ""));
    $("playerBox").innerHTML = fighterHtml("You · Young Trader", "Night " + (state.night + 1) + " of 5 · Turn " + duel.turn,
      "YOU", "#b33a2b", state.playerHp, state.playerMaxHp,
      '<span class="chip energy">⚡ Energy ' + duel.energy + "/" + duel.maxEnergy + "</span>" +
      '<span class="chip block">🛡 Block ' + duel.playerBlock + "</span>" +
      (duel.playerBurn ? '<span class="chip burn">🔥 Burn ' + duel.playerBurn + "</span>" : ""));
    const intent = SR.INTENTS[duel.intent.kind];
    const taxed = SR.Engine.taxedSuit(state);
    $("intent").innerHTML = '<div class="tag">⚠ RIVAL INTENT</div>' +
      '<div class="move">' + intent.label + (duel.intent.amount ? " " + duel.intent.amount : "") + "</div>" +
      '<div class="hint">' + intent.hint +
      (taxed ? "<br><b>Sultan taxes " + SR.SUITS[taxed].label + " +1 Energy.</b>" : "") + "</div>";
    const rivalHand = $("rivalHand");
    rivalHand.innerHTML = "";
    duel.rivalHand.slice(0, 4).forEach((id) => rivalHand.appendChild(cardEl(SR.CARD_BY_ID[id], { mini: true })));
    const hand = $("playerHand");
    hand.innerHTML = "";
    duel.hand.forEach((id, i) => {
      const def = SR.CARD_BY_ID[id];
      const cost = SR.Engine.cardCost(state, def);
      hand.appendChild(cardEl(def, {
        cost, key: i + 1,
        cls: (cost > duel.energy ? "unaffordable" : "") + (ui.selected === i ? " selected" : ""),
        onClick: () => ui.onPlay(i),
      }));
    });
    $("playedRow").innerHTML = duel.playedThisTurn.map((id) => {
      const def = SR.CARD_BY_ID[id];
      const suit = SR.SUITS[def.suit];
      const val = def.fx.dmg || def.fx.block || def.fx.heal || "✦";
      return '<div class="played-chip" style="background:linear-gradient(180deg,' + suit.color + "," + suit.deep + ')">' +
        '<div class="shape">' + suit.shape + '</div><div class="val">' + val + "</div></div>";
    }).join("");
    const chain = duel.chainCount > 1
      ? "CHAIN ×" + duel.chainCount + " " + SR.SUITS[duel.chainSuit].shape + " +" + (duel.chainCount - 1) * 2
      : "Chain same suit for +2 · 3 suits = Market Set";
    $("combo").textContent = duel.setFired ? "✦ MARKET SET FIRED · " + chain : chain +
      " · Suits " + duel.suitsThisTurn.length + "/3";
    $("log").innerHTML = state.log.slice(-3).join("<br>");
    $("deckInfo").innerHTML = "Draw pile " + duel.drawPile.length + " · Discard " + duel.discard.length +
      "<br>Keys 1–7 play · H help · M mute";
    $("status").textContent = rival.name + " " + duel.rivalHp + " HP. You " + state.playerHp +
      " HP, " + duel.energy + " energy. Rival intent " + intent.label + " " + duel.intent.amount + ".";
  }

  function floatNumber(text, cls, x, y) {
    const el = document.createElement("div");
    el.className = "float-num " + (cls || "");
    el.textContent = text;
    el.style.left = x + "px";
    el.style.top = y + "px";
    $("board").appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function showOverlay(html) {
    const overlay = $("overlay");
    overlay.innerHTML = html;
    overlay.classList.remove("hidden");
    return overlay;
  }
  function hideOverlay() { $("overlay").classList.add("hidden"); }

  function fanCards(ids) {
    const fan = document.createElement("div");
    fan.className = "fan";
    ids.forEach((id) => fan.appendChild(cardEl(SR.CARD_BY_ID[id], {})));
    return fan;
  }

  return { $, cardEl, renderDuel, floatNumber, showOverlay, hideOverlay, fanCards };
})();
