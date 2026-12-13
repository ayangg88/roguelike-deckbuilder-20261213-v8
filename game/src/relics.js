/* relics.js — 16 relics, 6 potions, 6 sky-events. Relics are passive rules
   the combat engine checks by id; potions are one-shot buttons in combat;
   events are little story choices with teeth. */
'use strict';
window.BB = window.BB || {};
function R(id, name, icon, text) { return { id, name, icon, text }; }
BB.RELICS = [
  R('brass-compass', 'Brass Compass', 'compass', 'Start each combat with 3 GUST.'),
  R('lucky-feather', 'Lucky Feather', 'feather', 'Draw 1 extra card on turn 1.'),
  R('tea-thermos', 'Tea Thermos', 'teapot', 'Heal 5 HP after every combat.'),
  R('storm-bell', 'Storm Bell', 'bell', 'Your first Attack each combat applies 3 POP.'),
  R('iron-anchor', 'Iron Anchor', 'anchor', 'Start each combat with 10 Block.'),
  R('gilded-kite', 'Gilded Kite', 'kite', 'Gain 25% more gold.'),
  R('spare-balloon', 'Spare Balloon', 'balloon', 'Once per combat, survive lethal damage at 1 HP.'),
  R('seven-league', 'Seven-League Boots', 'boot', 'Gain 1 Energy on turn 1.'),
  R('war-drum', 'War Drum', 'drum', 'GUST bursts deal +5 damage.'),
  R('skeleton-key', 'Skeleton Key', 'key', 'Shop prices are 20% lower.'),
  R('rainbow-ribbon', 'Rainbow Ribbon', 'rainbow', 'LIFT also grants 2 Block.'),
  R('pocket-mirror', 'Pocket Mirror', 'mirror', 'When a foe applies Soak, it gains 2 POP.'),
  R('beeswax-candle', 'Beeswax Candle', 'candle', 'Rest sites also upgrade a random card.'),
  R('tide-shell', 'Tide Shell', 'shell', 'Soak on you fades twice as fast.'),
  R('captains-heart', "Captain's Heart", 'heart', '+12 Max HP. Heal 12 now.'),
  R('coin-purse', 'Bottomless Purse', 'coin', 'Gain 90 gold right now.')
];
BB.RELIC_BY_ID = {};
BB.RELICS.forEach(r => { BB.RELIC_BY_ID[r.id] = r; });
BB.randomRelic = function (rng, owned) {
  const pool = BB.RELICS.filter(r => !owned.includes(r.id));
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)].id;
};
function P(id, name, color, text, fx) { return { id, name, color, text, fx }; }
BB.POTIONS = [
  P('fizz', 'Fizzy Lift Soda', '#37b24d', 'Gain 2 Energy.', { energy: 2 }),
  P('pop-juice', 'Pop Juice', '#ff5d7e', 'Apply 5 POP to ALL foes, then burst them.', { popAllBurst: 5 }),
  P('storm-tonic', 'Storm Tonic', '#9775fa', 'Gain 8 GUST.', { gust: 8 }),
  P('cloud-milk', 'Cloud Milk', '#74c0fc', 'Gain 16 Block. Draw 2 cards.', { block: 16, draw: 2 }),
  P('ember-ale', 'Ember Ale', '#ff8a3c', 'Deal 14 damage to ALL foes.', { dmgAll: 14 }),
  P('honeydew', 'Honeydew Cordial', '#ffd43b', 'Heal 14 HP.', { heal: 14 })
];
BB.POTION_BY_ID = {};
BB.POTIONS.forEach(p => { BB.POTION_BY_ID[p.id] = p; });
BB.randomPotion = function (rng) { return BB.POTIONS[Math.floor(rng() * BB.POTIONS.length)].id; };
/* Events: title, story, choices [{label, detail, fx}] where fx keys are
   interpreted by main.js (gold/hp/maxhp/card/relic/potion/upgrade/remove). */
