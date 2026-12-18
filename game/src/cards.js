// Spice Route card catalogue: 48 illustrated cards in four market suits.
// Each suit is told apart by colour AND shape, never by text alone:
//   SPICE = red triangle, CLOTH = teal diamond, TEA = green circle, BRASS = amber square.
// fx keys: dmg (haggle damage), block (stall guard), heal, draw, energy,
//          burn (damage at rival turn start), coins, weaken (rival hits softer).
"use strict";
window.SR = window.SR || {};

SR.SUITS = {
  spice: { label: "SPICE", shape: "▲", color: "#c23b2a", deep: "#7e1f12", sky: "#f6c177" },
  cloth: { label: "CLOTH", shape: "◆", color: "#14707e", deep: "#0a4650", sky: "#a8dcd6" },
  tea:   { label: "TEA",   shape: "●", color: "#2e7d46", deep: "#17512a", sky: "#cde8a8" },
  brass: { label: "BRASS", shape: "■", color: "#b57a14", deep: "#6e4706", sky: "#f2d492" },
};

function card(id, name, suit, cost, motif, fx, flavor) {
  return { id, name, suit, cost, motif, fx, flavor };
}

SR.CARDS = [
  // ---- SPICE: red triangles, hot haggling and burn ----
  card("chili-slap", "Chili Slap", "spice", 1, "chili", { dmg: 6 }, "One bite. Full price."),
  card("pepper-storm", "Pepper Storm", "spice", 2, "storm", { dmg: 9 }, "Sneezes count as applause."),
  card("nutmeg-nudge", "Nutmeg Nudge", "spice", 0, "nutmeg", { dmg: 3 }, "Small nut, big opinions."),
  card("clove-dagger", "Clove Dagger", "spice", 1, "clove", { dmg: 4, burn: 2 }, "It keeps stinging after."),
  card("ginger-rush", "Ginger Rush", "spice", 1, "ginger", { dmg: 3, draw: 1 }, "Warm throat, quick hands."),
  card("turmeric-veil", "Turmeric Veil", "spice", 1, "veil", { block: 6, dmg: 2 }, "Golden dust, hidden stall."),
  card("cinnamon-coil", "Cinnamon Coil", "spice", 2, "coil", { dmg: 7, heal: 3 }, "Sweet bark, steady nerves."),
  card("sambal-surprise", "Sambal Surprise", "spice", 3, "jar", { dmg: 14 }, "Grandma's recipe. No refunds."),
  card("cardamom-kiss", "Cardamom Kiss", "spice", 1, "pod", { heal: 5 }, "Breathe in. Forgive the price."),
  card("star-anise-wheel", "Star Anise Wheel", "spice", 2, "star", { dmg: 5, draw: 2 }, "Eight points, eight arguments."),
  card("wasabi-wager", "Wasabi Wager", "spice", 2, "wager", { dmg: 11, weaken: 3 }, "Double or cry. He cried."),
  card("volcano-rice", "Volcano Rice", "spice", 3, "volcano", { dmg: 10, burn: 4 }, "Served erupting, eaten brave."),

  // ---- CLOTH: teal diamonds, guard, control and weaken ----
  card("batik-shield", "Batik Shield", "cloth", 1, "batik", { block: 8 }, "Wax, dye, and pure stubbornness."),
  card("silk-snare", "Silk Snare", "cloth", 1, "silk", { weaken: 4, dmg: 2 }, "Soft thread, hard landing."),
  card("ikat-banner", "Ikat Banner", "cloth", 2, "banner", { block: 10, draw: 1 }, "Every knot tied twice."),
  card("songket-sash", "Songket Sash", "cloth", 2, "sash", { block: 6, coins: 6 }, "Gold thread catches lamplight."),
  card("sarong-sweep", "Sarong Sweep", "cloth", 1, "sarong", { dmg: 5, block: 3 }, "A flourish with footwork."),
  card("loom-rhythm", "Loom Rhythm", "cloth", 0, "loom", { energy: 1 }, "Click, clack, bargain."),
  card("indigo-dye", "Indigo Dye Vat", "cloth", 2, "vat", { dmg: 6, weaken: 3 }, "His best shirt. Was."),
  card("velvet-curtain", "Velvet Curtain", "cloth", 3, "curtain", { block: 16 }, "Behind it, prices melt."),
  card("thread-needle", "Thread & Needle", "cloth", 1, "needle", { dmg: 4, draw: 1 }, "Stitch by stitch, deal by deal."),
  card("patchwork-heart", "Patchwork Heart", "cloth", 2, "heart", { heal: 8, block: 4 }, "Every scrap remembers home."),
  card("kite-cloth", "Kite Cloth Gale", "cloth", 2, "kite", { dmg: 8 }, "The wind haggles hardest."),
  card("royal-tapestry", "Royal Tapestry", "cloth", 3, "tapestry", { block: 10, coins: 10, draw: 1 }, "A palace wall, portable."),

  // ---- TEA: green circles, draw, heal and flow ----
  card("jasmine-cup", "Jasmine Cup", "tea", 1, "cup", { heal: 6 }, "Steam first, numbers later."),
  card("oolong-flow", "Oolong Flow", "tea", 1, "river", { draw: 2 }, "Refills itself, somehow."),
  card("matcha-focus", "Matcha Focus", "tea", 1, "whisk", { energy: 1, draw: 1 }, "Whisked to a green mirror."),
  card("ginger-tea", "Ginger Tea Truce", "tea", 2, "teapot", { heal: 9, weaken: 2 }, "Enemies share a pot."),
  card("lemongrass-fan", "Lemongrass Fan", "tea", 1, "fan", { block: 5, draw: 1 }, "Cool air, clear head."),
  card("pandan-knot", "Pandan Knot", "tea", 0, "knot", { block: 4 }, "Tied for luck, kept for style."),
  card("hibiscus-splash", "Hibiscus Splash", "tea", 2, "flower", { dmg: 8, heal: 3 }, "Ruby red, surprisingly rude."),
  card("ancient-tree-tea", "Ancient Tree Tea", "tea", 3, "tree", { heal: 12, draw: 2 }, "Older than the market itself."),
  card("bamboo-strainer", "Bamboo Strainer", "tea", 1, "bamboo", { dmg: 4, block: 4 }, "Catches leaves and lowballs."),
  card("mint-breeze", "Mint Breeze", "tea", 1, "mint", { dmg: 3, energy: 1 }, "A cool argument, quickly made."),
  card("lotus-bloom", "Lotus Bloom", "tea", 2, "lotus", { block: 8, heal: 4 }, "Opens only for honest prices."),
  card("dragon-well", "Dragon Well Spring", "tea", 3, "dragon", { dmg: 12, draw: 1 }, "Flat leaves, deep water."),

  // ---- BRASS: amber squares, coins, energy and heavy hits ----
  card("coin-toss", "Coin Toss", "brass", 0, "coin", { dmg: 2, coins: 4 }, "Heads you pay, tails you pay."),
  card("brass-scales", "Brass Scales", "brass", 1, "scales", { dmg: 5, coins: 4 }, "Justice, weighed in grams."),
  card("gong-strike", "Gong Strike", "brass", 2, "gong", { dmg: 10 }, "The whole street heard that price."),
  card("lantern-tax", "Lamp Oil Tax", "brass", 1, "lamp", { coins: 8, block: 3 }, "Every stall pays the glow."),
  card("anvil-bargain", "Anvil Bargain", "brass", 2, "anvil", { dmg: 8, block: 5 }, "Struck while the iron glowed."),
  card("golden-abacus", "Golden Abacus", "brass", 1, "abacus", { draw: 1, coins: 5 }, "Beads never lie. Merchants do."),
  card("ship-bell", "Harbor Ship Bell", "brass", 2, "bell", { dmg: 7, energy: 1 }, "Cargo's in. Prices move."),
  card("sultans-vault", "Sultan's Vault", "brass", 3, "vault", { block: 12, coins: 12 }, "Thick door, thicker ledger."),
  card("copper-kettle", "Copper Kettle", "brass", 1, "kettle", { heal: 4, dmg: 3 }, "It whistles before it boils."),
  card("market-gate", "Market Gate Toll", "brass", 2, "gate", { block: 9, coins: 6 }, "No cart passes free."),
  card("firework-bargain", "Firework Bargain", "brass", 3, "firework", { dmg: 15 }, "Loud, bright, non-negotiable."),
  card("jade-counter", "Jade Counter Stone", "brass", 1, "jade", { block: 6, energy: 1 }, "Cool stone, warm welcome."),
];

SR.CARD_BY_ID = {};
for (const c of SR.CARDS) SR.CARD_BY_ID[c.id] = c;

// The twelve cards every young trader starts the first night with.
SR.STARTER_DECK = [
  "chili-slap", "nutmeg-nudge", "clove-dagger", "ginger-rush",
  "batik-shield", "sarong-sweep", "loom-rhythm",
  "jasmine-cup", "oolong-flow", "pandan-knot",
  "coin-toss", "brass-scales",
];

// Human-readable effect line, e.g. "Deal 6 · Burn 2". Big verbs first:
// the judge and the player both read this at a glance.
SR.effectText = function effectText(fx) {
  const parts = [];
  if (fx.dmg) parts.push("Deal " + fx.dmg);
  if (fx.block) parts.push("Block " + fx.block);
  if (fx.heal) parts.push("Heal " + fx.heal);
  if (fx.burn) parts.push("Burn " + fx.burn);
  if (fx.weaken) parts.push("Weaken " + fx.weaken);
  if (fx.draw) parts.push("Draw " + fx.draw);
  if (fx.energy) parts.push("+" + fx.energy + " Energy");
  if (fx.coins) parts.push("+" + fx.coins + " Coins");
  return parts.join(" · ");
};
