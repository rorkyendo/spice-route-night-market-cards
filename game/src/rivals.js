// The five rival merchants of the night market, one per campaign night.
// Each rival telegraphs an intent the player can read and counter, and
// each plays from a visible hand in a recognisable style:
//   guard   - hides behind cloth, wins by patience
//   brawler - brass and noise, big telegraphed swings
//   flow    - tea combos, draws and heals, chips away
//   burner  - spice burn that punishes slow, shield-only play
//   sultan  - the boss: taxes your most-played suit and adapts
"use strict";
window.SR = window.SR || {};

SR.RIVALS = [
  {
    name: "Ibu Sari", role: "Cloth Matriarch · Night 1", initials: "IS",
    color: "#14707e", hp: 22, style: "guard", suits: ["cloth", "tea"],
    blurb: "Guards behind batik, then strikes. Break her Block or outlast it.",
    taunt: "My cloth outlives your coins, child.",
  },
  {
    name: "Captain Bram", role: "Harbor Brass · Night 2", initials: "CB",
    color: "#b57a14", hp: 26, style: "brawler", suits: ["brass", "spice"],
    blurb: "Telegraphs huge gong swings. Block the loud turns, punish the quiet ones.",
    taunt: "I have haggled with storms, trader!",
  },
  {
    name: "Mei-Lin", role: "Tea House Fox · Night 3", initials: "ML",
    color: "#2e7d46", hp: 28, style: "flow", suits: ["tea", "cloth"],
    blurb: "Draws, heals and chains circles. Burst her down before the pot refills.",
    taunt: "Another cup? You look… outbid.",
  },
  {
    name: "Haji Karim", role: "Spice Sultan's Cousin · Night 4", initials: "HK",
    color: "#c23b2a", hp: 32, style: "burner", suits: ["spice", "brass"],
    blurb: "Burns you every turn you stall. Race him: damage now beats safety later.",
    taunt: "Taste first. Then we talk price.",
  },
  {
    name: "The Sultan of Scales", role: "Final Night · Boss", initials: "SS",
    color: "#5b2a86", hp: 40, style: "sultan", suits: ["brass", "spice", "cloth", "tea"],
    blurb: "Taxes your most-played suit +1 Energy. Vary your suits or pay his toll.",
    taunt: "Every scale in this market answers to me.",
  },
];

// Intent kinds the rival can telegraph at the start of the player's turn.
// The label and counter-hint are shown on the table, so every rival move
// is a readable decision, never a surprise.
SR.INTENTS = {
  strike: { label: "STRIKE", hint: "Block it, or Weaken him first." },
  heavy:  { label: "HEAVY SWING", hint: "Big hit coming — stack Block now." },
  guard:  { label: "GUARD UP", hint: "He shields. Burn and chains ignore patience." },
  mend:   { label: "MEND & SIP", hint: "He heals. Burst damage beats his pot." },
  tax:    { label: "COLLECT TOLL", hint: "He steals Coins and shields. Hit him anyway." },
};
