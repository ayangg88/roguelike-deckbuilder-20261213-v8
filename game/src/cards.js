/* cards.js — the 46-card pool. Three families (Attack / Skill / Power), three
   rarities, and three interlocking synergies the whole game is built around:
     GUST  banked wind: each GUST adds +1 damage to your next Attack
           (Gust Rider: 6 + GUST), then the gauge empties. Skyward Guard
           instead blocks for 6 + GUST without spending it.
     POP   balloon marks stuck on a foe: they burst for 6 damage each,
           and Balloon Barrage hits +2 harder per POP on its target.
     LIFT  rising air: gain Block and draw a card; LIFT cards chain into hands.
   fx is a flat effect bag the combat engine resolves; up = upgraded numbers. */
'use strict';
window.BB = window.BB || {};
function C(id, name, cost, type, rarity, art, hue, text, fx, upText, upFx) {
  return { id, name, cost, type, rarity, art, hue, text, fx, upText: upText || text, upFx: upFx || fx };
}
BB.CARDS = [
  /* ---- starter kit ---- */
  C('slash', 'Sky Slash', 1, 'attack', 'common', 'sword', 1, 'Deal <b>7</b> damage.', { dmg: 7 }, 'Deal <b>10</b> damage.', { dmg: 10 }),
  C('guard', 'Canvas Guard', 1, 'skill', 'common', 'shield', 2, 'Gain <b>7</b> Block.', { block: 7 }, 'Gain <b>10</b> Block.', { block: 10 }),
  C('tailwind', 'Tailwind Jab', 1, 'attack', 'common', 'gust', 1, 'Deal <b>6</b> damage. Gain <span class="kw">2 GUST</span>.', { dmg: 6, gust: 2 }, 'Deal <b>8</b> damage. Gain <span class="kw">3 GUST</span>.', { dmg: 8, gust: 3 }),
  /* ---- common attacks ---- */
  C('poppop', 'Pop! Pop!', 1, 'attack', 'common', 'pop', 5, 'Deal <b>5</b>. Apply <span class="kw">2 POP</span> — POP bursts for <b>6</b> each.', { dmg: 5, pop: 2 }, 'Deal <b>7</b>. Apply <span class="kw">3 POP</span> — POP bursts for <b>6</b> each.', { dmg: 7, pop: 3 }),
  C('gustrider', 'Gust Rider', 1, 'attack', 'common', 'kite', 0, 'Deal <b>6</b>, <b>+1</b> per <span class="kw">GUST</span>. Spend all GUST.', { dmg: 6 }, 'Deal <b>9</b>, <b>+1</b> per <span class="kw">GUST</span>. Spend all GUST.', { dmg: 9 }),
  C('pinprick', 'Pinprick', 0, 'attack', 'common', 'feather', 3, 'Deal <b>4</b> damage. Apply <span class="kw">1 POP</span>.', { dmg: 4, pop: 1 }, 'Deal <b>6</b> damage. Apply <span class="kw">2 POP</span>.', { dmg: 6, pop: 2 }),
  C('squall', 'Squall Swing', 1, 'attack', 'common', 'gust', 6, 'Deal <b>5</b> damage to <b>ALL</b> foes. Gain <span class="kw">2 GUST</span>.', { dmg: 5, aoe: 1, gust: 2 }, 'Deal <b>7</b> damage to <b>ALL</b> foes. Gain <span class="kw">2 GUST</span>.', { dmg: 7, aoe: 1, gust: 2 }),
  C('anchor-drop', 'Anchor Drop', 2, 'attack', 'common', 'anchor', 1, 'Deal <b>15</b> damage. Apply <b>1</b> Vulnerable.', { dmg: 15, vuln: 1 }, 'Deal <b>19</b> damage. Apply <b>2</b> Vulnerable.', { dmg: 19, vuln: 2 }),
  C('double-dip', 'Double Dip', 1, 'attack', 'common', 'candy', 5, 'Deal <b>4</b> damage <b>twice</b>.', { dmg: 4, hits: 2 }, 'Deal <b>5</b> damage <b>twice</b>.', { dmg: 5, hits: 2 }),
  C('raincheck', 'Rain Check', 1, 'attack', 'common', 'rain', 6, 'Deal <b>8</b> damage. Apply <b>2</b> Soak.', { dmg: 8, soak: 2 }, 'Deal <b>11</b> damage. Apply <b>3</b> Soak.', { dmg: 11, soak: 3 }),
  C('kite-dive', 'Kite Dive', 1, 'attack', 'common', 'kite', 4, 'Deal <b>6 + GUST</b>. If <span class="kw">5+ GUST</span>, <b>+6</b> more. Spend all GUST.', { dmg: 6, gustBonus: 6 }, 'Deal <b>8 + GUST</b>. If <span class="kw">5+ GUST</span>, <b>+8</b> more. Spend all GUST.', { dmg: 8, gustBonus: 8 }),
  /* ---- common skills ---- */
  C('skyward', 'Skyward Guard', 1, 'skill', 'common', 'balloon', 2, 'Gain <b>6 + GUST</b> Block (keep GUST). <span class="kw">LIFT</span>: draw <b>1</b>.', { block: 6, blockPerGust: 1, lift: 1 }, 'Gain <b>9 + GUST</b> Block (keep GUST). <span class="kw">LIFT</span>: draw <b>1</b>.', { block: 9, blockPerGust: 1, lift: 1 }),
  C('second-wind', 'Second Wind', 0, 'skill', 'common', 'gust', 2, 'Gain <span class="kw">2 GUST</span> (+1 dmg each on next Attack). Draw <b>1</b>. Exhaust.', { gust: 2, draw: 1, exhaust: 1 }, 'Gain <span class="kw">3 GUST</span> (+1 dmg each on next Attack). Draw <b>1</b>. Exhaust.', { gust: 3, draw: 1, exhaust: 1 }),
  C('patch-kit', 'Patch Kit', 1, 'skill', 'common', 'heart', 5, 'Gain <b>5</b> Block. Heal <b>3</b> HP. Exhaust.', { block: 5, heal: 3, exhaust: 1 }, 'Gain <b>7</b> Block. Heal <b>5</b> HP. Exhaust.', { block: 7, heal: 5, exhaust: 1 }),
  C('ballast', 'Drop Ballast', 1, 'skill', 'common', 'anchor', 7, 'Gain <b>11</b> Block. Lose <span class="kw">2 GUST</span>.', { block: 11, gust: -2 }, 'Gain <b>15</b> Block. Lose <span class="kw">2 GUST</span>.', { block: 15, gust: -2 }),
  C('lookout', 'Crow\u2019s Nest', 1, 'skill', 'common', 'compass', 4, 'Draw <b>2</b> cards. Gain <span class="kw">1 GUST</span>.', { draw: 2, gust: 1 }, 'Draw <b>3</b> cards. Gain <span class="kw">1 GUST</span>.', { draw: 3, gust: 1 }),
  C('bubble-wrap', 'Bubble Wrap', 1, 'skill', 'common', 'bubble', 6, 'Gain <b>6</b> Block. Apply <b>1</b> Weak to <b>ALL</b> foes.', { block: 6, weak: 1, aoe: 1 }, 'Gain <b>9</b> Block. Apply <b>1</b> Weak to <b>ALL</b> foes.', { block: 9, weak: 1, aoe: 1 }),
  C('sticky-tape', 'Sticky Tape', 0, 'skill', 'common', 'candy', 3, 'Apply <span class="kw">3 POP</span>. Exhaust.', { pop: 3, exhaust: 1 }, 'Apply <span class="kw">4 POP</span>. Exhaust.', { pop: 4, exhaust: 1 }),
  C('umbrella-up', 'Umbrella Up!', 1, 'skill', 'common', 'umbrella', 5, 'Gain <b>9</b> Block. Remove your Soak.', { block: 9, cleanse: 1 }, 'Gain <b>13</b> Block. Remove your Soak.', { block: 13, cleanse: 1 }),
  /* ---- uncommon attacks ---- */
  C('barrage', 'Balloon Barrage', 2, 'attack', 'uncommon', 'pop', 3, 'Deal <b>4</b> three times, <b>+2</b> per <span class="kw">POP</span> on target each hit.', { dmg: 4, hits: 3, popScale: 2 }, 'Deal <b>5</b> three times, <b>+2</b> per <span class="kw">POP</span> on target each hit.', { dmg: 5, hits: 3, popScale: 2 }),
  C('needle-rain', 'Needle Rain', 1, 'attack', 'uncommon', 'rain', 1, 'Deal <b>3</b> damage to a random foe <b>4 times</b>.', { dmg: 3, hits: 4, random: 1 }, 'Deal <b>4</b> damage to a random foe <b>4 times</b>.', { dmg: 4, hits: 4, random: 1 }),
  C('burst-bubble', 'Burst the Bubble', 1, 'attack', 'uncommon', 'bubble', 6, 'Deal <b>6</b>. <span class="kw">POP burst</span>: +<b>6</b> per POP, then remove them.', { dmg: 6, burst: 1, burstDmg: 6 }, 'Deal <b>9</b>. <span class="kw">POP burst</span>: +<b>6</b> per POP, then remove them.', { dmg: 9, burst: 1, burstDmg: 6 }),
  C('cannonball', 'Confetti Cannon', 2, 'attack', 'uncommon', 'cannon', 7, 'Deal <b>11</b> damage to <b>ALL</b> foes. Exhaust.', { dmg: 11, aoe: 1, exhaust: 1 }, 'Deal <b>15</b> damage to <b>ALL</b> foes. Exhaust.', { dmg: 15, aoe: 1, exhaust: 1 }),
  C('ricochet', 'Ricochet Ribbon', 1, 'attack', 'uncommon', 'rainbow', 0, 'Deal <b>7</b> damage. It bounces: <b>5</b> to another foe.', { dmg: 7, bounce: 5 }, 'Deal <b>9</b> damage. It bounces: <b>7</b> to another foe.', { dmg: 9, bounce: 7 }),
  C('thunderclap', 'Thunderclap', 2, 'attack', 'uncommon', 'storm', 7, 'Deal <b>13</b> damage. Gain <span class="kw">4 GUST</span>.', { dmg: 13, gust: 4 }, 'Deal <b>17</b> damage. Gain <span class="kw">5 GUST</span>.', { dmg: 17, gust: 5 }),
  C('sugar-rush', 'Sugar Rush', 0, 'attack', 'uncommon', 'candy', 5, 'Deal <b>5</b> damage. Gain <b>1</b> Energy. Exhaust.', { dmg: 5, energy: 1, exhaust: 1 }, 'Deal <b>8</b> damage. Gain <b>1</b> Energy. Exhaust.', { dmg: 8, energy: 1, exhaust: 1 }),
  C('whale-song', 'Whale Song Slam', 2, 'attack', 'uncommon', 'whale', 1, 'Deal <b>12</b> damage. Apply <b>2</b> Weak.', { dmg: 12, weak: 2 }, 'Deal <b>16</b> damage. Apply <b>2</b> Weak.', { dmg: 16, weak: 2 }),
  /* ---- uncommon skills ---- */
  C('thermal', 'Ride the Thermal', 1, 'skill', 'uncommon', 'sun', 4, '<span class="kw">LIFT</span> twice: gain <b>6</b> Block, draw <b>2</b> cards.', { block: 6, lift: 2 }, '<span class="kw">LIFT</span> twice: gain <b>9</b> Block, draw <b>2</b> cards.', { block: 9, lift: 2 }),
  C('tailwind-trade', 'Tailwind Trade', 1, 'skill', 'uncommon', 'gust', 2, 'Spend up to <span class="kw">6 GUST</span>: gain <b>3 + 2</b> Block per GUST spent.', { gustBlock: 6 }, 'Spend up to <span class="kw">8 GUST</span>: gain <b>3 + 2</b> Block per GUST spent.', { gustBlock: 8 }),
  C('pin-cushion', 'Pin Cushion', 1, 'skill', 'uncommon', 'pop', 3, 'Apply <span class="kw">2 POP</span> to <b>ALL</b> foes.', { pop: 2, aoe: 1 }, 'Apply <span class="kw">3 POP</span> to <b>ALL</b> foes.', { pop: 3, aoe: 1 }),
  C('hot-air', 'Hot Air!', 1, 'skill', 'uncommon', 'balloon', 0, 'Gain <b>1</b> Energy. Gain <span class="kw">3 GUST</span>. Exhaust.', { energy: 1, gust: 3, exhaust: 1 }, 'Gain <b>1</b> Energy. Gain <span class="kw">5 GUST</span>. Exhaust.', { energy: 1, gust: 5, exhaust: 1 }),
  C('safety-net', 'Safety Net', 2, 'skill', 'uncommon', 'shield', 2, 'Gain <b>16</b> Block. Draw <b>1</b> card.', { block: 16, draw: 1 }, 'Gain <b>21</b> Block. Draw <b>1</b> card.', { block: 21, draw: 1 }),
  C('tea-break', 'Tea Break', 1, 'skill', 'uncommon', 'heart', 4, 'Heal <b>6</b> HP. Draw <b>1</b> card. Exhaust.', { heal: 6, draw: 1, exhaust: 1 }, 'Heal <b>9</b> HP. Draw <b>1</b> card. Exhaust.', { heal: 9, draw: 1, exhaust: 1 }),
  C('map-room', 'Map Room', 1, 'skill', 'uncommon', 'compass', 3, 'Draw <b>3</b> cards. Exhaust.', { draw: 3, exhaust: 1 }, 'Draw <b>3</b> cards.', { draw: 3 }),
  C('sandbag', 'Sandbag Waltz', 1, 'skill', 'uncommon', 'boot', 2, 'Gain <b>8</b> Block. Next Attack deals <b>+5</b>.', { block: 8, nextBonus: 5 }, 'Gain <b>11</b> Block. Next Attack deals <b>+7</b>.', { block: 11, nextBonus: 7 }),
  /* ---- powers ---- */
  C('trade-winds', 'Trade Winds', 1, 'power', 'uncommon', 'gust', 1, 'At the start of your turn, gain <span class="kw">2 GUST</span>.', { power: 'winds', powerVal: 2 }, 'At the start of your turn, gain <span class="kw">3 GUST</span>.', { power: 'winds', powerVal: 3 }),
  C('balloon-animal', 'Balloon Animal', 1, 'power', 'uncommon', 'balloon', 5, 'Whenever you play an Attack, apply <span class="kw">1 POP</span>.', { power: 'animal', powerVal: 1 }, 'Whenever you play an Attack, apply <span class="kw">2 POP</span>.', { power: 'animal', powerVal: 2 }),
  C('brass-lungs', 'Brass Lungs', 2, 'power', 'uncommon', 'bell', 4, 'Gain <b>2</b> Strength. Attacks also gain <span class="kw">1 GUST</span>.', { power: 'lungs', powerVal: 2, str: 2 }, 'Gain <b>3</b> Strength. Attacks also gain <span class="kw">1 GUST</span>.', { power: 'lungs', powerVal: 3, str: 3 }),
  C('updraft', 'Perpetual Updraft', 2, 'power', 'rare', 'feather', 2, 'At the start of your turn, <span class="kw">LIFT</span>: gain <b>5</b> Block, draw <b>1</b>.', { power: 'updraft', powerVal: 5 }, 'At the start of your turn, <span class="kw">LIFT</span>: gain <b>8</b> Block, draw <b>1</b>.', { power: 'updraft', powerVal: 8 }),
  /* ---- rare attacks ---- */
  C('hurricane', 'Pocket Hurricane', 3, 'attack', 'rare', 'storm', 7, 'Deal <b>16</b> damage to <b>ALL</b> foes. Gain <span class="kw">6 GUST</span>.', { dmg: 16, aoe: 1, gust: 6 }, 'Deal <b>21</b> damage to <b>ALL</b> foes. Gain <span class="kw">8 GUST</span>.', { dmg: 21, aoe: 1, gust: 8 }),
  C('grand-pop', 'The Grand Pop', 2, 'attack', 'rare', 'pop', 5, '<span class="kw">POP burst ALL</span> foes: <b>6</b> damage per POP. Then gain <span class="kw">4 GUST</span>.', { burstAll: 6, gust: 4 }, '<span class="kw">POP burst ALL</span> foes: <b>6</b> damage per POP. Then gain <span class="kw">6 GUST</span>.', { burstAll: 6, gust: 6 }),
  C('sky-lance', 'Sky Lance', 2, 'attack', 'rare', 'sword', 4, 'Deal <b>10</b>, <b>+1</b> per <span class="kw">GUST</span>. Spend all GUST.', { dmg: 10 }, 'Deal <b>14</b>, <b>+1</b> per <span class="kw">GUST</span>. Spend all GUST.', { dmg: 14 }),
  C('fireworks', 'Firework Finale', 2, 'attack', 'rare', 'rocket', 3, 'Deal <b>4</b> damage to random foes <b>7 times</b>. Exhaust.', { dmg: 4, hits: 7, random: 1, exhaust: 1 }, 'Deal <b>5</b> damage to random foes <b>8 times</b>. Exhaust.', { dmg: 5, hits: 8, random: 1, exhaust: 1 }),
  /* ---- rare skills ---- */
  C('rainbow-bridge', 'Rainbow Bridge', 2, 'skill', 'rare', 'rainbow', 0, 'Gain <b>12</b> Block. Draw <b>2</b>. Gain <span class="kw">4 GUST</span>.', { block: 12, draw: 2, gust: 4 }, 'Gain <b>16</b> Block. Draw <b>3</b>. Gain <span class="kw">5 GUST</span>.', { block: 16, draw: 3, gust: 5 }),
  C('royal-decree', 'Royal Decree', 1, 'skill', 'rare', 'crown', 4, 'Apply <b>2</b> Vulnerable and <span class="kw">3 POP</span> to <b>ALL</b> foes. Exhaust.', { vuln: 2, pop: 3, aoe: 1, exhaust: 1 }, 'Apply <b>3</b> Vulnerable and <span class="kw">4 POP</span> to <b>ALL</b> foes. Exhaust.', { vuln: 3, pop: 4, aoe: 1, exhaust: 1 }),
  C('second-sunrise', 'Second Sunrise', 2, 'skill', 'rare', 'sun', 4, 'Heal <b>10</b> HP. Gain <b>2</b> Energy. Exhaust.', { heal: 10, energy: 2, exhaust: 1 }, 'Heal <b>14</b> HP. Gain <b>2</b> Energy. Exhaust.', { heal: 14, energy: 2, exhaust: 1 }),
  C('drumroll', 'Drumroll, Please', 1, 'skill', 'rare', 'drum', 3, 'Draw <b>2</b> cards. They cost <b>0</b> this turn. Exhaust.', { draw: 2, freeDraw: 1, exhaust: 1 }, 'Draw <b>3</b> cards. They cost <b>0</b> this turn. Exhaust.', { draw: 3, freeDraw: 1, exhaust: 1 }),
  C('golden-key', 'Golden Key', 0, 'skill', 'rare', 'key', 4, 'Gain <b>2</b> Energy. Draw <b>1</b> card. Exhaust.', { energy: 2, draw: 1, exhaust: 1 }, 'Gain <b>2</b> Energy. Draw <b>2</b> cards. Exhaust.', { energy: 2, draw: 2, exhaust: 1 })
];
BB.CARD_BY_ID = {};
BB.CARDS.forEach(c => { BB.CARD_BY_ID[c.id] = c; });
/* A deck entry is a tiny instance: which card, upgraded?, free this turn? */
BB.makeCard = function (id, upgraded) { return { id, up: !!upgraded, free: false, uid: Math.random().toString(36).slice(2, 9) }; };
BB.cardDef = function (inst) { return BB.CARD_BY_ID[inst.id]; };
BB.cardFx = function (inst) { const d = BB.CARD_BY_ID[inst.id]; return inst.up ? d.upFx : d.fx; };
BB.cardText = function (inst) { const d = BB.CARD_BY_ID[inst.id]; return inst.up ? d.upText : d.text; };
BB.cardName = function (inst) { const d = BB.CARD_BY_ID[inst.id]; return d.name + (inst.up ? '+' : ''); };
BB.cardCost = function (inst) { return inst.free ? 0 : BB.CARD_BY_ID[inst.id].cost; };
BB.cardNeedsTarget = function (inst) {
  const fx = BB.cardFx(inst), d = BB.CARD_BY_ID[inst.id];
  return d.type === 'attack' && !fx.aoe && !fx.random && !fx.burstAll;
};
BB.starterDeck = function () {
  const ids = ['slash', 'slash', 'slash', 'slash', 'guard', 'guard', 'guard', 'guard',
    'tailwind', 'tailwind', 'poppop', 'skyward'];
  return ids.map(id => BB.makeCard(id));
};
/* Draft pool: everything except the plain starter slash/guard. Weighted by rarity. */
BB.draftChoices = function (rng, n, luck) {
  const pool = BB.CARDS.filter(c => c.id !== 'slash' && c.id !== 'guard');
  const out = [], seen = new Set();
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const roll = rng() + (luck || 0);
    const rarity = roll > 0.93 ? 'rare' : roll > 0.58 ? 'uncommon' : 'common';
    const tier = pool.filter(c => c.rarity === rarity && !seen.has(c.id));
    if (!tier.length) continue;
    const pick = tier[Math.floor(rng() * tier.length)];
    seen.add(pick.id); out.push(pick.id);
  }
  return out;
};