BB.EVENTS = [
  { id: 'wandering-baker', title: 'The Wandering Baker', icon: 'candy',
    story: 'A baker rows a bread-boat across the dawn, selling sky-buns that smell like childhood and cinnamon.',
    choices: [
      { label: 'Buy a sky-bun (30 gold)', detail: 'Heal 14 HP.', fx: { gold: -30, heal: 14 } },
      { label: 'Trade a story for a bun', detail: 'Heal 6 HP. Gain 2 GUST next combat.', fx: { heal: 6, gustNext: 2 } },
      { label: 'Ask about the Storm King', detail: 'Gain a random card. The baker shudders.', fx: { card: 1 } }] },
  { id: 'lost-kite', title: 'The Lost Kite', icon: 'kite',
    story: 'A magnificent kite is tangled in a thunderhead, tugging toward the Storm King\u2019s tower. Its string hums.',
    choices: [
      { label: 'Untangle it carefully', detail: 'Gain a relic. Take 6 damage from static.', fx: { relic: 1, hp: -6 } },
      { label: 'Cut it free and wave', detail: 'Gain 45 gold from a grateful gust.', fx: { gold: 45 } },
      { label: 'Ride it for one glorious minute', detail: 'Upgrade a random card.', fx: { upgrade: 1 } }] },
  { id: 'teapot-shrine', title: 'Shrine of the First Teapot', icon: 'teapot',
    story: 'Steam curls from a brass shrine. A plaque reads: LEAVE AN OFFERING, LEAVE LIGHTER.',
    choices: [
      { label: 'Offer a card to the steam', detail: 'Remove a card from your deck.', fx: { remove: 1 } },
      { label: 'Offer 40 gold', detail: 'Gain a potion and heal 8 HP.', fx: { gold: -40, potion: 1, heal: 8 } },
      { label: 'Drink deeply', detail: '+6 Max HP. Gain 3 Soak next combat.', fx: { maxhp: 6, soakNext: 3 } }] },
  { id: 'rainbow-toll', title: 'The Rainbow Toll', icon: 'rainbow',
    story: 'A toll-keeper made of prism-light blocks the rainbow bridge. "One toll," it chimes. "Any toll."',
    choices: [
      { label: 'Pay 35 gold', detail: 'Cross safely. Gain a card.', fx: { gold: -35, card: 1 } },
      { label: 'Pay in memories', detail: 'Lose 8 HP. Gain a relic.', fx: { hp: -8, relic: 1 } },
      { label: 'Race the light', detail: '50% gain 80 gold, 50% take 10 damage.', fx: { gamble: 1 } }] },
  { id: 'sleeping-whale', title: 'The Sleeping Sky Whale', icon: 'whale',
    story: 'A sky whale naps across your path, dreaming of deep water. Its barnacles glitter with old coins.',
    choices: [
      { label: 'Harvest barnacle coins', detail: 'Gain 60 gold. It might wake\u2026 (take 5 damage)', fx: { gold: 60, hp: -5 } },
      { label: 'Sing it deeper asleep', detail: 'Heal 12 HP. Upgrade a random card.', fx: { heal: 12, upgrade: 1 } },
      { label: 'Sneak past quietly', detail: 'Gain a potion.', fx: { potion: 1 } }] },
  { id: 'storm-market', title: 'A Market in the Storm\u2019s Eye', icon: 'bell',
    story: 'For one calm minute, merchants unfold stalls inside the hurricane. Everything is half price. Everything is humming.',
    choices: [
      { label: 'Buy a mystery bundle (50 gold)', detail: 'Gain a card, a potion, and 20 gold back.', fx: { gold: -30, card: 1, potion: 1 } },
      { label: 'Sell your spare canvas', detail: 'Gain 55 gold.', fx: { gold: 55 } },
      { label: 'Bottle the calm', detail: 'Gain 6 GUST next combat. Heal 5 HP.', fx: { gustNext: 6, heal: 5 } }] }
];
