/* combat.js — the turn engine. Pure rules, no DOM: main.js owns the run
   state, render.js draws it, and this file mutates combat state and queues
   floating numbers / sounds for the renderer to celebrate.
   Core loop: 3 Energy, draw 5, read the giant intent pills, spend cards,
   bank GUST so the next Attack lands +GUST harder, stick POP balloons on
   foes and burst them, LIFT to block-and-draw through your deck. */
'use strict';
window.BB = window.BB || {};
function hasRelic(G, id) { return G.relics.includes(id); }
function floater(G, who, text, cls) {
  G.floaters.push({ who, text, cls: cls || '', key: Math.random().toString(36).slice(2, 8) });
}
function sound(G, name) { G.sounds.push(name); }

BB.startCombat = function (G, kind) {
  const ids = BB.encounterFor(G.floor, kind, G.rng);
  const scale = 1 + Math.max(0, G.floor - 3) * 0.045;
  const foes = ids.map((id, i) => {
    const def = BB.ENEMY_BY_ID[id];
    const hp = Math.round(def.hp * (kind === 'boss' ? 1 : scale) * (0.94 + G.rng() * 0.12));
    return { defId: id, name: def.name, art: def.art, hp, maxhp: hp, block: 0, pop: 0,
      vuln: 0, weak: 0, soak: 0, str: 0, moveIdx: Math.floor(G.rng() * def.moves.length),
      intent: null, phase: 1, charged: false, idx: i, flash: false };
  });
  foes.forEach(f => { f.intent = BB.ENEMY_BY_ID[f.defId].moves[f.moveIdx]; });
  const C = {
    kind, foes, turn: 1, energy: 3, maxEnergy: 3, gust: 0,
    hand: [], drawPile: BB.shuffle(G.deck.map(c => BB.makeCard(c.id, c.up)), G.rng),
    discard: [], exhaustPile: [], playerBlock: 0, str: 0, weak: 0, vuln: 0,
    soak: G.pendingSoak || 0, nextBonus: 0, powers: {}, firstAttack: true,
    spareUsed: false, over: false, won: false, hint: ''
  };
  G.pendingSoak = 0;
  if (hasRelic(G, 'brass-compass')) C.gust += 3;
  if (G.pendingGust) { C.gust = Math.min(10, C.gust + G.pendingGust); G.pendingGust = 0; }
  if (hasRelic(G, 'iron-anchor')) C.playerBlock += 10;
  if (hasRelic(G, 'seven-league')) C.energy += 1;
  G.combat = C;
  BB.drawCards(G, 5 + (hasRelic(G, 'lucky-feather') ? 1 : 0));
  C.hint = kind === 'boss' ? 'The Storm King himself! Read his intent, bank <b>GUST</b>, burst <b>POP</b>!'
    : kind === 'elite' ? 'An elite! Big HP, big loot. Watch the intent pill every turn.'
    : 'Play cards with <b>1-9</b> or click. Bank <b>GUST</b>, stick <b>POP</b>, <b>LIFT</b> to draw.';
  return C;
};
BB.drawCards = function (G, n, free) {
  const C = G.combat;
  for (let i = 0; i < n; i++) {
    if (!C.drawPile.length) {
      if (!C.discard.length) break;
      C.drawPile = BB.shuffle(C.discard, G.rng); C.discard = [];
    }
    if (C.hand.length >= 10) break;
    const card = C.drawPile.pop();
    if (free) card.free = true;
    C.hand.push(card);
  }
};
BB.gainGust = function (G, n) {
  const C = G.combat;
  if (!n) return;
  C.gust = Math.max(0, Math.min(10, C.gust + n));
  if (n > 0) { floater(G, 'hero', '+' + n + ' GUST', 'gust'); sound(G, 'gust'); }
};
BB.gainBlock = function (G, n) {
  const C = G.combat;
  C.playerBlock += n;
  floater(G, 'hero', '+' + n + ' Block', 'good'); sound(G, 'block');
};
BB.healPlayer = function (G, n) {
  const healed = Math.min(n, G.maxhp - G.hp);
  G.hp += healed;
  if (healed > 0) { floater(G, 'hero', '+' + healed + ' HP', 'good'); sound(G, 'heal'); }
  return healed;
};
BB.damageFoe = function (G, foe, amount, opts) {
  opts = opts || {};
  if (!foe || foe.hp <= 0) return 0;
  let dmg = amount;
  if (!opts.raw) {
    if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
    if (foe.soak > 0) dmg += Math.min(3, foe.soak);
  }
  let dealt = dmg;
  if (foe.block > 0 && !opts.pierce) {
    const absorbed = Math.min(foe.block, dmg);
    foe.block -= absorbed; dealt = dmg - absorbed;
  }
  foe.hp = Math.max(0, foe.hp - dealt);
  foe.flash = true;
  floater(G, 'foe' + foe.idx, '-' + dmg, '');
  sound(G, opts.pop ? 'pop' : 'hit');
  G.stats.damage += dealt;
  if (foe.defId === 'stormking' && foe.phase === 1 && foe.hp > 0 && foe.hp <= foe.maxhp / 2) {
    foe.phase = 2; foe.moveIdx = 0; foe.intent = BB.BOSS_PHASE2[0];
    foe.block += 20; /* no Strength: phase 2 opens at exactly 14 x 3 */
    G.phaseBanner = 'PHASE 2 — THE STORM KING RAGES!';
    sound(G, 'thunder'); G.shake = true;
    G.combat.hint = 'Phase 2! He hits <b>14 x 3</b> now — stack Block, burst every <b>POP</b>!';
  }
  return dealt;
};
BB.burstPop = function (G, foe, perPop) {
  if (!foe || foe.pop <= 0 || foe.hp <= 0) return;
  const pops = foe.pop; foe.pop = 0;
  floater(G, 'foe' + foe.idx, 'POP x' + pops + '!', 'gust');
  BB.damageFoe(G, foe, pops * (perPop || 6), { pop: true }); /* POP always bursts for 6 each */
};
BB.damagePlayer = function (G, amount, source) {
  const C = G.combat;
  let dmg = amount;
  if (C.vuln > 0) dmg = Math.floor(dmg * 1.5);
  let dealt = dmg;
  if (C.playerBlock > 0) {
    const absorbed = Math.min(C.playerBlock, dmg);
    C.playerBlock -= absorbed; dealt = dmg - absorbed;
  }
  G.hp -= dealt;
  floater(G, 'hero', '-' + dmg, '');
  sound(G, dealt > 0 ? 'hurt' : 'block');
  if (dealt >= 12) G.shake = true;
  if (G.hp <= 0 && hasRelic(G, 'spare-balloon') && !C.spareUsed) {
    C.spareUsed = true; G.hp = 1;
    floater(G, 'hero', 'SPARE BALLOON!', 'good'); sound(G, 'pop');
    C.hint = 'Your <b>Spare Balloon</b> popped instead of you. Finish this!';
  }
  return dealt;
};
function livingFoes(C) { return C.foes.filter(f => f.hp > 0); }
BB.checkCombatEnd = function (G) {
  const C = G.combat;
  if (C.over) return true;
  if (G.hp <= 0) { C.over = true; C.won = false; return true; }
  if (!livingFoes(C).length) {
    C.over = true; C.won = true;
    if (hasRelic(G, 'tea-thermos')) BB.healPlayer(G, 5);
    return true;
  }
  return false;
};
/* Resolve one card. targetIdx = foe index for targeted attacks. */
BB.playCard = function (G, handIdx, targetIdx) {
  const C = G.combat;
  const inst = C.hand[handIdx];
  if (!inst || C.over) return false;
  const def = BB.cardDef(inst), fx = BB.cardFx(inst), cost = BB.cardCost(inst);
  if (cost > C.energy) { C.hint = 'Not enough <b>Energy</b> for ' + def.name + '.'; return false; }
  const foes = livingFoes(C);
  let target = foes.find(f => f.idx === targetIdx) || foes[0];
  if (BB.cardNeedsTarget(inst) && !target) return false;
  C.energy -= cost;
  C.hand.splice(handIdx, 1);
  G.stats.cardsPlayed++;
  sound(G, 'card');
  if (def.type === 'power') {
    C.powers[fx.power] = (C.powers[fx.power] || 0) + (fx.powerVal || 1);
    if (fx.str) C.str += fx.str;
    floater(G, 'hero', def.name + '!', 'good'); sound(G, 'relic');
    C.hint = '<b>' + def.name + '</b> is humming for the rest of this fight.';
  }
  /* GUST: the whole gauge rides on your next Attack (+1 dmg per GUST,
     e.g. Gust Rider deals 6 + GUST), then empties. Skills like Skyward
     Guard read the gauge for Block without spending it. */
  const gustBefore = C.gust;
  let gustBonus = 0;
  if (def.type === 'attack' && C.gust > 0) {
    gustBonus = C.gust + (hasRelic(G, 'war-drum') ? 5 : 0);
    floater(G, 'hero', 'GUST +' + gustBonus + '!', 'gust');
    C.gust = 0;
  }
  if (def.type === 'attack' && C.firstAttack && hasRelic(G, 'storm-bell') && target) target.pop += 3;
  if (def.type === 'attack') C.firstAttack = false;
  const targets = fx.aoe || fx.burstAll ? foes.slice() : target ? [target] : [];
  if (fx.burstAll) targets.forEach(f => BB.burstPop(G, f, fx.burstAll));
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      let victims;
      if (fx.random) {
        const alive = livingFoes(C);
        if (!alive.length) break;
        victims = [alive[Math.floor(G.rng() * alive.length)]];
      } else victims = targets.filter(f => f.hp > 0);
      victims.forEach(f => {
        let dmg = fx.dmg + C.str;
        if (h === 0) dmg += gustBonus + C.nextBonus;
        if (fx.popScale) dmg += f.pop * fx.popScale; /* Barrage: +2 per POP, every hit */
        if (fx.gustBonus && gustBefore >= 5) dmg += fx.gustBonus;
        if (C.weak > 0) dmg = Math.floor(dmg * 0.75);
        BB.damageFoe(G, f, dmg);
        if (fx.popPerHit && f.hp > 0) f.pop += fx.popPerHit;
      });
      if (h === 0) C.nextBonus = 0;
    }
    if (fx.bounce) {
      const others = livingFoes(C).filter(f => f !== target);
      if (others.length) BB.damageFoe(G, others[0], fx.bounce + C.str);
    }
    if (fx.burst && target) BB.burstPop(G, target, fx.burstDmg || 6);
  } else if (fx.burst && target) BB.burstPop(G, target, fx.burstDmg || 6);
  if (fx.pop) targets.forEach(f => { if (f.hp > 0) { f.pop += fx.pop; floater(G, 'foe' + f.idx, '+' + fx.pop + ' POP', 'gust'); } });
  if (fx.vuln) targets.forEach(f => { f.vuln += fx.vuln; });
  if (fx.weak) targets.forEach(f => { f.weak += fx.weak; });
  if (fx.soak) targets.forEach(f => { f.soak += fx.soak; });
  if (def.type === 'attack' && C.powers.animal && target && target.hp > 0) target.pop += C.powers.animal;
  if (def.type === 'attack' && C.powers.lungs) BB.gainGust(G, 1);
  if (fx.block) BB.gainBlock(G, fx.block + (fx.blockPerGust ? C.gust * fx.blockPerGust : 0));
  if (fx.lift) {
    if (!fx.block) BB.gainBlock(G, 4 * fx.lift);
    if (hasRelic(G, 'rainbow-ribbon')) C.playerBlock += 2 * fx.lift;
    BB.drawCards(G, fx.lift);
    floater(G, 'hero', 'LIFT!', 'good');
  }
  if (fx.gustBlock) {
    const spent = Math.min(fx.gustBlock, C.gust);
    C.gust -= spent;
    BB.gainBlock(G, spent * 2 + 3);
  }
  if (fx.gust) BB.gainGust(G, fx.gust);
  if (fx.energy) { C.energy += fx.energy; floater(G, 'hero', '+' + fx.energy + ' Energy', 'gust'); }
  if (fx.heal) BB.healPlayer(G, fx.heal);
  if (fx.cleanse) C.soak = 0;
  if (fx.nextBonus) C.nextBonus += fx.nextBonus;
  if (fx.draw) BB.drawCards(G, fx.draw, !!fx.freeDraw);
  if (fx.exhaust || def.type === 'power') C.exhaustPile.push(inst);
  else C.discard.push(inst);
  BB.checkCombatEnd(G);
  return true;
};
BB.usePotion = function (G, potionIdx) {
  const C = G.combat, id = G.potions[potionIdx];
  if (!id || !C || C.over) return false;
  const fx = BB.POTION_BY_ID[id].fx;
  G.potions.splice(potionIdx, 1);
  sound(G, 'heal');
  if (fx.energy) C.energy += fx.energy;
  if (fx.gust) BB.gainGust(G, fx.gust);
  if (fx.block) BB.gainBlock(G, fx.block);
  if (fx.draw) BB.drawCards(G, fx.draw);
  if (fx.heal) BB.healPlayer(G, fx.heal);
  if (fx.dmgAll) livingFoes(C).forEach(f => BB.damageFoe(G, f, fx.dmgAll));
  if (fx.popAllBurst) livingFoes(C).forEach(f => { f.pop += fx.popAllBurst; BB.burstPop(G, f, 6); });
  C.hint = 'You quaff the <b>' + BB.POTION_BY_ID[id].name + '</b>. Tastes like victory.';
  BB.checkCombatEnd(G);
  return true;
};
function foeAct(G, foe) {
  const C = G.combat, move = foe.intent;
  foe.block = 0; /* foe Block expires as it acts, like yours */
  const weakMult = foe.weak > 0 ? 0.75 : 1;
  switch (move.t) {
    case 'attack':
      BB.damagePlayer(G, Math.floor((move.v + foe.str + (foe.charged ? 8 : 0)) * weakMult), foe);
      foe.charged = false; break;
    case 'multi':
      for (let i = 0; i < move.hits && G.hp > 0; i++) {
        BB.damagePlayer(G, Math.floor((move.v + foe.str) * weakMult), foe);
      }
      break;
    case 'block': foe.block += move.v; floater(G, 'foe' + foe.idx, '+' + move.v + ' Block', 'good'); sound(G, 'block'); break;
    case 'soak':
      C.soak += move.v; floater(G, 'hero', '+' + move.v + ' Soak', 'gust');
      if (hasRelic(G, 'pocket-mirror')) foe.pop += 2;
      sound(G, 'gust'); break;
    case 'weak': C.weak += move.v; floater(G, 'hero', '+' + move.v + ' Weak', 'gust'); break;
    case 'vuln': C.vuln += move.v; floater(G, 'hero', '+' + move.v + ' Vulnerable', 'gust'); break;
    case 'buff': foe.str += move.v; floater(G, 'foe' + foe.idx, '+' + move.v + ' Strength', 'gust'); sound(G, 'relic'); break;
    case 'heal': foe.hp = Math.min(foe.maxhp, foe.hp + move.v); floater(G, 'foe' + foe.idx, '+' + move.v + ' HP', 'good'); break;
    case 'charge': foe.charged = true; floater(G, 'foe' + foe.idx, 'CHARGING!', 'gust'); sound(G, 'thunder'); break;
  }
  if (foe.vuln > 0) foe.vuln--;
  if (foe.weak > 0) foe.weak--;
  if (foe.soak > 0) foe.soak--;
  const moves = foe.defId === 'stormking' && foe.phase === 2 ? BB.BOSS_PHASE2 : BB.ENEMY_BY_ID[foe.defId].moves;
  foe.moveIdx = (foe.moveIdx + 1) % moves.length;
  foe.intent = moves[foe.moveIdx];
}
BB.endTurn = function (G) {
  const C = G.combat;
  if (!C || C.over) return;
  C.discard.push.apply(C.discard, C.hand);
  C.hand = [];
  sound(G, 'turn');
  livingFoes(C).forEach(foe => { if (G.hp > 0) foeAct(G, foe); });
  if (BB.checkCombatEnd(G)) return;
  /* new player turn */
  C.turn++;
  C.playerBlock = 0;
  if (C.weak > 0) C.weak--;
  if (C.vuln > 0) C.vuln--;
  let energy = C.maxEnergy;
  if (C.soak >= 3) {
    energy -= Math.floor(C.soak / 3);
    C.hint = 'Soak dragged you down: <b>-' + Math.floor(C.soak / 3) + ' Energy</b> this turn.';
  } else C.hint = 'Turn ' + C.turn + '. Read the intent pills, then spend your <b>Energy</b>.';
  C.soak = Math.max(0, C.soak - (hasRelic(G, 'tide-shell') ? 4 : 2));
  C.energy = Math.max(0, energy);
  if (C.powers.winds) BB.gainGust(G, C.powers.winds);
  if (C.powers.updraft) { BB.gainBlock(G, C.powers.updraft); BB.drawCards(G, 1); }
  BB.drawCards(G, 5);
};
