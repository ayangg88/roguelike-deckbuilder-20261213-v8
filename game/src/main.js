/* main.js — run state, screen flow, input, and the deterministic ?shot=
   scenes used for screenshots. Screens: title -> map -> (combat -> draft |
   shop | rest | event | treasure) -> map ... -> boss -> victory/defeat. */
'use strict';
window.BB = window.BB || {};
const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
let G = null;

function newRun(seed) {
  const rng = BB.makeRng(seed * 2654435761 % 4294967296);
  G = {
    seed, rng, screen: 'title', hp: 80, maxhp: 80, gold: 99, floor: 1,
    deck: BB.starterDeck(), relics: [], potions: ['fizz'],
    map: BB.generateMap(rng), currentNode: null, available: [],
    combat: null, reward: null, shop: null, event: null, treasure: null,
    selectedCard: null, aimedFoe: null, pickMode: null, showDeck: false,
    floaters: [], sounds: [], shake: false, phaseBanner: '', toast: '',
    pendingGust: 0, pendingSoak: 0, startedAt: Date.now(),
    stats: { kills: 0, damage: 0, cardsPlayed: 0 }
  };
  G.available = G.map.floors[0].map(n => n.id);
  return G;
}
function toast(msg) { G.toast = msg; }
function gainGold(n) {
  if (n > 0 && G.relics.includes('gilded-kite')) n = Math.round(n * 1.25);
  G.gold = Math.max(0, G.gold + n);
  if (n > 0) G.sounds.push('coin');
  return n;
}
function gainRelic(id) {
  if (!id || G.relics.includes(id)) { gainGold(40); return; }
  G.relics.push(id);
  G.sounds.push('relic');
  if (id === 'captains-heart') { G.maxhp += 12; G.hp += 12; }
  if (id === 'coin-purse') gainGold(90);
  toast('Relic: ' + BB.RELIC_BY_ID[id].name + '!');
}
function gainPotion(id) {
  if (G.potions.length >= 3) { gainGold(25); toast('Potion belt full: +25 gold'); return; }
  G.potions.push(id);
}
function advance() {
  const node = BB.nodeById(G.map, G.currentNode);
  node.done = true;
  G.available = node.next.slice();
  if (G.available.length) G.floor = BB.nodeById(G.map, G.available[0]).floor;
  G.selectedCard = null; G.phaseBanner = '';
  G.screen = 'map';
}
function enterNode(node) {
  G.currentNode = node.id;
  G.floor = node.floor;
  G.available = [];
  BB.Audio.unlock();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    BB.startCombat(G, node.kind);
    G.screen = 'combat';
    if (node.kind === 'boss') G.sounds.push('thunder');
  } else if (node.kind === 'shop') {
    const discount = G.relics.includes('skeleton-key') ? 0.8 : 1;
    const price = base => Math.round(base * discount);
    G.shop = {
      cards: BB.draftChoices(G.rng, 3, 0.04).map(id => ({
        id, sold: false,
        price: price({ common: 50, uncommon: 80, rare: 150 }[BB.CARD_BY_ID[id].rarity] + Math.floor(G.rng() * 16))
      })),
      relic: null, potion: null, removalPrice: price(75), removed: false
    };
    const relicId = BB.randomRelic(G.rng, G.relics);
    if (relicId) G.shop.relic = { id: relicId, price: price(160) };
    G.shop.potion = { id: BB.randomPotion(G.rng), price: price(45) };
    G.screen = 'shop';
  } else if (node.kind === 'rest') {
    G.screen = 'rest';
  } else if (node.kind === 'event') {
    G.event = BB.EVENTS[Math.floor(G.rng() * BB.EVENTS.length)];
    G.screen = 'event';
  } else if (node.kind === 'treasure') {
    G.treasure = { gold: 55 + Math.floor(G.rng() * 45), relic: BB.randomRelic(G.rng, G.relics),
      potion: G.rng() < 0.6 ? BB.randomPotion(G.rng) : null };
    G.screen = 'treasure';
  }
}
function combatFinished() {
  const C = G.combat;
  G.stats.kills += C.foes.filter(f => f.hp <= 0).length;
  G.selectedCard = null;
  if (!C.won) { G.screen = 'defeat'; G.sounds.push('lose'); return; }
  if (C.kind === 'boss') { G.screen = 'victory'; G.sounds.push('win'); return; }
  const gold = gainGold(C.kind === 'elite' ? 85 + Math.floor(G.rng() * 40)
    : 32 + G.floor * 4 + Math.floor(G.rng() * 18));
  let banner = '+' + gold + ' gold';
  if (C.kind === 'elite') {
    const relicId = BB.randomRelic(G.rng, G.relics);
    if (relicId) { gainRelic(relicId); banner += ' \u00B7 relic: ' + BB.RELIC_BY_ID[relicId].name; }
  }
  if (G.rng() < 0.35) { const p = BB.randomPotion(G.rng); gainPotion(p); banner += ' \u00B7 potion: ' + BB.POTION_BY_ID[p].name; }
  G.reward = { cards: BB.draftChoices(G.rng, 3, C.kind === 'elite' ? 0.1 : 0), banner };
  G.screen = 'reward';
  G.sounds.push('win');
}
function afterCombatAction() {
  if (G.combat && G.combat.over) {
    render();
    setTimeout(() => { if (G.screen === 'combat') { combatFinished(); render(); } }, 650);
    return true;
  }
  return false;
}
function tryPlayCard(handIdx) {
  const C = G.combat, inst = C.hand[handIdx];
  if (!inst) return;
  BB.Audio.unlock();
  if (BB.cardCost(inst) > C.energy) { C.hint = 'Not enough <b>Energy</b> for ' + BB.cardDef(inst).name + '.'; render(); return; }
  const alive = C.foes.filter(f => f.hp > 0);
  if (BB.cardNeedsTarget(inst) && alive.length > 1 && G.selectedCard !== handIdx) {
    G.selectedCard = handIdx;
    G.aimedFoe = alive[0].idx;
    C.hint = 'Choose a target for <b>' + BB.cardName(inst) + '</b> \u2014 click a foe or use &#8592;&#8594; + Enter.';
    G.sounds.push('click');
    render();
    return;
  }
  const target = G.aimedFoe !== null ? G.aimedFoe : (alive[0] && alive[0].idx);
  G.selectedCard = null; G.aimedFoe = null;
  if (BB.playCard(G, handIdx, target) && !afterCombatAction()) render();
  else render();
}
function applyEventFx(fx) {
  if (fx.gamble) {
    if (G.rng() < 0.5) { gainGold(80); toast('You outran the light: +80 gold!'); }
    else { G.hp -= 10; toast('The light clipped you: -10 HP'); }
  }
  if (fx.gold) gainGold(fx.gold);
  if (fx.hp) G.hp += fx.hp;
  if (fx.heal) G.hp = Math.min(G.maxhp, G.hp + fx.heal);
  if (fx.maxhp) { G.maxhp += fx.maxhp; G.hp += fx.maxhp; }
  if (fx.card) { const id = BB.draftChoices(G.rng, 1, 0.05)[0]; G.deck.push(BB.makeCard(id)); toast('Gained card: ' + BB.CARD_BY_ID[id].name); }
  if (fx.relic) gainRelic(BB.randomRelic(G.rng, G.relics));
  if (fx.potion) gainPotion(BB.randomPotion(G.rng));
  if (fx.gustNext) G.pendingGust += fx.gustNext;
  if (fx.soakNext) G.pendingSoak += fx.soakNext;
  if (fx.upgrade) {
    const plain = G.deck.filter(c => !c.up);
    if (plain.length) { const c = plain[Math.floor(G.rng() * plain.length)]; c.up = true; toast('Upgraded: ' + BB.cardName(c)); }
  }
  if (G.hp <= 0) { G.screen = 'defeat'; return; }
  if (fx.remove) { G.pickMode = 'remove'; G.showDeck = true; G.screen = 'map'; return; }
  advance();
}
const ACTIONS = {
  start() { G.screen = 'map'; G.sounds.push('relic'); },
  newrun() { newRun(1 + Math.floor(Math.random() * 9999)); G.screen = 'map'; },
  mute() { BB.Audio.toggleMute(); },
  deck() { G.showDeck = true; },
  closedeck() { G.showDeck = false; if (G.pickMode) { G.pickMode = null; advance(); } },
  node(id) { const n = BB.nodeById(G.map, Number(id)); if (n && G.available.includes(n.id)) enterNode(n); },
  card(i) { tryPlayCard(Number(i)); return 'handled'; },
  foe(idx) {
    if (G.selectedCard !== null) {
      G.aimedFoe = Number(idx);
      const sel = G.selectedCard; G.selectedCard = null;
      if (BB.playCard(G, sel, Number(idx)) && afterCombatAction()) return 'handled';
    }
  },
  endturn() {
    G.selectedCard = null; G.aimedFoe = null;
    BB.endTurn(G);
    if (afterCombatAction()) return 'handled';
  },
  potion(i) { BB.usePotion(G, Number(i)); if (afterCombatAction()) return 'handled'; },
  draft(i) {
    const id = G.reward.cards[Number(i)];
    G.deck.push(BB.makeCard(id));
    toast('Drafted: ' + BB.CARD_BY_ID[id].name);
    G.sounds.push('card');
    advance();
  },
  skipdraft() { gainGold(15); advance(); },
  buycard(i) {
    const item = G.shop.cards[Number(i)];
    if (item.sold) return;
    if (G.gold < item.price) { toast('Not enough gold!'); return; }
    G.gold -= item.price; item.sold = true;
    G.deck.push(BB.makeCard(item.id));
    toast('Bought: ' + BB.CARD_BY_ID[item.id].name);
    G.sounds.push('coin');
  },
  buyrelic() {
    if (!G.shop.relic || G.gold < G.shop.relic.price) { toast('Not enough gold!'); return; }
    G.gold -= G.shop.relic.price;
    gainRelic(G.shop.relic.id);
    G.shop.relic = null;
  },
  buypotion() {
    if (!G.shop.potion || G.gold < G.shop.potion.price) { toast('Not enough gold!'); return; }
    G.gold -= G.shop.potion.price;
    gainPotion(G.shop.potion.id);
    G.shop.potion = null;
  },
  removal() {
    if (G.shop.removed) { toast('The bazaar already removed one card.'); return; }
    if (G.gold < G.shop.removalPrice) { toast('Not enough gold!'); return; }
    G.gold -= G.shop.removalPrice;
    G.shop.removed = true;
    G.pickMode = 'remove'; G.showDeck = true;
  },
  pickcard(i) {
    const inst = G.deck[Number(i)];
    if (!inst) return;
    if (G.pickMode === 'upgrade') { inst.up = true; toast('Upgraded: ' + BB.cardName(inst)); G.sounds.push('relic'); }
    if (G.pickMode === 'remove') { G.deck.splice(Number(i), 1); toast('Removed: ' + BB.cardName(inst)); }
    const wasShop = G.screen === 'shop';
    G.pickMode = null; G.showDeck = false;
    if (!wasShop) advance();
  },
  restheal() {
    G.hp = Math.min(G.maxhp, G.hp + Math.round(G.maxhp * 0.3));
    if (G.relics.includes('beeswax-candle')) {
      const plain = G.deck.filter(c => !c.up);
      if (plain.length) plain[Math.floor(G.rng() * plain.length)].up = true;
    }
    G.sounds.push('heal');
    advance();
  },
  restupgrade() { G.pickMode = 'upgrade'; G.showDeck = true; },
  eventchoice(i) { applyEventFx(G.event.choices[Number(i)].fx); },
  leave() {
    if (G.screen === 'treasure') {
      gainGold(G.treasure.gold);
      if (G.treasure.relic) gainRelic(G.treasure.relic);
      if (G.treasure.potion) gainPotion(G.treasure.potion);
    }
    advance();
  }
};
function render() {
  let body = '';
  if (G.screen === 'title') body = BB.titleHTML(G);
  else if (G.screen === 'map') body = BB.mapHTML(G);
  else if (G.screen === 'combat') body = BB.combatHTML(G);
  else if (G.screen === 'reward') body = BB.rewardHTML(G);
  else if (G.screen === 'shop') body = BB.shopHTML(G);
  else if (G.screen === 'rest') body = BB.restHTML(G);
  else if (G.screen === 'event') body = BB.eventHTML(G);
  else if (G.screen === 'treasure') body = BB.treasureHTML(G);
  else body = BB.endHTML(G);
  stage.innerHTML = BB.skyHTML() + BB.topbarHTML(G) + body +
    (G.showDeck ? BB.deckOverlayHTML(G) : '') +
    (G.toast ? `<div class="toast">${G.toast}</div>` : '');
  G.sounds.forEach(s => BB.Audio.play(s));
  G.sounds = [];
  const hadFloaters = G.floaters.length > 0, hadShake = G.shake;
  G.shake = false;
  if (G.combat) G.combat.foes.forEach(f => { f.flash = false; });
  if (!params.has('shot') && (hadFloaters || G.toast)) {
    setTimeout(() => { G.floaters = []; G.toast = ''; if (G.screen === 'combat' || G.toast === '') render(); }, 1250);
  }
  if (hadShake && !params.has('shot')) setTimeout(render, 420);
}
stage.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.action];
  if (!fn) return;
  BB.Audio.unlock();
  const result = fn(el.dataset.arg);
  if (result !== 'handled') render();
});
document.addEventListener('keydown', e => {
  if (!G) return;
  const key = e.key.toLowerCase();
  if (key === 'm') { BB.Audio.toggleMute(); render(); return; }
  if (key === 'escape') {
    if (G.showDeck) { ACTIONS.closedeck(); render(); }
    else if (G.selectedCard !== null) { G.selectedCard = null; G.aimedFoe = null; render(); }
    return;
  }
  if (key === 'd' && !G.showDeck) { G.showDeck = true; render(); return; }
  if (G.screen === 'title' && (key === 'enter' || key === ' ')) { ACTIONS.start(); render(); return; }
  if (G.screen !== 'combat') return;
  const C = G.combat;
  if (/^[1-9]$/.test(key)) { tryPlayCard(Number(key) - 1); return; }
  if (key === 'tab') {
    e.preventDefault();
    const playable = C.hand.map((c, i) => i).filter(i => BB.cardCost(C.hand[i]) <= C.energy);
    if (!playable.length) return;
    const cur = playable.indexOf(G.selectedCard);
    G.selectedCard = playable[(cur + 1) % playable.length];
    const alive = C.foes.filter(f => f.hp > 0);
    if (alive.length) G.aimedFoe = alive[0].idx;
    render(); return;
  }
  if (key === 'arrowleft' || key === 'arrowright') {
    const alive = C.foes.filter(f => f.hp > 0);
    if (!alive.length) return;
    let i = alive.findIndex(f => f.idx === G.aimedFoe);
    i = (i + (key === 'arrowright' ? 1 : -1) + alive.length) % alive.length;
    G.aimedFoe = alive[i].idx;
    render(); return;
  }
  if (key === 'enter' && G.selectedCard !== null) {
    const sel = G.selectedCard; G.selectedCard = null;
    if (BB.playCard(G, sel, G.aimedFoe) && afterCombatAction()) return;
    render(); return;
  }
  if (key === 'e' || key === ' ') { e.preventDefault(); if (ACTIONS.endturn() !== 'handled') render(); }
});
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = 'scale(' + scale + ')';
}
window.addEventListener('resize', fitStage);

/* ---- deterministic screenshot scenes: ?shot=combat|map|reward|boss&seed=7 ---- */
function shotSetup(shot, seed) {
  newRun(seed);
  G.deck = BB.starterDeck().concat(['barrage', 'thermal', 'second-wind', 'pin-cushion']
    .map(id => BB.makeCard(id)));
  G.relics = ['brass-compass', 'storm-bell', 'tea-thermos', 'gilded-kite'];
  G.potions = ['fizz', 'pop-juice'];
  G.gold = 137;
  if (shot === 'map') {
    G.floor = 5; G.hp = 64;
    G.map.floors.slice(0, 4).forEach(row => row.forEach(n => { n.done = true; }));
    const current = G.map.floors[3][1];
    G.currentNode = current.id;
    G.available = current.next.slice();
    G.screen = 'map';
    return;
  }
  if (shot === 'reward') {
    G.floor = 5; G.hp = 58;
    G.reward = { cards: ['grand-pop', 'rainbow-bridge', 'trade-winds'],
      banner: '+84 gold \u00B7 potion: Pop Juice' };
    G.screen = 'reward';
    return;
  }
  G.floor = shot === 'boss' ? 12 : 5;
  G.hp = shot === 'boss' ? 58 : 64;
  BB.startCombat(G, shot === 'boss' ? 'boss' : 'battle');
  const C = G.combat;
  if (shot === 'boss') {
    const boss = C.foes[0];
    boss.hp = 96; boss.maxhp = 230; boss.phase = 2; boss.moveIdx = 0;
    boss.intent = BB.BOSS_PHASE2[0]; boss.pop = 4; boss.vuln = 1; boss.block = 12;
    C.gust = 8; C.playerBlock = 14; C.energy = 3;
    C.hand = ['sky-lance', 'skyward', 'barrage', 'second-wind', 'hurricane'].map(id => BB.makeCard(id));
    C.drawPile = G.deck.slice(0, 6); C.discard = G.deck.slice(6, 9); C.exhaustPile = G.deck.slice(9, 10);
    G.phaseBanner = 'PHASE 2 \u2014 THE STORM KING RAGES!';
    C.hint = 'He attacks <b>14 x 3</b>! Burst his <b>4 POP</b>, spend <b>8 GUST</b>, stay aloft!';
    G.floaters = [{ who: 'foe0', text: '-22', cls: '', key: 'shot1' }];
  } else {
    const mk = (id, hp, intent, extra) => Object.assign({
      defId: id, name: BB.ENEMY_BY_ID[id].name, art: BB.ENEMY_BY_ID[id].art,
      hp, maxhp: BB.ENEMY_BY_ID[id].hp, block: 0, pop: 0, vuln: 0, weak: 0, soak: 0,
      str: 0, moveIdx: 0, intent, phase: 1, charged: false, flash: false
    }, extra);
    C.foes = [
      mk('stormkite', 30, { t: 'attack', v: 11 }, { idx: 0, pop: 2 }),
      mk('raincloud', 44, { t: 'soak', v: 3 }, { idx: 1 }),
      mk('teapot', 40, { t: 'block', v: 12 }, { idx: 2, pop: 1 })
    ];
    C.gust = 6; C.playerBlock = 8; C.energy = 3; C.turn = 3;
    C.hand = ['poppop', 'skyward', 'gustrider', 'barrage', 'second-wind'].map(id => BB.makeCard(id));
    C.drawPile = G.deck.slice(0, 7); C.discard = G.deck.slice(7, 10); C.exhaustPile = G.deck.slice(10, 11);
    C.hint = 'Bank <b>GUST</b>, burst <b>POP</b> \u2014 the Storm Kite attacks for <b>11</b>!';
    G.floaters = [{ who: 'foe0', text: '-16', cls: '', key: 'shot1' }];
  }
  G.screen = 'combat';
}
if (params.has('shot')) stage.classList.add('shot');
const seedParam = parseInt(params.get('seed') || '7', 10) || 7;
if (params.has('shot')) shotSetup(params.get('shot'), seedParam);
else newRun(params.has('seed') ? seedParam : 1 + Math.floor(Math.random() * 9999));
fitStage();
render();
